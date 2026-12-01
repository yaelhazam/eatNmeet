const BASE_URL = 'https://eatnmeet.onrender.com/api';

export async function CreateUser(url: string, data: any) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'POST',
                    headers: {
                              'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function GetUsers(url: string):Promise<any> {
          const response = await fetch(`${BASE_URL}/${url}`);
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function UpdateUser(url: string, data: any) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'PUT',
                    headers: {
                              'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function DeleteUser(url: string) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'DELETE',
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function CreateEvent(url: string, data: any) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'POST',
                    headers: {
                              'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function GetEvents(url: string) {
          const response = await fetch(`${BASE_URL}/${url}`);
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function UpdateEvent(url: string, data: any) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'PUT',
                    headers: {
                              'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}

export async function DeleteEvent(url: string) {
          const response = await fetch(`${BASE_URL}/${url}`, {
                    method: 'DELETE',
          });
          if(!response.ok) 
                    throw new Error(response.statusText);
          return await response.json();
}