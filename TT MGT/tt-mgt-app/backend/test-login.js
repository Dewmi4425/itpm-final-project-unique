const axios = require('axios');

async function testLogin() {
  try {
    console.log('Sending login request...');
    
    const loginData = {
      email: 'admin@gmail.com',
      password: 'admin1234'
    };
    
    const response = await axios.post(
      'http://localhost:5000/api/users/login',
      loginData,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    console.log('Login successful!');
    console.log('Response status:', response.status);
    console.log('User data:', JSON.stringify(response.data, null, 2));
    console.log('\nToken to use in your tests:');
    console.log(response.data.token);
    
    return response.data.token;
  } catch (error) {
    console.error('Login error:', error.message);
    
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testLogin();
