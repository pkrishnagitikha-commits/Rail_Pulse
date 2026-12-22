import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { RailProvider } from './context/RailContext.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <RailProvider>
        <App />
      </RailProvider>
    </BrowserRouter>
  </React.StrictMode>
);
