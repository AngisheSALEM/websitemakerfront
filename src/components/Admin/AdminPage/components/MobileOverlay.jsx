import React from 'react';

const MobileOverlay = ({ isVisible, onClose }) => {
  if (!isVisible) return null;

  return (
    <div 
      className={` mobile-overlay ${isVisible ? ' active' : ''}`}
      onClick={onClose}
      aria-hidden="true"
    />
  );
};

export default MobileOverlay;
