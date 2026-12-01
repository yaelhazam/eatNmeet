export type Event = {
        _id: string,
          event_hostLName: string,
          event_hostFName: string,
          event_date: Date,
          event_time: string,
          event_kosher: boolean,
          event_foodType: string,
          event_location: Address,
          event_price: number,
          event_warning?: string,
      }
      export type Address={
          city:string,
          street_Name:string,
          street_Num:number ,
          appartment_Num:number,
          appartment_Floor:number,  
      }
      
      