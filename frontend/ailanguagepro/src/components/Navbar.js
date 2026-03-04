import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
} from '@mui/material';
import {
  Dashboard,
  AdminPanelSettings,
  ExitToApp,
  Person,
  Mic,
  Slideshow,
  AutoAwesome,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ userRole = 'user' }) => {
  const [profileAnchorEl, setProfileAnchorEl] = useState(null);
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = userRole === 'admin' || user.role === 'admin';

  const handleProfileMenuOpen = (event) => {
    setProfileAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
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

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {/* Navigation Links */}
          <Button
            startIcon={<Dashboard />}
            onClick={() => handleNavigation('/dashboard')}
            sx={{ 
              color: '#667eea', 
              fontWeight: 600,
              px: 2,
              '&:hover': {
                backgroundColor: 'rgba(102, 126, 234, 0.08)'
              }
            }}
          >
            Dashboard
          </Button>
          
          <Button
            startIcon={<Mic />}
            onClick={() => handleNavigation('/practice')}
            sx={{ 
              color: '#667eea', 
              fontWeight: 600,
              px: 2,
              '&:hover': {
                backgroundColor: 'rgba(102, 126, 234, 0.08)'
              }
            }}
          >
            Practice
          </Button>
          
          <Button
            startIcon={<Slideshow />}
            onClick={() => handleNavigation('/presentation')}
            sx={{ 
              color: '#667eea', 
              fontWeight: 600,
              px: 2,
              '&:hover': {
                backgroundColor: 'rgba(102, 126, 234, 0.08)'
              }
            }}
          >
            Presentation
          </Button>
          
          {isAdmin && (
            <Button
              startIcon={<AdminPanelSettings />}
              onClick={() => handleNavigation('/admin')}
              sx={{ 
                color: '#667eea', 
                fontWeight: 600,
                px: 2,
                '&:hover': {
                  backgroundColor: 'rgba(102, 126, 234, 0.08)'
                }
              }}
            >
              Admin
            </Button>
          )}

          {/* Profile Menu */}
          <IconButton onClick={handleProfileMenuOpen} sx={{ p: 0 }}>
            <Avatar sx={{ 
              width: 36, 
              height: 36, 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontSize: '1rem',
              fontWeight: 600,
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
            }}>
              {user.username?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
          </IconButton>
          
          <Menu
            anchorEl={profileAnchorEl}
            open={Boolean(profileAnchorEl)}
            onClose={handleProfileMenuClose}
            PaperProps={{
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
              }
            }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {user.username || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ color: '#718096' }}>
                {user.email || 'user@example.com'}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={() => { handleNavigation('/profile'); handleProfileMenuClose(); }}>
              <Person sx={{ mr: 2, fontSize: 20 }} />
              Profile
            </MenuItem>
            <MenuItem onClick={() => { handleLogout(); handleProfileMenuClose(); }}>
              <ExitToApp sx={{ mr: 2, fontSize: 20 }} />
              Sign Out
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;