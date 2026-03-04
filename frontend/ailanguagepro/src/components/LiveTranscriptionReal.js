import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  Grid,
  Paper,
  Chip,
} from '@mui/material';
import {
  Mic,
  MicOff,
  Stop,
} from '@mui/icons-material';
import { getFillerSuggestion } from '../data/fillerWordData';

const LiveTranscriptionReal = ({ onTranscriptionComplete }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [fillerCount, setFillerCount] = useState(0);
  const [recentFillers, setRecentFillers] = useState([]);
  const [liveFeedback, setLiveFeedback] = useState('');
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [pauseCount, setPauseCount] = useState(0);
  const [speakingRate, setSpeakingRate] = useState(0);

  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    // Check if browser supports Web Speech API
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Web Speech API not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 3;
    recognition.serviceURI = 'wss://www.google.com/speech-api/v2/recognize';

    recognition.onstart = () => {
      console.log('[LiveTranscription] Speech recognition started');
      setIsListening(true);
      setError(null);
      startTimeRef.current = Date.now();
      
      // Start timer
      timerRef.current = setInterval(() => {
        setSessionDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimText = '';
      let totalConfidence = 0;
      let resultCount = 0;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const confidence = result[0].confidence || 0.8;
        
        if (result.isFinal) {
          finalTranscript += result[0].transcript + ' ';
          totalConfidence += confidence;
          resultCount++;
        } else {
          interimText += result[0].transcript;
        }
      }

      // Update confidence score
      if (resultCount > 0) {
        setConfidenceScore(Math.round((totalConfidence / resultCount) * 100));
      }

      if (finalTranscript) {
        setTranscript(prev => {
          const newTranscript = prev + finalTranscript;
          
          // Enhanced filler word detection
          const fillerPatterns = [
            /\b(um|uh|er|ah|eh)\b/gi,
            /\b(like)\b(?!\s+(this|that|it|to))/gi,
            /\b(you\s+know)\b/gi,
            /\b(so)\b(?=\s*[,.]|\s+like|\s+um)/gi,
            /\b(actually|basically|literally|totally)\b/gi,
            /\b(kind\s+of|sort\s+of)\b/gi,
            /\b(I\s+mean)\b/gi,
            /\b(well)\b(?=\s*[,.]|\s+um|\s+like)/gi
          ];
          
          const words = newTranscript.trim().split(/\s+/).filter(w => w.length > 0);
          let fillerMatches = [];
          
          fillerPatterns.forEach(pattern => {
            const matches = newTranscript.match(pattern) || [];
            fillerMatches = fillerMatches.concat(matches);
          });
          
          // Detect recent fillers for live feedback
          const recentText = finalTranscript.toLowerCase();
          const newFillers = [];
          fillerPatterns.forEach(pattern => {
            const matches = recentText.match(pattern) || [];
            newFillers.push(...matches);
          });
          
          if (newFillers.length > 0) {
            setRecentFillers(prev => [...prev, ...newFillers].slice(-5));
            const suggestion = getFillerSuggestion(newFillers[0]);
            setLiveFeedback(`"${newFillers[0]}" → Try: ${suggestion.alternatives[0]}`);
            setTimeout(() => setLiveFeedback(''), 4000);
          }
          
          setWordCount(words.length);
          setFillerCount(fillerMatches.length);
          
          // Calculate speaking rate
          const currentDuration = sessionDuration || 1;
          setSpeakingRate(Math.round((words.length / currentDuration) * 60));
          
          return newTranscript;
        });
      }

      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      console.error('[LiveTranscription] Speech recognition error:', event.error);
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('[LiveTranscription] Speech recognition ended');
      setIsListening(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognition) {
        recognition.stop();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      setInterimTranscript('');
      setWordCount(0);
      setFillerCount(0);
      setSessionDuration(0);
      setError(null);
      
      try {
        recognitionRef.current.start();
      } catch (err) {
        setError('Failed to start speech recognition');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      
      // Calculate comprehensive final metrics
      const duration = sessionDuration;
      const wpm = duration > 0 ? Math.round((wordCount / duration) * 60) : 0;
      const fillerRate = wordCount > 0 ? Math.round((fillerCount / wordCount) * 100) : 0;
      
      // Advanced analysis
      const sentences = transcript.trim().split(/[.!?]+/).filter(s => s.trim().length > 0);
      const avgWordsPerSentence = sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;
      const clarity = Math.max(0, 100 - (fillerRate * 2) - (wpm > 180 ? 20 : 0));
      const fluency = Math.min(100, wpm < 80 ? 50 + wpm/2 : wpm > 180 ? 100 - (wpm-180)/2 : 80 + (wpm-120)/3);
      
      // Generate detailed recommendations with CSV suggestions
      const recommendations = [];
      if (wpm > 180) recommendations.push('🐌 Slow down: Speaking too fast can reduce clarity');
      else if (wpm < 100) recommendations.push('⚡ Speed up: Try to maintain 120-160 WPM for engagement');
      else recommendations.push('✅ Perfect pace: Great speaking speed!');
      
      // Add specific filler word suggestions
      if (recentFillers.length > 0) {
        const uniqueFillers = [...new Set(recentFillers)];
        uniqueFillers.slice(0, 3).forEach(filler => {
          const suggestion = getFillerSuggestion(filler);
          recommendations.push(`💡 Instead of "${filler}", try: ${suggestion.alternatives.join(' or ')}`);
        });
      }
      
      if (fillerRate > 15) recommendations.push('🎯 High filler usage detected - practice pausing silently');
      else if (fillerRate < 5) recommendations.push('✨ Excellent clarity: Very few filler words detected!');
      
      if (avgWordsPerSentence > 25) recommendations.push('✏️ Shorter sentences: Break up long sentences for better flow');
      if (confidenceScore < 70) recommendations.push('🎤 Speak clearer: Improve pronunciation and articulation');
      
      recommendations.push(`📊 Session stats: ${wordCount} words in ${duration}s with ${sentences.length} sentences`);
      
      // Save presentation session
      const sessionData = {
        transcript: transcript.trim(),
        duration: duration,
        word_count: wordCount,
        filler_count: fillerCount,
        words_per_minute: wpm,
        filler_rate: fillerRate,
        confidence_score: confidenceScore,
        sentence_count: sentences.length,
        avg_words_per_sentence: avgWordsPerSentence,
        clarity_score: Math.round(clarity),
        fluency_score: Math.round(fluency),
        recent_fillers: recentFillers,
        filler_suggestions: recentFillers.map(f => getFillerSuggestion(f)),
        recommendations: recommendations,
        filler_positions: []
      };
      
      // Save to database
      try {
        const token = localStorage.getItem('access_token');
        if (token) {
          fetch('http://localhost:5000/practice/save-session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              session_type: 'presentation',
              content: {
                transcript: transcript.trim(),
                session_notes: 'Live transcription session'
              },
              metrics: {
                words_per_minute: wpm,
                filler_count: fillerCount,
                filler_rate: fillerRate,
                clarity_score: Math.round(clarity),
                word_count: wordCount,
                confidence_score: confidenceScore
              },
              duration: duration
            })
          }).catch(err => console.warn('Failed to save session:', err));
        }
      } catch (error) {
        console.warn('Failed to save presentation session:', error);
      }
      
      // Notify parent component with enhanced data
      if (onTranscriptionComplete) {
        onTranscriptionComplete(sessionData);
      }
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentWPM = sessionDuration > 0 ? Math.round((wordCount / sessionDuration) * 60) : 0;
  const fillerRate = wordCount > 0 ? Math.round((fillerCount / wordCount) * 100) : 0;

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        🎤 Live Speech Transcription
      </Typography>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Status Card */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Recording Status */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: isListening ? '#4caf50' : '#f44336',
                    animation: isListening ? 'pulse 1.5s infinite' : 'none',
                    '@keyframes pulse': {
                      '0%': { opacity: 1 },
                      '50%': { opacity: 0.5 },
                      '100%': { opacity: 1 },
                    },
                  }}
                />
                <Typography variant="body2">
                  {isListening ? 'Listening...' : 'Not listening'}
                </Typography>
              </Box>
            </Grid>

            {/* Duration */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Duration: <strong>{formatDuration(sessionDuration)}</strong>
              </Typography>
            </Grid>

            {/* Controls */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {!isListening ? (
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<Mic />}
                    onClick={startListening}
                    size="small"
                  >
                    Start Listening
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<Stop />}
                    onClick={stopListening}
                    size="small"
                  >
                    Stop & Analyze
                  </Button>
                )}
              </Box>
            </Grid>

            {/* Live Metrics */}
            {isListening && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                  <Chip 
                    label={`${wordCount} words`} 
                    size="small" 
                    color="primary" 
                  />
                  <Chip 
                    label={`${currentWPM} WPM`} 
                    size="small" 
                    color={currentWPM > 180 ? 'error' : currentWPM > 150 ? 'warning' : 'success'} 
                  />
                  <Chip 
                    label={`${fillerCount} fillers (${fillerRate}%)`} 
                    size="small" 
                    color={fillerRate > 15 ? 'error' : fillerRate > 8 ? 'warning' : 'success'} 
                  />
                  <Chip 
                    label={`${confidenceScore}% confidence`} 
                    size="small" 
                    color={confidenceScore > 80 ? 'success' : confidenceScore > 60 ? 'warning' : 'error'} 
                  />
                </Box>
                
                {/* Live Feedback */}
                {liveFeedback && (
                  <Alert severity="warning" sx={{ mb: 1, py: 0.5 }}>
                    <Typography variant="caption">
                      💡 {liveFeedback}
                    </Typography>
                  </Alert>
                )}
                
                {/* Real-time suggestions */}
                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {currentWPM > 180 && (
                    <Chip label="🐌 Slow down" size="small" color="error" variant="outlined" />
                  )}
                  {currentWPM < 100 && sessionDuration > 10 && (
                    <Chip label="⚡ Speed up" size="small" color="warning" variant="outlined" />
                  )}
                  {fillerRate > 15 && (
                    <Chip label="🎯 Reduce fillers" size="small" color="error" variant="outlined" />
                  )}
                  {confidenceScore < 60 && (
                    <Chip label="🎤 Speak clearer" size="small" color="warning" variant="outlined" />
                  )}
                  {fillerRate < 5 && wordCount > 20 && (
                    <Chip label="✨ Great clarity!" size="small" color="success" variant="outlined" />
                  )}
                </Box>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Live Transcript Display */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
          Live Transcript
        </Typography>
        <Box
          sx={{
            minHeight: 120,
            maxHeight: 300,
            p: 2,
            bgcolor: '#f5f5f5',
            borderRadius: 1,
            fontFamily: 'monospace',
            fontSize: '0.9rem',
            lineHeight: 1.6,
            overflowY: 'auto',
            border: isListening ? '2px solid #4caf50' : '1px solid #e0e0e0',
            transition: 'border-color 0.3s ease',
          }}
        >
          {transcript && (
            <Box component="span" sx={{ color: '#333' }}>
              {transcript}
            </Box>
          )}
          {interimTranscript && isListening && (
            <Box component="span" sx={{ color: '#ff9800', fontStyle: 'italic' }}>
              {transcript ? ' ' : ''}{interimTranscript}
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  width: 2,
                  height: '1em',
                  bgcolor: '#ff9800',
                  ml: 0.5,
                  animation: 'blink 1s infinite',
                  '@keyframes blink': {
                    '0%, 50%': { opacity: 1 },
                    '51%, 100%': { opacity: 0 },
                  },
                }}
              />
            </Box>
          )}
          {!transcript && !interimTranscript && (
            <Typography variant="body2" sx={{ color: '#999', fontStyle: 'italic' }}>
              {isListening 
                ? 'Listening for speech... Start speaking to see live transcription with real-time analysis.'
                : 'Click "Start Listening" to begin real-time transcription with AI-powered feedback.'
              }
            </Typography>
          )}
          
          {/* Filler word analysis */}
          {recentFillers.length > 0 && (
            <Box sx={{ mt: 2, p: 1, bgcolor: '#fff3e0', borderRadius: 1 }}>
              <Typography variant="caption" sx={{ fontWeight: 600, color: '#e65100' }}>
                💬 Recent Filler Analysis:
              </Typography>
              {recentFillers.slice(-2).map((filler, idx) => {
                const suggestion = getFillerSuggestion(filler);
                return (
                  <Box key={idx} sx={{ mt: 0.5 }}>
                    <Typography variant="caption" sx={{ color: '#bf360c' }}>
                      "{filler}" → {suggestion.alternatives.join(' or ')}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </Paper>

      {/* Enhanced Instructions & Tips */}
      <Box sx={{ mt: 2 }}>
        <Typography variant="caption" sx={{ color: '#666', display: 'block', mb: 1 }}>
          💡 <strong>Tips for better accuracy:</strong>
        </Typography>
        <Typography variant="caption" sx={{ color: '#666', display: 'block', ml: 2 }}>
          • Speak clearly at 120-160 words per minute<br/>
          • Minimize background noise<br/>
          • Avoid filler words (um, uh, like, you know)<br/>
          • Pause briefly between sentences<br/>
          • Use Chrome or Edge for best results
        </Typography>
        
        {isListening && (
          <Box sx={{ mt: 1, p: 1, bgcolor: '#e3f2fd', borderRadius: 1 }}>
            <Typography variant="caption" sx={{ color: '#1976d2' }}>
              🎯 <strong>Live coaching:</strong> Watch for real-time suggestions above the transcript!
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default LiveTranscriptionReal;