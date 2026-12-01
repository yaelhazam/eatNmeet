const mongoose = require('mongoose');
const { addressSchema } = require('./User');

const eventSchema = new mongoose.Schema({
  event_name: { type: String, required: true, trim: true, maxlength: 50 },
  event_description: { type: String, trim: true },

  // מי מארח
  event_userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event_hostFName: { type: String, required: true, trim: true },
  event_hostLName: { type: String, required: true, trim: true },

  // מתי
  event_date: { type: Date, required: true },     // היום והשעה המלאים
  event_time: { type: String, required: true },   // "18:30", לתצוגה

  // מה אוכלים
  event_foodType: { type: String, required: true, trim: true },
  event_kosher: { type: String, default: 'false' }, // האפליקציה שולחת 'true' / 'false'
  event_warning: { type: String },                  // למשל אלרגנים
  event_price: { type: Number, default: 0, min: 0, max: 999 },

  // איפה
  event_location: { type: addressSchema, required: true },

  // מי מגיע
  maxParticipants: { type: Number, required: true, min: 1, max: 999 },
  event_Participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

eventSchema.index({ event_date: 1 });
eventSchema.index({ event_Participants: 1 });

eventSchema.set('toJSON', {
  transform: (doc, ret) => { delete ret.__v; return ret; }
});

module.exports = mongoose.model('Event', eventSchema);
