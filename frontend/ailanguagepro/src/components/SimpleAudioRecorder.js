import React, { useState, useRef } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Alert,
  Grid,
  Paper,
} from '@mui/material';
import {
  Mic,
  Stop,
  PlayArrow,
  Pause,
  Delete,
} from '@mui/icons-material';

/**
 * SimpleAudioRecorder Component
 * 
 * Basic audio recording without WebSocket streaming
 * - Records audio using MediaRecorder API
 * - Provides playback functionality
 * - Returns recorded audio blob for processing
 */
const SimpleAudioRecorder = ({ onAudioReady }) => {
  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState(null);
  
  // Audio State
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState('');
  
  // References
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  // ============================================================================
  // Recording Functions
  // ============================================================================

  const startRecording = async () => {
    try {
      setError(null);
      
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // Create MediaRecorder
      const recorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });

      // Reset chunks
      chunksRef.current = [];

      // Handle data available
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Handle recording stop
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        
        setAudioBlob(blob);
        setAudioUrl(url);
        setHasRecording(true);
        
        // Notify parent component
        if (onAudioReady) {
          onAudioReady({
            blob: blob,
            duration: recordingTime,
            url: url,
          });
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      // Start recording
      recorder.start(1000); // Collect data every second
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      console.log('[SimpleAudioRecorder] Recording started');
    } catch (err) {
      console.error('[SimpleAudioRecorder] Failed to start recording:', err);
      setError(
        err.name === 'NotAllowedError'
          ? 'Microphone access denied. Please enable microphone permissions.'
          : `Failed to start recording: ${err.message}`
      );
    }
  };

  const stopRecording = () => {
    try {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
      
      setIsRecording(false);
      
      // Clear timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      console.log('[SimpleAudioRecorder] Recording stopped');
    } catch (err) {
      console.error('[SimpleAudioRecorder] Error stopping recording:', err);
      setError(`Error stopping recording: ${err.message}`);
    }
  };

  // ============================================================================
  // Playback Functions
  // ============================================================================

  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const deleteRecording = () => {
    // Clean up
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    
    setHasRecording(false);
    setAudioBlob(null);
    setAudioUrl('');
    setRecordingTime(0);
    setIsPlaying(false);
    
    // Notify parent
    if (onAudioReady) {
      onAudioReady(null);
    }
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
  // Cleanup
  // ============================================================================

  React.useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // ============================================================================
  // Render UI
  // ============================================================================

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        🎤 Audio Recording
      </Typography>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Recording Card */}
      <Card>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Status */}
            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {isRecording ? (
                  <>🔴 Recording... {formatDuration(recordingTime)}</>
                ) : hasRecording ? (
                  <>✅ Recording ready ({formatDuration(recordingTime)})</>
                ) : (
                  <>🎤 Ready to record</>
                )}
              </Typography>
            </Grid>

            {/* Controls */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {!isRecording && !hasRecording && (
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<Mic />}
                    onClick={startRecording}
                    size="small"
                  >
                    Start Recording
                  </Button>
                )}

                {isRecording && (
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

                {hasRecording && !isRecording && (
                  <>
                    <Button
                      variant="outlined"
                      startIcon={isPlaying ? <Pause /> : <PlayArrow />}
                      onClick={isPlaying ? pauseAudio : playAudio}
                      size="small"
                    >
                      {isPlaying ? 'Pause' : 'Play'}
                    </Button>
                    
                    <Button
                      variant="outlined"
                      startIcon={<Mic />}
                      onClick={startRecording}
                      size="small"
                    >
                      Record Again
                    </Button>
                    
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={deleteRecording}
                      size="small"
                    >
                      Delete
                    </Button>
                  </>
                )}
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => setIsPlaying(false)}
        style={{ display: 'none' }}
      />
    </Box>
  );
};

export default SimpleAudioRecorder;