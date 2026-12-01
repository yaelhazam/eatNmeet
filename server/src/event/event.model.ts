import { ObjectId, UpdateResult } from "mongodb";
import { checkIfDocumnetExistsEvents, deActivateEvent,deleteEvent as deleteEventDB, findAllEvents, insertEvent, updateDocEvent, updateDocEventById } from "./event.db";
import { Address, Eventim} from './event.types';
import { Document, WithId } from 'mongodb'; 
import { User } from "../users/users.type";
import { findUserById } from "../users/users.model";



export async function SearchEventByFilter(filters:any):Promise<Eventim[]> {
    console.log(filters);
    let query:any={};
    if (filters.event_date) {
        query.event_date= {$gte:new Date(filters.event_date).toISOString()};   
    }
    if(filters.event_time){
        query.event_time = filters.event_time;
    }
    if(filters.event_userId){
        query.event_userId = filters.event_userId;       
    }
    if (filters.event_kosher !== undefined) {
        query.event_kosher = filters.event_kosher;
    }
    if (filters.event_foodType) {
        query.event_foodType = filters.event_foodType;
    }
    if (filters.event_price) {
        query.event_price = { $lte: parseFloat(filters.event_price) };
    }
    if(filters.event_time){
        query.event_time = filters.event_time;
    }
    if(filters.event_location){
        query.event_location = filters.event_location;
    }
    if(filters.event_warning){
        query.event_warning = filters.event_warning;
    }
    try {
        const events: WithId<Document>[] = await findAllEvents(query);
        const mappedEvents: Eventim[] = events.map(event => ({
            event_name: event.event_name,
            event_description: event.event_description,
            maxParticipants: event.maxParticipants,
            _id: event._id,
            event_userId: event.event_userId,
            event_hostLName: event.event_hostLName,
            event_hostFName: event.event_hostFName,
            event_date: event.event_date,
            event_time: event.event_time,
            event_kosher: event.event_kosher,
            event_foodType: event.event_foodType,
            event_location: event.event_location,
            event_price: event.event_price,
            event_warning: event.event_warning,
            event_Participants: event.event_Participants
        }));

        return mappedEvents;
    } catch (error) {
        throw new Error(`Error searching events: ${error}`);
    }
}
export async function EventsNextWeek(today: Date, nextWeek: Date) {
    let query:any={};
    query={event_date:  {$gte:today.toISOString()}};
    console.log("Query: ", query);
    try {   
        const events: WithId<Document>[] = await findAllEvents(query);
        if(events.length===0){
            console.log('No events found for the next week.');
            return [];
        }
        console.log('Found events:', events);
        return events;
    } catch (error) {   
        throw new Error(`Error searching events: ${error}`);
    }
        
}

export async function getAllEvents() {
    try {
        let query = {
            $or: [
                { isActive: { $exists: false } },
                { isActive: true },
                { event_date: { $gte: new Date() } }
            ]
        };
        let events = await findAllEvents(query);
        console.log('Found events:', events); 
        return events;
    } catch (error) {
        console.error('Error fetching events:', error);  
        throw error;
    }
}


export async function findEventById(_id:string):Promise<any> {
    try{
        let query={_id:new ObjectId(_id)};
        let events= await findAllEvents(query);
        return events[0];
    }catch(error){
        throw error;
    }
}

export async function addEvent(event:Eventim) {
    try{
        let query={_id:new ObjectId(event._id)};
        let eventEx=await checkIfDocumnetExistsEvents(query);
        if(eventEx>0){
          console.log('eventEx',eventEx);
          throw new Error("Event Already Exists!");
        }
        return await insertEvent(event);
    }catch(error){
        throw error;
    }
}
export async function AddParticipant(_id: string, event_userId: string) {
    try {
      const query = { _id: new ObjectId(_id) };
      const events = await findAllEvents(query);
  
      if (events.length < 1) {
        throw new Error("Event not found!");
      }
  
      const event = events[0] as Eventim;
  
      if (!event.event_Participants) {
        event.event_Participants = [];
      }
  
      if (event.maxParticipants <= event.event_Participants.length) {
        throw new Error("Event is full!");
      }
  
      const user = await findUserById(event_userId);
      if (!user) {
        throw new Error("User not found!");
      }
      if (event_userId.toString() === event.event_userId.toString()) {
        throw new Error("You cannot add yourself as a participant!");
    }    
  
      const isIn = event.event_Participants.some(
        (participant) => participant._id?.toString() === event_userId.toString()
      );
  
      if (isIn) {
        console.log("User is already in the event!");
        return {
          success: true,
          message: "User is already in the event!",
          event,
        };
      }
  
      event.event_Participants.push(user);
      console.log("Participant added:", user);
  
      const updatedEvent = await updateDocEvent(event);
  
      return {
        success: true,
        message: "Participant added successfully!",
        event: updatedEvent,
      };
    } catch (error: any) {
      console.error("Error in AddParticipant:", error.message || error);
      throw error;
    }
  }
  

<<<<<<< Updated upstream
export async function updateEvent(_id: string, event_userId: string, event_hostLName: string, event_hostFName: string, event_date: Date, event_time: string, event_kosher: string, event_foodType: string, event_location: Address, event_price: number, event_Participants: User[], maxParticipants: number, event_warning?: string, event_description?: any) {//
    try{
        let event:Eventim={
            _id:new ObjectId(_id),event_userId, event_hostLName, event_hostFName, event_date, event_time, event_kosher, event_foodType, event_location, event_price, event_warning, event_Participants, maxParticipants
        }
        return await updateDocEvent(event);
    }catch(error){
=======
  export async function updateEvent(
    _id: string,
    updatedFields: Partial<Eventim> 
): Promise<UpdateResult<Document>> {
    try {
        return await updateDocEventById(_id, updatedFields);
    } catch (error) {
        console.error("Error in updateEvent:", error);
>>>>>>> Stashed changes
        throw error;
    }
}

  
export async function RemoveParticipantFromEvent(eventId: string, userId: string) {
    let query = { _id: new ObjectId(eventId) };
    try {
        let events = await findAllEvents(query);
        if (events.length < 1) {
            throw new Error("Event not found");
        }

        let event = events[0] as Eventim;
        if (!event.event_Participants || event.event_Participants.length === 0) {
            return { success: false, msg: "Event has no participants" };
        }

        const initialLength = event.event_Participants.length;

        event.event_Participants = event.event_Participants.filter(
            (participant) => participant._id?.toString() !== userId
        );

        if (event.event_Participants.length === initialLength) {
            return { success: false, msg: "User is not a participant in the event" };
        }

        await updateDocEvent(event);

        return { success: true, msg: "User removed successfully", event };
    } catch (error) {
        console.error("Error in RemoveParticipantFromEvent:", error);
        throw error;
    }
}

export async function deActiveEvent(_id:string) {
    try{
        return await deActivateEvent(_id);
    }catch(error){
        throw error;
    }
}
    


export async function deleteEvent(_id:string) {
    try{
        return await deleteEventDB(_id);
    }catch(error){
        throw error;
    }
}



