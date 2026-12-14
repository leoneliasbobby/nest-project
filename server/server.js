const path = require('path');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');

dotenv.config({ path: path.join(__dirname, '.env') });

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    const conn = await connectDB();
    console.log(`MongoDB connected: ${conn.connection.host}`);

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    console.error(
      'Check your MONGODB_URI in server/.env and ensure MongoDB is running.'
    );
    process.exit(1);
  }
}

startServer();
