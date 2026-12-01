import React, { createContext, useState, useEffect } from 'react';
import { Event, Address } from '../Types/Event';
import { user } from '../Types/User';
import { GetUser, CreateUser, UpdateUser, CreateEvent, GetEvents, SearchEvents, GetEvent, LoginUser, GetUsersEvents, GetEventsForNextWeek, RemoveParticipantFromEvent, AddPariticipantToEvent } from '../api';

export const MainContext = createContext({});

export default function MainContextProvider({ children }: any) {
  const [events, setEvents] = useState<Event[]>([]);
  const [currentUser, setCurrentUser] = useState<user | null>(null);

  const userRegister = async (newUser: user) => {
    try {
      const isValidId = (user_id: string) => user_id.length > 0 && user_id.length <= 9;
      const isValidEmail = (user_email: string) =>
        /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(user_email);
      const isValidFirstname = (user_firstName: string) =>
        user_firstName.length > 0 && user_firstName.length <= 20;

      const isValidLastname = (user_lastName: string) =>
        user_lastName.length > 0 && user_lastName.length <= 20;
      const isValidPassword = (user_password: string) =>
        user_password.length > 0 && user_password.length <= 12;
      const isValidBirthdate = (user_birthdate: Date) =>
        user_birthdate instanceof Date && !isNaN(user_birthdate.getTime());

      const isValidImage = (user_image: string) => user_image.length > 0;
      const isValidPhoneNumber = (user_phoneNumber: string) =>
        user_phoneNumber.length > 0 && user_phoneNumber.length <= 10;
      const isValidAddress = (user_address: Address) => typeof user_address === 'object';

      if (
        isValidId(newUser.user_id) &&
         isValidEmail(newUser.user_email) &&
         isValidFirstname(newUser.user_firstName) &&
         isValidLastname(newUser.user_lastName) &&
         isValidPassword(newUser.user_password) &&
         isValidBirthdate(newUser.user_birthdate) &&
         isValidImage(newUser.user_image) &&
         isValidPhoneNumber(newUser.user_phoneNumber) &&
         isValidAddress(newUser.user_address) 
        ) {
        const response = await CreateUser('Users/Register', newUser);
         console.log('User registered successfully:', response);
         alert('User registered successfully!');
         return response.user;
      } else {
        console.log('Registration validation failed');
        alert('Validation failed, please check your input. Error registering user.');
        return null;
      }
    } catch (error) {
      console.error('Error registering user:', error);
      alert('Validation failed, please check your input. Error registering user.');
      return null;
    }
  };

  const EventMaker = async (newEvent: Event) => {
  
    const isValidHostName = (name: string | undefined) =>
      typeof name === 'string' && name.trim().length > 0 && name.trim().length <= 20;
  
    const isValidEventName = (event_name: string | undefined) =>
      typeof event_name === 'string' && event_name.trim().length > 0 && event_name.trim().length <= 50;
  
    const isValidDate = (event_date: Date) => {
      return event_date instanceof Date && !isNaN(event_date.getTime());
    };
  
    const isValidTime = (event_time: string) =>
      typeof event_time === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.test(event_time);
  
    const isValidFoodType = (foodType: string | undefined) =>
      typeof foodType === 'string' && foodType.trim().length > 0;
  
    const isValidPrice = (event_price: string | number | undefined) => {
      const price = Number(event_price);
      return typeof price === 'number' && !isNaN(price) && price >= 0 && price <= 999;
    };
  
    const isValidMaxParticipants = (maxParticipants: string | number) => {
      const participants = Number(maxParticipants);
      return !isNaN(participants) && participants > 0 && participants <= 999;
    };
  
    const isValidLocation = (event_location: Address | undefined) =>
      !!event_location &&
      typeof event_location.city === 'string' &&
      event_location.city.trim().length > 0 &&
      typeof event_location.street_Name === 'string' &&
      event_location.street_Name.trim().length > 0 &&
      !isNaN(Number(event_location.street_Num)) &&
      !isNaN(Number(event_location.appartment_Num)) &&
      !isNaN(Number(event_location.appartment_Floor));

      if (!newEvent) {
      console.error('newEvent is undefined');
      return { success: false, error: 'newEvent is undefined' };
    }
  
    if (!newEvent.event_location) {
      console.error('event_location is undefined');
      return { success: false, error: 'event_location is undefined' };
    }
  
    const isValid =
      isValidHostName(newEvent.event_hostFName) &&
      isValidHostName(newEvent.event_hostLName) &&
      isValidEventName(newEvent.event_name) &&
      isValidDate(newEvent.event_date) &&
      isValidTime(newEvent.event_time) &&
      isValidFoodType(newEvent.event_foodType) &&
      isValidPrice(newEvent.event_price) &&
      isValidMaxParticipants(newEvent.maxParticipants) &&
      isValidLocation(newEvent.event_location);
  
    console.log('Validation results:', {
      event_hostFName: isValidHostName(newEvent.event_hostFName),
      event_hostLName: isValidHostName(newEvent.event_hostLName),
      event_name: isValidEventName(newEvent.event_name),
      event_date: isValidDate(newEvent.event_date),
      event_time: isValidTime(newEvent.event_time),
      event_foodType: isValidFoodType(newEvent.event_foodType),
      event_price: isValidPrice(newEvent.event_price),
      maxParticipants: isValidMaxParticipants(newEvent.maxParticipants),
      event_location: isValidLocation(newEvent.event_location),
    });
    if (!isValid) {
      console.error('Validation failed for newEvent:', newEvent);
      alert('Validation failed. Please check your input and try again.');
      return { success: false, error: 'Validation failed' };
    }
    try {
      const response = await CreateEvent('Events/AddEvent', newEvent);
      console.log('Event submitted successfully:', response);
      setEvents((prevEvents) => [...prevEvents, { ...newEvent, _id: response.insertedId }]);
      return { success: true, response };
    } catch (error) {
      console.error('Error submitting event:', error);
      return { success: false, error: 'API request failed' };
    }
  };

 async function logout() {
    let user =null;
    setCurrentUser(user);
    console.log('User logged out');
    alert('User logged out');
}
  async function registeredEvents() {
    let userId = currentUser?._id;
    if (userId) {
        try {
            let res = await GetUsersEvents('Events/RegisteredEvents', userId);
            if ( res.length === 0) {
                return []; 
            }
            return res; 
        } catch (error) {
            console.error("Error fetching registered events:", error);
            return []; 
        }
    } else {
        console.warn("No user ID found");
        return [];
    }
}
  async function login(email: string, password: string) {
    try {
      const response = await LoginUser('Users/Login', email, password);
      if (response && response.user) {
        setCurrentUser(response.user);
        return response;
      } else {
        throw new Error('Invalid login response');
      }
    } catch (error) {
      alert('Failed to login. Please check your credentials.');
      return null;
    }
  }
  async function fetchEvents() {
    try {
      const res = await GetEvents('Events/GetAllEvents');
      return res || [];  
    } catch (error) {
      console.error('Failed to fetch events:', error);
      return [];
    }
  }
  async function FetchUserById(id: string) {
    try {
      const res = await GetUser('Users/', id);
      return res.user;
    } catch (error) {
      console.error(error);
    }
  }
  async function FetchEventById(id: string) {
    try {
      console.log("id",id);
      const res = await GetEvent('Events/find', id);
      console.log("res",res);
      return res.event ;
    } catch (error) {
      console.error(error);
      
    }
  }
  async function EditUser(id: string, data: any) {
    try {
      
  
      const res = await UpdateUser('Users/Edit', id, data);
  
      if (res?.user) {
        console.log('EditUser - Updated User:', res.user);
        setCurrentUser(res.user); 
       } return res;
      
    } catch (error) {
      console.error('Error in EditUser:', error);
      throw error; 
    }
  }
  async function RemoveUserFromEvent(eventId: string, userId: string) { 
    try{
      const res = await RemoveParticipantFromEvent('Events/RemoveParticipantFromEvent', eventId,userId);
      console.log("res",res);
      return res;
    } catch (error) {
      console.error("Error in RemoveUserFromEvent:", error);
      throw new Error("An error occurred while removing user from event. Please try again later.");
    }
  }
  async function GetParticipantsOfEvent( id: string) {//
    try{
      const res = await GetUsersEvents('Events/EventsParticipants', id);
     return res;
    } catch (error) {
      console.error(error); 
    }
  }
async function AddParticipantToEventId(id: string, userId: any) {
    try {
      const res = await AddPariticipantToEvent("Events/AddParticipantToEvent", id, userId);
      console.log("Response from server:", res);
  
      return res;
    } catch (error: any) {
      console.error("Error in AddParticipantToEventId:", error.message || error);
      return {
        success: false,
        message: error.message || "Error adding participant",
      };
    }
}

async function SearchFilteredEvents(filters: any) {
  console.log("Filters being sent:", filters); 
  try {
    const res = await SearchEvents('Events/SearchEvent', filters);
    console.log("Response from server:", res); 

    if (res && Array.isArray(res)) {
      console.log("Valid response array:", res);
      return res;
    } else if (res?.events && Array.isArray(res.events)) {
      console.log("Valid events property in response:", res.events);
      return res.events;
    } else {
      console.error("Unexpected server response structure:", res);
      return [];
    }
  } catch (error) {
    console.error("Error in SearchFilteredEvents:", error);
    throw new Error("Failed to fetch filtered events");
  }
}
  async function FetchNextWeekEvents() {
    try {
      const res = await GetEventsForNextWeek('Events/NextWeekEvents');
      return res.events;
    } catch (error) {
      console.error(error);
    }
  }
  return (
    <MainContext.Provider value={{ AddParticipantToEventId,GetParticipantsOfEvent,RemoveUserFromEvent,registeredEvents,logout,login, EventMaker, EditUser, FetchEventById, SearchFilteredEvents, FetchUserById, FetchNextWeekEvents, fetchEvents, userRegister,currentUser, events, setEvents, setCurrentUser }}>
      {children}
    </MainContext.Provider>
  );
}
