import { useEffect, useCallback } from 'react';

/**
 * Hook pour détecter la section active avec Intersection Observer
 * Plus performant et fluide que mousemove
 */
const useIntersectionSectionDetection = (
  canvasRef,
  canvasHeightMultiplier,
  setActiveSection
) => {
  
  /**
   * Détecter quelle section est la plus visible
   */
  useEffect(() => {
    if (!canvasRef.current || canvasHeightMultiplier <= 1) {
      setActiveSection(0);
      window.__ACTIVE_SECTION__ = 0;
      return;
    }

    const canvas = canvasRef.current;
    
    // Trouver le conteneur scrollable (scroll-container)
    let scrollContainer = canvas.closest('.scroll-container');
    if (!scrollContainer) {
      console.warn('⚠️ scroll-container introuvable');
      return;
    }

    // Options de l'observer
    const options = {
      root: scrollContainer,
      rootMargin: '0px',
      threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
    };

    // Stocker les ratios de visibilité de chaque section
    const visibilityRatios = new Map();

    // Callback quand la visibilité change
    const handleIntersection = (entries) => {
      entries.forEach(entry => {
        const sectionIndex = parseInt(entry.target.dataset.sectionIndex, 10);
        visibilityRatios.set(sectionIndex, entry.intersectionRatio);
      });

      // Trouver la section avec le plus grand ratio de visibilité
      let mostVisibleSection = 0;
      let maxRatio = 0;

      visibilityRatios.forEach((ratio, index) => {
        if (ratio > maxRatio) {
          maxRatio = ratio;
          mostVisibleSection = index;
        }
      });

      // Mettre à jour seulement si changement
      if (maxRatio > 0.3) { // Au moins 30% visible
        console.log(`👁️ Section la plus visible: ${mostVisibleSection + 1}/${canvasHeightMultiplier} (${Math.round(maxRatio * 100)}%)`);
        setActiveSection(mostVisibleSection);
        window.__ACTIVE_SECTION__ = mostVisibleSection;
      }
    };

    // Créer l'observer
    const observer = new IntersectionObserver(handleIntersection, options);

    // Observer tous les marqueurs de section
    const markers = canvas.querySelectorAll('.section-observer-marker');
    
    if (markers.length === 0) {
      console.warn('⚠️ Aucun marqueur de section trouvé');
      return;
    }

    markers.forEach(marker => {
      observer.observe(marker);
    });

    console.log(`✅ Observer activé pour ${markers.length} sections`);

    // Cleanup
    return () => {
      markers.forEach(marker => observer.unobserve(marker));
      observer.disconnect();
      console.log('🔴 Observer désactivé');
    };
  }, [canvasRef, canvasHeightMultiplier, setActiveSection]);

  /**
   * Fonction pour scroller vers une section
   */
  const scrollToSection = useCallback((sectionIndex, setViewState) => {
    if (!canvasRef.current) return;

    // Hauteur d'une section en pixels
    const sectionHeightPx = window.innerHeight;
    
    // Position Y cible dans le canvas
    const targetY = sectionIndex * sectionHeightPx;
    
    // Calculer le panY nécessaire
    const scrollContainer = canvasRef.current.closest('.scroll-container');
    if (!scrollContainer) return;
    
    const containerHeight = scrollContainer.clientHeight;
    const targetPanY = -(targetY - (containerHeight / 2) + (sectionHeightPx / 2));
    
    console.log(`📍 Scroll vers section ${sectionIndex + 1} | targetY: ${targetY}px | panY: ${targetPanY}px`);
    
    // Mettre à jour immédiatement
    setActiveSection(sectionIndex);
    window.__ACTIVE_SECTION__ = sectionIndex;
    
    // Appliquer le zoom et la position
    setViewState({
      zoom: 1,
      panX: 0,
      panY: targetPanY
    });
  }, [canvasRef, setActiveSection]);

  return {
    scrollToSection
  };
};

export default useIntersectionSectionDetection;
