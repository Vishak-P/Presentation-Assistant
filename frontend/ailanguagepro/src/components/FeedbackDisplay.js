import React, { useState } from "react";
import { 
  Paper, 
  Typography, 
  Box, 
  Chip, 
  LinearProgress,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Button,
  Divider,
  Tooltip
} from "@mui/material";
import {
  CheckCircle,
  Warning,
  Error,
  TipsAndUpdates,
  Speed,
  VolumeUp,
  Timeline,
  TrendingUp,
  TrendingDown,
  Remove,
  Star,
  EmojiEvents,
  Psychology
} from "@mui/icons-material";


const FeedbackDisplay = ({ feedback, previousAttempts = [], targetText = '' }) => {
  const [showComparison, setShowComparison] = useState(false);
  
  if (!feedback) return null;

  const getScoreColor = (score) => {
    if (score >= 90) return '#10B981';
    if (score >= 75) return '#3B82F6';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const getScoreIcon = (score) => {
    if (score >= 90) return <EmojiEvents sx={{ color: '#FFD700' }} />;
    if (score >= 75) return <CheckCircle sx={{ color: '#10B981' }} />;
    if (score >= 50) return <Warning sx={{ color: '#F59E0B' }} />;
    return <Error sx={{ color: '#EF4444' }} />;
  };

  const getScoreBadge = (score) => {
    if (score >= 90) return { label: 'Excellent', color: '#10B981' };
    if (score >= 80) return { label: 'Very Good', color: '#3B82F6' };
    if (score >= 70) return { label: 'Good', color: '#F59E0B' };
    if (score >= 60) return { label: 'Fair', color: '#FF8C00' };
    return { label: 'Needs Work', color: '#EF4444' };
  };

  const getImprovement = () => {
    if (previousAttempts.length === 0) return null;
    const lastScore = previousAttempts[previousAttempts.length - 1]?.score || 0;
    const currentScore = feedback.score || 0;
    
    // Convert to percentage if needed
    const lastScorePercent = lastScore <= 1 ? lastScore * 100 : lastScore;
    const currentScorePercent = currentScore <= 1 ? currentScore * 100 : currentScore;
    
    const diff = Math.round(currentScorePercent - lastScorePercent);
    return diff;
  };

  // Handle both decimal (0-1) and percentage (0-100) scores
  const rawScore = feedback.score || 0;
  const score = rawScore <= 1 ? Math.round(rawScore * 100) : Math.round(rawScore);
  const badge = getScoreBadge(score);
  const improvement = getImprovement();

  return (
    <Paper elevation={2} sx={{ borderRadius: 3, bgcolor: '#FFFFFF', overflow: 'hidden' }}>
      {/* Header */}
      <Box sx={{ 
        bgcolor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        background: `linear-gradient(135deg, ${getScoreColor(score)} 0%, ${getScoreColor(score)}CC 100%)`,
        color: 'white',
        p: 3,
        textAlign: 'center'
      }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          🎯 Pronunciation Analysis
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
          {getScoreIcon(score)}
          <Typography variant="h2" fontWeight={800}>
            {score}%
          </Typography>
          {improvement !== null && (
            <Tooltip title={`${improvement > 0 ? 'Improved' : improvement < 0 ? 'Decreased' : 'Same'} by ${Math.abs(improvement)}%`}>
              <Box sx={{ display: 'flex', alignItems: 'center', bgcolor: 'rgba(255,255,255,0.2)', px: 1, py: 0.5, borderRadius: 1 }}>
                {improvement > 0 ? <TrendingUp /> : improvement < 0 ? <TrendingDown /> : <Remove />}
                <Typography variant="body2" sx={{ ml: 0.5 }}>
                  {improvement > 0 ? '+' : ''}{improvement}%
                </Typography>
              </Box>
            </Tooltip>
          )}
        </Box>
        <Chip 
          label={badge.label} 
          sx={{ 
            bgcolor: 'rgba(255,255,255,0.9)', 
            color: badge.color,
            fontWeight: 600,
            fontSize: '0.9rem'
          }} 
        />
      </Box>

      <Box sx={{ p: 4 }}>

        {/* Detailed Metrics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={4}>
            <Card elevation={0} sx={{ bgcolor: '#FFF5F5', border: '1px solid #FED7D7' }}>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <VolumeUp sx={{ fontSize: 40, color: '#E53E3E', mb: 1 }} />
                <Typography variant="h5" fontWeight={700} color="#E53E3E">
                  {(() => {
                    const clarityScore = feedback.details?.metrics?.clarity_score || feedback.score || 0;
                    return clarityScore <= 1 ? Math.round(clarityScore * 100) : Math.round(clarityScore);
                  })()}%
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  Clarity
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(() => {
                    const clarityScore = feedback.details?.metrics?.clarity_score || feedback.score || 0;
                    return clarityScore <= 1 ? Math.round(clarityScore * 100) : Math.round(clarityScore);
                  })()}
                  sx={{
                    mt: 1,
                    height: 4,
                    borderRadius: 2,
                    bgcolor: '#FED7D7',
                    '& .MuiLinearProgress-bar': { bgcolor: '#E53E3E' }
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card elevation={0} sx={{ bgcolor: '#F0F8FF', border: '1px solid #BEE3F8' }}>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <Speed sx={{ fontSize: 40, color: '#3182CE', mb: 1 }} />
                <Typography variant="h5" fontWeight={700} color="#3182CE">
                  {(() => {
                    const fluencyScore = feedback.details?.metrics?.fluency_score || feedback.score || 0;
                    return fluencyScore <= 1 ? Math.round(fluencyScore * 100) : Math.round(fluencyScore);
                  })()}%
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  Fluency
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(() => {
                    const fluencyScore = feedback.details?.metrics?.fluency_score || feedback.score || 0;
                    return fluencyScore <= 1 ? Math.round(fluencyScore * 100) : Math.round(fluencyScore);
                  })()}
                  sx={{
                    mt: 1,
                    height: 4,
                    borderRadius: 2,
                    bgcolor: '#BEE3F8',
                    '& .MuiLinearProgress-bar': { bgcolor: '#3182CE' }
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card elevation={0} sx={{ bgcolor: '#F0FFF4', border: '1px solid #C6F6D5' }}>
              <CardContent sx={{ textAlign: 'center', p: 2 }}>
                <Timeline sx={{ fontSize: 40, color: '#38A169', mb: 1 }} />
                <Typography variant="h5" fontWeight={700} color="#38A169">
                  {(() => {
                    const paceScore = feedback.details?.metrics?.pace_score || feedback.score || 0;
                    return paceScore <= 1 ? Math.round(paceScore * 100) : Math.round(paceScore);
                  })()}%
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  Pace
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(() => {
                    const paceScore = feedback.details?.metrics?.pace_score || feedback.score || 0;
                    return paceScore <= 1 ? Math.round(paceScore * 100) : Math.round(paceScore);
                  })()}
                  sx={{
                    mt: 1,
                    height: 4,
                    borderRadius: 2,
                    bgcolor: '#C6F6D5',
                    '& .MuiLinearProgress-bar': { bgcolor: '#38A169' }
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Strengths and Areas for Improvement */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ bgcolor: '#F0FFF4', border: '1px solid #C6F6D5', height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Star sx={{ color: '#38A169', mr: 1 }} />
                  <Typography variant="h6" fontWeight={600} color="#38A169">
                    Strengths
                  </Typography>
                </Box>
                <List dense>
                  {(feedback.details?.strengths || [
                    'Clear pronunciation',
                    'Good pace control',
                    'Natural intonation'
                  ]).map((strength, index) => (
                    <ListItem key={index} sx={{ py: 0.5, pl: 0 }}>
                      <ListItemIcon sx={{ minWidth: 24 }}>
                        <CheckCircle sx={{ fontSize: 16, color: '#38A169' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={strength}
                        primaryTypographyProps={{ variant: 'body2', color: '#2D3748' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ bgcolor: '#FFF5F5', border: '1px solid #FED7D7', height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Psychology sx={{ color: '#E53E3E', mr: 1 }} />
                  <Typography variant="h6" fontWeight={600} color="#E53E3E">
                    Areas to Improve
                  </Typography>
                </Box>
                <List dense>
                  {(feedback.details?.improvements || [
                    'Work on consonant clarity',
                    'Practice rhythm patterns',
                    'Focus on word stress'
                  ]).map((improvement, index) => (
                    <ListItem key={index} sx={{ py: 0.5, pl: 0 }}>
                      <ListItemIcon sx={{ minWidth: 24 }}>
                        <TipsAndUpdates sx={{ fontSize: 16, color: '#E53E3E' }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={improvement}
                        primaryTypographyProps={{ variant: 'body2', color: '#2D3748' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Detailed Feedback */}
        <Card elevation={0} sx={{ bgcolor: '#F7FAFC', border: '1px solid #E2E8F0', mb: 4 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={600} gutterBottom color="#2D3748">
              AI Analysis
            </Typography>
            <Typography variant="body1" sx={{ 
              lineHeight: 1.7,
              color: '#4A5568'
            }}>
              {feedback.feedback || 'Your pronunciation shows good overall quality. Continue practicing to maintain consistency and improve specific areas highlighted above.'}
            </Typography>
          </CardContent>
        </Card>

        {/* Comparison with Previous Attempts */}
        {previousAttempts.length > 0 && (
          <>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600} color="#2D3748">
                Progress Comparison
              </Typography>
              <Button
                size="small"
                onClick={() => setShowComparison(!showComparison)}
                sx={{ color: '#FF8C00' }}
              >
                {showComparison ? 'Hide' : 'Show'} History
              </Button>
            </Box>
            
            {showComparison && (
              <Card elevation={0} sx={{ bgcolor: '#F0F8FF', border: '1px solid #BEE3F8', mb: 4 }}>
                <CardContent>
                  <Typography variant="subtitle2" color="#2D3748" gutterBottom>
                    Last 5 Attempts:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {previousAttempts.slice(-5).map((attempt, index) => {
                      const attemptScore = attempt.score <= 1 ? Math.round(attempt.score * 100) : Math.round(attempt.score);
                      return (
                        <Chip
                          key={index}
                          label={`${attemptScore}%`}
                          size="small"
                          sx={{
                            bgcolor: getScoreColor(attemptScore),
                            color: 'white',
                            fontWeight: 600
                          }}
                        />
                      );
                    })}
                    <Chip
                      label={`${score}% (Current)`}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: getScoreColor(score),
                        color: getScoreColor(score),
                        fontWeight: 600,
                        borderWidth: 2
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            )}
          </>
        )}



        {/* Technical Info */}
        <Divider sx={{ my: 3 }} />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            Analysis completed in {feedback.processing_time || '2.1'}s • 
            Audio duration: {feedback.audio_info?.duration || '3.2'}s • 
            Confidence: {Math.round((feedback.confidence || 0.85) * 100)}%
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
};

export default FeedbackDisplay;