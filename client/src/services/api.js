import axios from 'axios';

// Get API URL dynamically
const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        // Mobile device accessing via IP
        return `http://${hostname}:5000/api`;
    }
    // Local development
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

// Create axios instance with base URL
const api = axios.create({
    baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;