import React from 'react';
import { createContext, useState } from 'react';
import {CreateUser,CreateEvent, GetUsers} from '../api.ts';
import { Address, user } from '../types/User';
import { Event } from '../types/Event.ts';

export const MainContext = createContext({});

export default function MainContextProvider({ children }: any) {
  const [users, setUsers] = useState<user[]>([]);
  const [events, setEvents] = useState<Event[]>([]);

  //Unique Costumer number
  const generateRandomCustomerNum = async (existingUsers: any[]): Promise<number> => {
    let customerNum=0;
    let isUnique = false;
  
    while (!isUnique) {
      customerNum = Math.floor(100000 + Math.random() * 900000); 
      isUnique = !existingUsers.some(user => user.customerNum === customerNum);
    }
  
    return customerNum;
  };

  //register
  const userRegister = async (newUser: {
    user_id: number;
    user_lastName: string;
    user_firstName: string;
    user_email: string;
    user_password: string;
    user_birthdate: Date;
    user_image: string;
    user_phoneNumber: string;
    user_allergies: string;
    user_kosher: boolean;
    user_address: Address;
  }) => {
    // Validation functions
    const isValidId = (user_id: number) => user_id > 0 && user_id <= 9;
  
    const isValidEmail = (user_email: string) =>
      /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(user_email);
  
    const isValidFirstname = (user_firstName: string) =>
      user_firstName.length > 0 && user_firstName.length <= 20;
  
    const isValidLastname = (user_lastName: string) =>
      user_lastName.length > 0 && user_lastName.length <= 20;
  
    const isValidPassword = (user_password: string) =>
      user_password.length > 0 && user_password.length <= 12;
  
    const isValidBirthdate = (user_birthdate: Date) =>
      user_birthdate instanceof Date;
  
    const isValidImage = (user_image: string) => user_image.length > 0;
  
    const isValidPhoneNumber = (user_phoneNumber: string) =>
      user_phoneNumber.length > 0 && user_phoneNumber.length <= 10;
  
    const isValidAllergies = (user_allergies: string) =>
      user_allergies.length > 0;
  
    const isValidKosher = (user_kosher: boolean) =>
      typeof user_kosher === 'boolean';
  
    const isValidAddress = (user_address: Address) =>
      typeof user_address === 'object' &&
      user_address.city.length > 0 &&
      user_address.street_Name.length > 0 &&
      typeof user_address.street_Num === 'number' &&
      typeof user_address.appartment_Num === 'number' &&
      typeof user_address.appartment_Floor === 'number';
  

    if (
      !isValidId(newUser.user_id) ||
      !isValidEmail(newUser.user_email) ||
      !isValidFirstname(newUser.user_firstName) ||
      !isValidLastname(newUser.user_lastName) ||
      !isValidPassword(newUser.user_password) ||
      !isValidBirthdate(newUser.user_birthdate) ||
      !isValidImage(newUser.user_image) ||
      !isValidPhoneNumber(newUser.user_phoneNumber) ||
      !isValidAllergies(newUser.user_allergies) ||
      !isValidKosher(newUser.user_kosher) ||
      !isValidAddress(newUser.user_address)
    ) {
      console.log('Validation failed: One or more fields are invalid or empty.');
      alert('Please fill out all required fields correctly.');
      return null;
    }
  
    try {
      const existingUsers = await GetUsers('getAll'); 
  
      const userExists = existingUsers.some(
        (user: { user_id: number; user_email: string }) =>
          user.user_id === newUser.user_id || user.user_email === newUser.user_email
      );
  
      if (userExists) {
        console.log('User with this Email or ID is already registered.');
        alert('User with this Email or ID is already registered.');
        return null; 
      }
  
      const customerNum = await generateRandomCustomerNum(existingUsers);
  
      const completeUser = {
        ...newUser,
        customerNum, 
      };
  
      const response = await CreateUser('register', completeUser);
      setUsers((prevUsers: any[]) => [...prevUsers, completeUser]); 
      return response;
    } catch (error) {
      console.error('Error registering user:', error);
      return null;
    }
  };  

  //Make an Event 
  const EventMaker = async (newEvent: Event) => {
    const isValidHostName = (name: string) => name.length > 0 && name.length <= 20;
  
    const isValidDate = (event_date: Date) => event_date instanceof Date && !isNaN(event_date.getTime());
  
    const isValidTime = (event_time: string) => event_time.length > 0;
  
    const isValidFoodType = (foodType: string) => foodType.length > 0;
  
    const isValidPrice = (event_price: string | number) =>
      typeof event_price === 'number' && event_price >= 0;
  
    const isValidLocation = (event_location: Address) =>
      typeof event_location === 'object' &&
      event_location.city.length > 0 &&
      event_location.street_Name.length > 0 &&
      typeof event_location.street_Num === 'number' &&
      typeof event_location.appartment_Num === 'number' &&
      typeof event_location.appartment_Floor === 'number';
  
    if (
      !isValidHostName(newEvent.event_hostFName) ||
      !isValidHostName(newEvent.event_hostLName) ||
      !isValidDate(newEvent.event_date) ||
      !isValidTime(newEvent.event_time) ||
      !isValidFoodType(newEvent.event_foodType) ||
      !isValidPrice(newEvent.event_price) ||
      !isValidLocation(newEvent.event_location)
    ) {
      console.log('Validation failed: One or more fields are invalid or empty.');
      alert('Please fill out all required fields.');
      return { success: false, error: 'Validation failed: One or more fields are invalid or empty.' };
    }
  
    try {
      const response = await CreateEvent('events', newEvent);
      setEvents([...events, newEvent]); 
      return response;
    } catch (error) {
      console.error('Error submitting event:', error);
      return { success: false, error: 'API request failed' };
    }
  };
  


  return (
    <MainContext.Provider value={{ userRegister, EventMaker }}>
      {children}
    </MainContext.Provider>
  );
}


