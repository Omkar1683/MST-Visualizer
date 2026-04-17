const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const graphRoutes = require('./routes/graph.routes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/graphs', graphRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'MST Network Server is running 🚀' });
});

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mst_network_db')
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.warn('⚠️ MongoDB connection failed — starting without DB:', err.message);
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT} (no DB)`);
    });
  });
