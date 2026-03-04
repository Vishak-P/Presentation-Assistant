import React from 'react';
import { Button } from '@mui/material';

const ModernButton = ({ 
  children, 
  variant = 'contained', 
  color = 'primary',
  size = 'medium',
  gradient = true,
  glow = false,
  sx = {},
  ...props 
}) => {
  const getButtonStyles = () => {
    const baseStyles = {
      borderRadius: 3,
      fontWeight: 600,
      textTransform: 'none',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      overflow: 'hidden',
      '&::before': gradient && variant === 'contained' ? {
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-100%',
        width: '100%',
        height: '100%',
        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
        transition: 'left 0.5s',
      } : {},
      '&:hover::before': gradient && variant === 'contained' ? {
        left: '100%',
      } : {},
      '&:hover': {
        transform: 'translateY(-2px)',
        ...(glow && {
          boxShadow: '0 8px 25px rgba(102, 126, 234, 0.6)',
        }),
      },
    };

    if (variant === 'contained' && gradient) {
      return {
        ...baseStyles,
        background: color === 'primary' 
          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          : color === 'secondary'
          ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
          : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
        '&:hover': {
          ...baseStyles['&:hover'],
          background: color === 'primary'
            ? 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)'
            : color === 'secondary'
            ? 'linear-gradient(135deg, #ec4899 0%, #ef4444 100%)'
            : 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
        },
      };
    }

    return baseStyles;
  };

  return (
    <Button
      variant={variant}
      color={color}
      size={size}
      sx={{
        ...getButtonStyles(),
        ...sx,
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default ModernButton;