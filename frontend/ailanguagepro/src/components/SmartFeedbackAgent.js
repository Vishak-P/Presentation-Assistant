import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Button,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Tabs,
  Tab,
  LinearProgress
} from '@mui/material';
import {
  ExpandMore,
  Psychology,
  VolumeUp,
  Visibility,
  Close,
  PlayArrow,
  RecordVoiceOver,
  School,
  Lightbulb,
  GraphicEq,
  TipsAndUpdates
} from '@mui/icons-material';

const SmartFeedbackAgent = ({ feedback, targetText }) => {
  const [selectedPhoneme, setSelectedPhoneme] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [showVisualAid, setShowVisualAid] = useState(false);

  // Mock phonetic analysis data
  const phoneticAnalysis = {
    phonemes: [
      { symbol: '/θ/', word: 'think', difficulty: 'high', score: 65, position: 'initial' },
      { symbol: '/ð/', word: 'the', difficulty: 'medium', score: 78, position: 'initial' },
      { symbol: '/r/', word: 'pronunciation', difficulty: 'high', score: 72, position: 'medial' }
    ],
    commonErrors: [
      { error: 'th-sound substitution', frequency: 'high', impact: 'clarity' },
      { error: 'r-sound approximation', frequency: 'medium', impact: 'accent' }
    ]
  };

  const correctionStrategies = {
    '/θ/': {
      techniques: [
        'Place tongue tip between teeth',
        'Blow air gently through tongue and teeth',
        'Practice with mirror for visual feedback'
      ],
      exercises: [
        'Repeat: think, thank, three, through',
        'Tongue twisters: "Thirty-three thick trees"',
        'Minimal pairs: think/sink, thank/tank'
      ],
      difficulty: 'The /θ/ sound is challenging because it doesn\'t exist in many languages'
    },
    '/r/': {
      techniques: [
        'Curl tongue tip slightly back',
        'Keep tongue sides touching upper molars',
        'Voice the sound with throat vibration'
      ],
      exercises: [
        'Practice: red, right, around, pronunciation',
        'R-blends: brown, green, practice, problem',
        'Sentence: "The red car runs around the corner"'
      ],
      difficulty: 'English /r/ requires specific tongue positioning not found in many languages'
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const PhoneticVisualAid = ({ phoneme }) => (
    <Box sx={{ textAlign: 'center', p: 3 }}>
      <Typography variant="h4" sx={{ mb: 2, color: '#FF8C00' }}>
        {phoneme}
      </Typography>
      <Box sx={{ 
        width: 200, 
        height: 150, 
        bgcolor: '#F3F4F6', 
        borderRadius: 2, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        mx: 'auto',
        mb: 2
      }}>
        <Typography variant="body2" color="text.secondary">
          Mouth Position Diagram
        </Typography>
      </Box>
      <Typography variant="body2" color="text.secondary">
        Visual representation of tongue and lip position
      </Typography>
    </Box>
  );

  return (
    <Card sx={{ mt: 3, borderRadius: 3, border: '1px solid #E2E8F0' }}>
      <CardContent sx={{ p: 0 }}>
        {/* Agent Header */}
        <Box sx={{ 
          bgcolor: 'linear-gradient(135deg, #FF8C00 0%, #FF7F00 100%)',
          background: 'linear-gradient(135deg, #FF8C00 0%, #FF7F00 100%)',
          color: 'white',
          p: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 48, height: 48 }}>
            <Psychology sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              🤖 Smart Feedback Agent
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Advanced phonetic analysis and personalized correction strategies
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          {/* Tabs */}
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)} sx={{ mb: 3 }}>
            <Tab icon={<GraphicEq />} label="Phonetic Analysis" />
            <Tab icon={<TipsAndUpdates />} label="Correction Strategies" />
            <Tab icon={<School />} label="Practice Exercises" />
          </Tabs>

          {/* Phonetic Analysis Tab */}
          {activeTab === 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 3, color: '#2D3748' }}>
                Detailed Phonetic Breakdown
              </Typography>
              
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {phoneticAnalysis.phonemes.map((phoneme, index) => (
                  <Grid item xs={12} sm={4} key={index}>
                    <Card 
                      sx={{ 
                        cursor: 'pointer',
                        border: selectedPhoneme === phoneme.symbol ? '2px solid #FF8C00' : '1px solid #E2E8F0',
                        '&:hover': { boxShadow: 2 }
                      }}
                      onClick={() => setSelectedPhoneme(phoneme.symbol)}
                    >
                      <CardContent sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h5" sx={{ color: '#FF8C00', mb: 1 }}>
                          {phoneme.symbol}
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                          in "{phoneme.word}"
                        </Typography>
                        <Chip 
                          label={phoneme.difficulty} 
                          size="small"
                          sx={{ 
                            bgcolor: getDifficultyColor(phoneme.difficulty),
                            color: 'white',
                            mb: 1
                          }}
                        />
                        <LinearProgress
                          variant="determinate"
                          value={phoneme.score}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: '#E2E8F0',
                            '& .MuiLinearProgress-bar': { 
                              bgcolor: getScoreColor(phoneme.score) 
                            }
                          }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {phoneme.score}% accuracy
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Common Errors */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    Common Error Patterns Detected
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <List>
                    {phoneticAnalysis.commonErrors.map((error, index) => (
                      <ListItem key={index}>
                        <ListItemIcon>
                          <Chip 
                            label={error.frequency} 
                            size="small"
                            color={error.frequency === 'high' ? 'error' : 'warning'}
                          />
                        </ListItemIcon>
                        <ListItemText
                          primary={error.error}
                          secondary={`Impact on ${error.impact}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            </Box>
          )}

          {/* Correction Strategies Tab */}
          {activeTab === 1 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 3, color: '#2D3748' }}>
                Personalized Correction Strategies
              </Typography>
              
              {Object.entries(correctionStrategies).map(([phoneme, strategy]) => (
                <Accordion key={phoneme} sx={{ mb: 2 }}>
                  <AccordionSummary expandIcon={<ExpandMore />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6" sx={{ color: '#FF8C00' }}>
                        {phoneme}
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<Visibility />}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPhoneme(phoneme);
                          setShowVisualAid(true);
                        }}
                        sx={{ color: '#6B7280' }}
                      >
                        Visual Aid
                      </Button>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={3}>
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#2D3748' }}>
                          Why This Sound Is Difficult:
                        </Typography>
                        <Typography variant="body2" sx={{ mb: 3, color: '#4A5568' }}>
                          {strategy.difficulty}
                        </Typography>
                        
                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#2D3748' }}>
                          Correction Techniques:
                        </Typography>
                        <List dense>
                          {strategy.techniques.map((technique, index) => (
                            <ListItem key={index} sx={{ pl: 0 }}>
                              <ListItemIcon sx={{ minWidth: 24 }}>
                                <Lightbulb sx={{ fontSize: 16, color: '#FF8C00' }} />
                              </ListItemIcon>
                              <ListItemText primary={technique} />
                            </ListItem>
                          ))}
                        </List>
                      </Grid>
                      
                      <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#2D3748' }}>
                          Practice Exercises:
                        </Typography>
                        <List dense>
                          {strategy.exercises.map((exercise, index) => (
                            <ListItem key={index} sx={{ pl: 0 }}>
                              <ListItemIcon sx={{ minWidth: 24 }}>
                                <RecordVoiceOver sx={{ fontSize: 16, color: '#10B981' }} />
                              </ListItemIcon>
                              <ListItemText primary={exercise} />
                            </ListItem>
                          ))}
                        </List>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>
          )}

          {/* Practice Exercises Tab */}
          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 3, color: '#2D3748' }}>
                Targeted Practice Exercises
              </Typography>
              
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Card sx={{ bgcolor: '#FFF4E6', border: '1px solid #FFE4B5' }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                        🎯 Focus Areas for Today
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemIcon>
                            <PlayArrow sx={{ color: '#FF8C00' }} />
                          </ListItemIcon>
                          <ListItemText primary="Practice /θ/ sound in 'think, thank, three'" />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon>
                            <PlayArrow sx={{ color: '#FF8C00' }} />
                          </ListItemIcon>
                          <ListItemText primary="Work on /r/ pronunciation in 'pronunciation'" />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Card sx={{ bgcolor: '#F0FFF4', border: '1px solid #C6F6D5' }}>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                        📈 Recommended Next Steps
                      </Typography>
                      <List dense>
                        <ListItem>
                          <ListItemIcon>
                            <VolumeUp sx={{ color: '#10B981' }} />
                          </ListItemIcon>
                          <ListItemText primary="Record yourself saying tongue twisters" />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon>
                            <VolumeUp sx={{ color: '#10B981' }} />
                          </ListItemIcon>
                          <ListItemText primary="Practice with minimal pairs exercises" />
                        </ListItem>
                      </List>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>

        {/* Visual Aid Dialog */}
        <Dialog 
          open={showVisualAid} 
          onClose={() => setShowVisualAid(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Pronunciation Guide: {selectedPhoneme}
            <IconButton onClick={() => setShowVisualAid(false)}>
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <PhoneticVisualAid phoneme={selectedPhoneme} />
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default SmartFeedbackAgent;