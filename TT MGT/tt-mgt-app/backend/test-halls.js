const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:5000/api';
const ADMIN_CREDENTIALS = {
  email: 'admin@gmail.com',
  password: 'admin1234'
};

// Test data
const testHalls = [
  {
    name: 'Lecture Hall A',
    capacity: 10,
    type: 'lecture',
    building: 'main'
  },
  {
    name: 'Lab 101',
    capacity: 5,
    type: 'lab',
    building: 'main'
  },
  {
    name: 'Small Lecture Room',
    capacity: 8,
    type: 'lecture',
    building: 'new'
  }
];

// Invalid test data
const invalidHalls = [
  {
    name: 'Invalid Lecture Hall',
    capacity: 15, // Too large for lecture hall (max 10)
    type: 'lecture'
  },
  {
    name: 'Invalid Lab',
    capacity: 10, // Too large for lab (max 5)
    type: 'lab'
  },
  {
    name: '', // Empty name
    capacity: 5,
    type: 'lab'
  }
];

// Helper function to login and get token
async function login() {
  try {
    const response = await axios.post(`${API_URL}/users/login`, ADMIN_CREDENTIALS);
    return response.data.token;
  } catch (error) {
    console.error('Login failed:', error.response?.data?.message || error.message);
    throw error;
  }
}

// Helper function to create a hall
async function createHall(token, hallData) {
  try {
    const response = await axios.post(`${API_URL}/halls`, hallData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Hall created: ${response.data.name}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to create hall: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Helper function to get all halls
async function getHalls(token) {
  try {
    const response = await axios.get(`${API_URL}/halls`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Retrieved ${response.data.length} halls`);
    return response.data;
  } catch (error) {
    console.error(`Failed to get halls: ${error.response?.data?.message || error.message}`);
    return [];
  }
}

// Helper function to update a hall
async function updateHall(token, hallId, updateData) {
  try {
    const response = await axios.put(`${API_URL}/halls/${hallId}`, updateData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Hall updated: ${response.data.name}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to update hall: ${error.response?.data?.message || error.message}`);
    return null;
  }
}

// Helper function to delete a hall
async function deleteHall(token, hallId) {
  try {
    const response = await axios.delete(`${API_URL}/halls/${hallId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(`Hall deleted: ${response.data.message}`);
    return true;
  } catch (error) {
    console.error(`Failed to delete hall: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('Starting hall management tests...');

  try {
    // Login as admin
    console.log('Logging in as admin...');
    const token = await login();
    console.log('Login successful!');

    // Create valid halls
    console.log('\nTesting hall creation:');
    const createdHalls = [];
    for (const hall of testHalls) {
      const created = await createHall(token, hall);
      if (created) createdHalls.push(created);
    }

    // Try to create invalid halls
    console.log('\nTesting validation with invalid halls:');
    for (const hall of invalidHalls) {
      await createHall(token, hall);
    }

    // Get all halls
    console.log('\nTesting get all halls:');
    const halls = await getHalls(token);

    // Update a hall
    if (halls.length > 0) {
      console.log('\nTesting hall update:');
      const hallToUpdate = halls[0];
      const updateData = {
        capacity: hallToUpdate.capacity + 10,
        name: `${hallToUpdate.name} (Updated)`
      };
      await updateHall(token, hallToUpdate._id, updateData);

      // Try invalid update
      console.log('\nTesting invalid update:');
      if (hallToUpdate.type === 'lecture') {
        await updateHall(token, hallToUpdate._id, { capacity: 15 });
      } else {
        // If it's a lab, try to change it to a lecture with small capacity
        await updateHall(token, hallToUpdate._id, { type: 'lecture', capacity: 15 });
      }
    }

    // Delete halls
    console.log('\nTesting hall deletion:');
    for (const hall of halls) {
      await deleteHall(token, hall._id);
    }

    console.log('\nAll tests completed!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the tests
runTests();
