import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ProgressChart = ({ recordHistory }) => {
  if (!recordHistory || recordHistory.length === 0) {
    return (
      <div style={{ 
        height: 300, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        color: '#718096'
      }}>
        No practice data available yet
      </div>
    );
  }

  // Sort records by timestamp and take last 10 for better visualization
  const sortedRecords = [...recordHistory]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .slice(-10);

  const labels = sortedRecords.map((_, index) => `Session ${index + 1}`);
  const scores = sortedRecords.map(record => record.score);

  const data = {
    labels,
    datasets: [
      {
        label: 'Pronunciation Score',
        data: scores,
        borderColor: '#FF8C00',
        backgroundColor: 'rgba(255, 140, 0, 0.1)',
        borderWidth: 3,
        pointBackgroundColor: '#FF8C00',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: true,
        tension: 0.4
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#2D3748',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#FF8C00',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: function(context) {
            return `Score: ${context.parsed.y}%`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#718096',
          font: {
            size: 12
          }
        }
      },
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: '#E2E8F0',
          borderDash: [2, 2]
        },
        ticks: {
          color: '#718096',
          font: {
            size: 12
          },
          callback: function(value) {
            return value + '%';
          }
        }
      }
    },
    elements: {
      point: {
        hoverBackgroundColor: '#FF8C00'
      }
    }
  };

  return (
    <div style={{ height: 300, width: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default ProgressChart;