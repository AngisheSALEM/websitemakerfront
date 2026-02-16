// src/lib/router/LoadingSpinner.jsx
// Composant de chargement pour les routes lazy
import React from 'react';
import SkeletonLoader from '../../components/common/SkeletonLoader';

const LoadingSpinner = ({ message = "Chargement..." }) => {
  return <SkeletonLoader type="simple" message={message} fullScreen={true} />;
};

export default LoadingSpinner;
