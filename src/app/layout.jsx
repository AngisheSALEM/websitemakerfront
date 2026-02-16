// src/app/layout.jsx
// Layout racine de l'application
import React from 'react';
import '../App.css';

const RootLayout = ({ children }) => {
  return (
    <div className="app-root">
      {children}
    </div>
  );
};

export default RootLayout;
