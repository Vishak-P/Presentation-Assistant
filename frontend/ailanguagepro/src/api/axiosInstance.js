import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000',  
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  console.log('[AXIOS] Request to:', config.baseURL + config.url);
  return config;
}, (error) => {
  console.error('[AXIOS] Request error:', error);
  return Promise.reject(error);
});

axiosInstance.interceptors.response.use((response) => {
  console.log('[AXIOS] Response from:', response.config.url, 'Status:', response.status);
  return response;
}, (error) => {
  console.error('[AXIOS] Response error:', error);
  if (error.message === 'Network Error') {
    console.error('[AXIOS] Network Error - Backend may not be running at localhost:5000');
  }
  return Promise.reject(error);
});

export default axiosInstance;
