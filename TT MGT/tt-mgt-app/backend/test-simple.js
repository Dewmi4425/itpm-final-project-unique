const mongoose = require('mongoose');

// Connect to MongoDB
console.log('Connecting to MongoDB...');
const MONGO_URI = 'mongodb://localhost:27017/tt-mgt-db';
console.log('Using MONGO_URI:', MONGO_URI);
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected');
    
    try {
      // List all collections
      const collections = await mongoose.connection.db.listCollections().toArray();
      console.log('Collections:', collections.map(c => c.name));
      
      // Count documents in each collection
      for (const collection of collections) {
        const count = await mongoose.connection.db.collection(collection.name).countDocuments();
        console.log(`${collection.name}: ${count} documents`);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      // Disconnect from MongoDB
      await mongoose.disconnect();
      console.log('MongoDB Disconnected');
    }
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });
