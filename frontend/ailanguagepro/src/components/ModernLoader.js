import React from 'react';
import { Box, CircularProgress, Typography, keyframes } from '@mui/material';
import { AutoAwesome } from '@mui/icons-material';

const pulse = keyframes`
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
`;

const ModernLoader = ({ message = "Loading...", fullScreen = true }) => {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        ...(fullScreen && {
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }),
        py: 4,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress
          size={80}
          thickness={3}
          sx={{
            color: 'rgba(255, 255, 255, 0.3)',
            position: 'absolute',
          }}
        />
        <CircularProgress
          size={80}
          thickness={3}
          variant="determinate"
          value={75}
          sx={{
            color: 'white',
            animation: `${pulse} 2s ease-in-out infinite`,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            backdropFilter: 'blur(10px)',
            animation: `${float} 3s ease-in-out infinite`,
          }}
        >
          <AutoAwesome sx={{ color: 'white', fontSize: '1.5rem' }} />
        </Box>
      </Box>
      
      <Typography
        variant="h6"
        sx={{
          color: 'white',
          fontWeight: 600,
          textAlign: 'center',
          animation: `${pulse} 2s ease-in-out infinite`,
        }}
      >
        {message}
      </Typography>
      
      <Box
        sx={{
          display: 'flex',
          gap: 1,
          mt: 1,
        }}
      >
        {[0, 1, 2].map((index) => (
          <Box
            key={index}
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.6)',
              animation: `${pulse} 1.5s ease-in-out infinite`,
              animationDelay: `${index * 0.2}s`,
            }}
          />
        ))}
      </Box>
    </Box>
  );

  return content;
};

export default ModernLoader;