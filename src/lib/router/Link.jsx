// src/lib/router/Link.jsx
// Composant Link personnalisé pour le système de routing
import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { generatePath } from './routeGenerator';

/**
 * Composant Link avec support des routes dynamiques
 * @param {Object} props - Props du composant
 * @param {string} props.href - Chemin de destination (peut contenir des paramètres dynamiques)
 * @param {Object} props.params - Paramètres pour les routes dynamiques
 * @param {Object} props.searchParams - Paramètres de query string
 * @param {boolean} props.replace - Remplacer l'entrée d'historique au lieu d'ajouter
 * @param {string} props.className - Classes CSS
 * @param {React.ReactNode} props.children - Contenu du lien
 */
const Link = ({ 
  href, 
  params = {}, 
  searchParams = {}, 
  replace = false, 
  className, 
  children, 
  ...props 
}) => {
  // Générer le chemin avec les paramètres dynamiques
  let path = href;
  
  if (Object.keys(params).length > 0) {
    path = generatePath(href, params);
  }
  
  // Ajouter les paramètres de query string
  if (Object.keys(searchParams).length > 0) {
    const urlParams = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        urlParams.set(key, value.toString());
      }
    });
    path += `?${urlParams.toString()}`;
  }
  
  return (
    <RouterLink 
      to={path} 
      replace={replace} 
      className={className}
      {...props}
    >
      {children}
    </RouterLink>
  );
};

export default Link;
