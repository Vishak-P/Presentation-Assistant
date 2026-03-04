import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Chip,
  Paper,
  TextField,
} from '@mui/material';
import {
  Mic,
  MicOff,
  Stop,
  Send,
} from '@mui/icons-material';
import io from 'socket.io-client';

/**
 * LiveTranscription Component
 * 
 * Real-time audio transcription using WebSocket streaming
 * - Captures audio from user's microphone
 * - Sends audio chunks to backend via WebSocket
 * - Displays partial and complete transcriptions in real-time
 * - Handles audio preprocessing and encoding
 */
const LiveTranscription = ({ onTranscriptionComplete }) => {
  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [processor, setProcessor] = useState(null);
  
  // Transcription State
  const [sessionId, setSessionId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [partialText, setPartialText] = useState('');
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState('en');
  const [audioLevel, setAudioLevel] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(0);
  
  // References
  const socketRef = useRef(null);
  const durationIntervalRef = useRef(null);
  const audioBufferRef = useRef(new Float32Array());
  const bufferLengthRef = useRef(0);

  // ============================================================================
  // WebSocket Connection Setup
  // ============================================================================

  useEffect(() => {
    // Initialize WebSocket connection
    const socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket.on('connect', () => {
      console.log('[LiveTranscription] Connected to server:', socket.id);
      setIsConnected(true);
      setSessionId(socket.id);
      setError(null);
    });

    socket.on('disconnect', () => {
      console.log('[LiveTranscription] Disconnected from server');
      setIsConnected(false);
    });

    socket.on('transcription_started', (data) => {
      console.log('[LiveTranscription] Session started:', data);
      setSessionId(data.session_id);
      setLiveTranscript('');
      setFinalTranscript('');
      setPartialText('');
    });

    socket.on('transcription_result', (data) => {
      console.log('[LiveTranscription] Result received:', data);
      
      if (data.text) {
        setLiveTranscript(data.full_transcript || '');
      }
      
      if (data.partial) {
        setPartialText(data.text);
      } else {
        setPartialText('');
        setFinalTranscript(data.full_transcript || '');
      }
    });

    socket.on('transcription_stopped', (data) => {
      console.log('[LiveTranscription] Session stopped:', data);
      setFinalTranscript(data.final_transcript);
      setLiveTranscript(data.final_transcript);
      setSessionDuration(data.duration);
      
      // Notify parent component
      if (onTranscriptionComplete) {
        onTranscriptionComplete({
          transcript: data.final_transcript,
          duration: data.duration,
          word_count: data.word_count,
        });
      }
    });

    socket.on('transcription_error', (data) => {
      console.error('[LiveTranscription] Error:', data);
      setError(data.error || 'Unknown error occurred');
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [onTranscriptionComplete]);

  // ============================================================================
  // Microphone Access & Audio Setup
  // ============================================================================

  const startRecording = async () => {
    try {
      setError(null);
      setLoading(true);

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
      });

      // Create audio context
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      // Resume audio context if suspended (required by some browsers)
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      
      setAudioContext(audioCtx);

      // Create audio nodes
      const source = audioCtx.createMediaStreamSource(stream);
      
      // Create ScriptProcessor for audio processing (4096 sample buffer)
      // Note: ScriptProcessor is deprecated but still widely supported
      const processorNode = audioCtx.createScriptProcessor(4096, 1, 1);

        // Handle audio data
        // Use inputBuffer (standard) instead of inputData (not available in some browsers)
        processorNode.onaudioprocess = (event) => {
          const inputBuffer = event.inputBuffer;
          if (!inputBuffer) return; // safety guard

          const inputData = inputBuffer.getChannelData(0);

          // Update audio level meter
          const rms = Math.sqrt(
            inputData.reduce((sum, val) => sum + val * val, 0) / inputData.length
          );
          setAudioLevel(Math.min(100, rms * 500));

          // Send audio chunk to server (only if audioContext exists)
          if (audioCtx) {
            sendAudioChunk(inputData);
          }
        };

      // Connect nodes
      source.connect(processorNode);
      processorNode.connect(audioCtx.destination);

      setMediaStream(stream);
      setProcessor(processorNode);
      setIsRecording(true);

      // Start transcription session
      socketRef.current?.emit('start_transcription', {
        language: language,
        session_name: 'Live Transcription',
      });

      // Start duration timer
      setSessionDuration(0);
      durationIntervalRef.current = setInterval(() => {
        setSessionDuration((prev) => prev + 1);
      }, 1000);

      console.log('[LiveTranscription] Recording started');
    } catch (err) {
      console.error('[LiveTranscription] Failed to start recording:', err);
      setError(
        err.name === 'NotAllowedError'
          ? 'Microphone access denied. Please enable microphone permissions.'
          : `Failed to start recording: ${err.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  const stopRecording = () => {
    try {
      // Stop audio stream
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
        setMediaStream(null);
      }

      // Close audio context
      if (audioContext) {
        audioContext.close();
        setAudioContext(null);
      }

      // Disconnect processor
      if (processor) {
        processor.disconnect();
        setProcessor(null);
      }

      setIsRecording(false);

      // Stop transcription session
      socketRef.current?.emit('stop_transcription');

      // Clear duration timer
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }

      console.log('[LiveTranscription] Recording stopped');
    } catch (err) {
      console.error('[LiveTranscription] Error stopping recording:', err);
      setError(`Error stopping recording: ${err.message}`);
    }
  };

  // ============================================================================
  // Audio Processing & Transmission
  // ============================================================================

  /**
   * Send audio chunk to backend via WebSocket
   * - Convert Float32Array to PCM16
   * - Encode as base64
   * - Transmit over WebSocket
   */
  const sendAudioChunk = (audioData) => {
    if (!socketRef.current?.connected) {
      console.warn('[LiveTranscription] Socket not connected, skipping audio chunk');
      return;
    }

    try {
      // Convert Float32 to Int16 (PCM)
      const pcm16Data = float32ToPCM16(audioData);

      // Encode as base64
      const base64Audio = btoa(
        String.fromCharCode.apply(null, new Uint8Array(pcm16Data))
      );

      // Send via WebSocket
      socketRef.current.emit('audio_chunk', {
        audio_data: base64Audio,
        sample_rate: audioContext?.sampleRate || 44100,
        format: 'pcm',
      });
    } catch (err) {
      console.error('[LiveTranscription] Error sending audio chunk:', err);
    }
  };

  /**
   * Convert Float32Array to Int16 (PCM16) format
   * Whisper expects 16-bit PCM audio
   */
  const float32ToPCM16 = (float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    
    for (let i = 0; i < float32Array.length; i++) {
      let sample = Math.max(-1, Math.min(1, float32Array[i]));
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      int16Array[i] = sample;
    }
    
    return int16Array.buffer;
  };

  // ============================================================================
  // Utility Functions
  // ============================================================================

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ============================================================================
  // Render UI
  // ============================================================================

  return (
    <Box sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        🎤 Live Transcription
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
            {/* Connection Status */}
            <Grid item xs={12} sm={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: isConnected ? '#4caf50' : '#f44336',
                  }}
                />
                <Typography variant="body2">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </Typography>
              </Box>
            </Grid>

            {/* Session Duration */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">
                Duration: <strong>{formatDuration(sessionDuration)}</strong>
              </Typography>
            </Grid>

            {/* Recording Controls */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                {!isRecording ? (
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<Mic />}
                    onClick={startRecording}
                    disabled={loading || !isConnected}
                    size="small"
                  >
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<Stop />}
                    onClick={stopRecording}
                    size="small"
                  >
                    Stop Recording
                  </Button>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Audio Level Meter */}
          {isRecording && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption">Audio Level</Typography>
              <Box
                sx={{
                  height: 8,
                  bgcolor: '#e0e0e0',
                  borderRadius: 1,
                  overflow: 'hidden',
                  mt: 0.5,
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: `${audioLevel}%`,
                    bgcolor: audioLevel > 70 ? '#f44336' : '#4caf50',
                    transition: 'width 0.1s linear',
                  }}
                />
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Transcription Display */}
      <Grid container spacing={2}>
        {/* Live Transcript */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Transcript
            </Typography>
            <Box
              sx={{
                minHeight: 120,
                p: 2,
                bgcolor: '#f5f5f5',
                borderRadius: 1,
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                overflowY: 'auto',
              }}
            >
              {liveTranscript || finalTranscript || (
                <Typography variant="body2" sx={{ color: '#999' }}>
                  No transcript yet. Start recording...
                </Typography>
              )}
              {partialText && isRecording && (
                <Box component="span" sx={{ color: '#ff9800' }}>
                  {' '}{partialText}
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
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LiveTranscription;