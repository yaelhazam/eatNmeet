import { compareSync, hashSync, genSaltSync } from 'bcrypt';

export function EncryptPassword(password:string){
          let salt=genSaltSync(10);
          let hashPassword=hashSync(password,salt);
          return hashPassword;
}

export function DecryptPassword(password:string,hashPassword:string):boolean{
          return compareSync(password,hashPassword);
}
