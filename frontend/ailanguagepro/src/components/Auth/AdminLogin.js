import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Box,
  Link,
  CircularProgress,
  Container,
  Divider,
} from '@mui/material';
import { AdminPanelSettings, ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axiosInstance.post('/auth/login', formData);

      if (response.data.user.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('user', JSON.stringify(response.data.user));

      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FAFBFC', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ 
        bgcolor: 'white', 
        borderBottom: '1px solid #E5E7EB',
        py: 2
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/')}
              sx={{ 
                color: '#6B7280',
                textTransform: 'none',
                fontWeight: 500
              }}
            >
              Back to Home
            </Button>
            <Typography variant="h6" sx={{ 
              fontWeight: 700, 
              color: '#1F2937',
              ml: 'auto'
            }}>
              Presentation Assistant
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Admin Login Form */}
      <Container maxWidth="sm" sx={{ py: 8, flex: 1 }}>
        <Paper sx={{ 
          p: 6, 
          borderRadius: 3,
          border: '1px solid #E5E7EB',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          position: 'relative'
        }}>
          {/* Admin Badge */}
          <Box sx={{ 
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            px: 3,
            py: 1,
            borderRadius: 2,
            fontSize: '0.875rem',
            fontWeight: 600
          }}>
            ADMIN ACCESS
          </Box>

          <Box sx={{ textAlign: 'center', mb: 4, mt: 2 }}>
            <Box sx={{
              display: 'inline-flex',
              p: 3,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              mb: 2
            }}>
              <AdminPanelSettings sx={{ fontSize: 40, color: 'white' }} />
            </Box>
            <Typography variant="h4" sx={{ 
              fontWeight: 700,
              color: '#1F2937',
              mb: 1
            }}>
              Administrator Login
            </Typography>
            <Typography variant="body1" sx={{ 
              color: '#6B7280',
              fontSize: '1.1rem'
            }}>
              Restricted access - Admin credentials required
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ 
              mb: 3, 
              borderRadius: 2,
              border: '1px solid #FCA5A5'
            }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 600, 
                color: '#374151',
                mb: 1
              }}>
                Admin Email Address
              </Typography>
              <TextField
                fullWidth
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter admin email"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    bgcolor: '#F9FAFB',
                    '& fieldset': { 
                      borderColor: '#D1D5DB',
                      borderWidth: 1
                    },
                    '&:hover fieldset': { 
                      borderColor: '#667eea'
                    },
                    '&.Mui-focused fieldset': { 
                      borderColor: '#667eea',
                      borderWidth: 2
                    },
                  },
                }}
              />
            </Box>

            <Box sx={{ mb: 4 }}>
              <Typography variant="body2" sx={{ 
                fontWeight: 600, 
                color: '#374151',
                mb: 1
              }}>
                Admin Password
              </Typography>
              <TextField
                fullWidth
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter admin password"
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    bgcolor: '#F9FAFB',
                    '& fieldset': { 
                      borderColor: '#D1D5DB',
                      borderWidth: 1
                    },
                    '&:hover fieldset': { 
                      borderColor: '#667eea'
                    },
                    '&.Mui-focused fieldset': { 
                      borderColor: '#667eea',
                      borderWidth: 2
                    },
                  },
                }}
              />
            </Box>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                mb: 3,
                '&:hover': { 
                  background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  transform: 'translateY(-1px)',
                  boxShadow: '0 10px 25px rgba(102, 126, 234, 0.3)'
                },
                '&:disabled': { 
                  bgcolor: '#D1D5DB',
                  color: '#9CA3AF'
                },
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Access Admin Dashboard'}
            </Button>
          </form>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ 
              color: '#6B7280',
              mb: 2
            }}>
              Not an administrator?
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/')}
              sx={{
                borderColor: '#D1D5DB',
                color: '#374151',
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                textTransform: 'none',
                '&:hover': {
                  borderColor: '#6B7280',
                  color: '#6B7280',
                  bgcolor: 'rgba(107, 114, 128, 0.05)'
                }
              }}
            >
              Return to Main Page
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

export default AdminLogin;