const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const MAX_RETRIES = 5;
const RETRY_INTERVAL_MS = 5000;

let mongoServer;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const startInMemoryMongo = async () => {
  if (!mongoServer) {
    mongoServer = await MongoMemoryServer.create();
  }
  return mongoServer.getUri();
}   


/**
 * Connect to MongoDB with retry logic and development fallback
 * @param {number} retryCount - current retry attempt
 */
const connectDB = async (retryCount = 0) => {
  // Skip Atlas entirely and use in-memory MongoDB directly
  if (process.env.USE_IN_MEMORY === 'true' || !process.env.MONGODB_URI) {
    console.log('🧪 USE_IN_MEMORY flag set — starting in-memory MongoDB...');
    const uri = await startInMemoryMongo();
    const conn = await mongoose.connect(uri);
    console.log(`✅ Connected to in-memory MongoDB: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return conn;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`✅ MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
      connectDB(0).catch((err) => {
        console.error('❌ Failed to reconnect MongoDB:', err.message);
      });
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    return conn;
  } catch (error) {
    console.error(`❌ MongoDB connection failed (attempt ${retryCount + 1}/${MAX_RETRIES}):`, error.message);

    if (retryCount < MAX_RETRIES - 1) {
      console.log(`🔄 Retrying in ${RETRY_INTERVAL_MS / 1000}s...`);
      await delay(RETRY_INTERVAL_MS);
      return connectDB(retryCount + 1);
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('🧪 Atlas unreachable. Starting in-memory MongoDB fallback...');
      const uri = await startInMemoryMongo();
      const conn = await mongoose.connect(uri);
      console.log(`✅ Connected to in-memory MongoDB: ${conn.connection.host} (DB: ${conn.connection.name})`);
      return conn;
    }

    console.error('💀 Maximum retries reached.');
    throw error;
  }
};

module.exports = connectDB;
