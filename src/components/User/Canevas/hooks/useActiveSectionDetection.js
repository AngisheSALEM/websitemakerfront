import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook pour détecter automatiquement la section active
 * basée sur la position de la souris sur le canvas
 */
const useActiveSectionDetection = (scrollContainerRef, canvasHeightMultiplier, viewState, activeSection, setActiveSection) => {
  // ✅ Flag pour ignorer les détections pendant un scroll manuel
  const isManualScrolling = useRef(false);

  /**
   * Calcule quelle section est la plus visible à l'écran
   * en tenant compte du zoom et du scroll
   */
  const detectActiveSection = useCallback(() => {
    // ✅ Ignorer la détection si on est en train de scroller manuellement
    if (isManualScrolling.current) {
      console.log('⏸️ Détection ignorée (scroll manuel en cours)');
      return activeSection;
    }
    if (!scrollContainerRef.current || canvasHeightMultiplier <= 1) {
      setActiveSection(0);
      return 0;
    }

    const container = scrollContainerRef.current;
    const canvasWrap = container.querySelector('.canvas-wrap');
    if (!canvasWrap) {
      setActiveSection(0);
      return 0;
    }

    // Récupérer les dimensions réelles du canvas (avec zoom)
    const canvasRect = canvasWrap.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    
    // Hauteur réelle d'une section en pixels (100vh par section)
    const sectionHeightPx = window.innerHeight * viewState.zoom;
    
    // Position du canvas par rapport au conteneur
    const canvasTopRelativeToContainer = canvasRect.top - containerRect.top;
    
    // Position du centre de la vue par rapport au canvas
    const viewCenterRelativeToCanvas = -canvasTopRelativeToContainer + (containerRect.height / 2);
    
    // Calculer quelle section contient le centre de la vue
    let detectedSection = Math.floor(viewCenterRelativeToCanvas / sectionHeightPx);
    
    // S'assurer que l'index est dans les limites
    detectedSection = Math.max(0, Math.min(detectedSection, canvasHeightMultiplier - 1));
    
    console.log(`🎯 Section active: ${detectedSection + 1}/${canvasHeightMultiplier} | Zoom: ${Math.round(viewState.zoom * 100)}% | ViewCenter: ${Math.round(viewCenterRelativeToCanvas)}px | SectionHeight: ${Math.round(sectionHeightPx)}px`);
    
    setActiveSection(detectedSection);
    return detectedSection;
  }, [scrollContainerRef, canvasHeightMultiplier, viewState.zoom, setActiveSection]);

  /**
   * Scroll vers une section spécifique avec zoom à 100%
   */
  const scrollToSectionWithZoom = useCallback((sectionIndex, setViewState) => {
    if (!scrollContainerRef.current) return;

    const container = scrollContainerRef.current;
    const canvasWrap = container.querySelector('.canvas-wrap');
    if (!canvasWrap) return;
    
    // Hauteur d'une section à 100% de zoom (100vh)
    const sectionHeightPx = window.innerHeight;
    
    // Position Y cible dans le canvas (en pixels)
    const targetY = sectionIndex * sectionHeightPx;
    
    // Calculer le panY nécessaire pour centrer cette section
    const containerHeight = container.clientHeight;
    const targetPanY = -(targetY - (containerHeight / 2) + (sectionHeightPx / 2));
    
    console.log(`📍 Scroll direct vers section ${sectionIndex + 1} | targetY: ${targetY}px | panY: ${targetPanY}px`);
    
    // ✅ Activer le flag de scroll manuel AVANT tout
    isManualScrolling.current = true;
    
    // ✅ Mettre à jour IMMÉDIATEMENT la section active ET window.__ACTIVE_SECTION__
    // (avant setViewState pour éviter les race conditions)
    setActiveSection(sectionIndex);
    window.__ACTIVE_SECTION__ = sectionIndex; // ✅ Synchronisation immédiate
    console.log(`🔄 Synchronisation immédiate: window.__ACTIVE_SECTION__ = ${sectionIndex}`);
    
    // ✅ Appliquer le zoom ET la position en une seule fois
    setViewState({
      zoom: 1,
      panX: 0,
      panY: targetPanY
    });
    
    // ✅ Désactiver le flag après que le canvas se soit repositionné
    setTimeout(() => {
      isManualScrolling.current = false;
      console.log(`✅ Scroll manuel terminé → Section ${sectionIndex + 1} active`);
    }, 150);
  }, [scrollContainerRef, canvasHeightMultiplier, setActiveSection, detectActiveSection]);

  /**
   * Détecter la section active selon la position de la souris sur le canvas
   */
  const detectSectionFromMouse = useCallback((e) => {
    if (!scrollContainerRef.current || canvasHeightMultiplier <= 1) return;

    const container = scrollContainerRef.current;
    const canvasWrap = container.querySelector('.canvas-wrap');
    if (!canvasWrap) return;

    // Récupérer le canvas réel (avec le transform)
    const canvas = canvasWrap.querySelector('.canvas-viewport');
    if (!canvas) return;

    // Position de la souris dans la fenêtre
    const mouseClientY = e.clientY;
    
    // Position du canvas viewport dans la fenêtre
    const canvasRect = canvas.getBoundingClientRect();
    
    // Position de la souris par rapport au canvas (en tenant compte du zoom et du pan)
    const mouseY = mouseClientY - canvasRect.top;

    // Hauteur d'une section en pixels (100vh, sans zoom car déjà dans canvasRect)
    const sectionHeightPx = window.innerHeight;

    // Calculer quelle section est sous le curseur
    let detectedSection = Math.floor(mouseY / sectionHeightPx);
    
    // S'assurer que l'index est dans les limites
    detectedSection = Math.max(0, Math.min(detectedSection, canvasHeightMultiplier - 1));

    console.log(`🖱️ Souris sur section: ${detectedSection + 1}/${canvasHeightMultiplier} | MouseY: ${Math.round(mouseY)}px | CanvasTop: ${Math.round(canvasRect.top)}px | SectionHeight: ${Math.round(sectionHeightPx)}px`);

    setActiveSection(detectedSection);
    window.__ACTIVE_SECTION__ = detectedSection;
  }, [scrollContainerRef, canvasHeightMultiplier, setActiveSection]);

  /**
   * Écouter les mouvements de souris sur le canvas
   */
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const canvasWrap = container.querySelector('.canvas-wrap');
    if (!canvasWrap) return;

    let mouseMoveTimeout;
    const handleMouseMove = (e) => {
      // Debounce pour éviter trop de calculs
      clearTimeout(mouseMoveTimeout);
      mouseMoveTimeout = setTimeout(() => {
        detectSectionFromMouse(e);
      }, 50);
    };

    canvasWrap.addEventListener('mousemove', handleMouseMove);
    
    // ✅ Détection initiale
    detectActiveSection();

    return () => {
      canvasWrap.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(mouseMoveTimeout);
    };
  }, [scrollContainerRef, detectSectionFromMouse, detectActiveSection]);

  return {
    detectActiveSection,
    scrollToSectionWithZoom
  };
};

export default useActiveSectionDetection;
