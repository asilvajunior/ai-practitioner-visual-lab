import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { SpeedProvider } from './lib/SpeedContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SpeedProvider>
        <App />
      </SpeedProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
