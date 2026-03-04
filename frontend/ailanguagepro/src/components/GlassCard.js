import React from 'react';
import { Card, CardContent } from '@mui/material';

const GlassCard = ({ 
  children, 
  sx = {}, 
  elevation = 0,
  hover = true,
  ...props 
}) => {
  return (
    <Card
      elevation={elevation}
      sx={{
        background: 'rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.3)',
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        ...(hover && {
          '&:hover': {
            transform: 'translateY(-8px)',
            background: 'rgba(255, 255, 255, 0.35)',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)',
          },
        }),
        ...sx,
      }}
      {...props}
    >
      {children}
    </Card>
  );
};

export default GlassCard;