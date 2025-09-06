import React from 'react';
import ReactDOM from 'react-dom/client';
import '@react-three/fiber';
import './src/index.css';
import App from './App';

// Data clearing is now handled specifically in Dashboard component for refresh detection

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
