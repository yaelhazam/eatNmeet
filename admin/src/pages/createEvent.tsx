import React, { useState, useContext } from 'react';
import { MainContext } from '../context /mainContext';
import { Event } from '../types/Event';
import "../styles/createEvent.css";

export default function EventForm() {
  const { EventMaker } = useContext<any>(MainContext);  

  const foodTypes = [
    "Afghan", "Albanian", "American", "Armenian", "Asian", "Austrian", 
    "Azerbaijani", "Bangladeshi", "Belgian", "Belarusian", "Bolivian", 
    "Bosnian", "Brazilian", "Bulgarian", "Caribbean", "Chilean", 
    "Chinese", "Colombian", "Croatian", "Czech", "Danish", "Dominican", 
    "Dutch", "Egyptian", "Emirati", "Eritrean", "Estonian", "Ethiopian", 
    "Filipino", "Finnish", "French", "Georgian", "German", "Greek", 
    "Haitian", "Hungarian", "Icelandic", "Indian", "Indonesian", "Iranian", 
    "Iraqi", "Irish", "Israeli", "Italian", "Japanese", "Jordanian", "Kazakh", 
    "Korean", "Latvian", "Lebanese", "Lithuanian", "Malaysian", "Mexican", 
    "Moldovan", "Mongolian", "Moroccan", "Nepalese", "Norwegian", "Omani", 
    "Pakistani", "Palestinian", "Paraguayan", "Peruvian", "Polish", 
    "Portuguese", "Puerto Rican", "Qatari", "Romanian", "Russian", 
    "Saudi Arabian", "Scottish", "Serbian", "Slovak", "Spanish", "Sri Lankan", 
    "Sudanese", "Swedish", "Swiss", "Syrian", "Thai", "Tibetan", "Tunisian", 
    "Turkish", "Ukrainian", "Uruguayan", "Uzbek", "Venezuelan", "Vietnamese", 
    "Welsh", "Yemeni"
  ];

  const [event, setEvent] = useState<Event>({
    event_hostLName: '',
    event_hostFName: '',
    event_date: new Date(),
    event_time: '',
    event_kosher: false,
    event_foodType: '',
    event_location: {
      city: '',
      street_Name: '',
      street_Num: 0,
      appartment_Num: 0,
      appartment_Floor: 0,
    },
    event_price: '',
    event_warning: ''
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  function handleEventChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value, type } = e.target;
    const{checked}=e.target as HTMLInputElement;
    setEvent((prevEvent) => ({
      ...prevEvent,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function handleAddressChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setEvent((prevEvent) => ({
      ...prevEvent,
      event_location: {
        ...prevEvent.event_location,
        [name]: value,
      }
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const result = await EventMaker(event);

    if (!result.success) {
      console.log(result.error);  
      setErrors({ ...errors, form: result.error });  
    } else {
      alert('Event submitted successfully!');
    }
  }

  return (
          <div>
    <form onSubmit={handleSubmit}>
      <h2>Event Form</h2>

      <input
        type="text"
        name="event_hostFName"
        placeholder="Host First Name"
        value={event.event_hostFName}
        onChange={handleEventChange}
      />

      <input
        type="text"
        name="event_hostLName"
        placeholder="Host Last Name"
        value={event.event_hostLName}
        onChange={handleEventChange}
      />

      <input
        type="date"
        name="event_date"
        value={event.event_date.toISOString().substring(0, 10)}
        onChange={(e) => handleEventChange({
          ...e,
          target: { ...e.target, value: new Date(e.target.value).toISOString() },
        })}
      />

      <input
        type="time"
        name="event_time"
        value={event.event_time}
        onChange={handleEventChange}
      />

      <label>
        <input
          type="checkbox"
          name="event_kosher"
          checked={event.event_kosher}
          onChange={handleEventChange}
        />
        Kosher Event
      </label>

      <label>Food Type (Cuisine):</label>
      <select
        name="event_foodType"
        value={event.event_foodType}
        onChange={handleEventChange}
      >
        <option value="">Select Cuisine Type</option>
        {foodTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="event_price"
        placeholder="Price"
        value={event.event_price}
        onChange={handleEventChange}
      />

      <h3>Location</h3>
      <input
        type="text"
        name="city"
        placeholder="City"
        value={event.event_location.city}
        onChange={handleAddressChange}
      />
      <input
        type="text"
        name="street_Name"
        placeholder="Street Name"
        value={event.event_location.street_Name}
        onChange={handleAddressChange}
      />
      <input
        type="text"
        name="street_Num"
        placeholder="Street Number"
        value={event.event_location.street_Num}
        onChange={handleAddressChange}
      />
      <input
        type="text"
        name="appartment_Num"
        placeholder="Appartment Number"
        value={event.event_location.appartment_Num}
        onChange={handleAddressChange}
      />
      <input
        type="text"
        name="appartment_Floor"
        placeholder="Floor"
        value={event.event_location.appartment_Floor}
        onChange={handleAddressChange}
      />

      <button type="submit">Submit Event</button>
    </form>
    </div>
  );

}
