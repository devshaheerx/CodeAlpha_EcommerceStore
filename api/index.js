// Entry point on Vercel. Every /api request comes here and is handled by the same
// Express app that runs locally. The built React app is served directly by Vercel.
const app = require('../server/app');
const connectDB = require('../server/config/db');

module.exports = async (req, res) => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set');
    await connectDB();
  } catch (err) {
    console.error('Startup failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ message: 'The store is temporarily unavailable. Please try again in a moment' }));
  }
  return app(req, res);
};
