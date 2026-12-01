import { Router } from "express";
import { AddNewEvent, EditEvent, LogiclyDeleteEvent, getAll, getEventById ,SearchEvent,getEventsNextWeek, AddNewParticipant, getEventsForUser, getParticipants, PhysicallyDeleteEvent, RemoveParticipant} from "./event.controller";

const EventRouter=Router();

EventRouter.put('/AddParticipantToEvent/:_id',AddNewParticipant);
EventRouter.get('/GetAllEvents',getAll);
EventRouter.get('/RegisteredEvents/:_id',getEventsForUser);
EventRouter.get('/EventsParticipants/:_id',getParticipants);
EventRouter.get('/find/:id',getEventById);
EventRouter.post('/AddEvent',AddNewEvent);
EventRouter.post('/SearchEvent',SearchEvent);
EventRouter.get('/NextWeekEvents',getEventsNextWeek);
EventRouter.put('/EditEvent/:_id',EditEvent);
EventRouter.put('/RemoveParticipantFromEvent/:_id',RemoveParticipant);
EventRouter.delete('/Logic/delete/:_id',LogiclyDeleteEvent);
EventRouter.delete('/Physic/delete/:_id',PhysicallyDeleteEvent);


export default EventRouter;