const axios = require('axios');

// Replace with a valid admin token from your application
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MzAxNDg3LCJleHAiOjE3NDg4OTM0ODd9.wHE0Xat8UI6Fi4TUvZgDRYwsWwZpJ2Ku34JqWrYUnvM';

// Test staff data with availability
const staffData = {
  name: 'Test Staff API',
  email: 'teststaffapi@example.com',
  password: 'password123',
  type: 'lecturer',
  specialization: 'IT',
  availability: {
    monday: [
      {
        start: '09:00',
        end: '10:00'
      }
    ],
    tuesday: [
      {
        start: '11:00',
        end: '12:00'
      }
    ],
    wednesday: [
      {
        start: '13:00',
        end: '14:00'
      }
    ],
    thursday: [
      {
        start: '15:00',
        end: '16:00'
      }
    ],
    friday: [
      {
        start: '09:00',
        end: '11:00'
      }
    ]
  }
};

const config = {
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
};

async function testCreateStaffAPI() {
  try {
    console.log('Sending test request to create staff via API...');
    console.log('Staff data:', JSON.stringify(staffData, null, 2));
    
    const response = await axios.post(
      'http://localhost:5000/api/staff',
      staffData,
      config
    );
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    
    // Verify the creation
    console.log('\nVerifying creation...');
    const verifyResponse = await axios.get(
      `http://localhost:5000/api/staff/${response.data._id}`,
      config
    );
    
    console.log('Verify response status:', verifyResponse.status);
    console.log('Staff data after creation:', JSON.stringify(verifyResponse.data, null, 2));
    console.log('Availability after creation:', JSON.stringify(verifyResponse.data.availability, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
    
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testCreateStaffAPI();
