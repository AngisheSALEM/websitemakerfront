/**
 * Utilitaires pour gérer les composants réutilisables
 */

import { uid } from './elementUtils';

/**
 * Crée un composant réutilisable à partir d'un ou plusieurs éléments
 */
export function createReusableComponent(elements, name, description = '', category = 'custom') {
  return {
    id: uid(),
    name,
    description,
    category,
    thumbnail: null, // À générer plus tard
    structure: {
      elements: elements.map(el => ({
        ...el,
        // Normaliser les positions relatives au groupe
        opts: {
          ...el.opts,
          x: el.opts.x || 0,
          y: el.opts.y || 0
        }
      })),
      layout: {
        type: 'absolute',
        width: 'auto',
        height: 'auto'
      }
    },
    props: extractComponentProps(elements),
    isPublic: false,
    usageCount: 0,
    createdAt: new Date().toISOString()
  };
}

/**
 * Extrait les propriétés personnalisables d'un composant
 */
function extractComponentProps(elements) {
  const props = {};
  
  elements.forEach((el, index) => {
    // Texte personnalisable
    if (el.opts.text || el.opts.content) {
      props[`text_${index}`] = {
        type: 'string',
        default: el.opts.text || el.opts.content,
        label: `Texte ${index + 1}`
      };
    }
    
    // Couleur de fond
    if (el.opts.bg) {
      props[`bg_${index}`] = {
        type: 'color',
        default: el.opts.bg,
        label: `Couleur de fond ${index + 1}`
      };
    }
    
    // Couleur de texte
    if (el.opts.color) {
      props[`color_${index}`] = {
        type: 'color',
        default: el.opts.color,
        label: `Couleur de texte ${index + 1}`
      };
    }
    
    // Image source
    if (el.opts.src) {
      props[`src_${index}`] = {
        type: 'url',
        default: el.opts.src,
        label: `Image ${index + 1}`
      };
    }
  });
  
  return props;
}

/**
 * Instancie un composant réutilisable sur le canvas
 */
export function instantiateComponent(component, position = { x: 50, y: 50 }, customProps = {}) {
  const { structure } = component;
  const instances = [];
  
  // Calculer le décalage pour centrer le composant à la position donnée
  const bounds = calculateComponentBounds(structure.elements);
  const offsetX = position.x - (bounds.minX + bounds.width / 2);
  const offsetY = position.y - (bounds.minY + bounds.height / 2);
  
  // Créer des instances de chaque élément
  structure.elements.forEach((el, index) => {
    const instance = {
      id: uid(),
      type: el.type,
      locked: false,
      componentId: component.id,
      componentName: component.name,
      isComponent: true,
      opts: {
        ...el.opts,
        x: (el.opts.x || 0) + offsetX,
        y: (el.opts.y || 0) + offsetY,
        // Appliquer les props personnalisées
        ...(customProps[`text_${index}`] && { text: customProps[`text_${index}`] }),
        ...(customProps[`bg_${index}`] && { bg: customProps[`bg_${index}`] }),
        ...(customProps[`color_${index}`] && { color: customProps[`color_${index}`] }),
        ...(customProps[`src_${index}`] && { src: customProps[`src_${index}`] })
      }
    };
    
    instances.push(instance);
  });
  
  return instances;
}

/**
 * Calcule les limites d'un groupe d'éléments
 */
function calculateComponentBounds(elements) {
  if (elements.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;
  
  elements.forEach(el => {
    const x = el.opts.x || 0;
    const y = el.opts.y || 0;
    const width = parseFloat(el.opts.width) || 10;
    const height = parseFloat(el.opts.height) || 5;
    
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + width);
    maxY = Math.max(maxY, y + height);
  });
  
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Groupe des éléments sélectionnés en composant
 */
export function groupElementsAsComponent(elements, name) {
  if (elements.length === 0) return null;
  
  // Normaliser les positions pour que le groupe commence à (0, 0)
  const bounds = calculateComponentBounds(elements);
  const normalizedElements = elements.map(el => ({
    ...el,
    opts: {
      ...el.opts,
      x: (el.opts.x || 0) - bounds.minX,
      y: (el.opts.y || 0) - bounds.minY
    }
  }));
  
  return createReusableComponent(normalizedElements, name);
}

/**
 * Dégrouper un composant en éléments individuels
 */
export function ungroupComponent(elements, componentId) {
  return elements.map(el => {
    if (el.componentId === componentId) {
      return {
        ...el,
        componentId: null,
        componentName: null,
        isComponent: false
      };
    }
    return el;
  });
}

/**
 * Met à jour tous les éléments d'un composant
 */
export function updateComponentInstances(elements, componentId, updates) {
  return elements.map(el => {
    if (el.componentId === componentId) {
      return {
        ...el,
        opts: {
          ...el.opts,
          ...updates
        }
      };
    }
    return el;
  });
}

/**
 * Catégories de composants prédéfinies
 */
export const COMPONENT_CATEGORIES = {
  NAVIGATION: 'navigation',
  HERO: 'hero',
  FOOTER: 'footer',
  CARD: 'card',
  FORM: 'form',
  BUTTON: 'button',
  CUSTOM: 'custom'
};

/**
 * Composants prédéfinis (bibliothèque de base)
 */
export const PRESET_COMPONENTS = {
  simpleHeader: {
    name: 'Header Simple',
    description: 'En-tête avec logo et navigation',
    category: COMPONENT_CATEGORIES.NAVIGATION,
    structure: {
      elements: [
        {
          type: 'container',
          opts: {
            x: 0, y: 0,
            width: '100%',
            height: '80px',
            bg: '#ffffff',
            borderBottom: '1px solid #e0e0e0'
          }
        },
        {
          type: 'text',
          opts: {
            x: 5, y: 2,
            text: 'Logo',
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#ff9770'
          }
        }
      ]
    },
    props: {
      logoText: { type: 'string', default: 'Logo', label: 'Texte du logo' },
      bgColor: { type: 'color', default: '#ffffff', label: 'Couleur de fond' }
    }
  },
  
  ctaButton: {
    name: 'Bouton CTA',
    description: 'Bouton call-to-action avec animation',
    category: COMPONENT_CATEGORIES.BUTTON,
    structure: {
      elements: [
        {
          type: 'button',
          opts: {
            x: 0, y: 0,
            text: 'Commencer',
            bg: '#ff9770',
            color: '#ffffff',
            fontSize: '16px',
            padding: '12px 32px',
            borderRadius: '8px',
            fontWeight: '600'
          }
        }
      ]
    },
    props: {
      text: { type: 'string', default: 'Commencer', label: 'Texte du bouton' },
      bgColor: { type: 'color', default: '#ff9770', label: 'Couleur' }
    }
  }
};
