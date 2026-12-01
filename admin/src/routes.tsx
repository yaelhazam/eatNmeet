import { createBrowserRouter } from 'react-router-dom';
import Register from './pages/register'; 
import CreateEvent from './pages/createEvent';
import React from 'react';
import Homepage from './pages/Homepage';

export const router = createBrowserRouter([
  { path: '/', element: <Homepage /> },
  { path: '/register', element: <Register /> },  
  { path: '/createEvent', element: <CreateEvent /> },  
]);
