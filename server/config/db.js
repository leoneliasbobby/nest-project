const mongoose = require('mongoose');

async function connectDB(uriOverride) {
  const mongoUri = uriOverride || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGODB_URI environment variable is not set. Please configure server/.env based on server/.env.example.'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  return conn;
}

module.exports = { connectDB };
