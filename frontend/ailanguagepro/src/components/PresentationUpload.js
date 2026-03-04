import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  LinearProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import { CloudUpload, Slideshow } from '@mui/icons-material';
import axios from 'axios';

const PresentationUpload = ({ onPresentationUploaded }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [presentationData, setPresentationData] = useState(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.pptx')) {
      setError('Please upload a PowerPoint (.pptx) file');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('presentation', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/presentation/upload-presentation',
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      setPresentationData(response.data);
      setSuccess(`Presentation uploaded successfully! ${response.data.total_slides} slides processed.`);
      
      if (onPresentationUploaded) {
        onPresentationUploaded(response.data);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to upload presentation');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Slideshow color="primary" />
        Upload Presentation
      </Typography>

      <Box sx={{ mb: 2 }}>
        <input
          accept=".pptx"
          style={{ display: 'none' }}
          id="presentation-upload"
          type="file"
          onChange={handleFileUpload}
          disabled={uploading}
        />
        <label htmlFor="presentation-upload">
          <Button
            variant="contained"
            component="span"
            startIcon={<CloudUpload />}
            disabled={uploading}
            sx={{ mb: 2 }}
          >
            Choose PowerPoint File
          </Button>
        </label>
      </Box>

      {uploading && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Processing presentation...
          </Typography>
          <LinearProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {presentationData && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1" gutterBottom>
            Presentation Overview
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Chip label={`${presentationData.total_slides} slides`} color="primary" />
            <Chip label={`${presentationData.total_words} words`} color="secondary" />
          </Box>
          
          <List dense>
            {presentationData.slides?.slice(0, 3).map((slide, index) => (
              <ListItem key={index}>
                <ListItemText
                  primary={`Slide ${slide.slide_number}`}
                  secondary={slide.summary || 'No content'}
                />
              </ListItem>
            ))}
            {presentationData.slides?.length > 3 && (
              <ListItem>
                <ListItemText secondary={`... and ${presentationData.slides.length - 3} more slides`} />
              </ListItem>
            )}
          </List>
        </Box>
      )}
    </Paper>
  );
};

export default PresentationUpload;