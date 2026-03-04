import React, { useState, useRef } from "react";
import {
  Button,
  IconButton,
  Typography,
  Paper,
  Stack,
  LinearProgress,
  Alert,
} from "@mui/material";
import {
  Mic,
  Stop,
  PlayArrow,
  Delete,
  CloudUpload,
  Pause,
  Refresh,
} from "@mui/icons-material";

const AudioRecorder = ({ onAudioReady }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState("");
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      let chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        setHasRecording(true);
        onAudioReady(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      setError("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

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
    setHasRecording(false);
    setAudioUrl("");
    setRecordingTime(0);
    setIsPlaying(false);
    onAudioReady(null);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith("audio/")) {
      setAudioUrl(URL.createObjectURL(file));
      setHasRecording(true);
      setError("");
      onAudioReady(file);
    } else {
      setError("Please upload a valid audio file");
    }
    event.target.value = "";
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 2, bgcolor: '#F7FAFC', border: '1px solid #E2E8F0' }}>
      <Typography variant="subtitle1" fontWeight={600} color="#2D3748" gutterBottom>
        {isRecording ? `🔴 Recording... ${formatTime(recordingTime)}` :
         hasRecording ? '✅ Audio ready for submission' :
         '🎤 Record or upload your pronunciation'}
      </Typography>

      {isRecording && (
        <LinearProgress 
          sx={{ 
            mb: 2, 
            height: 6, 
            borderRadius: 3,
            bgcolor: '#E2E8F0',
            '& .MuiLinearProgress-bar': { bgcolor: '#FF8C00' }
          }} 
        />
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        {!isRecording && !hasRecording && (
          <>
            <Button
              variant="contained"
              startIcon={<Mic />}
              onClick={startRecording}
              sx={{ bgcolor: '#FF8C00', '&:hover': { bgcolor: '#FF7F00' } }}
            >
              Start Recording
            </Button>
            <Button
              variant="outlined"
              component="label"
              startIcon={<CloudUpload />}
              sx={{ color: '#6B7280', borderColor: '#6B7280' }}
            >
              Upload Audio
              <input type="file" accept="audio/*" hidden onChange={handleFileUpload} />
            </Button>
          </>
        )}
        
        {isRecording && (
          <Button
            variant="contained"
            color="error"
            startIcon={<Stop />}
            onClick={stopRecording}
          >
            Stop Recording
          </Button>
        )}

        {hasRecording && !isRecording && (
          <Stack direction="row" spacing={1} alignItems="center">
            <IconButton 
              color="primary" 
              onClick={isPlaying ? pauseAudio : playAudio}
              sx={{ bgcolor: '#F0F8FF' }}
            >
              {isPlaying ? <Pause /> : <PlayArrow />}
            </IconButton>
            <IconButton onClick={startRecording} sx={{ color: '#F59E0B' }}>
              <Refresh />
            </IconButton>
            <IconButton color="error" onClick={deleteRecording}>
              <Delete />
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {isPlaying ? 'Playing...' : 'Ready to submit'}
            </Typography>
          </Stack>
        )}

        {error && (
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={() => setError("")}
            color="error"
          >
            Try Again
          </Button>
        )}
      </Stack>

      <audio 
        ref={audioRef} 
        src={audioUrl} 
        style={{ display: "none" }} 
        onEnded={() => setIsPlaying(false)}
      />
    </Paper>
  );
};

export default AudioRecorder;