// src/lib/router/hooks.js
// Hooks personnalisés pour le système de routing
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { generatePath } from './routeGenerator';

/**
 * Hook pour accéder aux paramètres de route
 * @returns {Object} - Paramètres de la route actuelle
 */
export function useRouteParams() {
  return useParams();
}

/**
 * Hook pour la navigation programmatique
 * @returns {Function} - Fonction de navigation
 */
export function useRouter() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const push = (path, options = {}) => {
    navigate(path, { replace: false, ...options });
  };
  
  const replace = (path, options = {}) => {
    navigate(path, { replace: true, ...options });
  };
  
  const back = () => {
    window.history.back();
  };
  
  const forward = () => {
    window.history.forward();
  };
  
  return {
    push,
    replace,
    back,
    forward,
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
    state: location.state,
  };
}

/**
 * Hook pour créer des liens avec paramètres dynamiques
 * @param {string} pattern - Pattern de la route
 * @returns {Function} - Fonction pour générer des liens
 */
export function useLink(pattern) {
  return (params = {}, searchParams = {}) => {
    let path = generatePath(pattern, params);
    
    if (Object.keys(searchParams).length > 0) {
      const urlParams = new URLSearchParams();
      Object.entries(searchParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          urlParams.set(key, value.toString());
        }
      });
      path += `?${urlParams.toString()}`;
    }
    
    return path;
  };
}

/**
 * Hook pour vérifier si une route est active
 * @param {string} path - Chemin à vérifier
 * @returns {boolean} - True si la route est active
 */
export function useActiveRoute(path) {
  const location = useLocation();
  
  if (path === '/') {
    return location.pathname === '/';
  }
  
  return location.pathname.startsWith(path);
}

/**
 * Hook pour accéder aux query parameters
 * @returns {Object} - Objet contenant les query parameters
 */
export function useSearchParams() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const searchParams = new URLSearchParams(location.search);
  const params = {};
  
  for (const [key, value] of searchParams.entries()) {
    params[key] = value;
  }
  
  const setSearchParams = (newParams, options = {}) => {
    const urlParams = new URLSearchParams(location.search);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        urlParams.delete(key);
      } else {
        urlParams.set(key, value.toString());
      }
    });
    
    const newSearch = urlParams.toString();
    const newPath = location.pathname + (newSearch ? `?${newSearch}` : '');
    
    navigate(newPath, { replace: options.replace || false });
  };
  
  return [params, setSearchParams];
}
