const mongoose = require('mongoose');

let connecting = null;

// Connects once and reuses that connection. On Vercel the same instance handles many
// requests, so opening a new connection each time would soon reach the database limit.
async function connectDB() {
  if (mongoose.connection.readyState === 1) return;

  if (!connecting) {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI is not set');
    connecting = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
      .then(() => console.log(`MongoDB connected: ${mongoose.connection.name}`))
      .finally(() => {
        connecting = null; // lets the next request try again if this attempt failed
      });
  }
  await connecting;
}

module.exports = connectDB;
