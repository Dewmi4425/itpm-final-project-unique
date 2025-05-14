// Function to check if a JWT token is expired
export const isTokenExpired = (token) => {
  // If token is undefined, null, or not a string, consider it expired
  if (!token || typeof token !== 'string' || token.trim() === '') {
    return true;
  }

  // Check if token has the correct format (should have 2 dots for JWT)
  if (token.split('.').length !== 3) {
    console.log('Token is not in valid JWT format');
    return true;
  }

  try {
    // Get the expiration time from the token
    const base64Url = token.split('.')[1];
    if (!base64Url) {
      console.log('Token payload is missing');
      return true;
    }

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    const { exp } = JSON.parse(jsonPayload);

    // If no expiration is set, consider it valid
    if (!exp) return false;

    // Check if the token is expired
    return exp * 1000 < Date.now();
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true; // Assume token is expired if there's an error
  }
};

// Function to refresh the token
export const refreshToken = async (user) => {
  // In a real application, you would make an API call to refresh the token
  // For this demo, we'll just simulate a new token

  // Check if user has a role
  if (user && user.role === 'admin') {
    // For admin users, generate a simulated token
    return {
      ...user,
      token: 'simulated-admin-token-' + Math.random().toString(36).substring(2, 15),
    };
  }

  // For other users, return a simulated token
  return {
    ...user,
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItaWQiLCJpYXQiOjE3NDYxNzc0ODQsImV4cCI6MTc0ODc2OTQ4NH0.ZqqPfka6t6xnwDBZ5fmAnY5MQN8UyzH0n12ejh520ic',
  };
};
