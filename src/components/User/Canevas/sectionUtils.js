/**
 * Utilitaires pour gérer les sections scrollables
 */

/**
 * Calcule l'index de la section à laquelle appartient un élément
 * en fonction de sa position Y et du nombre total de sections
 * 
 * @param {number} yPosition - Position Y de l'élément (en %)
 * @param {number} totalSections - Nombre total de sections de la page
 * @returns {number} Index de la section (0-based)
 * 
 * @example
 * // Page avec 3 sections (300vh)
 * calculateSectionIndex(15, 3) // => 0 (première section: 0-33.33%)
 * calculateSectionIndex(45, 3) // => 1 (deuxième section: 33.33-66.66%)
 * calculateSectionIndex(85, 3) // => 2 (troisième section: 66.66-100%)
 */
export function calculateSectionIndex(yPosition, totalSections = 1) {
  if (totalSections <= 1) return 0;
  
  // Chaque section occupe (100 / totalSections)% de la hauteur
  const sectionHeight = 100 / totalSections;
  
  // Calculer l'index de la section
  const sectionIndex = Math.floor(yPosition / sectionHeight);
  
  // S'assurer que l'index est dans les limites
  return Math.max(0, Math.min(sectionIndex, totalSections - 1));
}

/**
 * Obtient les limites (min/max Y) d'une section spécifique
 * 
 * @param {number} sectionIndex - Index de la section (0-based)
 * @param {number} totalSections - Nombre total de sections
 * @returns {{minY: number, maxY: number}} Limites de la section en %
 */
export function getSectionBounds(sectionIndex, totalSections = 1) {
  if (totalSections <= 1) {
    return { minY: 0, maxY: 100 };
  }
  
  const sectionHeight = 100 / totalSections;
  const minY = sectionIndex * sectionHeight;
  const maxY = (sectionIndex + 1) * sectionHeight;
  
  return { minY, maxY };
}

/**
 * Calcule l'index de la section actuellement visible basé sur le scroll
 * 
 * @param {HTMLElement} scrollContainer - Conteneur avec scroll
 * @param {number} totalSections - Nombre total de sections
 * @returns {number} Index de la section visible (0-based)
 */
export function getCurrentSectionFromScroll(scrollContainer, totalSections = 1) {
  if (!scrollContainer || totalSections <= 1) return 0;
  
  const scrollTop = scrollContainer.scrollTop;
  const scrollHeight = scrollContainer.scrollHeight;
  const sectionHeight = scrollHeight / totalSections;
  
  // Calculer quelle section est actuellement visible
  const currentSection = Math.floor(scrollTop / sectionHeight);
  
  // S'assurer que l'index est dans les limites
  return Math.max(0, Math.min(currentSection, totalSections - 1));
}

/**
 * Calcule une position Y aléatoire dans une section spécifique
 * 
 * @param {number} sectionIndex - Index de la section (0-based)
 * @param {number} totalSections - Nombre total de sections
 * @returns {number} Position Y en % dans la section
 */
export function getRandomPositionInSection(sectionIndex, totalSections = 1) {
  const { minY, maxY } = getSectionBounds(sectionIndex, totalSections);
  
  // Position aléatoire entre 10% et 80% de la section (pour éviter les bords)
  const sectionRange = maxY - minY;
  const randomOffset = minY + (sectionRange * 0.1) + (Math.random() * sectionRange * 0.7);
  
  return Math.round(randomOffset);
}

/**
 * Filtre les éléments d'une page par section
 * 
 * @param {Array} elements - Tableau des éléments de la page
 * @param {number} sectionIndex - Index de la section à filtrer
 * @param {number} totalSections - Nombre total de sections
 * @returns {Array} Éléments appartenant à la section
 */
export function getElementsBySection(elements, sectionIndex, totalSections = 1) {
  if (!Array.isArray(elements)) return [];
  if (totalSections <= 1) return elements;
  
  return elements.filter(el => {
    const yPos = el.opts?.y || 0;
    const elSectionIndex = calculateSectionIndex(yPos, totalSections);
    return elSectionIndex === sectionIndex;
  });
}

/**
 * Groupe les éléments par section
 * 
 * @param {Array} elements - Tableau des éléments de la page
 * @param {number} totalSections - Nombre total de sections
 * @returns {Object} Objet avec les sections comme clés et les éléments comme valeurs
 * 
 * @example
 * groupElementsBySections(elements, 3)
 * // => { 0: [el1, el2], 1: [el3], 2: [el4, el5, el6] }
 */
export function groupElementsBySections(elements, totalSections = 1) {
  if (!Array.isArray(elements)) return {};
  if (totalSections <= 1) return { 0: elements };
  
  const grouped = {};
  
  // Initialiser toutes les sections
  for (let i = 0; i < totalSections; i++) {
    grouped[i] = [];
  }
  
  // Grouper les éléments
  elements.forEach(el => {
    const yPos = el.opts?.y || 0;
    const sectionIndex = calculateSectionIndex(yPos, totalSections);
    grouped[sectionIndex].push(el);
  });
  
  return grouped;
}

/**
 * Enrichit les éléments avec leur index de section
 * Utile pour la sauvegarde en base de données
 * 
 * @param {Array} elements - Tableau des éléments
 * @param {number} totalSections - Nombre total de sections
 * @returns {Array} Éléments enrichis avec sectionIndex
 */
export function enrichElementsWithSectionIndex(elements, totalSections = 1) {
  if (!Array.isArray(elements)) return [];
  
  return elements.map(el => ({
    ...el,
    sectionIndex: calculateSectionIndex(el.opts?.y || 0, totalSections)
  }));
}
