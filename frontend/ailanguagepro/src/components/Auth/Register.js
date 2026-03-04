import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Container,
  AppBar,
  Toolbar,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      console.log('[DEBUG] Starting registration with data:', {
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        role: formData.role,
      });

      const registerRes = await axiosInstance.post('/auth/register', {
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
      });

      console.log('[DEBUG] Registration successful:', registerRes.data);

      const loginRes = await axiosInstance.post('/auth/login', {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      console.log('[DEBUG] Login successful:', loginRes.data);

      const { access_token, user } = loginRes.data;
      
      if (!access_token || !user) {
        console.error('[ERROR] Missing access_token or user in login response');
        setError('Authentication response incomplete');
        setLoading(false);
        return;
      }

      localStorage.setItem('access_token', access_token);
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify(user));

      console.log('[DEBUG] User stored in localStorage:', user);

      if (user.role === 'admin') {
        console.log('[DEBUG] Redirecting to admin dashboard');
        navigate('/admin');
      } else {
        console.log('[DEBUG] Redirecting to user dashboard');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('[ERROR] Registration/Login error:', err);
      console.error('[ERROR] Error response:', err.response?.data);
      const errorMessage = err.response?.data?.error || err.message || 'Registration failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar position="static" sx={{ bgcolor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <Toolbar>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/')}
            sx={{ color: '#718096', textTransform: 'none' }}
          >
            Back to Home
          </Button>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
            <Box sx={{ 
              width: 32, 
              height: 32, 
              bgcolor: '#FF8C00', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Typography sx={{ color: 'white', fontWeight: 'bold', fontSize: '1.2rem' }}>
                S
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ color: '#2D3748', fontWeight: 600 }}>
              Presentation Assistant
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Register Form */}
      <Container maxWidth="sm" sx={{ py: 6, flex: 1 }}>
        <Paper sx={{ 
          p: 6, 
          borderRadius: 3,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: '1px solid #E2E8F0'
        }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{ 
              width: 64, 
              height: 64, 
              bgcolor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            }}>
              <Typography sx={{ color: 'white', fontWeight: 'bold', fontSize: '1.8rem' }}>
                PA
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ 
              fontWeight: 700,
              color: '#1A202C',
              mb: 1,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Create Your Account
            </Typography>
            <Typography variant="body1" sx={{ 
              color: '#64748B',
              fontSize: '1.1rem'
            }}>
              Start your journey to presentation mastery
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 500, 
                color: '#2D3748',
                mb: 1
              }}>
                Username
              </Typography>
              <TextField
                fullWidth
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: '#F8FAFC',
                    '& fieldset': { borderColor: '#E2E8F0' },
                    '&:hover fieldset': { borderColor: '#CBD5E0' },
                    '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: 2 },
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 500, 
                color: '#2D3748',
                mb: 1
              }}>
                Email Address
              </Typography>
              <TextField
                fullWidth
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: '#F8FAFC',
                    '& fieldset': { borderColor: '#E2E8F0' },
                    '&:hover fieldset': { borderColor: '#CBD5E0' },
                    '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: 2 },
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 500, 
                color: '#2D3748',
                mb: 1
              }}>
                Password
              </Typography>
              <TextField
                fullWidth
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password (min. 6 characters)"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: '#F8FAFC',
                    '& fieldset': { borderColor: '#E2E8F0' },
                    '&:hover fieldset': { borderColor: '#CBD5E0' },
                    '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: 2 },
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 500, 
                color: '#2D3748',
                mb: 1
              }}>
                Confirm Password
              </Typography>
              <TextField
                fullWidth
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    bgcolor: '#F8FAFC',
                    '& fieldset': { borderColor: '#E2E8F0' },
                    '&:hover fieldset': { borderColor: '#CBD5E0' },
                    '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: 2 },
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 500, 
                color: '#2D3748',
                mb: 1
              }}>
                Account Type
              </Typography>
              <FormControl fullWidth>
                <Select 
                  name="role" 
                  value={formData.role} 
                  onChange={handleChange}
                  sx={{
                    borderRadius: 3,
                    bgcolor: '#F8FAFC',
                    '& fieldset': { borderColor: '#E2E8F0' },
                    '&:hover fieldset': { borderColor: '#CBD5E0' },
                    '&.Mui-focused fieldset': { borderColor: '#667eea', borderWidth: 2 },
                  }}
                >
                  <MenuItem value="user">Student Account</MenuItem>
                  <MenuItem value="admin">Administrator Account</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                py: 1.8,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 3,
                textTransform: 'none',
                mb: 3,
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
                '&:hover': { 
                  background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)'
                },
                '&:disabled': { bgcolor: '#CBD5E0', boxShadow: 'none' },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
            </Button>
          </form>

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#718096', mb: 2 }}>
              Already have an account?
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/login')}
              sx={{
                borderColor: '#E2E8F0',
                color: '#2D3748',
                py: 1.5,
                fontSize: '1rem',
                fontWeight: 500,
                borderRadius: 2,
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#667eea',
                  color: '#667eea',
                  bgcolor: '#F1F5F9'
                }
              }}
            >
              Sign In Instead
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* Footer */}
      <Box sx={{ bgcolor: '#1A202C', py: 4 }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#718096' }}>
              © 2025 Presentation Assistant. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Register;