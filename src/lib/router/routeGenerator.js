// src/lib/router/routeGenerator.js
// Utilitaires pour générer les routes automatiquement

/**
 * Génère les routes à partir de la configuration
 * @param {Object} routeConfig - Configuration des routes
 * @returns {Array} - Tableau des routes générées
 */
export function generateRoutes(routeConfig) {
  const routes = [];
  
  Object.entries(routeConfig).forEach(([path, config]) => {
    routes.push({
      path,
      component: config.component,
      layout: config.layout,
      protected: config.protected || false,
      adminOnly: config.adminOnly || false,
    });
  });
  
  // Trier les routes par spécificité (routes dynamiques en dernier)
  return routes.sort((a, b) => {
    const aDynamic = a.path.includes('[');
    const bDynamic = b.path.includes('[');
    
    if (aDynamic && !bDynamic) return 1;
    if (!aDynamic && bDynamic) return -1;
    
    // Trier par longueur de chemin (plus spécifique en premier)
    return b.path.length - a.path.length;
  });
}

/**
 * Extrait les paramètres dynamiques d'une route
 * @param {string} pattern - Pattern de la route (ex: /users/[id]/posts/[postId])
 * @param {string} pathname - Chemin actuel (ex: /users/123/posts/456)
 * @returns {Object} - Objet contenant les paramètres extraits
 */
export function extractParams(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathnameParts = pathname.split('/').filter(Boolean);
  
  if (patternParts.length !== pathnameParts.length) {
    return null;
  }
  
  const params = {};
  
  for (let i = 0; i < patternParts.length; i++) {
    const patternPart = patternParts[i];
    const pathnamePart = pathnameParts[i];
    
    if (patternPart.startsWith('[') && patternPart.endsWith(']')) {
      // Paramètre dynamique
      const paramName = patternPart.slice(1, -1);
      params[paramName] = pathnamePart;
    } else if (patternPart !== pathnamePart) {
      // Partie statique qui ne correspond pas
      return null;
    }
  }
  
  return params;
}

/**
 * Vérifie si une route correspond à un pattern
 * @param {string} pattern - Pattern de la route
 * @param {string} pathname - Chemin à vérifier
 * @returns {boolean} - True si la route correspond
 */
export function matchRoute(pattern, pathname) {
  return extractParams(pattern, pathname) !== null;
}

/**
 * Génère un chemin à partir d'un pattern et de paramètres
 * @param {string} pattern - Pattern de la route (ex: /users/[id]/posts/[postId])
 * @param {Object} params - Paramètres à injecter (ex: { id: '123', postId: '456' })
 * @returns {string} - Chemin généré (ex: /users/123/posts/456)
 */
export function generatePath(pattern, params = {}) {
  return pattern.replace(/\[([^\]]+)\]/g, (match, paramName) => {
    if (params[paramName] === undefined) {
      throw new Error(`Missing parameter "${paramName}" for route "${pattern}"`);
    }
    return params[paramName];
  });
}

/**
 * Hook pour accéder aux paramètres de route
 * @returns {Object} - Paramètres de la route actuelle
 */
export function useRouteParams() {
  // Cette fonction sera implémentée avec un contexte React
  // pour fournir les paramètres de route aux composants
  return {};
}

/**
 * Fonction pour naviguer programmatiquement
 * @param {string} path - Chemin de destination
 * @param {Object} options - Options de navigation
 */
export function navigate(path, options = {}) {
  if (typeof window !== 'undefined') {
    if (options.replace) {
      window.history.replaceState(null, '', path);
    } else {
      window.history.pushState(null, '', path);
    }
    
    // Déclencher un événement pour notifier le changement de route
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

/**
 * Utilitaire pour créer des liens avec paramètres
 * @param {string} href - Chemin de base
 * @param {Object} params - Paramètres à ajouter
 * @returns {string} - URL complète
 */
export function createLink(href, params = {}) {
  const url = new URL(href, window.location.origin);
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, value.toString());
    }
  });
  
  return url.pathname + url.search;
}
