import axios from 'axios';

const API = axios.create({ 
  baseURL: 'http://localhost:5000' 
});

/**
 * REQUEST INTERCEPTOR:
 * Automatically injects the JWT into the Authorization header before 
 * any request leaves the browser.
 */
API.interceptors.request.use(
  (req) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * RESPONSE INTERCEPTOR:
 * Globally catches responses from the server. If the server says the 
 * token is invalid or expired (401/403), it wipes local storage and redirects to login.
 */
API.interceptors.response.use(
  (response) => {
    // Pass successful responses right through
    return response;
  },
  (error) => {
    // Check if the server rejected due to an absolute authentication failure
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.warn("Session expired or unauthorized. Logging out...");
      
      // Clean up the dead credentials
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      
      // Boot them back to the login gateway safely
      window.location.href = '/'; 
    }
    
    return Promise.reject(error);
  }
);

export default API;