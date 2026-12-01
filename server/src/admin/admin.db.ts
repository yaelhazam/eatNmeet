import { MongoClient, ObjectId } from "mongodb";
import { deActivateUser,insertUser,deleteUser,updateDoc,checkIfDocumnetExists,findUsers} from "../users/users.db";
import { User } from "../users/users.type";
import { Eventim } from "../event/event.types";
import { deleteEvent,deActivateEvent,updateDocEvent,findAllEvents,checkIfDocumnetExistsEvents,insertEvent } from "../event/event.db";

export const AdminDB={
    connection_string: process.env.CONNECTION_STRING as string,
    db_name:process.env.DB_NAME,
    client:MongoClient,
    collection: "admin",

          constructor(){
                    this.connection_string=process.env.CONNECTION_STRING as string;
                    this.db_name=process.env.DB_NAME as string;
                    // this.client=new MongoClient(this.connection_string);
          }
    }
export async function deActivateUserAdmin (_id:string){
    deActivateUser(_id);
}
export async function deActivateEventAdmin (_id:string){
    deActivateEvent(_id);
}
 export async function insertOneUser (user:User){
    insertUser(user);
  }
  export async function insertEventAdmin(event:Eventim){
    insertEvent(event);
  }
 export async function deleteOneUser (UserName:string){
    deleteUser(UserName);
  }
  export async function deleteEventAdmin (_id:string){
    deleteEvent(_id);
  }
 export async function updateUserAdmin (user:User){
    updateDoc(user);
  }
  export async function updateEventAdmin(event:Eventim){
    updateDocEvent(event);
  }
 export async function checkIfUserExists(query={}){
    checkIfDocumnetExists(query);
  }
  export async function checkIfDocumnetExistsEventsAdmin(query={}){
      checkIfDocumnetExistsEvents(query);
  }
  export async function findUsersAdmin(query={},projection={}):Promise<any>{
    findUsers(query,projection);
}
export async function findAllEventsAdmin(query={},projection={}){
    findAllEvents(query,projection);
}
  


