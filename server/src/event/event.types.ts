import { ObjectId } from "mongodb"
import { User } from "../users/users.type"

export type Eventim = {
          maxParticipants:number,
          _id?: ObjectId,
          event_name?:string,         
          event_userId:string,
          event_hostLName: string,
          event_hostFName: string,
          event_date: Date,
          event_time: string,
          event_kosher: string,
          event_foodType: string,
          event_location: Address,
          event_price: number,
          event_warning?: string,
          event_Participants:User[]
          event_description?:string,
      }
      export type Address={
        city:string,
        street_Name:string,
        street_Num:number,
        appartment_Num:number,
        appartment_Floor:number,  
}