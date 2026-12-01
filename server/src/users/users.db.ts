import{MongoClient,ObjectId}from 'mongodb';
import { User } from './users.type';

export const UsersDB={
         connection_string: process.env.CONNECTION_STRING as string,
          db_name:process.env.DB_NAME,
          client:MongoClient,
          collection: "users",

          constructor(){
                    this.connection_string=process.env.CONNECTION_STRING as string;
                    this.db_name=process.env.DB_NAME as string;
                  //  this.client=new MongoClient(this.connection_string);
          }
}

export async function findUsers(query = {}, projection = {}, p0?: { new: boolean; }):Promise<any> {

    let mongo= new MongoClient(UsersDB.connection_string);
    try{
        await mongo.connect();

        let users= await mongo.db(UsersDB.db_name).collection(UsersDB.collection).find(query,{projection}).toArray();
        return users;
    }catch(error){
        throw error;
    }finally{
        mongo.close();
    }
}

export async function checkIfDocumnetExists(query={}){
    console.log('query',query);
    let mongo= new MongoClient(UsersDB.connection_string);
    try{
        await mongo.connect();
       return await mongo.db(UsersDB.db_name).collection(UsersDB.collection).countDocuments(query);      
    }catch(error){ 
        throw error;
    }finally{
        mongo.close();
    }
}

export async function insertUser(user:User):Promise<any>{
    let mongo= new MongoClient(UsersDB.connection_string);
    try{
        await mongo.connect();
       return await mongo.db(UsersDB.db_name).collection(UsersDB.collection).insertOne(user);
    }catch(error){
        throw error;
    }finally{
        mongo.close();
    }
}

export async function updateDoc(user: Partial<User>) {
    let mongo = new MongoClient(UsersDB.connection_string);
    try {
        await mongo.connect();

        const result = await mongo.db(UsersDB.db_name).collection(UsersDB.collection).updateOne(
            { _id: new ObjectId(user._id) },
            { $set: user }
        );

        if (result.modifiedCount === 1) {
            const updatedUser = await mongo.db(UsersDB.db_name).collection(UsersDB.collection).findOne({
                _id: new ObjectId(user._id),
            });
            return { result, user: updatedUser }; 
        }

        return { result, user: null };
    } catch (error) {
        throw error;
    } finally {
        mongo.close();
    }
}


export async function deActivateUser(id:string){
    let mongo= new MongoClient(UsersDB.connection_string);
    try{
        await mongo.connect();
        return await mongo.db(UsersDB.db_name).collection(UsersDB.collection).updateOne(
            {_id:new ObjectId(id)},
            {$set:{user_active:false}}
        );
    }catch(error){
        throw error;
    }finally{
        mongo.close();
    }
}

export async function deleteUser(id:string){
    let mongo= new MongoClient(UsersDB.connection_string);
    try{
        await mongo.connect();
        return await mongo.db(UsersDB.db_name).collection(UsersDB.collection).deleteOne(
            {_id:new ObjectId(id)}
        );
    }catch(error){
        throw error;
    }finally{
        mongo.close();
    }
}