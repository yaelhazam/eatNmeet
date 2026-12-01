// נתיב שלא קיים
const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// טיפול מרוכז בשגיאות. ב-Express 5 שגיאה בפונקציה async מגיעה לכאן לבד.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // מזהה לא תקין (למשל id קצר מדי)
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}` });
  }
  // שדות חובה חסרים או ערכים לא חוקיים
  if (err.name === 'ValidationError') {
    const fields = Object.keys(err.errors);
    return res.status(422).json({ success: false, message: 'Validation failed', fields });
  }
  // ערך שחייב להיות ייחודי כבר קיים (למשל אימייל)
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Already exists', fields: Object.keys(err.keyValue || {}) });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Invalid JSON body' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error' });
};

module.exports = { notFound, errorHandler };
