const express = require('express');
const mongoose = require('mongoose');
const Staff = require('./models/staffModel');
const staffController = require('./controllers/staffController');

// Create a test Express app
const app = express();
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/tt-mgt-db')
  .then(() => {
    console.log('MongoDB Connected');
    
    // Mock request and response objects
    const mockReq = {
      params: {
        id: '68166fb84036eb33b21d587f' // Staff ID
      },
      body: {
        availability: {
          days: ['Tuesday', 'Thursday'],
          hours: [
            {
              day: 'Tuesday',
              start: '10:00',
              end: '12:00'
            },
            {
              day: 'Thursday',
              start: '14:00',
              end: '16:00'
            }
          ]
        }
      }
    };
    
    const mockRes = {
      status: function(code) {
        console.log('Response status:', code);
        return this;
      },
      json: function(data) {
        console.log('Response data:', JSON.stringify(data, null, 2));
        
        // Verify the update
        Staff.findById(mockReq.params.id)
          .then(staff => {
            console.log('Verified staff after update:', JSON.stringify(staff, null, 2));
            mongoose.disconnect();
            console.log('MongoDB Disconnected');
            process.exit(0);
          })
          .catch(err => {
            console.error('Error verifying staff:', err);
            mongoose.disconnect();
            process.exit(1);
          });
      }
    };
    
    // Call the controller function directly
    console.log('Calling updateStaffAvailability controller function...');
    staffController.updateStaffAvailability(mockReq, mockRes);
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });
