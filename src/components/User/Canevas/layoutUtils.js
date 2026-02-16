/**
 * Utilitaires pour gérer les layouts (flex, grid, absolute)
 */

// Types de layouts disponibles
export const LAYOUT_TYPES = {
  ABSOLUTE: 'absolute',
  FLEX: 'flex',
  GRID: 'grid'
};

// Propriétés par défaut pour chaque type de layout
export const DEFAULT_LAYOUT_PROPS = {
  flex: {
    direction: 'row',
    justify: 'flex-start',
    align: 'flex-start',
    gap: '10px',
    wrap: 'nowrap'
  },
  grid: {
    columns: 3,
    rows: 'auto',
    gap: '10px',
    autoFlow: 'row'
  },
  absolute: {
    // Pas de props spécifiques pour absolute
  }
};

/**
 * Génère les styles CSS pour un layout flex
 */
export function getFlexStyles(layoutProps = {}) {
  const props = { ...DEFAULT_LAYOUT_PROPS.flex, ...layoutProps };
  
  return {
    display: 'flex',
    flexDirection: props.direction,
    justifyContent: props.justify,
    alignItems: props.align,
    gap: props.gap,
    flexWrap: props.wrap
  };
}

/**
 * Génère les styles CSS pour un layout grid
 */
export function getGridStyles(layoutProps = {}) {
  const props = { ...DEFAULT_LAYOUT_PROPS.grid, ...layoutProps };
  
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(${props.columns}, 1fr)`,
    gridTemplateRows: props.rows,
    gap: props.gap,
    gridAutoFlow: props.autoFlow
  };
}

/**
 * Génère les styles CSS pour un layout absolute
 */
export function getAbsoluteStyles(opts = {}) {
  return {
    position: 'absolute',
    left: `${opts.x || 0}%`,
    top: `${opts.y || 0}%`
  };
}

/**
 * Génère les styles selon le type de layout
 */
export function getLayoutStyles(layoutType, layoutProps, opts) {
  switch (layoutType) {
    case LAYOUT_TYPES.FLEX:
      return getFlexStyles(layoutProps);
    case LAYOUT_TYPES.GRID:
      return getGridStyles(layoutProps);
    case LAYOUT_TYPES.ABSOLUTE:
    default:
      return getAbsoluteStyles(opts);
  }
}

/**
 * Convertit un layout en code React pour l'export
 */
export function layoutToReactCode(layoutType, layoutProps) {
  const styles = getLayoutStyles(layoutType, layoutProps, {});
  
  return `style={{
${Object.entries(styles).map(([key, value]) => 
  `  ${key}: '${value}'`
).join(',\n')}
}}`;
}
