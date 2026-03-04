import React from 'react';
import {
  Typography,
  Button,
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Stack,
} from '@mui/material';
import {
  Mic,
  Assessment,
  TrendingUp,
  School,
  PlayArrow,
  Psychology,
  AutoAwesome,
  Speed,
  Analytics,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import GradientBackground from './GradientBackground';
import GlassCard from './GlassCard';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh' }}>
      {/* Header */}
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ 
              width: 40, 
              height: 40, 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
            }}>
              <AutoAwesome sx={{ color: 'white', fontSize: '1.5rem' }} />
            </Box>
            <Typography variant="h6" sx={{ color: '#1f2937', fontWeight: 700, fontSize: '1.3rem' }}>
              Presentation Assistant
            </Typography>
          </Box>
          
          <Stack direction="row" spacing={2}>
            <Button 
              variant="text" 
              onClick={() => navigate('/admin-login')}
              sx={{ 
                color: '#667eea',
                fontWeight: 600,
                px: 2
              }}
            >
              Admin Access
            </Button>
            <Button 
              variant="outlined" 
              onClick={() => navigate('/login')}
              sx={{ 
                borderRadius: 3,
                px: 3
              }}
            >
              Sign In
            </Button>
            <Button 
              variant="contained" 
              onClick={() => navigate('/register')}
              sx={{ 
                borderRadius: 3,
                px: 3
              }}
            >
              Get Started
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <GradientBackground>
        <Container maxWidth="lg" sx={{ py: 12 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography 
              variant="h1" 
              sx={{ 
                fontWeight: 800, 
                color: 'white', 
                mb: 3,
                fontSize: { xs: '3rem', md: '4.5rem' },
                textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                lineHeight: 1.1,
                animation: 'fadeInUp 0.8s ease-out'
              }}
            >
              Master Your
              <Box component="span" sx={{ 
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'block'
              }}>
                Presentations
              </Box>
            </Typography>
            
            <Typography 
              variant="h5" 
              sx={{ 
                color: 'rgba(255, 255, 255, 0.9)', 
                mb: 5, 
                lineHeight: 1.6,
                fontSize: '1.4rem',
                fontWeight: 400,
                textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                animation: 'fadeInUp 1s ease-out 0.2s both'
              }}
            >
              AI-powered presentation assistant that transforms how you deliver compelling presentations. 
              Get real-time feedback on filler words, pacing, and clarity with advanced neural networks.
            </Typography>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrow />}
              onClick={() => navigate('/register')}
              sx={{
                px: 5,
                py: 2,
                fontSize: '1.2rem',
                borderRadius: 6,
                background: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: 'white',
                fontWeight: 700,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                animation: 'fadeInUp 1.2s ease-out 0.4s both',
                '&:hover': {
                  background: 'rgba(255, 255, 255, 0.3)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)'
                }
              }}
            >
              Begin Your Journey
            </Button>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <GlassCard sx={{ p: 4, animation: 'fadeInUp 1.4s ease-out 0.6s both' }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Box sx={{
                  width: 100,
                  height: 100,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 3,
                  boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: -2,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    borderRadius: '26px',
                    zIndex: -1,
                    opacity: 0.7
                  }
                }}>
                  <Mic sx={{ fontSize: 48, color: 'white' }} />
                </Box>
                <Typography variant="h5" sx={{ color: 'white', fontWeight: 700, mb: 1 }}>
                  Try It Now
                </Typography>
                <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 3 }}>
                  Practice your presentation and get instant AI feedback with our advanced neural networks
                </Typography>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<Mic />}
                  onClick={() => navigate('/register')}
                  sx={{
                    py: 2.5,
                    fontSize: '1.1rem',
                    borderRadius: 3,
                    background: 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    fontWeight: 600,
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.3)'
                    }
                  }}
                >
                  Start Free Trial
                </Button>
              </Box>
            </GlassCard>
          </Grid>
        </Grid>
        </Container>
      </GradientBackground>

      {/* Features Section */}
      <Box sx={{ bgcolor: '#fafbfc', py: 12, position: 'relative' }}>
        <Container maxWidth="lg">
          <Typography 
            variant="h2" 
            sx={{ 
              textAlign: 'center', 
              fontWeight: 800, 
              color: '#1f2937', 
              mb: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              animation: 'fadeInUp 0.8s ease-out'
            }}
          >
            Why Choose Presentation Assistant?
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              textAlign: 'center', 
              color: '#6b7280', 
              mb: 8,
              maxWidth: '600px',
              mx: 'auto',
              animation: 'fadeInUp 1s ease-out 0.2s both'
            }}
          >
            Powered by cutting-edge AI technology to transform your presentation skills
          </Typography>
          
          <Grid container spacing={4}>
            <Grid item xs={12} md={3}>
              <Card sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'fadeInUp 1s ease-out 0.4s both',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 80,
                    height: 80,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)'
                  }}>
                    <Analytics sx={{ fontSize: 36, color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937', mb: 2 }}>
                    Real-time Speech Analysis
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#6b7280', lineHeight: 1.7 }}>
                    Advanced AI analyzes your speech patterns, detects filler words, 
                    and provides instant feedback on pacing and clarity.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Card sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'fadeInUp 1.2s ease-out 0.6s both',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 80,
                    height: 80,
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 32px rgba(240, 147, 251, 0.3)'
                  }}>
                    <Psychology sx={{ fontSize: 36, color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937', mb: 2 }}>
                    PowerPoint Integration
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#6b7280', lineHeight: 1.7 }}>
                    Upload your presentations for contextual feedback. AI processes 
                    slide content to provide relevant coaching during practice.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Card sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'fadeInUp 1.4s ease-out 0.8s both',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 80,
                    height: 80,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 32px rgba(79, 172, 254, 0.3)'
                  }}>
                    <Speed sx={{ fontSize: 36, color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937', mb: 2 }}>
                    Filler Word Detection
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#6b7280', lineHeight: 1.7 }}>
                    BiLSTM neural network identifies hesitation markers like "um", "uh", 
                    and "like" to help you speak more confidently.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <Card sx={{ 
                height: '100%', 
                textAlign: 'center', 
                p: 4,
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: 'fadeInUp 1.6s ease-out 1s both',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                }
              }}>
                <CardContent>
                  <Box sx={{
                    width: 80,
                    height: 80,
                    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                    boxShadow: '0 8px 32px rgba(250, 112, 154, 0.3)'
                  }}>
                    <TrendingUp sx={{ fontSize: 36, color: 'white' }} />
                  </Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#1f2937', mb: 2 }}>
                    Progress Analytics
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#6b7280', lineHeight: 1.7 }}>
                    Comprehensive analytics track your speaking metrics, fluency scores, 
                    and improvement trends over time.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <GradientBackground variant="dark">
        <Box sx={{ py: 12 }}>
          <Container maxWidth="md">
            <Box sx={{ textAlign: 'center' }}>
              <Typography 
                variant="h2" 
                sx={{ 
                  color: 'white', 
                  fontWeight: 800, 
                  mb: 3,
                  textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                  animation: 'fadeInUp 0.8s ease-out'
                }}
              >
                Ready to Master Your Presentations?
              </Typography>
              <Typography 
                variant="h5" 
                sx={{ 
                  color: 'rgba(255, 255, 255, 0.8)', 
                  mb: 5,
                  lineHeight: 1.6,
                  fontWeight: 400,
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                  animation: 'fadeInUp 1s ease-out 0.2s both'
                }}
              >
                Join thousands of professionals who have enhanced their presentation skills with AI-powered coaching.
              </Typography>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/register')}
                sx={{
                  px: 6,
                  py: 2.5,
                  fontSize: '1.3rem',
                  borderRadius: 6,
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  fontWeight: 700,
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                  animation: 'fadeInUp 1.2s ease-out 0.4s both',
                  '&:hover': {
                    background: 'rgba(255, 255, 255, 0.3)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)'
                  }
                }}
              >
                Start Your Journey
              </Button>
            </Box>
          </Container>
        </Box>
      </GradientBackground>

      {/* Footer */}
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

export default LandingPage;