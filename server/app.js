const path = require('path');
const express = require('express');

const app = express();

app.use(express.json({ limit: '100kb' }));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// After "npm run build", Express also serves the React app. Page addresses such as /cart
// exist only in React Router, so they all get index.html.
const dist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(dist));
app.get('*', (req, res) => {
  res.sendFile(path.join(dist, 'index.html'), (err) => {
    if (err && !res.headersSent) res.status(404).send('Run "npm run build" first, or open http://localhost:5173 while developing.');
  });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'That value is already in use' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side. Please try again' });
});

module.exports = app;
