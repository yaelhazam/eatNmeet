// כתובת השרת נקבעת בקובץ .env של האפליקציה (EXPO_PUBLIC_API_URL). בלי קובץ, ברירת המחדל היא השרת המקומי.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:5000/api';

export async function CreateUser(url: string, data: any) {
  const response = await fetch(`${BASE_URL}/${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok)
    throw new Error(response.statusText);
  return await response.json();
}
export async function LoginUser(url: string, email: string, password: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_email: email, user_password: password })
    });
    if (!response.ok) {
      throw new Error(response.statusText);
    }
    return await response.json();
  } catch (error) {
    console.log(error);
  }
}
export async function GetUsersEvents(url: string, id: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`Failed to fetch events. Status: ${response.status}, Message: ${response.statusText}`);
      throw new Error(`Failed to fetch events: ${response.statusText}`);
    }

    const jsonResponse = await response.json();

    if (!Array.isArray(jsonResponse)) {
      console.warn("Unexpected response format:", jsonResponse);
      return [];
    }

    return jsonResponse;
  } catch (error: any) {
    console.error("Error fetching events for user", id, "Error:", error.message || error);
    throw new Error("An error occurred while fetching events. Please try again later.");
  }
}

export async function GetUser(url: string, id: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching user:", error);
    throw new Error("An error occurred while fetching the user. Please try again later.");
  }
}
export async function UpdateUser(url: string, id: string, data: any) {
  try {
    const response = await fetch(`${BASE_URL}/${url}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data), 
    });

    if (!response.ok) {
      const errorResponse = await response.json(); 
      console.error("Server Error Response:", errorResponse);
      throw new Error(`Failed to update user's data: ${errorResponse.msg || response.statusText}`);
    }

    const updatedUser = await response.json(); 
    return updatedUser; 
  } catch (error) {
    console.error("Error Editing user:", error);
    throw new Error("An error occurred while editing the user's data. Please try again later.");
  }
}

export async function CreateEvent(url: string, data: any) {
  const response = await fetch(`${BASE_URL}/${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok)
    throw new Error(response.statusText);
  return await response.json();
}
export async function RemoveParticipantFromEvent(url: string, eventId: string, userId: any) {
  console.log("Event ID:", eventId, "User ID:", userId); 
  try {
    const response = await fetch(`${BASE_URL}/${url}/${eventId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ _id: userId }),
    });

    if (!response.ok) {
      console.error("Response error:", response.status, response.statusText);
      const errorText = await response.text();
      console.error("Error details from server:", errorText);
      throw new Error(errorText || "Unexpected server error");
    }

    const jsonResponse = await response.json();
    console.log("Server response JSON:", jsonResponse);
    return jsonResponse;
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error while removing user:", error.message);
      alert(`Failed to remove user from event: ${error.message}`);
    } else {
      console.error("Unknown error:", error);
      alert("An unknown error occurred while removing user from event.");
    }
    throw new Error("An error occurred while communicating with the server.");
  }
}

export async function GetEvents(url: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch events: ${response.statusText}`);
    }
    let data = await response.json();
    return data.events.filter((event: any) => new Date(event.event_date) > new Date());
  } catch (error) {
    console.error("Error fetching events:", error);
    throw new Error("An error occurred while fetching events. Please try again later.");
  }
}
export async function GetEvent(url: string, id: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch event: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.log('id', id);
    console.error("Error fetching event:", error);
    throw new Error("An error occurred while fetching the event. Please try again later.");
  }
}

export async function SearchEvents(url: string, filters: any) {
  console.log("Sending request to server with filters:", filters); 
  try {
    const response = await fetch(`${BASE_URL}/${url}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(filters),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Server response data:", data); 
    return data;
  } catch (error) {
    console.error("Error in SearchEvents:", error);
    throw error;
  }
}

export async function GetEventsForNextWeek(url: string) {
  const response = await fetch(`${BASE_URL}/${url}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(response.statusText);
  }
  return await response.json();
}
export async function ParticipantsOfEvent(url: string, id: string) {//
  const response = await fetch(`${BASE_URL}/${url}/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error(response.statusText);
  }
  return await response.json();
}
export async function AddPariticipantToEvent(url: string, id: string, userId: string) {
  try {
    const response = await fetch(`${BASE_URL}/${url}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ _id: userId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText);
    }

    return await response.json();
  } catch (error) {
    console.error("Error in AddPariticipantToEvent:", error);
    throw error;
  }
}



