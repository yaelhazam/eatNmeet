const express = require('express');
const router = express.Router();
const events = require('../controllers/eventsController');

router.get('/GetAllEvents', events.getAllEvents);
router.get('/NextWeekEvents', events.getNextWeekEvents);
router.get('/find/:id', events.getEventById);
router.get('/RegisteredEvents/:userId', events.getRegisteredEvents);
router.get('/EventsParticipants/:id', events.getParticipants);

router.post('/AddEvent', events.createEvent);
router.post('/SearchEvent', events.searchEvents);

router.put('/AddParticipantToEvent/:id', events.addParticipant);
router.put('/RemoveParticipantFromEvent/:id', events.removeParticipant);

module.exports = router;
