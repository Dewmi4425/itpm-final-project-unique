import axios from 'axios';

// Create a custom Axios instance with the base URL
const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to add the auth token to every request
api.interceptors.request.use(
  (config) => {
    // Try to get the token directly from localStorage first
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // Fallback to getting token from userInfo if direct token not found
      const userInfo = localStorage.getItem('userInfo');
      if (userInfo) {
        try {
          const user = JSON.parse(userInfo);
          if (user.token) {
            config.headers.Authorization = `Bearer ${user.token}`;
            // Store token separately for future use
            localStorage.setItem('token', user.token);
          }
        } catch (error) {
          console.error('Error parsing userInfo in API interceptor:', error);
        }
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
