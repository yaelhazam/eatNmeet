import { user } from "./User";
export type Event = {
    _id?:string,
    event_description?:string,
    event_name:string,
    maxParticipants:number | string,
    event_userId:string,
    event_hostLName: string,
    event_hostFName: string,
    event_date: Date,
    event_time: string,
    event_kosher: string,
    event_foodType: string,
    event_location: Address,
    event_price: number | string,
    event_warning?: string,
    event_Participants:user[]
}
export type Address={
    city:string,
    street_Name:string,
    street_Num:number | string,
    appartment_Num:number | string,
    appartment_Floor:number | string,  
}

