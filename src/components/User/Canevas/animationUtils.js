/**
 * Utilitaires pour gérer les animations
 */

// Types d'animations disponibles
export const ANIMATION_TYPES = {
  // Hover animations
  SCALE: 'scale',
  LIFT: 'lift',
  GLOW: 'glow',
  ROTATE: 'rotate',
  
  // Click animations
  BOUNCE: 'bounce',
  PULSE: 'pulse',
  SHAKE: 'shake',
  
  // Entrance animations
  FADE_IN: 'fadeIn',
  SLIDE_IN: 'slideIn',
  ZOOM_IN: 'zoomIn'
};

// Définitions des animations CSS
export const ANIMATION_DEFINITIONS = {
  scale: {
    hover: 'transform: scale(1.05); transition: transform 0.3s ease;',
    default: 'transform: scale(1); transition: transform 0.3s ease;'
  },
  lift: {
    hover: 'transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.2); transition: all 0.3s ease;',
    default: 'transform: translateY(0); box-shadow: 0 2px 5px rgba(0,0,0,0.1); transition: all 0.3s ease;'
  },
  glow: {
    hover: 'box-shadow: 0 0 20px rgba(255, 151, 112, 0.6); transition: box-shadow 0.3s ease;',
    default: 'box-shadow: none; transition: box-shadow 0.3s ease;'
  },
  rotate: {
    hover: 'transform: rotate(5deg); transition: transform 0.3s ease;',
    default: 'transform: rotate(0deg); transition: transform 0.3s ease;'
  },
  bounce: {
    keyframes: `
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}`,
    style: 'animation: bounce 0.5s ease;'
  },
  pulse: {
    keyframes: `
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}`,
    style: 'animation: pulse 0.5s ease;'
  },
  shake: {
    keyframes: `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}`,
    style: 'animation: shake 0.5s ease;'
  },
  fadeIn: {
    keyframes: `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}`,
    style: 'animation: fadeIn 0.5s ease;'
  },
  slideIn: {
    keyframes: `
@keyframes slideIn {
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}`,
    style: 'animation: slideIn 0.5s ease;'
  },
  zoomIn: {
    keyframes: `
@keyframes zoomIn {
  from { transform: scale(0); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}`,
    style: 'animation: zoomIn 0.5s ease;'
  }
};

/**
 * Génère les styles CSS pour les animations
 */
export function getAnimationStyles(animations = {}) {
  if (!animations) return {};
  
  const styles = {};
  
  // Animation au hover
  if (animations.hover && ANIMATION_DEFINITIONS[animations.hover]) {
    const def = ANIMATION_DEFINITIONS[animations.hover];
    if (def.default) {
      // Parser le style default
      const defaultStyles = parseStyleString(def.default);
      Object.assign(styles, defaultStyles);
    }
  }
  
  // Animation d'entrée
  if (animations.entrance && ANIMATION_DEFINITIONS[animations.entrance]) {
    const def = ANIMATION_DEFINITIONS[animations.entrance];
    if (def.style) {
      const entranceStyles = parseStyleString(def.style);
      Object.assign(styles, entranceStyles);
    }
  }
  
  // Durée et délai personnalisés
  if (animations.duration) {
    styles.animationDuration = `${animations.duration}s`;
    styles.transitionDuration = `${animations.duration}s`;
  }
  
  if (animations.delay) {
    styles.animationDelay = `${animations.delay}s`;
  }
  
  return styles;
}

/**
 * Génère les handlers d'événements pour les animations
 */
export function getAnimationHandlers(animations = {}) {
  const handlers = {};
  
  // Hover animation
  if (animations.hover && ANIMATION_DEFINITIONS[animations.hover]) {
    const def = ANIMATION_DEFINITIONS[animations.hover];
    
    handlers.onMouseEnter = (e) => {
      if (def.hover) {
        const hoverStyles = parseStyleString(def.hover);
        Object.assign(e.currentTarget.style, hoverStyles);
      }
    };
    
    handlers.onMouseLeave = (e) => {
      if (def.default) {
        const defaultStyles = parseStyleString(def.default);
        Object.assign(e.currentTarget.style, defaultStyles);
      }
    };
  }
  
  // Click animation
  if (animations.click && ANIMATION_DEFINITIONS[animations.click]) {
    const def = ANIMATION_DEFINITIONS[animations.click];
    
    handlers.onClick = (e) => {
      if (def.style) {
        const clickStyles = parseStyleString(def.style);
        Object.assign(e.currentTarget.style, clickStyles);
        
        // Retirer l'animation après qu'elle soit terminée
        setTimeout(() => {
          e.currentTarget.style.animation = '';
        }, (animations.duration || 0.5) * 1000);
      }
    };
  }
  
  return handlers;
}

/**
 * Parse une chaîne de style CSS en objet
 */
function parseStyleString(styleString) {
  const styles = {};
  const declarations = styleString.split(';').filter(d => d.trim());
  
  declarations.forEach(declaration => {
    const [property, value] = declaration.split(':').map(s => s.trim());
    if (property && value) {
      // Convertir kebab-case en camelCase
      const camelProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
      styles[camelProperty] = value;
    }
  });
  
  return styles;
}

/**
 * Génère les keyframes CSS pour l'export
 */
export function generateKeyframesCSS(animations = {}) {
  if (!animations) return '';
  
  let css = '';
  
  // Ajouter les keyframes nécessaires
  ['hover', 'click', 'entrance'].forEach(type => {
    const animType = animations[type];
    if (animType && ANIMATION_DEFINITIONS[animType]?.keyframes) {
      css += ANIMATION_DEFINITIONS[animType].keyframes + '\n';
    }
  });
  
  return css;
}

/**
 * Vérifie si un élément a des animations
 */
export function hasAnimations(element) {
  return element.animations && Object.keys(element.animations).length > 0;
}
