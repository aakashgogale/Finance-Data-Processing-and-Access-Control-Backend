const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// lightweight request logger
app.use((req, res, next) => {
  if (process.env.REQUEST_LOGGING === 'true') {
    console.log(`${req.method} ${req.originalUrl}`);
  }
  next();
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', routes);

// fallbacks
app.use(notFound);
app.use(errorHandler);

module.exports = app;
