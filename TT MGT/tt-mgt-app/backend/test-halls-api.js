const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:5000/api';
const ADMIN_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MTc3NDg0LCJleHAiOjE3NDg3Njk0ODR9.TzuWY69MlDiFWxETS0bWTyoJur_GhE8tLqsBT2IBs2I';

// Test data
const testHall = {
  name: 'Test Lecture Hall',
  capacity: 100,
  type: 'lecture'
};

// Helper function to create a hall
async function createHall() {
  try {
    console.log('Creating a new hall...');
    const response = await axios.post(`${API_URL}/halls`, testHall, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log('Hall created successfully!');
    console.log('Hall data:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to create hall:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    return null;
  }
}

// Helper function to get all halls
async function getHalls() {
  try {
    console.log('\nGetting all halls...');
    const response = await axios.get(`${API_URL}/halls`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log('Halls retrieved successfully!');
    console.log('Number of halls:', response.data.length);
    console.log('Halls:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to get halls:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    return [];
  }
}

// Helper function to update a hall
async function updateHall(hallId, updateData) {
  try {
    console.log(`\nUpdating hall ${hallId}...`);
    const response = await axios.put(`${API_URL}/halls/${hallId}`, updateData, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log('Hall updated successfully!');
    console.log('Updated hall data:', response.data);
    return response.data;
  } catch (error) {
    console.error('Failed to update hall:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    return null;
  }
}

// Helper function to delete a hall
async function deleteHall(hallId) {
  try {
    console.log(`\nDeleting hall ${hallId}...`);
    const response = await axios.delete(`${API_URL}/halls/${hallId}`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });
    console.log('Hall deleted successfully!');
    console.log('Response:', response.data);
    return true;
  } catch (error) {
    console.error('Failed to delete hall:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error(error.message);
    }
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('Starting hall API tests...');
  
  // Get all halls (should be empty initially)
  const initialHalls = await getHalls();
  
  // Create a new hall
  const createdHall = await createHall();
  if (!createdHall) {
    console.error('Test failed: Could not create hall');
    return;
  }
  
  // Get all halls again (should include the new hall)
  const hallsAfterCreate = await getHalls();
  
  // Update the hall
  const updateData = {
    name: 'Updated Test Hall',
    capacity: 150
  };
  const updatedHall = await updateHall(createdHall._id, updateData);
  if (!updatedHall) {
    console.error('Test failed: Could not update hall');
    return;
  }
  
  // Get all halls again (should include the updated hall)
  const hallsAfterUpdate = await getHalls();
  
  // Delete the hall
  const deleted = await deleteHall(createdHall._id);
  if (!deleted) {
    console.error('Test failed: Could not delete hall');
    return;
  }
  
  // Get all halls again (should be back to initial state)
  const hallsAfterDelete = await getHalls();
  
  console.log('\nTests completed!');
}

// Run the tests
runTests();
