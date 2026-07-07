require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const transitRoutes = require('./routes/transit');

const app = express();

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/transit', transitRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'RouteIQ API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`RouteIQ server running on http://localhost:${PORT}`);
});
