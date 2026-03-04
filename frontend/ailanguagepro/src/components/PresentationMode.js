import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Upload,
  PlayArrow,
  Timer,
  Slideshow,
} from '@mui/icons-material';
import LiveTranscriptionReal from './LiveTranscriptionReal';
import axios from 'axios';

const PresentationMode = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [presentationSummary, setPresentationSummary] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [sessionData, setSessionData] = useState(null);

  const durations = [
    { value: 1, label: '1 Minute Presentation' },
    { value: 2, label: '2 Minute Presentation' },
    { value: 5, label: '5 Minute Presentation' },
  ];

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && (file.type.includes('presentation') || file.name.endsWith('.pptx') || file.name.endsWith('.ppt'))) {
      setUploadedFile(file);
      processPresentationFile(file);
    } else {
      alert('Please upload a PowerPoint file (.ppt or .pptx)');
    }
  };

  const processPresentationFile = async (file) => {
    setIsProcessing(true);
    
    // Simulate PPT processing and summarization
    setTimeout(() => {
      const mockSummary = {
        title: file.name.replace(/\.[^/.]+$/, ""),
        slides: Math.floor(Math.random() * 15) + 5,
        keyPoints: [
          "Introduction and company overview",
          "Market analysis and opportunities", 
          "Product features and benefits",
          "Implementation timeline",
          "Conclusion and next steps"
        ],
        estimatedWords: Math.floor(Math.random() * 500) + 200
      };
      setPresentationSummary(mockSummary);
      setIsProcessing(false);
    }, 2000);
  };

  const generateTimedSummary = () => {
    if (!presentationSummary || !selectedDuration) return null;
    
    const wordsPerMinute = 150; // Average speaking pace
    const targetWords = selectedDuration * wordsPerMinute;
    
    return {
      duration: selectedDuration,
      targetWords,
      suggestedPace: `${wordsPerMinute} words per minute`,
      keyPoints: presentationSummary.keyPoints.slice(0, Math.min(selectedDuration + 2, presentationSummary.keyPoints.length))
    };
  };

  const startPresentation = () => {
    setIsPresenting(true);
    setSessionData(null);
  };

  const handleTranscriptionComplete = (data) => {
    setSessionData(data);
    setIsPresenting(false);
    saveSessionData(data, 'presentation');
  };

  const saveSessionData = async (sessionData, type) => {
    try {
      const token = localStorage.getItem('access_token');
      await axios.post('http://localhost:5000/sessions/save-session', {
        ...sessionData,
        session_type: type,
        presentation_duration: selectedDuration,
        timestamp: new Date().toISOString()
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };

  const timedSummary = generateTimedSummary();

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        📊 Presentation Mode
      </Typography>

      {/* File Upload */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Upload Presentation
          </Typography>
          <input
            type="file"
            accept=".ppt,.pptx"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            id="ppt-upload"
          />
          <label htmlFor="ppt-upload">
            <Button
              variant="outlined"
              component="span"
              startIcon={<Upload />}
              sx={{ mb: 2 }}
            >
              Upload PowerPoint File
            </Button>
          </label>
          
          {uploadedFile && (
            <Typography variant="body2" color="text.secondary">
              📎 {uploadedFile.name}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Processing Indicator */}
      {isProcessing && (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Processing presentation and extracting content...</Typography>
          </CardContent>
        </Card>
      )}

      {/* Presentation Summary */}
      {presentationSummary && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Slideshow color="primary" />
              Presentation Summary
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6} sm={3}>
                <Chip label={`${presentationSummary.slides} slides`} color="primary" />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip label={`~${presentationSummary.estimatedWords} words`} color="secondary" />
              </Grid>
            </Grid>

            <Typography variant="subtitle2" gutterBottom>
              Key Points:
            </Typography>
            {presentationSummary.keyPoints.map((point, idx) => (
              <Typography key={idx} variant="body2" sx={{ mb: 0.5 }}>
                • {point}
              </Typography>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Duration Selection */}
      {presentationSummary && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Timer color="primary" />
              Select Presentation Duration
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Presentation Duration</InputLabel>
              <Select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                label="Presentation Duration"
              >
                {durations.map((duration) => (
                  <MenuItem key={duration.value} value={duration.value}>
                    {duration.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {timedSummary && (
              <Paper sx={{ p: 2, bgcolor: '#f5f5f5' }}>
                <Typography variant="subtitle2" gutterBottom>
                  📋 {selectedDuration}-Minute Presentation Guide:
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  • Target: ~{timedSummary.targetWords} words
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  • Pace: {timedSummary.suggestedPace}
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  • Focus on: {timedSummary.keyPoints.join(', ')}
                </Typography>
              </Paper>
            )}

            <Button
              variant="contained"
              startIcon={<PlayArrow />}
              onClick={startPresentation}
              disabled={!selectedDuration || isPresenting}
              sx={{ mt: 2 }}
            >
              Start Presentation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Live Transcription During Presentation */}
      {isPresenting && (
        <Box>
          <Alert severity="info" sx={{ mb: 2 }}>
            🎯 Presenting for {selectedDuration} minute(s). Target: ~{timedSummary?.targetWords} words at {timedSummary?.suggestedPace}
          </Alert>
          <LiveTranscriptionReal onTranscriptionComplete={handleTranscriptionComplete} />
        </Box>
      )}

      {/* Presentation Results */}
      {sessionData && timedSummary && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              🎯 Presentation Analysis
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.words_per_minute} WPM`}
                  color={sessionData.words_per_minute > 180 ? 'error' : 'success'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.word_count}/${timedSummary.targetWords} words`}
                  color={Math.abs(sessionData.word_count - timedSummary.targetWords) < 50 ? 'success' : 'warning'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.filler_count} Fillers`}
                  color={sessionData.filler_rate > 15 ? 'error' : 'success'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.duration}s/${selectedDuration * 60}s`}
                  color={Math.abs(sessionData.duration - (selectedDuration * 60)) < 30 ? 'success' : 'warning'}
                />
              </Grid>
            </Grid>

            {/* Timing Analysis */}
            <Alert 
              severity={Math.abs(sessionData.duration - (selectedDuration * 60)) < 30 ? 'success' : 'warning'} 
              sx={{ mb: 2 }}
            >
              ⏱️ Timing: You spoke for {sessionData.duration}s (target: {selectedDuration * 60}s)
            </Alert>

            {sessionData.recommendations?.map((rec, idx) => (
              <Alert key={idx} severity="info" sx={{ mb: 1 }}>
                {rec}
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PresentationMode;