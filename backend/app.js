const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const authMiddleware = require('./middlewares/auth.middleware');

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

app.use(cors({
  origin: true,
  credentials: true
}));

// Basic rate limiter
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100
});
app.use(limiter);

app.get('/', (req, res) => res.send('Auth service up'));
app.use('/api/auth', authRoutes);

app.get('/api/protected/resource', authMiddleware.requireAuth, (req, res) => {
  res.json({ message: 'This is a protected resource retrieved successfully!' });
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

module.exports = app;