import { Request,Response } from "express";
import { deleteEvent, findEventById, getAllEvents, updateEvent ,SearchEventByFilter, AddParticipant, addEvent, EventsNextWeek, RemoveParticipantFromEvent, deActiveEvent} from "./event.model";
import { Eventim } from "./event.types";
import { deActivateEvent, ensureParticipantsArrayExists } from "./event.db";

export async function getAll(req:Request,res:Response) {
    
    try{
              let events = await getAllEvents();
              if(events?.length==0)
                 res.status(200).json({msg:"No Events Found!",events});
              else  
                res.status(200).json({events});
    
    }catch(error){
              res.status(500).json(error);
    }
}
export async function getParticipants(req:Request,res:Response) {   
      try{
            let {_id}=req.params;
            if(!_id|| _id.length<24) {return res.status(400).json({msg:"Wrong Id"});}
            let event= await findEventById(_id);
            if(!event){
              return res.status(400).json({msg:"Event Not Found!"});
            }
            if (!event.event_Participants || event.event_Participants.length === 0) {
                  return res.status(200).json({ msg: "No Participants found for this event!" });
              }
              return res.status(200).json(event.event_Participants);     
          } catch (error) {
              return res.status(500).json({ error: "An error occurred", details: error });
          }
}
export async function getEventsForUser(req: Request, res: Response) {
      try {
          await ensureParticipantsArrayExists(); 
          let {_id}=req.params;
          if (!_id|| _id.length < 24) {
              return res.status(400).json({ msg: "Wrong Id" });
          }         
          let events = await getAllEvents();
          const userEvents = events.filter(event => {
              return event.event_Participants.some((participant: { _id: { toString: () => string; }; }) => {
                  return participant._id.toString() === _id;
              });
          });  
          if (userEvents.length === 0) {
              return res.status(200).json([]);
          }  
          return res.status(200).json(userEvents);
      } catch (error) {
          return res.status(500).json({ error: "An error occurred", details: error });
      }
  }
  
  export async function SearchEvent(req: Request, res: Response) {
    console.log("Filters received by server:", req.body); 
    try {
      let events = await SearchEventByFilter(req.body);
      console.log("Events found:", events); 
      if (!events || events.length === 0) {
        return res.status(200).json({ msg: "No Events Found That Match Your Search", events: [] });
      }
      res.status(200).json({ events });
    } catch (error) {
      console.error("Error in SearchEvent:", error);
      res.status(500).json({ msg: "Error searching events", error });
    }
  }
  
export async function getEventsNextWeek(req: Request, res: Response) {
      const today = new Date(); 
      const nextWeek = new Date();    
      nextWeek.setDate(today.getDate() + 7); 
    
      try {
        const events = await EventsNextWeek(today, nextWeek);
        // האפליקציה קוראת את res.events, אז תמיד מחזירים מערך בתוך events
        res.status(200).json({ events });
      } catch (error) {
        res.status(500).json({ msg: 'Error fetching events for next week', error: error });
      }
}
export async function getEventById(req:Request,res:Response) {

          let{_id}=req.params;
          
          if(!_id|| _id.length<24)
                    return res.status(400).json({msg:"Wrong Id"});
          try{
                    let event= await findEventById(_id);
                    if(!event)
                    res.status(400).json({msg:"Event Not Found!"});
                    else
                    res.status(200).json({event});
          }catch(error){
                    res.status(500).json(error);
          }
          
}
export async function AddNewEvent(req:Request,res:Response){
    let{
       event_hostLName,
       event_hostFName,
       event_userId,
       event_date, 
       event_time,
       event_kosher,
       event_foodType,
       event_location,
       event_price,
       event_warning,
       event_Participants,
       maxParticipants ,
       event_description,
       event_name
       }=req.body;
    
    if(
      !event_userId ||
      !event_hostLName || 
      !event_hostFName || 
      !event_date ||
      !event_time || 
      !event_foodType || 
      !event_location || 
      !event_price || 
      !maxParticipants 
      )
          return res.status(400).json({msg:"Missing Data"});
    try{
      let userEvents = await SearchEventByFilter({ event_userId });
        if (userEvents && userEvents.length > 0) {
            const eventOnSameDate = userEvents.some(event => {
                return new Date(event.event_date).toDateString() === new Date(event_date).toDateString();
            });

            if (eventOnSameDate) {
                return res.status(400).json({ msg: "You already have an event on this date!" });
            }
        }
          event_Participants=[] ;
          let event:Eventim = {
           event_userId, 
           event_hostLName, 
           event_hostFName, 
           event_date, 
           event_time, 
           event_kosher, 
           event_foodType, 
           event_location, 
           event_price,
           event_Participants,
           maxParticipants, 
           event_warning,
           event_description,
           event_name
          };

          let result= await addEvent(event);      
          console.log('result',result);
          if(!result){
             res.status(400).json({msg:"Event Not Added!"});
            }          
            event._id=result.insertedId;
            res.status(200).json({ event, msg: "Event added and user calendar updated successfully" });
    
        } catch (error) {
            res.status(500).json(error);
        }
}
export async function AddNewParticipant(req: Request, res: Response) {
    const { _id } = req.params;
    const { _id: event_userId } = req.body;
  
    if (!_id || !event_userId) {
      return res.status(400).json({
        success: false,
        message: "Invalid input: missing event ID or user ID",
      });
    }
  
    try {
      const result = await AddParticipant(_id, event_userId);
  
      return res.status(200).json({
        success: result.success,
        message: result.message,
        event: result.event,
      });
    } catch (error: any) {
      console.error("Error adding participant:", error.message || error);
  
      return res.status(500).json({
        success: false,
        message: error.message || "Error adding participant",
      });
    }
  }
  
  
  export async function EditEvent(req: Request, res: Response) {
    const { _id } = req.params;
    const updatedFields = req.body;

    if (!_id || _id.length !== 24) {
        return res.status(400).json({ msg: "Invalid ID" });
    }

    try {
        const result = await updateEvent(_id, updatedFields);
        if (result.matchedCount === 0) {
            return res.status(404).json({ msg: "Event not found" });
        }
        return res.status(200).json({ success: true, msg: "Event updated successfully" });
    } catch (error) {
        console.error("Error updating event:", error);
        return res.status(500).json({ msg: "Error updating event", error: error });
    }
}

  
export async function RemoveParticipant(req: Request, res: Response) {
    let { _id: eventId } = req.params;
    let { _id: userId } = req.body;

    console.log("Incoming request to remove participant:");
    console.log("Event ID:", eventId, "User ID:", userId);

    if (!eventId || eventId.length < 24) {
        return res.status(400).json({ success: false, msg: "Invalid Event ID" });
    }

    if (!userId || userId.length < 24) {
        return res.status(400).json({ success: false, msg: "Missing or invalid User ID" });
    }

    try {
        const result = await RemoveParticipantFromEvent(eventId, userId);

        if (!result.success) {
            return res.status(400).json(result); 
        }

        console.log("Removal result:", result);
        res.status(200).json(result);
    } catch (error) {
        console.error("Error while removing participant:", error);
        res.status(500).json({ success: false, msg: "Internal server error", error: error });
    }
}


export async function PhysicallyDeleteEvent(req: Request, res: Response) {
    const { id } = req.params; // Updated to 'id'
    if (!id || id.length < 24) return res.status(400).json({ msg: "Wrong ID" });
    try {
        const result = await deleteEvent(id);
        if (result.deletedCount === 0) {
            return res.status(404).json({ msg: "Event not found" });
        }
        res.status(200).json({ msg: "Event deleted successfully", result });
    } catch (error) {
        console.error("Error deleting event:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
}


export async function LogiclyDeleteEvent(req:Request,res:Response){
    let{_id}=req.params;
    if(!_id|| _id.length<24)
          return res.status(400).json({msg:"Wrong Id"});
    try{
          let result= await deActiveEvent(_id);
          res.status(201).json({result});
    }catch(error){
          res.status(500).json(error);
    }
}





