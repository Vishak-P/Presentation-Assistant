import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Grid,
  Chip,
  Alert,
} from '@mui/material';
import {
  Mic,
  PlayArrow,
  Stop,
} from '@mui/icons-material';
import LiveTranscriptionReal from './LiveTranscriptionReal';
import axios from 'axios';

const PracticeMode = () => {
  const [practiceText, setPracticeText] = useState('');
  const [sessionData, setSessionData] = useState(null);
  const [isActive, setIsActive] = useState(false);

  const sampleTexts = [
    "Hello everyone, today I'll be presenting our quarterly results and future strategies.",
    "Good morning, I'm excited to share our new product launch with you today.",
    "Thank you for joining us. Let's dive into the key findings from our market research.",
    "Welcome to our presentation on digital transformation and its impact on our industry.",
    "I'd like to begin by discussing the challenges we've identified and our proposed solutions."
  ];

  const handleTranscriptionComplete = (data) => {
    setSessionData(data);
    setIsActive(false);
    saveSessionData(data, 'practice');
  };

  const saveSessionData = async (sessionData, type) => {
    try {
      const token = localStorage.getItem('access_token');
      await axios.post('http://localhost:5000/sessions/save-session', {
        ...sessionData,
        session_type: type,
        timestamp: new Date().toISOString()
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };

  const startPractice = () => {
    if (!practiceText.trim()) {
      alert('Please enter some text to practice with');
      return;
    }
    setIsActive(true);
    setSessionData(null);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        🎤 Practice Mode
      </Typography>
      
      {/* Practice Text Input */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Practice Text
          </Typography>
          <TextField
            multiline
            rows={4}
            fullWidth
            value={practiceText}
            onChange={(e) => setPracticeText(e.target.value)}
            placeholder="Enter your practice text or select from suggestions below..."
            sx={{ mb: 2 }}
          />
          
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Quick Start Suggestions:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
            {sampleTexts.map((text, idx) => (
              <Chip
                key={idx}
                label={`Sample ${idx + 1}`}
                onClick={() => setPracticeText(text)}
                sx={{ cursor: 'pointer' }}
                variant={practiceText === text ? 'filled' : 'outlined'}
                color="primary"
              />
            ))}
          </Box>
          
          <Button
            variant="contained"
            startIcon={<PlayArrow />}
            onClick={startPractice}
            disabled={!practiceText.trim() || isActive}
          >
            Start Practice Session
          </Button>
        </CardContent>
      </Card>

      {/* Live Transcription */}
      {isActive && (
        <LiveTranscriptionReal onTranscriptionComplete={handleTranscriptionComplete} />
      )}

      {/* Session Results */}
      {sessionData && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              📊 Practice Results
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
                  label={`${sessionData.filler_count} Fillers`}
                  color={sessionData.filler_rate > 15 ? 'error' : 'success'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.clarity_score}% Clarity`}
                  color={sessionData.clarity_score > 80 ? 'success' : 'warning'}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip 
                  label={`${sessionData.confidence_score}% Confidence`}
                  color={sessionData.confidence_score > 80 ? 'success' : 'warning'}
                />
              </Grid>
            </Grid>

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

export default PracticeMode;