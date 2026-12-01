
export type user={
          _id?:string,        
          user_id:string,
          user_lastName:string,
          user_firstName:string,
          user_address:Address,
          user_email:string,
          user_password:string,
          user_birthdate:Date,
          user_image:string,
          user_phoneNumber:string,
          user_allergies?:string,
          user_kosher?:string,
          user_about?:string;
}

export type Address={
        city:string,
        street_Name:string,
        street_Num:number,
        appartment_Num:number,
        appartment_Floor:number,  
}
