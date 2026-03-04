import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Stack,
  AppBar,
  Toolbar,
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Menu,
  MenuItem,
  Avatar,
  Divider,
  IconButton,
} from '@mui/material';
import {
  Home,
  GraphicEq,
  Mic,
  PlayArrow,
  ExitToApp,
  Assessment,
  Psychology,
  Refresh,
} from '@mui/icons-material';
import AudioRecorder from '../AudioRecorder';
import FeedbackDisplay from '../FeedbackDisplay';
import ProgressChart from '../ProgressChart';
import PronunciationCoach from '../PronunciationCoach';
import PresentationSummarizer from '../PresentationSummarizer';
import axiosInstance from '../../api/axiosInstance';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Navbar';
import ModernLoader from '../ModernLoader';
import GlassCard from '../GlassCard';

const sampleTexts = [
  "Hello, how are you today?",
  "The weather is beautiful outside.",
  "I would like to practice my pronunciation.",
  "Technology is advancing rapidly.",
  "Learning languages opens new opportunities.",
];

const UserDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [targetText, setTargetText] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [recordHistory, setRecordHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    fetchRecordHistory();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axiosInstance.get('/user/dashboard');
      setDashboardData(response.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      setDashboardData({
        user: {
          id: currentUser.id || 'default',
          username: currentUser.username || 'User',
          email: currentUser.email || 'user@example.com',
          stats: {
            total_submissions: 0,
            average_score: 0,
            best_score: 0
          }
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRecordHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await axiosInstance.get('/user/submissions');
      setRecordHistory(response.data.submissions || []);
    } catch (err) {
      console.error('Failed to load record history:', err);
      setRecordHistory([]);
      setError('Failed to load history. Please try refreshing the page.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handlePracticeSubmit = async () => {
    if (!targetText.trim() || !audioFile) {
      setError('Please enter text and record audio.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('target_text', targetText.trim());
      formData.append('audio', audioFile);

      const response = await axiosInstance.post('/user/pronounce', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      setResult(response.data);
      setTargetText('');
      setAudioFile(null);
      fetchDashboardData();
      fetchRecordHistory();
    } catch (err) {
      setError('Failed to analyze pronunciation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10B981';
    if (score >= 80) return '#F59E0B';
    if (score >= 70) return '#EF4444';
    return '#6B7280';
  };

  if (loading) {
    return <ModernLoader message="Loading your dashboard..." />;
  }

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #fafbfc 0%, #f3f4f6 100%)',
      display: 'flex', 
      flexDirection: 'column' 
    }}>
      <Navbar />
      
      {/* Tabs Section */}
      <Box sx={{ 
        background: 'rgba(255, 255, 255, 0.95)', 
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(229, 231, 235, 0.8)' 
      }}>
        <Container maxWidth="lg">
          <Tabs 
            value={currentTab} 
            onChange={handleTabChange} 
            variant="scrollable"
            scrollButtons="auto"
            sx={{ 
              minHeight: 'auto',
              '& .MuiTabs-scrollButtons': {
                '&.Mui-disabled': { opacity: 0.3 }
              }
            }}
          >
            <Tab 
              icon={<Home />} 
              label="Home" 
              sx={{ 
                color: currentTab === 0 ? '#667eea' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                minWidth: { xs: 'auto', sm: 120 },
                '&.Mui-selected': { color: '#667eea' }
              }} 
            />
            <Tab 
              icon={<Mic />} 
              label="Practice" 
              sx={{ 
                color: currentTab === 1 ? '#667eea' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                minWidth: { xs: 'auto', sm: 120 },
                '&.Mui-selected': { color: '#667eea' }
              }} 
            />
            <Tab 
              icon={<GraphicEq />} 
              label="Records" 
              sx={{ 
                color: currentTab === 2 ? '#667eea' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                minWidth: { xs: 'auto', sm: 120 },
                '&.Mui-selected': { color: '#667eea' }
              }} 
            />
            <Tab 
              icon={<Assessment />} 
              label="Analysis" 
              sx={{ 
                color: currentTab === 3 ? '#667eea' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                minWidth: { xs: 'auto', sm: 120 },
                '&.Mui-selected': { color: '#667eea' }
              }} 
            />
            <Tab 
              icon={<Psychology />} 
              label="Coach" 
              sx={{ 
                color: currentTab === 4 ? '#667eea' : '#718096', 
                textTransform: 'none',
                minHeight: 'auto',
                minWidth: { xs: 'auto', sm: 120 },
                '&.Mui-selected': { color: '#667eea' }
              }} 
            />
          </Tabs>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 }, px: { xs: 2, md: 3 }, flex: 1 }}>
        {currentTab === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <GlassCard sx={{ mb: 4, background: 'rgba(255, 255, 255, 0.9)' }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                  <Avatar sx={{ 
                    width: 60, 
                    height: 60, 
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    fontSize: '1.5rem'
                  }}>
                    {dashboardData?.user?.username?.charAt(0)?.toUpperCase() || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600, color: '#2D3748', mb: 1 }}>
                      Welcome back, {dashboardData?.user?.username || 'User'}!
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#718096' }}>
                      {dashboardData?.user?.email || 'user@example.com'}
                    </Typography>
                  </Box>
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: '#EEF2FF', borderRadius: 1 }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#667eea' }}>
                        {dashboardData?.user?.stats?.practice_sessions || 0}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#718096' }}>
                        Practice Sessions
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: '#F0FDF4', borderRadius: 1 }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#10B981' }}>
                        {dashboardData?.user?.stats?.presentation_sessions || 0}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#718096' }}>
                        Presentations
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: '#FFFBEB', borderRadius: 1 }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#F59E0B' }}>
                        {Math.round(dashboardData?.user?.stats?.average_wpm || 0)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#718096' }}>
                        Avg WPM
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Box sx={{ textAlign: 'center', p: 1.5, bgcolor: '#FEF2F2', borderRadius: 1 }}>
                      <Typography variant="h5" sx={{ fontWeight: 700, color: '#EF4444' }}>
                        {Math.round(dashboardData?.user?.stats?.average_clarity || 0)}%
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#718096' }}>
                        Clarity Score
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </GlassCard>

            <GlassCard sx={{ background: 'rgba(255, 255, 255, 0.9)' }}>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: '#2D3748', mb: 3 }}>
                  Progress Overview
                </Typography>
                <ProgressChart recordHistory={recordHistory} />
              </CardContent>
            </GlassCard>
          </Grid>

          <Grid item xs={12} lg={4}>
            <GlassCard sx={{ background: 'rgba(255, 255, 255, 0.9)' }}>
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Typography variant="h5" sx={{ fontWeight: 600, color: '#2D3748' }}>
                    Recent Practice Sessions
                  </Typography>
                  <IconButton 
                    onClick={fetchRecordHistory}
                    disabled={historyLoading}
                    size="small"
                    sx={{ color: '#667eea' }}
                  >
                    <Refresh />
                  </IconButton>
                </Box>
                {historyLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : recordHistory.slice(0, 5).map((record, index) => (
                  <Box key={record.id || index} sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    py: 2,
                    borderBottom: '1px solid #E2E8F0'
                  }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" sx={{ fontWeight: 500, color: '#2D3748' }}>
                        {(record.target_text || 'No text').substring(0, 30)}...
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#718096' }}>
                        {record.timestamp ? formatDate(record.timestamp) : 'No date'}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${record.score || 0}%`}
                      size="small"
                      sx={{
                        bgcolor: getScoreColor(record.score || 0),
                        color: 'white',
                        fontWeight: 600
                      }}
                    />
                  </Box>
                ))}
                {!historyLoading && (
                  <Button 
                    variant="text" 
                    onClick={() => setCurrentTab(2)}
                    sx={{ mt: 2, color: '#667eea' }}
                  >
                    View All History
                  </Button>
                )}
              </CardContent>
            </GlassCard>
          </Grid>
        </Grid>
        )}

        {/* Practice Tab */}
        {currentTab === 1 && (
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1f2937', mb: 4 }}>
              Practice Pronunciation
            </Typography>
            
            <GlassCard sx={{ mb: 4, background: 'rgba(255, 255, 255, 0.9)' }}>
              <CardContent sx={{ p: 4 }}>
                <TextField
                  multiline
                  minRows={3}
                  fullWidth
                  value={targetText}
                  onChange={e => setTargetText(e.target.value)}
                  placeholder="Enter text to practice or select from suggestions below..."
                  sx={{ mb: 3 }}
                  label="Practice Sentence"
                />

                <Typography variant="subtitle2" sx={{ color: '#718096', mb: 2 }}>
                  Suggested Sentences:
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {sampleTexts.map((text, idx) => (
                    <Chip
                      key={idx}
                      label={text}
                      onClick={() => setTargetText(text)}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': { bgcolor: '#F7FAFC' }
                      }}
                      variant={targetText === text ? 'filled' : 'outlined'}
                      color={targetText === text ? 'primary' : 'default'}
                    />
                  ))}
                </Box>

                <AudioRecorder key="audio-recorder" onAudioReady={setAudioFile} />

                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Button
                    variant="contained"
                    size="large"
                    disabled={!targetText.trim() || !audioFile || submitting}
                    onClick={handlePracticeSubmit}
                    startIcon={submitting ? <CircularProgress size={20} /> : <PlayArrow />}
                    sx={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      px: 4,
                      py: 1.5,
                      fontSize: '1.1rem',
                      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.6)'
                      }
                    }}
                  >
                    {submitting ? 'Analyzing...' : 'Submit Practice'}
                  </Button>
                </Box>
              </CardContent>
            </GlassCard>
            
            {result && (
              <FeedbackDisplay 
                feedback={result} 
                previousAttempts={recordHistory}
              />
            )}
          </Box>
        )}

        {/* Records Tab */}
        {currentTab === 2 && (
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1f2937', mb: 4 }}>
              Recording History
            </Typography>
            
            <GlassCard sx={{ background: 'rgba(255, 255, 255, 0.9)' }}>
              <CardContent sx={{ p: 0 }}>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ bgcolor: '#F7FAFC' }}>
                        <TableCell sx={{ fontWeight: 600, color: '#2D3748' }}>Text</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#2D3748' }}>Score</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#2D3748' }}>Duration</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#2D3748' }}>Date</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recordHistory.map((record, index) => (
                        <TableRow key={record.id || index} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ 
                              maxWidth: 300,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {record.target_text || 'No text'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={`${record.score || 0}%`}
                              size="small"
                              sx={{
                                bgcolor: getScoreColor(record.score || 0),
                                color: 'white',
                                fontWeight: 600
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">
                              {record.duration || 0}s
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ color: '#718096' }}>
                              {record.timestamp ? formatDate(record.timestamp) : 'No date'}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                
                {recordHistory.length === 0 && (
                  <Box sx={{ textAlign: 'center', py: 8 }}>
                    <GraphicEq sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                    <Typography variant="h6" sx={{ color: '#718096', mb: 1 }}>
                      No recordings yet
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#A0AEC0' }}>
                      Start practicing to see your recording history here
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => setCurrentTab(1)}
                      sx={{ 
                        mt: 2, 
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                        '&:hover': {
                          background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                          boxShadow: '0 8px 25px rgba(102, 126, 234, 0.6)'
                        }
                      }}
                    >
                      Start Recording
                    </Button>
                  </Box>
                )}
              </CardContent>
            </GlassCard>
          </Box>
        )}

        {/* Coach Tab */}
        {currentTab === 4 && (
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1f2937', mb: 4 }}>
              Pronunciation Coach
            </Typography>
            <PronunciationCoach onExerciseSelect={setTargetText} />
          </Box>
        )}

        {/* Overall Analysis Tab */}
        {currentTab === 3 && (
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1f2937', mb: 4 }}>
              Overall Performance Analysis
            </Typography>
            
            {recordHistory.length > 0 ? (
              <Grid container spacing={4}>
                <Grid item xs={12}>
                  <Card>
                    <CardContent sx={{ p: 4 }}>
                      <Typography variant="h5" sx={{ fontWeight: 600, color: '#2D3748', mb: 3 }}>
                        Performance Overview
                      </Typography>
                      <Grid container spacing={3}>
                        <Grid item xs={12} sm={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{ fontWeight: 700, color: '#667eea' }}>
                              {recordHistory.length}
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#718096' }}>
                              Total Sessions
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{ fontWeight: 700, color: '#10B981' }}>
                              {Math.round(recordHistory.reduce((acc, r) => acc + r.score, 0) / recordHistory.length)}%
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#718096' }}>
                              Average Score
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{ fontWeight: 700, color: '#F59E0B' }}>
                              {Math.max(...recordHistory.map(r => r.score))}%
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#718096' }}>
                              Best Score
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="h3" sx={{ fontWeight: 700, color: '#EF4444' }}>
                              {Math.round(recordHistory.reduce((acc, r) => acc + r.duration, 0))}s
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#718096' }}>
                              Total Practice Time
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            ) : (
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 8 }}>
                  <Assessment sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                  <Typography variant="h6" sx={{ color: '#718096', mb: 1 }}>
                    No Practice Data Yet
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#A0AEC0', mb: 3 }}>
                    Start practicing to see your performance analysis
                  </Typography>
                  <Button
                    variant="contained"
                    onClick={() => setCurrentTab(1)}
                    sx={{ 
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)'
                      }
                    }}
                  >
                    Start Practicing
                  </Button>
                </CardContent>
              </Card>
            )}
          </Box>
        )}

        {error && currentTab === 1 && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}
      </Container>

      <Box sx={{ bgcolor: '#111827', py: 6 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body1" sx={{ color: '#9ca3af', fontWeight: 500 }}>
              © 2025 Presentation Assistant. Crafted with ❤️ for better presentations.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default UserDashboard;