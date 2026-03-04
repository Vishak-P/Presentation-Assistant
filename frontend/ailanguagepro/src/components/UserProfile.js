import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  CircularProgress,
  Avatar,
  LinearProgress
} from '@mui/material';
import {
  Assessment,
  RecordVoiceOver,
  TrendingUp,
  Speed,
  Person
} from '@mui/icons-material';
import axiosInstance from '../api/axiosInstance';
import Navbar from './Navbar';

const UserProfile = () => {
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [userInfo, setUserInfo] = useState({});

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const [sessionsRes, analyticsRes, dashboardRes] = await Promise.all([
        axiosInstance.get('/practice/sessions'),
        axiosInstance.get('/practice/analytics'),
        axiosInstance.get('/user/dashboard')
      ]);
      
      setSessions(sessionsRes.data.sessions || []);
      setAnalytics(analyticsRes.data.analytics || {});
      setUserInfo(dashboardRes.data.user || {});
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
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

  const StatCard = ({ title, value, icon, color = "primary" }) => (
    <Card>
      <CardContent sx={{ textAlign: 'center', p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
          {icon}
        </Box>
        <Typography variant="h5" sx={{ fontWeight: 700, color: color, mb: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA' }}>
      <Navbar />
      
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: '#2D3748' }}>
          User Profile & Analytics
        </Typography>

        {/* User Info Card */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Avatar sx={{ width: 60, height: 60, bgcolor: '#6366F1', fontSize: '1.5rem' }}>
                {userInfo.username?.charAt(0)?.toUpperCase() || 'U'}
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 600, color: '#2D3748' }}>
                  {userInfo.username || 'User'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {userInfo.email || 'user@example.com'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Member since: {userInfo.created_at ? new Date(userInfo.created_at).toLocaleDateString() : 'Unknown'}
                </Typography>
              </Box>
            </Box>
            
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}>
                <StatCard
                  title="Total Sessions"
                  value={analytics.total_sessions || 0}
                  icon={<Assessment color="primary" />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <StatCard
                  title="Practice Sessions"
                  value={analytics.practice_sessions || 0}
                  icon={<RecordVoiceOver color="success" />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <StatCard
                  title="Presentations"
                  value={analytics.presentation_sessions || 0}
                  icon={<Person color="secondary" />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <StatCard
                  title="Avg WPM"
                  value={Math.round(analytics.average_wpm || 0)}
                  icon={<Speed color="warning" />}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Performance Metrics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Clarity Score</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={analytics.average_clarity || 0} 
                      sx={{ flex: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {Math.round(analytics.average_clarity || 0)}%
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Filler Rate</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.min(analytics.average_filler_rate || 0, 100)} 
                      color="warning"
                      sx={{ flex: 1, height: 8, borderRadius: 4 }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {Math.round(analytics.average_filler_rate || 0)}%
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Total Practice Time</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: '#6366F1' }}>
                    {Math.round((analytics.total_duration || 0) / 60)}m
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box>
                  <Typography variant="body2" color="text.secondary">Improvement Rate</Typography>
                  <Typography variant="h6" sx={{ 
                    fontWeight: 600, 
                    color: (analytics.improvement_rate || 0) >= 0 ? '#10B981' : '#EF4444' 
                  }}>
                    {analytics.improvement_rate >= 0 ? '+' : ''}{analytics.improvement_rate || 0}%
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Session History */}
        <Card>
          <CardContent sx={{ p: 0 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, pt: 2 }}>
              <Tabs value={currentTab} onChange={(e, v) => setCurrentTab(v)}>
                <Tab label="All Sessions" />
                <Tab label="Practice Only" />
                <Tab label="Presentations Only" />
              </Tabs>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F7FAFC' }}>
                    <TableCell>Type</TableCell>
                    <TableCell>Content</TableCell>
                    <TableCell>Score</TableCell>
                    <TableCell>WPM</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sessions
                    .filter(session => {
                      if (currentTab === 1) return session.session_type === 'practice';
                      if (currentTab === 2) return session.session_type === 'presentation';
                      return true;
                    })
                    .map((session, index) => (
                      <TableRow key={session.id || index} hover>
                        <TableCell>
                          <Chip
                            label={session.session_type}
                            size="small"
                            color={session.session_type === 'practice' ? 'primary' : 'secondary'}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ 
                            maxWidth: 200,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {session.content?.target_text || 'No content'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${Math.round(session.metrics?.clarity_score || 0)}%`}
                            size="small"
                            sx={{
                              bgcolor: getScoreColor(session.metrics?.clarity_score || 0),
                              color: 'white',
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {Math.round(session.metrics?.words_per_minute || 0)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {Math.round(session.duration || 0)}s
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(session.timestamp)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
            
            {sessions.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Assessment sx={{ fontSize: 64, color: '#E2E8F0', mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  No sessions found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Start practicing to see your session history here
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default UserProfile;