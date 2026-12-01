import { Request,Response } from "express";
import {Eventim} from "../event/event.types";
import {User} from "../users/users.type";
import {getEventById,getAll as getAllEvents,AddNewEvent,EditEvent, PhysicallyDeleteEvent, LogiclyDeleteEvent} from "../event/event.controller";
import { EditUser, LogiclyDeleteUser, PhysicallyDeleteUser, UserRegister,getUserById,getAll as getAllUsers } from "../users/users.controller";
import {AdminLogin as adminLogin} from "./admin.model";
import { findUsersAdmin } from "./admin.db";

export async function AdminLogin(req: Request, res: Response) {
    const { user_email, user_password } = req.body;

    if (!user_email || !user_password) {
        return res.status(400).json({ msg: "Invalid email or password" });
    }

    try {
        // חיפוש המשתמש במסד הנתונים
        const user = await findUsersAdmin({ user_email, user_password });

        // בדיקה אם המשתמש נמצא
        if (!user) {  // משתמשים במשתנה `user` ולא בטיפוס `User`
            return res.status(404).json({ msg: "User Not Found!" });
        }

        // בדיקה אם המשתמש הוא מנהל
        // פרטי המנהל נקראים מקובץ .env ולא כתובים בקוד. לא מחזירים סיסמה בתשובה.
        if (process.env.ADMIN_EMAIL && user_email === process.env.ADMIN_EMAIL && user_password === process.env.ADMIN_PASSWORD) {
            return res.status(200).json({
                msg: "Admin Found!",
                admin: { email: user_email },
            });
        }

        // אם המשתמש אינו מנהל
        return res.status(403).json({ msg: "You are not an admin!" });
    } catch (error) {
        console.error("Error during admin login:", error);
        return res.status(500).json({ msg: "Server error. Please try again later." });
    }
}


export async function getUserByIdAdmin(req:Request,res:Response){
    getUserById(req,res);
}
export async function getEventByIdAdmin(req:Request,res:Response){
    getEventById(req,res);
}
export async function getAllUsersAdmin(req:Request,res:Response){
    getAllUsers(req,res);
}
export async function getAllEventsAdmin(req:Request,res:Response){
    getAllEvents(req,res);
}
export function AddNewEventAdmin(req:Request,res:Response)
{
         return AddNewEvent(req,res);
}
export function UserRegisterAdmin(req:Request,res:Response)
{
          return UserRegister(req,res);
}
export function EditEventAdmin(req:Request,res:Response)
{
       EditEvent(req,res);
}
export function EditUserAdmin(req:Request,res:Response)
{
         EditUser(req,res);
}

export function PhysicallyDeleteUserAdmin(req:Request,res:Response)
{
         PhysicallyDeleteUser(req,res);
}
export function PhysicallyDeleteEventAdmin(req:Request,res:Response)
{
        PhysicallyDeleteEvent(req,res);
}
export function LogiclyDeleteUserAdmin(req:Request,res:Response){
    LogiclyDeleteUser(req,res);
}

export function LogiclyDeleteEventAdmin(req:Request,res:Response)
{
        LogiclyDeleteEvent(req,res);
}

