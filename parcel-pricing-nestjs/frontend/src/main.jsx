// This file starts React and puts the App component on the page.
import { StrictMode } from 'react';
// Get the React function that connects a component to the HTML page.
import { createRoot } from 'react-dom/client';
// Load the styles that apply across the page.
import './index.css';
// Load the calculator component that React should display.
import App from './App.jsx';

// React renders the app inside the root element in index.html.
const root = createRoot(document.getElementById('root'));

// Show the React app inside that element.
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
