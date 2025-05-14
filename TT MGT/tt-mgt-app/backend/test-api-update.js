const axios = require('axios');

// Replace with a valid admin token from your application
const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImFkbWluLWlkIiwiaWF0IjoxNzQ2MzAxNDg3LCJleHAiOjE3NDg4OTM0ODd9.wHE0Xat8UI6Fi4TUvZgDRYwsWwZpJ2Ku34JqWrYUnvM';

// Replace with a valid staff ID from your database
const staffId = '681681e011ce4457e8ecc297'; // sample staff (SID008)

// Test availability data with valid time slots
const availability = {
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
};

const config = {
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
};

async function testUpdateAvailability() {
  try {
    console.log('Sending test request to update availability...');
    console.log('Staff ID:', staffId);
    console.log('Availability data:', JSON.stringify(availability, null, 2));

    const response = await axios.put(
      `http://localhost:5000/api/staff/${staffId}/availability`,
      { availability },
      config
    );

    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));

    // Verify the update
    console.log('\nVerifying update...');
    const verifyResponse = await axios.get(
      `http://localhost:5000/api/staff/${staffId}`,
      config
    );

    console.log('Verify response status:', verifyResponse.status);
    console.log('Staff data after update:', JSON.stringify(verifyResponse.data, null, 2));
    console.log('Availability after update:', JSON.stringify(verifyResponse.data.availability, null, 2));

  } catch (error) {
    console.error('Error:', error.message);

    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testUpdateAvailability();
