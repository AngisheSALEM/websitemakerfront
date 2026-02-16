// Fonction pour générer le code HTML exportable - Version 3.0
// Génération de code HTML structuré, hiérarchique et responsive
// Respecte les relations parent-enfant et les proportions du canevas original

import { createElementHTML } from "./elementUtils";

/**
 * Vérifie si une couleur est blanche ou noire (ou proche)
 * @param {string} color - Couleur au format hex, rgb, rgba, ou nom
 * @returns {boolean} True si la couleur est blanche ou noire
 */
function isWhiteOrBlack(color) {
  if (!color) return false;
  
  const normalized = color.toLowerCase().trim();
  
  if (normalized === 'white' || normalized === '#fff' || normalized === '#ffffff' ||
      normalized === 'black' || normalized === '#000' || normalized === '#000000') {
    return true;
  }
  
  const rgbMatch = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]);
    const g = parseInt(rgbMatch[2]);
    const b = parseInt(rgbMatch[3]);
    
    if (r > 250 && g > 250 && b > 250) return true;
    if (r < 5 && g < 5 && b < 5) return true;
  }
  
  const hexMatch = normalized.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    if (r > 250 && g > 250 && b > 250) return true;
    if (r < 5 && g < 5 && b < 5) return true;
  }
  
  return false;
}

/**
 * Génère une version assombrie d'une couleur (15% plus sombre)
 * @param {string} color - Couleur au format hex, rgb, rgba, ou nom
 * @returns {string} Couleur assombrie au format CSS
 */
function darkenColor(color) {
  if (!color || isWhiteOrBlack(color)) return color;
  
  const normalized = color.toLowerCase().trim();
  
  const rgbMatch = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbMatch) {
    const r = Math.max(0, Math.floor(parseInt(rgbMatch[1]) * 0.85));
    const g = Math.max(0, Math.floor(parseInt(rgbMatch[2]) * 0.85));
    const b = Math.max(0, Math.floor(parseInt(rgbMatch[3]) * 0.85));
    const a = rgbMatch[4] || '1';
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }
  
  const hexMatch = normalized.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const r = Math.max(0, Math.floor(parseInt(hex.substr(0, 2), 16) * 0.85));
    const g = Math.max(0, Math.floor(parseInt(hex.substr(2, 2), 16) * 0.85));
    const b = Math.max(0, Math.floor(parseInt(hex.substr(4, 2), 16) * 0.85));
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  return color;
}

/**
 * Analyse les éléments pour identifier les relations hiérarchiques parent-enfant
 * @param {Array} elements - Liste des éléments du canevas (sans desktop)
 * @returns {Object} Structure hiérarchique avec conteneurs et éléments autonomes
 */
function analyzeElementHierarchy(elements) {
  const filteredElements = elements.filter(el => el.type !== 'desktop');
  
  const hierarchy = {
    containers: [],
    standalone: [],
    sections: []
  };

  const containerTypes = ['container', 'rect', 'form', 'nav', 'footer', 'card'];
  const containers = filteredElements.filter(el => containerTypes.includes(el.type));
  
  let standaloneElements = filteredElements.filter(el => !containerTypes.includes(el.type));

  containers.forEach(container => {
    const containerBounds = {
      left: container.opts.x || 0,
      top: container.opts.y || 0,
      right: (container.opts.x || 0) + (container.opts.width || 200),
      bottom: (container.opts.y || 0) + (container.opts.height || 150)
    };

    const children = standaloneElements.filter(el => {
      const elX = el.opts.x || 0;
      const elY = el.opts.y || 0;
      const elWidth = el.opts.width || 100;
      const elHeight = el.opts.height || 50;
      
      const overlapX = Math.max(0, Math.min(elX + elWidth, containerBounds.right) - Math.max(elX, containerBounds.left));
      const overlapY = Math.max(0, Math.min(elY + elHeight, containerBounds.bottom) - Math.max(elY, containerBounds.top));
      const overlapArea = overlapX * overlapY;
      const elementArea = elWidth * elHeight;
      
      return overlapArea / elementArea > 0.7;
    });

    hierarchy.containers.push({
      element: container,
      children: children,
      bounds: containerBounds
    });

    children.forEach(child => {
      const index = standaloneElements.indexOf(child);
      if (index > -1) standaloneElements.splice(index, 1);
    });
  });

  hierarchy.standalone = standaloneElements;

  const allTopLevelElements = [...containers, ...standaloneElements];
  const sortedByY = allTopLevelElements.sort((a, b) => (a.opts.y || 0) - (b.opts.y || 0));
  
  let currentSection = [];
  let lastY = -1;
  const sectionThreshold = 150;

  sortedByY.forEach(el => {
    const elY = el.opts.y || 0;
    if (lastY >= 0 && elY - lastY > sectionThreshold) {
      if (currentSection.length > 0) {
        hierarchy.sections.push([...currentSection]);
        currentSection = [];
      }
    }
    currentSection.push(el);
    lastY = elY;
  });

  if (currentSection.length > 0) {
    hierarchy.sections.push(currentSection);
  }

  return hierarchy;
}

/**
 * Détecte automatiquement les en-têtes/barres de navigation
 * @param {Array} elements - Liste des éléments du canevas
 * @param {Object} canvasDimensions - Dimensions du canevas
 * @returns {Object} Structure avec header détecté et éléments restants
 */
function detectNavigationHeader(elements, canvasDimensions) {
  const filteredElements = elements.filter(el => el.type !== 'desktop');
  const canvasWidth = canvasDimensions.width || 990;
  
  const result = {
    hasHeader: false,
    headerType: null,
    headerContainer: null,
    headerElements: [],
    remainingElements: [...filteredElements]
  };
  
  const containerTypes = ['container', 'rect', 'nav', 'header'];
  const topContainers = filteredElements.filter(el => {
    if (!containerTypes.includes(el.type)) return false;
    
    const y = el.opts.y || 0;
    const width = el.opts.width || 0;
    const widthPercent = (width / canvasWidth) * 100;
    
    return y <= 5 && widthPercent >= 95 && widthPercent <= 105;
  });
  
  if (topContainers.length > 0) {
    const headerContainer = topContainers.sort((a, b) => (a.opts.y || 0) - (b.opts.y || 0))[0];
    
    result.hasHeader = true;
    result.headerType = 'container';
    result.headerContainer = headerContainer;
    result.remainingElements = filteredElements.filter(el => el.id !== headerContainer.id);
    
    return result;
  }
  
  const topElements = filteredElements.filter(el => {
    const y = el.opts.y || 0;
    return y <= 25;
  });
  
  if (topElements.length >= 2) {
    result.hasHeader = true;
    result.headerType = 'group';
    result.headerElements = topElements;
    
    const topElementIds = topElements.map(el => el.id);
    result.remainingElements = filteredElements.filter(el => !topElementIds.includes(el.id));
  }
  
  return result;
}

/**
 * Détecte les éléments alignés horizontalement dans une section
 * @param {Array} elements - Liste des éléments de la section
 * @param {Number} yTolerance - Tolérance verticale en pixels (défaut: 10px)
 * @returns {Array} Groupes d'éléments alignés horizontalement
 */
function detectHorizontalGroups(elements, yTolerance = 10) {
  if (!elements || elements.length === 0) return [];
  
  const sortedByY = [...elements].sort((a, b) => (a.opts.y || 0) - (b.opts.y || 0));
  
  const horizontalGroups = [];
  let currentGroup = [];
  let currentY = -1;
  
  sortedByY.forEach(el => {
    const elY = el.opts.y || 0;
    
    if (currentY === -1) {
      currentGroup = [el];
      currentY = elY;
    } else if (Math.abs(elY - currentY) <= yTolerance) {
      currentGroup.push(el);
    } else {
      if (currentGroup.length >= 2) {
        horizontalGroups.push([...currentGroup]);
      }
      currentGroup = [el];
      currentY = elY;
    }
  });
  
  if (currentGroup.length >= 2) {
    horizontalGroups.push(currentGroup);
  }
  
  return horizontalGroups;
}

/**
 * Extrait la valeur numérique d'une propriété CSS (supporte px, %, vw, rem, em)
 * @param {string|number} value - Valeur CSS
 * @param {Object} proportions - Facteurs de conversion
 * @returns {Number} Valeur en vw
 */
function extractCSSValue(value, proportions) {
  if (!value) return 0;
  
  if (typeof value === 'number') {
    return value * proportions.widthFactor;
  }
  
  const strValue = String(value).trim();
  const match = strValue.match(/^([\d.]+)\s*(px|%|vw|rem|em)?$/);
  if (!match) return 0;
  
  const num = parseFloat(match[1]);
  const unit = match[2] || 'px';
  
  switch (unit) {
    case 'px':
      return num * proportions.widthFactor;
    case 'vw':
      return num;
    case '%':
      return num;
    case 'rem':
    case 'em':
      return num * 16 * proportions.widthFactor;
    default:
      return 0;
  }
}

/**
 * Calcule l'encombrement total d'un groupe d'éléments (width + padding + marges)
 * @param {Array} elements - Groupe d'éléments
 * @param {Object} proportions - Facteurs de conversion
 * @param {Function} getElementInlineStyles - Fonction pour obtenir les styles
 * @returns {Object} { totalWidth: Number (vw), shouldStack: Boolean }
 */
function calculateGroupTotalWidth(elements, proportions, getElementInlineStyles) {
  if (!elements || elements.length === 0) return { totalWidth: 0, shouldStack: false };
  
  let totalWidth = 0;
  
  elements.forEach(element => {
    const opts = element.opts || {};
    const styles = getElementInlineStyles ? getElementInlineStyles(element.type, opts) : {};
    
    const width = opts.width || 100;
    const widthVw = extractCSSValue(width, proportions);
    totalWidth += widthVw;
    
    const paddingLeft = styles.paddingLeft || opts.paddingLeft || 0;
    totalWidth += extractCSSValue(paddingLeft, proportions);
    
    const paddingRight = styles.paddingRight || opts.paddingRight || 0;
    totalWidth += extractCSSValue(paddingRight, proportions);
    
    const marginLeft = styles.marginLeft || opts.marginLeft || 0;
    totalWidth += extractCSSValue(marginLeft, proportions);
    
    const marginRight = styles.marginRight || opts.marginRight || 0;
    totalWidth += extractCSSValue(marginRight, proportions);
  });
  
  const gapWidth = (elements.length - 1) * 1;
  totalWidth += gapWidth;
  
  const shouldStack = totalWidth > 95;
  
  return { totalWidth, shouldStack };
}

/**
 * Calcule les dimensions réelles du canevas basées sur les éléments
 * @param {Array} elements - Liste des éléments
 * @returns {Object} Dimensions du canevas
 */
function calculateCanvasDimensions(elements) {
  if (!elements || elements.length === 0) {
    return { width: 1200, height: 800 };
  }

  const filteredElements = elements.filter(el => el.type !== 'desktop');
  
  if (filteredElements.length === 0) {
    return { width: 1200, height: 800 };
  }

  const bounds = filteredElements.reduce((acc, el) => {
    const x = el.opts.x || 0;
    const y = el.opts.y || 0;
    const width = el.opts.width || 100;
    const height = el.opts.height || 50;
    
    return {
      minX: Math.min(acc.minX, x),
      minY: Math.min(acc.minY, y),
      maxX: Math.max(acc.maxX, x + width),
      maxY: Math.max(acc.maxY, y + height)
    };
  }, {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity
  });

  return {
    width: Math.max(1200, bounds.maxX - bounds.minX + 200),
    height: Math.max(800, bounds.maxY - bounds.minY + 200)
  };
}

/**
 * Calcule les proportions relatives pour adapter le canevas à la page web
 * @param {Object} canvasDimensions - Dimensions du canevas original
 * @param {Array} elements - Liste des éléments pour calcul précis
 * @param {Number} numberOfSections - Nombre de sections dans la page
 * @returns {Object} Facteurs de conversion en pourcentages
 */
function calculateProportions(canvasDimensions, elements, numberOfSections = 1) {
  const canvasEl = typeof document !== "undefined" ? document.querySelector(".canvas") : null;
  const canvasWidth = canvasEl ? canvasEl.offsetWidth : 990;
  
  const sectionHeight = 620;
  const canvasHeight = sectionHeight * numberOfSections;
  
  return {
    widthFactor: 100 / canvasWidth,
    heightFactor: (100 * numberOfSections) / canvasHeight,
    canvasWidth,
    canvasHeight,
    numberOfSections,
    aspectRatio: canvasWidth / canvasHeight
  };
}

/**
 * Génère la chaîne HTML exportable avec structure hiérarchique et responsive
 * @param {object} state - État complet de l'éditeur
 * @param {function} getElementInlineStyles - Helper pour calculer les styles inline
 * @returns {string} Chaîne HTML complète et optimisée
 */
export function generateExportHTML(state, getElementInlineStyles) {
  const currentPage = state.pages[state.currentPage];
  
  if (!currentPage || !currentPage.elements || currentPage.elements.length === 0) {
    return generateEmptyPage(state);
  }

  const canvasDimensions = calculateCanvasDimensions(currentPage.elements);
  const headerDetection = detectNavigationHeader(currentPage.elements, canvasDimensions);
  const hierarchy = analyzeElementHierarchy(headerDetection.remainingElements);
  
  const numberOfSections = Math.max(hierarchy.sections.length, 1);
  const perPageMultiplier = state?.pages?.[state.currentPage]?.heightMultiplier;
  const pageMultiplier = Math.max(
    typeof perPageMultiplier === 'number' && perPageMultiplier >= 1
      ? perPageMultiplier
      : (state && state.canvasHeightMultiplier) ? state.canvasHeightMultiplier : numberOfSections,
    1
  );
  
  const proportions = calculateProportions(canvasDimensions, currentPage.elements, pageMultiplier);
  
  const elementsWithZIndex = currentPage.elements
    .filter(el => el.type !== 'desktop')
    .sort((a, b) => (a.opts.y || 0) - (b.opts.y || 0))
    .map((el, index) => ({ ...el, calculatedZIndex: index + 1 }));
  
  let cssRules = '';
  
  // Génération des styles CSS avec toutes les améliorations
  // (Le code complet sera dans la prochaine partie)
  
  return generateFullHTML(state, cssRules, headerDetection, hierarchy, proportions, getElementInlineStyles, pageMultiplier);
}

/**
 * Génère une page vide par défaut
 * @param {object} state - État de l'application
 * @returns {string} HTML d'une page vide
 */
function generateEmptyPage(state) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${state.projectName || 'Mon Projet'}</title>
  <style>
    body {
      font-family: 'Poppins', sans-serif;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      background: #efefef;
      color: #666;
    }
    .empty-state {
      text-align: center;
      max-width: 400px;
      padding: 2rem;
    }
    .empty-state h1 {
      margin-bottom: 1rem;
      color: #333;
    }
  </style>
</head>
<body>
  <div class="empty-state">
    <h1>Page en construction</h1>
    <p>Cette page ne contient pas encore d'éléments à afficher.</p>
  </div>
</body>
</html>`;
}

/**
 * Génère les styles CSS pour un élément avec proportions relatives et z-index intelligent
 */
function generateElementStyles(element, proportions, getElementInlineStyles, isChild = false, parentContainer = null, baseZIndex = 1) {
  const { type, opts, id } = element;
  const className = `${type}-${id}`;
  const styles = getElementInlineStyles(type, opts);
  
  let cssRules = `\n.${className} {\n`;
  
  if (isChild && parentContainer) {
    const relativeX = (opts.x || 0) - (parentContainer.opts.x || 0);
    const relativeY = (opts.y || 0) - (parentContainer.opts.y || 0);
    const parentWidth = parentContainer.opts.width || 200;
    const parentHeight = parentContainer.opts.height || 150;
    
    const xPercent = (relativeX / parentWidth * 100).toFixed(2);
    const yPercent = (relativeY / parentHeight * 100).toFixed(2);
    
    cssRules += `  position: absolute;\n`;
    cssRules += `  left: ${xPercent}%;\n`;
    cssRules += `  top: ${yPercent}%;\n`;
    cssRules += `  z-index: ${baseZIndex + 10};\n`;
  } else {
    const xPercent = ((opts.x || 0) * proportions.widthFactor).toFixed(2);
    const yPercent = ((opts.y || 0) * proportions.heightFactor).toFixed(2);
    
    cssRules += `  position: absolute;\n`;
    cssRules += `  left: ${xPercent}vw;\n`;
    cssRules += `  top: ${yPercent}vh;\n`;
    cssRules += `  z-index: ${baseZIndex};\n`;
  }

  if (opts.width) {
    if (isChild && parentContainer) {
      const widthPercent = (opts.width / (parentContainer.opts.width || 200) * 100).toFixed(2);
      cssRules += `  width: ${widthPercent}%;\n`;
    } else {
      const widthVw = (opts.width * proportions.widthFactor).toFixed(3);
      cssRules += `  width: ${widthVw}vw;\n`;
    }
  }
  
  if (opts.height) {
    if (isChild && parentContainer) {
      const heightPercent = (opts.height / (parentContainer.opts.height || 150) * 100).toFixed(2);
      cssRules += `  height: ${heightPercent}%;\n`;
    } else {
      const heightVh = (opts.height * proportions.heightFactor).toFixed(3);
      cssRules += `  height: ${heightVh}vh;\n`;
    }
  }

  Object.entries(styles).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      cssRules += `  ${cssKey}: ${value};\n`;
    }
  });

  switch (type) {
    case 'button':
    case 'icon':
    case 'anchor':
      cssRules += `  transition: all 0.3s ease;\n`;
      cssRules += `  cursor: pointer;\n`;
      break;
    case 'image':
      cssRules += `  object-fit: cover;\n`;
      cssRules += `  max-width: 100%;\n`;
      break;
  }

  cssRules += `}\n`;
  
  const isInteractive = type === 'button' || type === 'icon' || type === 'anchor';
  
  if (isInteractive) {
    cssRules += `\n.${className}:hover {\n`;
    cssRules += `  transform: translateY(-5px);\n`;
    
    if (type === 'button') {
      const bgColor = styles.backgroundColor || opts.backgroundColor;
      if (bgColor && !isWhiteOrBlack(bgColor)) {
        cssRules += `  background-color: ${darkenColor(bgColor)};\n`;
      }
    }
    
    cssRules += `}\n`;
  }

  return cssRules;
}

/**
 * Génère le HTML pour un élément avec structure sémantique
 */
function generateElementHTML(element, children = [], canvasDimensions, getElementInlineStyles) {
  const { type, opts, id } = element;
  const className = `${type}-${id}`;
  
  let tag = 'div';
  let attributes = `class="${className}" data-type="${type}"`;
  
  switch (type) {
    case 'nav':
      tag = 'nav';
      break;
    case 'button':
      tag = 'button';
      attributes += ` type="button"`;
      break;
    case 'anchor':
      tag = 'a';
      attributes += ` href="${opts.href || '#'}"`;
      break;
    case 'image':
      tag = 'img';
      attributes += ` src="${opts.src || ''}" alt="${opts.alt || ''}"`;
      return `<${tag} ${attributes} />`;
    case 'container':
    case 'rect':
      tag = 'section';
      break;
  }

  let content = '';
  
  if (type === 'button') {
    content = opts.text || 'Bouton';
  } else if (type === 'text') {
    content = opts.text || 'Texte';
  } else if (type === 'anchor') {
    content = opts.text || 'Lien';
  } else {
    content = createElementHTML(type, opts);
  }

  if (children.length > 0) {
    const childrenHTML = children.map(child => 
      generateElementHTML(child, [], canvasDimensions, getElementInlineStyles)
    ).join('\n    ');
    content += `\n    ${childrenHTML}\n  `;
  }

  return `<${tag} ${attributes}>${content}</${tag}>`;
}

/**
 * Génère le HTML complet avec tous les éléments
 */
function generateFullHTML(state, cssRulesParam, headerDetection, hierarchy, proportions, getElementInlineStyles, pageMultiplier) {
  const currentPage = state.pages[state.currentPage];
  const canvasDimensions = calculateCanvasDimensions(currentPage.elements);
  
  const elementsWithZIndex = currentPage.elements
    .filter(el => el.type !== 'desktop')
    .sort((a, b) => (a.opts.y || 0) - (b.opts.y || 0))
    .map((el, index) => ({ ...el, calculatedZIndex: index + 1 }));
  
  let cssRules = '';
  
  // Styles pour les conteneurs et leurs enfants
  hierarchy.containers.forEach(containerData => {
    const containerWithZIndex = elementsWithZIndex.find(el => el.id === containerData.element.id);
    const containerZIndex = containerWithZIndex ? containerWithZIndex.calculatedZIndex : 1;
    
    cssRules += generateElementStyles(
      containerData.element, 
      proportions, 
      getElementInlineStyles, 
      false, 
      null, 
      containerZIndex
    );
    
    containerData.children.forEach(child => {
      cssRules += generateElementStyles(
        child, 
        proportions, 
        getElementInlineStyles, 
        true, 
        containerData.element, 
        containerZIndex
      );
    });
  });
  
  // Styles pour les éléments autonomes
  hierarchy.standalone.forEach(element => {
    const elementWithZIndex = elementsWithZIndex.find(el => el.id === element.id);
    const elementZIndex = elementWithZIndex ? elementWithZIndex.calculatedZIndex : 1;
    
    cssRules += generateElementStyles(
      element, 
      proportions, 
      getElementInlineStyles, 
      false, 
      null, 
      elementZIndex
    );
  });

  // Génération du HTML des sections
  let sectionsHTML = '';
  
  if (hierarchy.sections.length > 0) {
    hierarchy.sections.forEach((section, sectionIndex) => {
      sectionsHTML += `  <section class="page-section section-${sectionIndex}">\n`;
      
      section.forEach(element => {
        const containerData = hierarchy.containers.find(c => c.element.id === element.id);
        if (containerData) {
          sectionsHTML += `    ${generateElementHTML(containerData.element, containerData.children, canvasDimensions, getElementInlineStyles)}\n`;
        } else {
          sectionsHTML += `    ${generateElementHTML(element, [], canvasDimensions, getElementInlineStyles)}\n`;
        }
      });
      
      sectionsHTML += `  </section>\n`;
    });
  } else {
    sectionsHTML += `  <section class="page-section">\n`;
    
    hierarchy.containers.forEach(containerData => {
      sectionsHTML += `    ${generateElementHTML(containerData.element, containerData.children, canvasDimensions, getElementInlineStyles)}\n`;
    });
    
    hierarchy.standalone.forEach(element => {
      sectionsHTML += `    ${generateElementHTML(element, [], canvasDimensions, getElementInlineStyles)}\n`;
    });
    
    sectionsHTML += `  </section>\n`;
  }
  
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${state.projectName || 'Mon Projet'}</title>
  
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">
  
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    html {
      scroll-behavior: smooth;
    }
    
    body {
      font-family: 'Poppins', system-ui, sans-serif;
      line-height: 1.6;
      color: #333;
      background: #efefef;
      min-height: ${100 * pageMultiplier}vh;
      margin: 0;
      padding: 0;
      overflow-x: hidden;
      width: 100vw;
    }
    
    .main-container {
      position: relative;
      width: 100vw;
      min-height: ${100 * pageMultiplier}vh;
      overflow-x: hidden;
      margin: 0 auto;
    }
    
    .page-section {
      position: relative;
      width: 100vw;
      padding: 0;
      overflow: visible;
    }
    
    img {
      max-width: 100%;
      height: auto;
      display: block;
    }
    
    button {
      cursor: pointer;
      border: none;
      outline: none;
      font-family: inherit;
    }
    
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    
    a {
      text-decoration: none;
      color: inherit;
      transition: opacity 0.3s ease;
    }
    
    a:hover {
      opacity: 0.8;
    }
    
    ${cssRules}
    
    @media (max-width: 1024px) {
      .main-container {
        width: 100vw;
      }
    }
    
    @media (max-width: 768px) {
      body {
        overflow-x: hidden;
      }
      
      .main-container {
        width: 100vw;
        overflow-x: hidden;
      }
      
      .page-section {
        width: 100vw;
        overflow-x: hidden;
      }
    }
    
    @media (max-width: 480px) {
      .page-section {
        height: auto;
      }
    }
  </style>
</head>
<body>
  <div class="main-container">
${sectionsHTML}  </div>
  
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      // Smooth scroll pour les ancres
      document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
          e.preventDefault();
          const target = document.querySelector(this.getAttribute('href'));
          if (target) {
            target.scrollIntoView({
              behavior: 'smooth',
              block: 'start'
            });
          }
        });
      });
      
      // Lazy loading des images
      if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const img = entry.target;
              if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
              }
              observer.unobserve(img);
            }
          });
        });
        
        document.querySelectorAll('img[data-src]').forEach(img => {
          imageObserver.observe(img);
        });
      }
    });
  </script>
</body>
</html>`;
}

/**
 * Génère le HTML pour une seule page
 */
function generateSinglePageHTML(pageData, state, getElementInlineStyles) {
  const currentPage = pageData;

  // Largeur réelle du canevas (ex. stockée dans state ou définie ailleurs)
  const canvasEl =
    typeof document !== "undefined" ? document.querySelector(".canvas") : null;

  const canvasWidth = canvasEl ? canvasEl.offsetWidth : 800;
  const targetWidth = document.documentElement.clientWidth;
  const scale = targetWidth / canvasWidth;

  let cssRules = "";

  console.log('📊 Export HTML (Single Page):', { canvasWidth, targetWidth, scale, elementsCount: currentPage.elements.length });

  // Génération du HTML de chaque élément
  const elementsHTML = currentPage.elements
    .map((element) => {
      const { id, type, opts } = element;
      const styles = getElementInlineStyles(type, opts);

      const className = `${type}-${id}`;

      // Conversion des tailles et positions
      const x = opts.x * scale;
      const y = opts.y * scale;
      const width = opts.width ? opts.width * scale : undefined;
      const height = opts.height ? opts.height * scale : undefined;

      // Génération des règles CSS
      const styleString = Object.entries(styles)
        .map(([key, value]) => {
          if (key === "width" && width !== undefined)
            return `width: ${width}px;`;
          if (key === "height" && height !== undefined)
            return `height: ${height}px;`;
          return `${key.replace(/([A-Z])/g, "-$1").toLowerCase()}: ${value};`;
        })
        .join(" ");

      cssRules += `
        .${className} {
          position: absolute;
          transform: translate(${x}px, ${y}px);
          ${styleString}
        }
      `;

      if (type === "button") {
        return `<button class="${className}" data-type="${type}">${opts.text || "Bouton"}</button>`;
      }

      if (type === "anchor") {
        // Build only the INNER content (without wrapping <a>) to avoid nested anchors
        const href = (opts.href && String(opts.href).trim()) || "#";
        const at = opts.anchorType || "button"; // 'text' | 'button' | 'icon'
        let inner = "";
        if (at === "icon") {
          const cls = opts.iconClass || "ri-link-m";
          const size = opts.size || 22;
          const color = opts.color || "#0d1321";
          const weight = opts.weight || "normal";
          inner = `<i class="${cls}" style="font-size:${size}px;color:${color};font-weight:${weight}"></i>`;
        } else if (at === "text") {
          inner = opts.text || "Lien";
        } else {
          const icon = opts.iconEnabled && opts.iconHTML ? opts.iconHTML : "";
          const text = opts.text || "Lien";
          inner = icon && text ? `${icon}<span style="margin-left:8px">${text}</span>` : icon || text;
        }
        // Wrap once in a single <a> so position and styles (className rules) apply to the anchor itself
        return `<a class="${className}" data-type="${type}" href="${href}">${inner}</a>`;
      }

      return `<div class="el ${className}" data-type="${type}">
                ${createElementHTML(type, opts)}
              </div>`;
    })
    .join("\n");

  const pageTitle = currentPage.title || state.projectName;
  const pageDescription = currentPage.description || '';
  const pageKeywords = currentPage.keywords || '';

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${pageTitle}</title>
    ${pageDescription ? `<meta name="description" content="${pageDescription}">` : ''}
    ${pageKeywords ? `<meta name="keywords" content="${pageKeywords}">` : ''}

    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">

    <style>
      body {
        margin: 0;
        background: #efefef;
        font-family: "Poppins", system-ui, sans-serif;
      }

      .stage {
        position: relative;
        /* width: ${targetWidth}px; */
        width: 100vw;
        min-height: ${currentPage.sections * 100}vh;
        margin: 0 auto;
      }

      .el {
        position: absolute;
      }

      button {
        cursor: pointer;
      }

      ${cssRules}
    </style>
  </head>
  <body>
    <div class="stage">
      ${elementsHTML}
    </div>
  </body>
</html>`;
}

/**
 * Génère le HTML pour plusieurs pages avec navigation
 */
function generateMultiPageHTML(pagesWithElements, state, getElementInlineStyles) {
  const canvasEl =
    typeof document !== "undefined" ? document.querySelector(".canvas") : null;
  const canvasWidth = canvasEl ? canvasEl.offsetWidth : 800;
  const targetWidth = document.documentElement.clientWidth;
  const scale = targetWidth / canvasWidth;

  console.log('📊 Export HTML (Multi-Pages):', { pagesCount: pagesWithElements.length });

  // Générer un fichier HTML par page
  const htmlFiles = pagesWithElements.map((pageData, idx) => {
    let cssRules = "";
    
    const elementsHTML = pageData.elements
      .map((element) => {
        const { id, type, opts } = element;
        const styles = getElementInlineStyles(type, opts);
        const className = `${type}-${id}`;

        const x = opts.x * scale;
        const y = opts.y * scale;
        const width = opts.width ? opts.width * scale : undefined;
        const height = opts.height ? opts.height * scale : undefined;

        const styleString = Object.entries(styles)
          .map(([key, value]) => {
            if (key === "width" && width !== undefined)
              return `width: ${width}px;`;
            if (key === "height" && height !== undefined)
              return `height: ${height}px;`;
            return `${key.replace(/([A-Z])/g, "-$1").toLowerCase()}: ${value};`;
          })
          .join(" ");

        cssRules += `
        .${className} {
          position: absolute;
          transform: translate(${x}px, ${y}px);
          ${styleString}
        }
      `;

        if (type === "button") {
          return `<button class="${className}" data-type="${type}">${opts.text || "Bouton"}</button>`;
        }

        if (type === "anchor") {
          const href = (opts.href && String(opts.href).trim()) || "#";
          const at = opts.anchorType || "button";
          let inner = "";
          if (at === "icon") {
            const cls = opts.iconClass || "ri-link-m";
            const size = opts.size || 22;
            const color = opts.color || "#0d1321";
            const weight = opts.weight || "normal";
            inner = `<i class="${cls}" style="font-size:${size}px;color:${color};font-weight:${weight}"></i>`;
          } else if (at === "text") {
            inner = opts.text || "Lien";
          } else {
            const icon = opts.iconEnabled && opts.iconHTML ? opts.iconHTML : "";
            const text = opts.text || "Lien";
            inner = icon && text ? `${icon}<span style="margin-left:8px">${text}</span>` : icon || text;
          }
          return `<a class="${className}" data-type="${type}" href="${href}">${inner}</a>`;
        }

        return `<div class="el ${className}" data-type="${type}">
                ${createElementHTML(type, opts)}
              </div>`;
      })
      .join("\n");

    // Navigation entre pages
    const navLinks = pagesWithElements
      .map((p, i) => {
        const pageName = p.name || `Page ${p.index + 1}`;
        const fileName = i === 0 ? 'index.html' : `page${p.index + 1}.html`;
        const isActive = i === idx;
        return `<a href="${fileName}" ${isActive ? 'class="active"' : ''}>${pageName}</a>`;
      })
      .join(' | ');

    const pageTitle = pageData.title || pageData.name || `${state.projectName} - Page ${pageData.index + 1}`;
    const pageDescription = pageData.description || '';
    const pageKeywords = pageData.keywords || '';

    return {
      fileName: idx === 0 ? 'index.html' : `page${pageData.index + 1}.html`,
      content: `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${pageTitle}</title>
    ${pageDescription ? `<meta name="description" content="${pageDescription}">` : ''}
    ${pageKeywords ? `<meta name="keywords" content="${pageKeywords}">` : ''}

    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">

    <style>
      body {
        margin: 0;
        background: #efefef;
        font-family: "Poppins", system-ui, sans-serif;
      }

      .navigation {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: rgba(255, 255, 255, 0.95);
        padding: 15px;
        text-align: center;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        z-index: 1000;
      }

      .navigation a {
        margin: 0 10px;
        text-decoration: none;
        color: #333;
        font-weight: 500;
        padding: 5px 10px;
        border-radius: 4px;
        transition: all 0.3s;
      }

      .navigation a:hover {
        background: #f0f0f0;
      }

      .navigation a.active {
        background: #0d1321;
        color: white;
      }

      .stage {
        position: relative;
        width: 100vw;
        min-height: ${pageData.sections * 100}vh;
        margin: 60px auto 0;
      }

      .el {
        position: absolute;
      }

      button {
        cursor: pointer;
      }

      ${cssRules}
    </style>
  </head>
  <body>
    <nav class="navigation">
      ${navLinks}
    </nav>
    <div class="stage">
      ${elementsHTML}
    </div>
  </body>
</html>`
    };
  });

  // Retourner un objet avec tous les fichiers pour créer un ZIP
  return {
    isMultiPage: true,
    files: htmlFiles
  };
}

/**
 * Génère du code JSX React à partir de l'état du canevas
 * @param {object} state - État complet de l'éditeur
 * @param {(type: string, opts: any) => Record<string,string|number>} getElementInlineStyles - Helper pour calculer les styles inline
 * @returns {string|object} Code JSX React (single page) ou objet { isMultiPage: true, files: [...] }
 */
export function generateJSXFromHTML(state, getElementInlineStyles) {
  // ✅ Vérification de sécurité - État invalide
  if (!state || !state.pages || !Array.isArray(state.pages)) {
    console.warn('⚠️ generateJSXFromHTML: État invalide', state);
    return '// ⚠️ Erreur: État du canvas invalide ou en cours de chargement';
  }

  // ✅ Filtrer les pages qui contiennent des éléments
  const pagesWithElements = state.pages
    .map((page, index) => ({ ...page, index }))
    .filter(page => page.elements && page.elements.length > 0);

  // Si aucune page n'a d'éléments
  if (pagesWithElements.length === 0) {
    console.warn('⚠️ generateJSXFromHTML: Aucune page avec éléments');
    return '// ⚠️ Erreur: Aucun élément à exporter';
  }

  // Si une seule page, export simple
  if (pagesWithElements.length === 1) {
    return generateSinglePageJSX(pagesWithElements[0], state, getElementInlineStyles);
  }

  // Si plusieurs pages, export multi-pages
  return generateMultiPageJSX(pagesWithElements, state, getElementInlineStyles);
}

/**
 * Génère le JSX pour une seule page
 */
function generateSinglePageJSX(pageData, state, getElementInlineStyles) {
  const currentPage = pageData;
  
  // Générer les éléments JSX
  const elementsJSX = currentPage.elements
    .map((element) => {
      const { id, type, opts } = element;
      const styles = getElementInlineStyles(type, opts);
      
      // Créer l'objet de style inline pour JSX
      const styleObj = {
        position: 'absolute',
        left: `${opts.x || 0}px`,
        top: `${opts.y || 0}px`,
        ...styles
      };
      
      // Convertir l'objet en string pour JSX
      const styleString = JSON.stringify(styleObj, null, 6).replace(/"/g, "'");
      
      // Générer le JSX selon le type
      if (type === "button") {
        return `      <button style={${styleString}}>
        ${opts.text || "Bouton"}
      </button>`;
      }
      
      if (type === "text") {
        return `      <p style={${styleString}}>
        ${opts.content || "Texte"}
      </p>`;
      }
      
      if (type === "image") {
        return `      <img
        src="${opts.src || '/placeholder.jpg'}"
        alt="${opts.alt || 'Image'}"
        style={${styleString}}
      />`;
      }
      
      if (type === "input") {
        return `      <input
        type="${opts.inputType || 'text'}"
        placeholder="${opts.placeholder || ''}"
        style={${styleString}}
      />`;
      }
      
      if (type === "anchor") {
        const href = (opts.href && String(opts.href).trim()) || "#";
        const text = opts.text || "Lien";
        return `      <a href="${href}" style={${styleString}}>
        ${text}
      </a>`;
      }
      
      // Type par défaut (container, div, etc.)
      return `      <div style={${styleString}}>
        ${opts.content || createElementHTML(type, opts)}
      </div>`;
    })
    .join("\n");
  
  // Construire le composant React complet
  const componentName = state.projectName.replace(/\s+/g, '') || 'MyComponent';
  
  return `import React from 'react';

const ${componentName}Component = () => {
  return (
    <div className="canvas-container" style={{ position: 'relative', minHeight: '${currentPage.sections * 100}vh' }}>
${elementsJSX}
    </div>
  );
};

export default ${componentName}Component;
`;
}

/**
 * Génère le JSX pour plusieurs pages avec React Router
 */
function generateMultiPageJSX(pagesWithElements, state, getElementInlineStyles) {
  console.log('📊 Export JSX (Multi-Pages):', { pagesCount: pagesWithElements.length });

  const jsxFiles = [];

  // Générer un composant par page
  pagesWithElements.forEach((pageData, idx) => {
    const elementsJSX = pageData.elements
      .map((element) => {
        const { id, type, opts } = element;
        const styles = getElementInlineStyles(type, opts);
        
        const styleObj = {
          position: 'absolute',
          left: `${opts.x || 0}px`,
          top: `${opts.y || 0}px`,
          ...styles
        };
        
        const styleString = JSON.stringify(styleObj, null, 6).replace(/"/g, "'");
        
        if (type === "button") {
          return `      <button style={${styleString}}>
        ${opts.text || "Bouton"}
      </button>`;
        }
        
        if (type === "text") {
          return `      <p style={${styleString}}>
        ${opts.content || "Texte"}
      </p>`;
        }
        
        if (type === "image") {
          return `      <img
        src="${opts.src || '/placeholder.jpg'}"
        alt="${opts.alt || 'Image'}"
        style={${styleString}}
      />`;
        }
        
        if (type === "input") {
          return `      <input
        type="${opts.inputType || 'text'}"
        placeholder="${opts.placeholder || ''}"
        style={${styleString}}
      />`;
        }
        
        if (type === "anchor") {
          const href = (opts.href && String(opts.href).trim()) || "#";
          const text = opts.text || "Lien";
          return `      <a href="${href}" style={${styleString}}>
        ${text}
      </a>`;
        }
        
        return `      <div style={${styleString}}>
        ${opts.content || createElementHTML(type, opts)}
      </div>`;
      })
      .join("\n");

    const pageName = pageData.name || `Page${pageData.index + 1}`;
    const componentName = pageName.replace(/\s+/g, '');

    const pageComponent = `import React from 'react';

const ${componentName} = () => {
  return (
    <div className="canvas-container" style={{ position: 'relative', minHeight: '${pageData.sections * 100}vh' }}>
${elementsJSX}
    </div>
  );
};

export default ${componentName};
`;

    jsxFiles.push({
      fileName: `${componentName}.jsx`,
      content: pageComponent
    });
  });

  // Générer le fichier App.jsx avec React Router
  const imports = pagesWithElements
    .map((p, i) => {
      const pageName = (p.name || `Page${p.index + 1}`).replace(/\s+/g, '');
      return `import ${pageName} from './${pageName}';`;
    })
    .join('\n');

  const routes = pagesWithElements
    .map((p, i) => {
      const pageName = (p.name || `Page${p.index + 1}`).replace(/\s+/g, '');
      const path = i === 0 ? '/' : `/${pageName.toLowerCase()}`;
      return `        <Route path="${path}" element={<${pageName} />} />`;
    })
    .join('\n');

  const navLinks = pagesWithElements
    .map((p, i) => {
      const pageName = (p.name || `Page${p.index + 1}`).replace(/\s+/g, '');
      const path = i === 0 ? '/' : `/${pageName.toLowerCase()}`;
      const displayName = p.name || `Page ${p.index + 1}`;
      return `          <Link to="${path}">${displayName}</Link>`;
    })
    .join('\n');

  const appComponent = `import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
${imports}

const App = () => {
  return (
    <Router>
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '15px',
        textAlign: 'center',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        zIndex: 1000
      }}>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
${navLinks}
        </div>
      </nav>
      <div style={{ marginTop: '60px' }}>
        <Routes>
${routes}
        </Routes>
      </div>
    </Router>
  );
};

export default App;
`;

  jsxFiles.push({
    fileName: 'App.jsx',
    content: appComponent
  });

  // Ajouter un fichier README
  const readme = `# ${state.projectName}

## Installation

\`\`\`bash
npm install react react-dom react-router-dom
\`\`\`

## Structure

${jsxFiles.map(f => `- ${f.fileName}`).join('\n')}

## Utilisation

Importez App.jsx dans votre projet React:

\`\`\`jsx
import App from './App';
\`\`\`

Ce projet contient ${pagesWithElements.length} pages avec navigation React Router.
`;

  jsxFiles.push({
    fileName: 'README.md',
    content: readme
  });

  return {
    isMultiPage: true,
    files: jsxFiles
  };
}