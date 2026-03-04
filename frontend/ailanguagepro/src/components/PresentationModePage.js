import React from 'react';
import { Box } from '@mui/material';
import Navbar from './Navbar';
import PresentationMode from './PresentationMode';

const PresentationModePage = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA' }}>
      <Navbar />
      <Box sx={{ p: 3 }}>
        <PresentationMode />
      </Box>
    </Box>
  );
};

export default PresentationModePage;