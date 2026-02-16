/**
 * Utilitaires pour gérer le responsive design
 */

// Breakpoints standards
export const BREAKPOINTS = {
  mobile: 0,      // 0-767px
  tablet: 768,    // 768-1023px
  desktop: 1024   // 1024px+
};

/**
 * Détecte le breakpoint actuel
 */
export function getCurrentBreakpoint() {
  const width = window.innerWidth;
  
  if (width < BREAKPOINTS.tablet) return 'mobile';
  if (width < BREAKPOINTS.desktop) return 'tablet';
  return 'desktop';
}

/**
 * Fusionne les propriétés responsive avec les propriétés de base
 * @param {Object} baseOpts - Propriétés de base
 * @param {Object} responsive - Propriétés responsive { mobile: {...}, tablet: {...}, desktop: {...} }
 * @param {string} currentBreakpoint - Breakpoint actuel
 */
export function mergeResponsiveProps(baseOpts, responsive, currentBreakpoint) {
  if (!responsive) return baseOpts;
  
  const breakpointProps = responsive[currentBreakpoint] || {};
  return { ...baseOpts, ...breakpointProps };
}

/**
 * Génère les media queries CSS pour l'export
 */
export function generateMediaQueries(responsive, baseStyles) {
  if (!responsive) return '';
  
  let css = '';
  
  // Mobile
  if (responsive.mobile) {
    css += `
@media (max-width: ${BREAKPOINTS.tablet - 1}px) {
${Object.entries(responsive.mobile).map(([key, value]) => 
  `  ${camelToKebab(key)}: ${value};`
).join('\n')}
}`;
  }
  
  // Tablet
  if (responsive.tablet) {
    css += `
@media (min-width: ${BREAKPOINTS.tablet}px) and (max-width: ${BREAKPOINTS.desktop - 1}px) {
${Object.entries(responsive.tablet).map(([key, value]) => 
  `  ${camelToKebab(key)}: ${value};`
).join('\n')}
}`;
  }
  
  // Desktop
  if (responsive.desktop) {
    css += `
@media (min-width: ${BREAKPOINTS.desktop}px) {
${Object.entries(responsive.desktop).map(([key, value]) => 
  `  ${camelToKebab(key)}: ${value};`
).join('\n')}
}`;
  }
  
  return css;
}

/**
 * Convertit camelCase en kebab-case
 */
function camelToKebab(str) {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Crée un objet responsive vide avec les 3 breakpoints
 */
export function createEmptyResponsive() {
  return {
    mobile: {},
    tablet: {},
    desktop: {}
  };
}

/**
 * Vérifie si un élément a des propriétés responsive
 */
export function hasResponsiveProps(element) {
  return element.responsive && Object.keys(element.responsive).some(
    breakpoint => Object.keys(element.responsive[breakpoint]).length > 0
  );
}
