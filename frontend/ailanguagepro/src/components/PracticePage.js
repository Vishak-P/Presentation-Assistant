import React from 'react';
import { Box } from '@mui/material';
import Navbar from './Navbar';
import PracticeMode from './PracticeMode';

const PracticePage = () => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#F8F9FA' }}>
      <Navbar />
      <Box sx={{ p: 3 }}>
        <PracticeMode />
      </Box>
    </Box>
  );
};

export default PracticePage;