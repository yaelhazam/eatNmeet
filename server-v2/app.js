const express = require('express');
const cors = require('cors');
const { errorHandler, notFound } = require('./middlewares/errorHandler');

const app = express();

const origins = (process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors(origins.length ? { origin: origins } : {}));
app.use(express.json({ limit: '1mb' }));

// האפליקציה שולחת לפעמים כתובת עם שני לוכסנים (Users//id), אז מנרמלים
app.use((req, res, next) => {
  req.url = req.url.replace(/\/{2,}/g, '/');
  next();
});

// בדיקה מהירה שהשרת חי
app.get('/api/health', (req, res) => res.status(200).json({ ok: true }));

app.use('/api/Users', require('./routes/usersRoutes'));
app.use('/api/Events', require('./routes/eventsRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
