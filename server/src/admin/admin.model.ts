import { ObjectId } from "mongodb";
import { User } from "../users/users.type";
import { Address, Eventim } from "../event/event.types";
import { getAllUsers, removeUser, updateUser,deActiveUser,registerUser,findUserById } from "../users/users.model";
import { getAllEvents, findEventById, addEvent, updateEvent, deActiveEvent } from "../event/event.model";
import { findUsersAdmin } from "./admin.db";
import { updateDocEvent } from "../event/event.db";
export async function AdminLogin(email:string,password:string){
    try{
        let query={user_email:email,user_password:password};
        let admin= await findUsersAdmin(query);
        return admin;
    }catch(error){
        throw error;
    }
}
export async function getAllUsersAdmin(_id:string){
    return await getAllUsers();
}
export async function getAllEventsAdmin(_id:string){
    return await getAllEvents();
}
export async function registerUserAdmin(user:User){
    return await registerUser(user);
}
export async function addEventAdmin(event:Eventim){
    return await addEvent(event);
}
export async function removeUserByIdAdmin(_id:string){
    return await removeUser(_id);
}
export async function deleteEventAdmin(_id:string){
    return await deActiveEvent(_id);
}
export async function updateUserByIdAdmin(_id:string,user:User){
    let{user_id,user_lastName,user_firstName,user_address,user_email,user_password,user_birthdate,user_image,user_phoneNumber,user_allergies,user_kosher}=user;
    return await updateUser(_id,user_id,user_lastName,user_firstName,user_address,user_email,user_password,user_birthdate,user_image,user_phoneNumber,user_allergies,user_kosher);
}

// export async function updateEventAdmin(_id:string,event_hostLName: string,event_hostFName: string,event_date: Date,event_time: string,event_kosher: boolean,event_foodType: string,event_location:Address,event_price: number ,event_Participants:User[],maxParticipants:number,event_warning?: string) {
//     try{
//         let event:Eventim={
//             _id:new ObjectId(_id), event_hostLName, event_hostFName, event_date, event_time, event_kosher, event_foodType, event_location, event_price, event_warning, event_Participants, maxParticipants
//         }
//         return await updateDocEvent(event);
//     }catch(error){
//         throw error;
//     }

export async function updateEventAdmin(_id:string,event:Eventim){
    let{event_userId,event_hostLName,event_hostFName,event_date,event_time,event_kosher,event_foodType,event_location,event_price,maxParticipants,event_Participants,event_warning}=event;
    return await updateEvent(_id,event_userId,event_hostLName,event_hostFName,event_date,event_time,event_kosher,event_foodType,event_location,event_price,event_Participants,maxParticipants,event_warning);

}
export async function deActiveUserByIdAdmin(_id:string){
    return await deActiveUser(_id);
}
export async function deActivateEventAdmin(_id:string){
    return await deActiveEvent(_id);
}
export async function findUserByIdAdmin(_id:string){  
    return await findUserById(_id);
}
export async function getEventByIdAdmin(_id:string){
    return await findEventById(_id);
}