
import { Router } from "express";
import { EditUser, getAll, getUserById, LogiclyDeleteUser, PhysicallyDeleteUser, UserLogin, UserRegister } from "./users.controller";

const UserRouter=Router();

UserRouter.get('/getAll',getAll);
UserRouter.get('/:_id',getUserById);
UserRouter.post('/Login',UserLogin);
UserRouter.post('/Register',UserRegister);
UserRouter.put('/Edit/:_id',EditUser);
UserRouter.delete('/Logic/delete/:_id',LogiclyDeleteUser);
UserRouter.delete('/Physic/delete/:_id',PhysicallyDeleteUser);

export default UserRouter;


