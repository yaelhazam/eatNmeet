import { ObjectId } from "mongodb";
import { checkIfDocumnetExists, deActivateUser, deleteUser, findUsers, insertUser, updateDoc, UsersDB } from "./users.db";
import { Address, User } from "./users.type";
import { DecryptPassword, EncryptPassword } from "../utils/utils";

export async function getAllUsers():Promise<any> {
  let query = {
      $or: [
          { isActive: { $exists: false } },
          { isActive: true }
      ]
  }
  return await findUsers(query);
}

export async function findUserById(id:string){
  try{
    let query={_id:new ObjectId(id)};
    let users= await findUsers(query);
    return users[0];
  }catch(error){
    throw error;
  }
}

export async function LoginUser(email: string, password: string) {
  try {
      let query = { user_email: email };
      let users = await findUsers(query);
      let user = users[0];

      if (!user) {
          console.error("User not found!");
          throw new Error("User not found!");
      }
      
      const isPasswordCorrect = DecryptPassword(password, user.user_password);

      if (!isPasswordCorrect) {
          console.error("Incorrect password for user:", email);
          throw new Error("Incorrect password!");
      }

      return user; 
  } catch (error) {
      console.error("Error in LoginUser:", error);
      throw error;
  }
}


export async function registerUser(user:User){
  try{
    let query={user_email:user.user_email};
    let userEx=await checkIfDocumnetExists(query);
    if(userEx>0){
      console.log('userEx',userEx);
      throw new Error("User Already Exists!");
    }
    user.user_password=EncryptPassword(user.user_password);
    return await insertUser(user);
  }catch(error){
    throw error;
  }
}

<<<<<<< Updated upstream
export async function updateUser(_id:string,user_id:number,user_lastName:string,user_firstName:string,user_address:Address,user_email:string,user_password:string,user_birthdate:Date,user_image:string,user_phoneNumber:string,user_allergies:string,user_kosher:string,user_about?:string) {
  try{
    let user:User={
      _id: new ObjectId(_id), user_id, user_lastName, user_firstName, user_address, user_email, user_password, user_birthdate, user_image, user_phoneNumber, user_allergies, user_kosher,user_about
=======
export async function updateUser(
  _id: string,
  user_id: number,
  user_lastName: string,
  user_firstName: string,
  user_address: Address,
  user_email: string,
  user_password: string,
  user_birthdate: Date,
  user_image: string,
  user_phoneNumber: string,
  user_allergies: string,
  user_kosher: string,
  user_about?: string
) {
  try {
    let user: User = {
      _id: new ObjectId(_id),
      user_id,
      user_lastName,
      user_firstName,
      user_address,
      user_email,
      user_password,
      user_birthdate,
      user_image,
      user_phoneNumber,
      user_allergies,
      user_kosher,
      user_about,
    };

    const { result, user: updatedUser } = await updateDoc(user);

    if (result.modifiedCount === 1) {
      return updatedUser; 
    } else {
      throw new Error("User update failed. No documents modified.");
>>>>>>> Stashed changes
    }
  } catch (error) {
    throw error;
  }
}

export async function deActiveUser(id:string) {
  try{
    return await deActivateUser(id);
  }catch(error){
    throw error;
  }
  
}
 
export async function removeUser(_id:string){
  try{
    return await deleteUser(_id);
  }catch(error){
    throw error;
  }
}






