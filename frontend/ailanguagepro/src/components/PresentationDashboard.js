import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  TrendingUp,
  Speed,
  RecordVoiceOver,
  Assessment
} from '@mui/icons-material';
import axios from 'axios';
import Navbar from './Navbar';
import AnalyticsChart from './AnalyticsChart';


const PresentationDashboard = () => {
  const [userProgress, setUserProgress] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    fetchUserProgress();
  }, []);

  const fetchUserProgress = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      const response = await axios.get(
        'http://localhost:5000/practice/analytics',
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      setUserProgress(response.data.analytics);
      setProgressData(response.data.progress_data || []);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
      setUserProgress({
        total_sessions: 0,
        practice_sessions: 0,
        presentation_sessions: 0,
        total_fillers: 0,
        average_wpm: 0,
        total_duration: 0,
        average_clarity: 0,
        improvement_rate: 0
      });
    } finally {
      setLoading(false);
    }
  };
  
  const saveSessionToProfile = async (sessionData) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      await axios.post(
        'http://localhost:5000/profile/save-session',
        sessionData,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      console.log('Session saved to profile');
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };



  const MetricCard = ({ title, value, icon, color = "primary" }) => (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon}
          <Typography variant="h6" color={color}>
            {value}
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA' }}>
      <Navbar />
      <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard Overview
      </Typography>
      


      {/* Dashboard Statistics */}
      {userProgress ? (
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Practice Sessions"
              value={userProgress.practice_sessions}
              icon={<Assessment color="primary" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Presentations"
              value={userProgress.presentation_sessions}
              icon={<RecordVoiceOver color="secondary" />}
              color="secondary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Total Filler Words"
              value={userProgress.total_fillers}
              icon={<TrendingUp color="warning" />}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <MetricCard
              title="Average WPM"
              value={Math.round(userProgress.average_wpm)}
              icon={<Speed color="success" />}
              color="success"
            />
          </Grid>
        </Grid>
      ) : (
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No practice data yet. Start practicing to see your progress!
          </Typography>
        </Paper>
      )}

      {/* Performance Summary & Analytics */}
      {userProgress && userProgress.total_sessions > 0 && (
        <>
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Performance Summary
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <MetricCard
                  title="Total Speaking Time"
                  value={`${Math.round(userProgress.total_duration / 60)}m`}
                  icon={<Assessment color="info" />}
                  color="info"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <MetricCard
                  title="Average Clarity Score"
                  value={`${Math.round(userProgress.average_clarity)}%`}
                  icon={<TrendingUp color="success" />}
                  color="success"
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <MetricCard
                  title="Improvement Rate"
                  value={`${userProgress.improvement_rate}%`}
                  icon={<Speed color="primary" />}
                  color="primary"
                />
              </Grid>
            </Grid>
          </Paper>
          
          <Paper elevation={3} sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Progress Analytics
            </Typography>
            <AnalyticsChart progressData={progressData} />
          </Paper>
        </>
      )}
      </Box>
    </Box>
  );
};

export default PresentationDashboard;