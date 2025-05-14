const mongoose = require('mongoose');

// MongoDB connection URI
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';

// Create a singleton for MongoDB connection
class MongoDBConnection {
  constructor() {
    this.isConnected = false;
    this.connecting = false;
    this.connectionPromise = null;
  }

  async connect() {
    // If already connected, return immediately
    if (this.isConnected && mongoose.connection.readyState === 1) {
      console.log('Already connected to MongoDB');
      return true;
    }

    // If connection is in progress, wait for it to complete
    if (this.connecting && this.connectionPromise) {
      console.log('Connection to MongoDB in progress, waiting...');
      return this.connectionPromise;
    }

    // Start a new connection
    this.connecting = true;
    this.connectionPromise = new Promise(async (resolve) => {
      try {
        // Close any existing connection
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close();
          console.log('Closed existing MongoDB connection');
        }
        
        // Connect with updated options
        await mongoose.connect(MONGO_URI, {
          serverSelectionTimeoutMS: 30000,
          socketTimeoutMS: 75000,
          connectTimeoutMS: 30000,
          family: 4, // Use IPv4, skip trying IPv6
        });
        
        console.log('Connected to MongoDB');
        this.isConnected = true;
        this.connecting = false;
        resolve(true);
      } catch (err) {
        console.error('MongoDB Connection Error:', err);
        this.isConnected = false;
        this.connecting = false;
        resolve(false);
      }
    });

    return this.connectionPromise;
  }

  async disconnect() {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log('MongoDB disconnected');
      this.isConnected = false;
    }
  }
}

// Create a singleton instance
const mongoConnection = new MongoDBConnection();

// Function to connect to MongoDB
const connectDB = async () => {
  return await mongoConnection.connect();
};

// Function to retry MongoDB connection
const retryConnection = async (maxRetries = 5, delay = 5000) => {
  let retries = 0;
  let connected = false;
  
  while (!connected && retries < maxRetries) {
    console.log(`Attempting to connect to MongoDB (attempt ${retries + 1}/${maxRetries})...`);
    connected = await connectDB();
    
    if (!connected) {
      retries++;
      if (retries < maxRetries) {
        console.log(`Retrying in ${delay/1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  return connected;
};

// Handle MongoDB connection events
mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
  mongoConnection.isConnected = false;
});

mongoose.connection.on('connected', () => {
  console.log('MongoDB connected');
  mongoConnection.isConnected = true;
});

// Export the connection functions and singleton
module.exports = {
  connectDB,
  retryConnection,
  mongoConnection,
  mongoose
};
