import { Request,Response } from "express";
import { User } from "./users.type";
import { findUserById, getAllUsers, registerUser, removeUser, updateUser ,LoginUser, deActiveUser} from "./users.model";

export async function getAll(req:Request,res:Response) {
          try{
                  let users= await getAllUsers();
                  if(users?.length==0)
                     res.status(200).json({msg:"No Users Found!",users});       
                  else
                    res.status(200).json({users});
          
          }catch(error){
                    res.status(500).json(error);
          }
}


export async function getUserById(req:Request,res:Response) {

          let{_id}=req.params;
          
          if(!_id|| _id.length<24)
                    return res.status(400).json({msg:"Wrong Id"});
          try{
                    let user= await findUserById(_id);
                    if(!user)
                    res.status(400).json({msg:"User Not Found!"});
                    else
                    res.status(200).json({user});
          }catch(error){
                    res.status(500).json(error);
          }    
}


export async function UserLogin(req:Request,res:Response)
{
          let{user_email,user_password}=req.body;
          console.log(user_email,user_password);
          if(!user_email || !user_password)
                    return res.status(400).json({msg:"Invalid email or password"});
          try{
            console.log(user_email,user_password);
                    let user=await LoginUser(user_email,user_password);
                    console.log(user);
                    if(!user)
                              res.status(200).json({msg:"User Not Found!"});
                    else
                    console.log("user found",user.user_id);
                              res.status(200).json({msg:"User Found!",user});
          }catch(error){
                    res.status(500).json(error);
          }
}

export async function UserRegister(req:Request,res:Response){
          let{user_id,user_lastName,user_firstName,user_email,user_password,user_birthdate,user_image,user_phoneNumber,user_allergies,user_kosher,user_address}=req.body;
          if(!user_id || !user_lastName || !user_firstName || !user_email || !user_password || !user_birthdate || !user_image || !user_phoneNumber  || !user_address)
                    return res.status(400).json({msg:"Missing Data"});
                  
          try{
                    let user:User={
                              user_id, user_lastName, user_firstName, user_email, user_password, user_birthdate, user_image, user_phoneNumber, user_allergies, user_kosher,
                              
                              user_address: {
                                        city: user_address.city,
                                        street_Name: user_address.street_Name,
                                        street_Num: user_address.street_Num,
                                        appartment_Num: user_address.appartment_Num,
                                        appartment_Floor: user_address.appartment_Floor
                              }
                    }
                    console.log("User data before registration:", user);
                    let result= await registerUser(user);
                    console.log(result);

                    if(!result)       
                              res.status(400).json({msg:"Registartion Failed!"});
                    else{
                              user._id=result.insertedId;
                              res.status(200).json({user});
                    }
                    
          }catch(error){
            res.status(500).json({ message: 'Internal server error', error });

          }
}

export async function EditUser(req: Request, res: Response) {
  console.log("Request body:", req.body);

  let { _id } = req.params;
  let {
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
  } = req.body;

  if (!_id || _id.length < 24)
    return res.status(400).json({ msg: "Wrong Id" });

  if (
    !user_id ||
    !user_lastName ||
    !user_firstName ||
    !user_email ||
    !user_password ||
    !user_birthdate ||
    !user_image ||
    !user_phoneNumber ||
    !user_allergies ||
    !user_kosher ||
    !user_address
  )
    return res.status(400).json({ msg: "Missing Data" });

  try {
    const updatedUser = await updateUser(
      _id,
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
      user_about
    );

    if (updatedUser) {
      res.status(200).json({ user: updatedUser });
    } else {
      res.status(500).json({ msg: "Failed to update user." });
    }
  } catch (error) {
    console.log("Error in EditUser:", error);
    res.status(500).json(error);
  }
}

export async function PhysicallyDeleteUser(req:Request,res:Response){
          let{_id}=req.params;
          if(!_id|| _id.length<24)
                    return res.status(400).json({msg:"Wrong Id"});
          try{
                    let result= await removeUser(_id);
                    res.status(201).json({result});
          }catch(error){
                    res.status(500).json(error);
          }
}

export async function LogiclyDeleteUser(req:Request,res:Response){
          let{_id}=req.params;
          if(!_id|| _id.length<24)
                    return res.status(400).json({msg:"Wrong Id"});
          try{
                    let result= await deActiveUser(_id);
                    res.status(201).json({result});
          }catch(error){
                    res.status(500).json(error);
          }
}

export { getAllUsers };

