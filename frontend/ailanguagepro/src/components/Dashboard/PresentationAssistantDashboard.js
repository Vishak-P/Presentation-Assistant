import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Button,
  Chip,
  IconButton,
  Badge,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Switch,
  FormControlLabel,
  Menu,
  MenuItem,
  Alert,
  Fab,
  Tooltip
} from '@mui/material';
import {
  Mic,
  MicOff,
  PlayArrow,
  Pause,
  Stop,
  Upload,
  Assessment,
  TrendingUp,
  Speed,
  Notifications,
  Settings,
  History,
  School,
  FilePresent,
  AccessTime,
  RecordVoiceOver,
  Psychology,
  Lightbulb,
  NotificationsActive
} from '@mui/icons-material';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  ArcElement
} from 'chart.js';
import axiosInstance from '../../api/axiosInstance';
import Navbar from '../Navbar';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  ArcElement
);

const PresentationAssistantDashboard = () => {
  const [user, setUser] = useState({});
  const [sessions, setSessions] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState({});
  const [coachingTips, setCoachingTips] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [userRes, sessionsRes, analyticsRes] = await Promise.all([
        axiosInstance.get('/user/dashboard'),
        axiosInstance.get('/practice/sessions'),
        axiosInstance.get('/practice/analytics')
      ]);
      
      setUser(userRes.data.user);
      setSessions(sessionsRes.data.sessions || []);
      setAnalytics(analyticsRes.data.analytics || {});
      
      // Generate coaching tips based on analytics
      generateCoachingTips(analyticsRes.data.analytics);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    }
  };

  const generateCoachingTips = (data) => {
    const tips = [];
    if (data.average_filler_rate > 15) {
      tips.push({
        icon: <Psychology color="warning" />,
        title: "Reduce Filler Words",
        description: "Practice pausing silently instead of using 'um', 'uh', or 'like'",
        priority: "high"
      });
    }
    if (data.average_wpm < 120) {
      tips.push({
        icon: <Speed color="info" />,
        title: "Increase Speaking Pace",
        description: "Aim for 120-160 words per minute for better engagement",
        priority: "medium"
      });
    }
    if (data.total_sessions < 5) {
      tips.push({
        icon: <School color="primary" />,
        title: "Practice More Regularly",
        description: "Regular practice sessions will improve your confidence",
        priority: "low"
      });
    }
    setCoachingTips(tips);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setIsPaused(false);
    setCurrentSession({
      startTime: new Date(),
      duration: 0,
      fillerCount: 0,
      wpm: 0
    });
  };

  const handlePauseRecording = () => {
    setIsPaused(!isPaused);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    setIsPaused(false);
    setCurrentSession(null);
    fetchDashboardData(); // Refresh data
  };

  // Chart data
  const fillerTrendData = {
    labels: sessions.slice(-7).map((_, i) => `Session ${i + 1}`),
    datasets: [{
      label: 'Filler Words',
      data: sessions.slice(-7).map(s => s.metrics?.filler_count || 0),
      borderColor: '#EF4444',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      tension: 0.4
    }]
  };

  const performanceData = {
    labels: ['Excellent', 'Good', 'Needs Work'],
    datasets: [{
      data: [
        analytics.average_clarity > 80 ? 1 : 0,
        analytics.average_clarity > 60 ? 1 : 0,
        analytics.average_clarity < 60 ? 1 : 0
      ],
      backgroundColor: ['#10B981', '#F59E0B', '#EF4444']
    }]
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8FAFC' }}>
      <Navbar />
      
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Profile Section */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 3 }}>
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Avatar
                  sx={{ 
                    width: 80, 
                    height: 80, 
                    mx: 'auto', 
                    mb: 2,
                    bgcolor: '#6366F1',
                    fontSize: '2rem'
                  }}
                  aria-label="User profile picture"
                >
                  {user.username?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                  {user.username || 'User'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {user.email || 'user@example.com'}
                </Typography>
                <Chip 
                  label="Presentation Coach" 
                  color="primary" 
                  size="small"
                  sx={{ mb: 2 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" color="primary">
                      {analytics.total_sessions || 0}
                    </Typography>
                    <Typography variant="caption">Sessions</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" color="success.main">
                      {Math.round(analytics.average_clarity || 0)}%
                    </Typography>
                    <Typography variant="caption">Clarity</Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h6" color="warning.main">
                      {Math.round(analytics.average_wpm || 0)}
                    </Typography>
                    <Typography variant="caption">WPM</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Live Session Controls */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <RecordVoiceOver sx={{ mr: 1 }} />
                  Live Session
                </Typography>
                
                {currentSession && (
                  <Box sx={{ mb: 2, p: 2, bgcolor: '#F0FDF4', borderRadius: 1 }}>
                    <Typography variant="body2">
                      Duration: {Math.floor((new Date() - currentSession.startTime) / 1000)}s
                    </Typography>
                    <Typography variant="body2">
                      Status: {isPaused ? 'Paused' : 'Recording'}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                  {!isRecording ? (
                    <Tooltip title="Start recording session">
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<PlayArrow />}
                        onClick={handleStartRecording}
                        aria-label="Start recording session"
                      >
                        Start
                      </Button>
                    </Tooltip>
                  ) : (
                    <>
                      <Tooltip title={isPaused ? "Resume recording" : "Pause recording"}>
                        <Button
                          variant="outlined"
                          color="warning"
                          startIcon={isPaused ? <PlayArrow /> : <Pause />}
                          onClick={handlePauseRecording}
                          aria-label={isPaused ? "Resume recording" : "Pause recording"}
                        >
                          {isPaused ? 'Resume' : 'Pause'}
                        </Button>
                      </Tooltip>
                      <Tooltip title="Stop recording session">
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<Stop />}
                          onClick={handleStopRecording}
                          aria-label="Stop recording session"
                        >
                          Stop
                        </Button>
                      </Tooltip>
                    </>
                  )}
                </Box>
              </CardContent>
            </Card>

            {/* Coaching Tips */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <Lightbulb sx={{ mr: 1 }} />
                  Coaching Tips
                </Typography>
                <List dense>
                  {coachingTips.map((tip, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {tip.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={tip.title}
                        secondary={tip.description}
                        primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }}
                        secondaryTypographyProps={{ fontSize: '0.8rem' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Recent Sessions Overview */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                  <History sx={{ mr: 1 }} />
                  Recent Sessions
                </Typography>
                <Grid container spacing={2}>
                  {sessions.slice(0, 3).map((session, index) => (
                    <Grid item xs={12} sm={4} key={index}>
                      <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="body2" fontWeight={500}>
                            {new Date(session.timestamp).toLocaleDateString()}
                          </Typography>
                          <Chip 
                            label={session.session_type} 
                            size="small" 
                            color={session.session_type === 'practice' ? 'primary' : 'secondary'}
                          />
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <AccessTime sx={{ fontSize: 14, mr: 0.5 }} />
                          {Math.round(session.duration || 0)}s
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Chip 
                            label={`${session.metrics?.filler_count || 0} fillers`}
                            size="small"
                            color={session.metrics?.filler_count > 5 ? 'error' : 'success'}
                          />
                          <Chip 
                            label={`${Math.round(session.metrics?.words_per_minute || 0)} WPM`}
                            size="small"
                            color="info"
                          />
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>

            {/* Performance Charts */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} md={8}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Filler Word Trends
                    </Typography>
                    <Box sx={{ height: 200 }}>
                      <Line 
                        data={fillerTrendData} 
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: { legend: { display: false } }
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={4}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>
                      Performance
                    </Typography>
                    <Box sx={{ height: 200, display: 'flex', justifyContent: 'center' }}>
                      <Doughnut 
                        data={performanceData}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: { legend: { position: 'bottom' } }
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Presentation Management */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                    <FilePresent sx={{ mr: 1 }} />
                    Presentations
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<Upload />}
                    size="small"
                    aria-label="Upload new presentation"
                  >
                    Upload
                  </Button>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                        Q4 Sales Presentation
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                        15 slides • Uploaded 2 days ago
                      </Typography>
                      <LinearProgress variant="determinate" value={85} sx={{ mb: 1 }} />
                      <Typography variant="caption">85% practice completion</Typography>
                    </Card>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="body2" fontWeight={500} sx={{ mb: 1 }}>
                        Product Launch Demo
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                        8 slides • Uploaded 1 week ago
                      </Typography>
                      <LinearProgress variant="determinate" value={60} sx={{ mb: 1 }} />
                      <Typography variant="caption">60% practice completion</Typography>
                    </Card>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Quick Actions
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Assessment />}
                      sx={{ py: 1.5 }}
                      aria-label="View detailed analytics"
                    >
                      Analytics
                    </Button>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<School />}
                      sx={{ py: 1.5 }}
                      aria-label="Start practice session"
                    >
                      Practice
                    </Button>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<History />}
                      sx={{ py: 1.5 }}
                      aria-label="View session history"
                    >
                      History
                    </Button>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<Settings />}
                      sx={{ py: 1.5 }}
                      onClick={() => setSettingsOpen(true)}
                      aria-label="Open settings"
                    >
                      Settings
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Floating Action Button for Notifications */}
        <Fab
          color="primary"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          aria-label="View notifications"
        >
          <Badge badgeContent={notifications.length} color="error">
            <NotificationsActive />
          </Badge>
        </Fab>

        {/* Notifications */}
        {notifications.length > 0 && (
          <Alert 
            severity="info" 
            sx={{ position: 'fixed', top: 80, right: 16, maxWidth: 300, zIndex: 1000 }}
            onClose={() => setNotifications([])}
          >
            You have {notifications.length} new notification(s)
          </Alert>
        )}
      </Box>
    </Box>
  );
};

export default PresentationAssistantDashboard;