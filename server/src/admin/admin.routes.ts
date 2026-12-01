import { Router } from "express";
import { getAllEventsAdmin,getAllUsersAdmin,AdminLogin, AddNewEventAdmin, EditEventAdmin, LogiclyDeleteEventAdmin,PhysicallyDeleteEventAdmin, UserRegisterAdmin, EditUserAdmin, LogiclyDeleteUserAdmin,PhysicallyDeleteUserAdmin, getUserByIdAdmin, getEventByIdAdmin } from "./admin.controller";
const AdminRouter=Router();

AdminRouter.get('/LoginAdmin',AdminLogin);
AdminRouter.get('/getAllUsersAdmin',getAllUsersAdmin);
AdminRouter.get('/getAllEventsAdmin',getAllEventsAdmin);
AdminRouter.get('/getUserAdmin/:_id',getUserByIdAdmin);
AdminRouter.get('/getEventAdmin/:_id',getEventByIdAdmin);
AdminRouter.post('/AddEventAdmin',AddNewEventAdmin);
AdminRouter.post('/AddUserAdmin',UserRegisterAdmin);
AdminRouter.put('/EditEventAdmin/:_id',EditEventAdmin);
AdminRouter.put('/EditUserAdmin/:_id',EditUserAdmin);
AdminRouter.delete('/PhysicallyDeleteEventAdmin/:_id', PhysicallyDeleteEventAdmin);
AdminRouter.delete('/PhysicallyDeleteUserAdmin/:_id',PhysicallyDeleteUserAdmin);
AdminRouter.delete('/LogicDeleteEventAdmin/:_id',LogiclyDeleteEventAdmin);
AdminRouter.delete('/LogicDeleteUserAdmin/:_id',LogiclyDeleteUserAdmin);

export default AdminRouter