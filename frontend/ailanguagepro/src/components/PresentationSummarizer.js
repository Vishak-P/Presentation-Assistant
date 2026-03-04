import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import {
  Summarize,
  Upload,
  Analytics
} from '@mui/icons-material';
import axiosInstance from '../api/axiosInstance';

const PresentationSummarizer = () => {
  const [content, setContent] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!content.trim()) {
      setError('Please enter presentation content');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.post('/presentation/analyze-slides', {
        content: content
      });

      setAnalysis(response.data.analysis);
    } catch (err) {
      setError('Failed to analyze presentation');
      console.error('Analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSummary = async () => {
    if (!content.trim()) {
      setError('Please enter presentation content');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.post('/presentation/quick-summary', {
        content: content
      });

      setAnalysis({
        slide_summaries: response.data.quick_summary,
        overall_summary: `Quick analysis of ${response.data.total_lines} content lines`,
        total_slides: response.data.quick_summary.length,
        key_themes: []
      });
    } catch (err) {
      setError('Failed to generate summary');
      console.error('Summary error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2D3748' }}>
        PowerPoint Presentation Summarizer
      </Typography>
      
      <Typography variant="body1" sx={{ color: '#718096', mb: 3 }}>
        Extract and condense key points from your presentation slides for quick review or speaker notes.
      </Typography>

      {/* Input Section */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Presentation Content
          </Typography>
          <TextField
            multiline
            rows={12}
            fullWidth
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your presentation content here...

Example format:
Slide 1: Introduction to AI
• Artificial Intelligence overview
• Current applications
• Future potential

Slide 2: Key Challenges
• Data quality issues
• Ethical considerations
• Implementation costs"
            sx={{ mb: 2 }}
          />
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <Analytics />}
              onClick={handleAnalyze}
              disabled={loading || !content.trim()}
              sx={{ bgcolor: '#6366F1' }}
            >
              {loading ? 'Analyzing...' : 'Detailed Analysis'}
            </Button>
            
            <Button
              variant="outlined"
              startIcon={<Summarize />}
              onClick={handleQuickSummary}
              disabled={loading || !content.trim()}
            >
              Quick Summary
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Results Section */}
      {analysis && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Presentation Summary
            </Typography>
            
            {/* Overall Summary */}
            <Box sx={{ mb: 3, p: 2, bgcolor: '#F8FAFC', borderRadius: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Overall Summary:
              </Typography>
              <Typography variant="body2">
                {analysis.overall_summary}
              </Typography>
            </Box>

            {/* Key Themes */}
            {analysis.key_themes && analysis.key_themes.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  Key Themes:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {analysis.key_themes.map((theme, index) => (
                    <Chip
                      key={index}
                      label={theme}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Slide Summaries */}
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
              Slide-by-Slide Summary ({analysis.total_slides} slides):
            </Typography>
            
            <List>
              {analysis.slide_summaries.map((summary, index) => (
                <ListItem key={index} sx={{ px: 0 }}>
                  <ListItemText
                    primary={summary}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.9rem',
                        lineHeight: 1.5
                      }
                    }}
                  />
                </ListItem>
              ))}
            </List>

            {/* Usage Tips */}
            <Box sx={{ mt: 3, p: 2, bgcolor: '#EEF2FF', borderRadius: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: '#6366F1' }}>
                💡 Usage Tips:
              </Typography>
              <Typography variant="caption" sx={{ color: '#4B5563' }}>
                • Use this summary for quick presentation review<br/>
                • Copy key points as speaker notes<br/>
                • Share condensed version with audience<br/>
                • Identify areas that need more detail
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {!analysis && (
        <Card sx={{ bgcolor: '#F9FAFB' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              How to Use
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              1. <strong>Paste Content:</strong> Copy your presentation slides into the text area above
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              2. <strong>Choose Analysis:</strong> Select "Detailed Analysis" for comprehensive summary or "Quick Summary" for rapid overview
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              3. <strong>Review Results:</strong> Get slide-by-slide summaries and overall presentation themes
            </Typography>
            <Typography variant="body2">
              4. <strong>Use Output:</strong> Copy summaries for speaker notes or audience handouts
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default PresentationSummarizer;