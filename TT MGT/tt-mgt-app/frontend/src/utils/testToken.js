// Test script to check token validity
import { isTokenExpired } from './tokenUtils';

// The token used in the application
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MTc3NDg0LCJleHAiOjE3NDg3Njk0ODR9.TzuWY69MlDiFWxETS0bWTyoJur_GhE8tLqsBT2IBs2I';

// Check if the token is expired
console.log('Is token expired:', isTokenExpired(token));

// Decode the token
const base64Url = token.split('.')[1];
const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
const jsonPayload = decodeURIComponent(
  atob(base64)
    .split('')
    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
    .join('')
);

console.log('Token payload:', jsonPayload);
