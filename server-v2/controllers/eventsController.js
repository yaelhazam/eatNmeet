const mongoose = require('mongoose');
const Event = require('../models/Event');
const User = require('../models/User');

const PUBLIC_USER_FIELDS = 'user_firstName user_lastName user_image';
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/Events/GetAllEvents
const getAllEvents = async (req, res) => {
  const events = await Event.find().sort({ event_date: 1 });
  res.status(200).json({ success: true, events });
};

// GET /api/Events/NextWeekEvents
const getNextWeekEvents = async (req, res) => {
  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const events = await Event.find({ event_date: { $gte: now, $lte: weekAhead } }).sort({ event_date: 1 });
  res.status(200).json({ success: true, events });
};

// GET /api/Events/find/:id
const getEventById = async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.status(200).json({ success: true, event });
};

// GET /api/Events/RegisteredEvents/:userId
// האפליקציה מצפה כאן למערך, לא לאובייקט
const getRegisteredEvents = async (req, res) => {
  const events = await Event.find({ event_Participants: req.params.userId }).sort({ event_date: 1 });
  res.status(200).json(events);
};

// GET /api/Events/EventsParticipants/:id
const getParticipants = async (req, res) => {
  const event = await Event.findById(req.params.id).populate('event_Participants', PUBLIC_USER_FIELDS);
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.status(200).json(event.event_Participants);
};

// POST /api/Events/AddEvent
const createEvent = async (req, res) => {
  const body = req.body || {};
  if (!body.event_userId || !(await User.exists({ _id: body.event_userId }))) {
    return res.status(404).json({ success: false, message: 'Host user not found' });
  }
  if (body.event_date && new Date(body.event_date) < new Date()) {
    return res.status(422).json({ success: false, message: 'Event date must be in the future' });
  }

  // המשתתפים נקבעים רק דרך הצטרפות, לא ביצירה
  const event = await Event.create({ ...body, event_Participants: [] });
  res.status(201).json({ success: true, message: 'Event created', insertedId: event._id, event });
};

// POST /api/Events/SearchEvent
// גוף הבקשה: { event_userId?, city?, foodType?, kosher?, date?, maxPrice?, text?, upcomingOnly? }
const searchEvents = async (req, res) => {
  const f = req.body || {};
  const query = {};

  if (f.event_userId) query.event_userId = f.event_userId;
  if (f.city) query['event_location.city'] = new RegExp(`^${escapeRegex(f.city)}$`, 'i');
  if (f.foodType) query.event_foodType = new RegExp(escapeRegex(f.foodType), 'i');
  if (f.kosher === true || f.kosher === 'true') query.event_kosher = 'true';
  if (f.maxPrice !== undefined && f.maxPrice !== '') query.event_price = { $lte: Number(f.maxPrice) };
  if (f.text) {
    const rx = new RegExp(escapeRegex(f.text), 'i');
    query.$or = [{ event_name: rx }, { event_description: rx }, { event_foodType: rx }];
  }
  if (f.date) {
    // כל האירועים באותו יום
    const start = new Date(f.date); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    query.event_date = { $gte: start, $lt: end };
  } else if (f.upcomingOnly) {
    query.event_date = { $gte: new Date() };
  }

  const events = await Event.find(query).sort({ event_date: 1 });
  res.status(200).json({ success: true, events });
};

// PUT /api/Events/AddParticipantToEvent/:id   גוף: { _id: userId }
const addParticipant = async (req, res) => {
  const eventId = req.params.id;
  const userId = req.body?._id;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return res.status(400).json({ success: false, message: 'User id (_id) is required' });
  }
  if (!(await User.exists({ _id: userId }))) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // עדכון אטומי אחד: מצטרפים רק אם יש מקום, המשתמש עוד לא רשום, והאירוע עוד לא עבר.
  // כך שתי הרשמות באותו רגע לא יעברו את מספר המקומות, ולחיצה כפולה לא תרשום פעמיים.
  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      event_date: { $gte: new Date() },
      event_Participants: { $ne: userId },
      $expr: { $lt: [{ $size: '$event_Participants' }, '$maxParticipants'] }
    },
    { $addToSet: { event_Participants: userId } },
    { new: true }
  );

  if (event) {
    return res.status(200).json({ success: true, message: 'Joined the event. Enjoy your meal!', event });
  }

  // העדכון לא קרה: בודקים למה, כדי להחזיר תשובה ברורה
  const existing = await Event.findById(eventId);
  if (!existing) return res.status(404).json({ success: false, message: 'Event not found' });
  if (existing.event_Participants.some(p => p.equals(userId))) {
    return res.status(409).json({ success: false, message: 'You are already registered to this event' });
  }
  if (existing.event_date < new Date()) {
    return res.status(409).json({ success: false, message: 'This event already took place' });
  }
  return res.status(409).json({ success: false, message: 'This event is full' });
};

// PUT /api/Events/RemoveParticipantFromEvent/:id   גוף: { _id: userId }
const removeParticipant = async (req, res) => {
  const userId = req.body?._id;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return res.status(400).json({ success: false, msg: 'User id (_id) is required', message: 'User id (_id) is required' });
  }

  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, event_Participants: userId },
    { $pull: { event_Participants: userId } },
    { new: true }
  );

  if (!event) {
    const exists = await Event.exists({ _id: req.params.id });
    const message = exists ? 'User is not registered to this event' : 'Event not found';
    return res.status(exists ? 409 : 404).json({ success: false, msg: message, message });
  }
  res.status(200).json({ success: true, msg: 'Removed from event', message: 'Removed from event', event });
};

module.exports = {
  getAllEvents, getNextWeekEvents, getEventById, getRegisteredEvents, getParticipants,
  createEvent, searchEvents, addParticipant, removeParticipant
};
