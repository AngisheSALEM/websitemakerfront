import { useState, useCallback, useEffect } from 'react';

/**
 * Hook pour gérer le redimensionnement des éléments avec des poignées
 */
export const useElementResize = ({ state, setState, selected, saveToLocalStorage }) => {
  const [resizeState, setResizeState] = useState({
    isResizing: false,
    handle: null, // 'nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'
    startX: 0,
    startY: 0,
    originWidth: 0,
    originHeight: 0,
    originX: 0,
    originY: 0,
  });

  /**
   * Démarre le redimensionnement
   */
  const handleResizeStart = useCallback((e, handle, elementId) => {
    e.stopPropagation();
    e.preventDefault();

    if (!state?.pages || !Array.isArray(state.pages)) return;

    const currentPage = state.pages[state.currentPage];
    if (!currentPage || !currentPage.elements) return;

    const element = currentPage.elements.find((el) => el.id === elementId);
    if (!element) return;

    setResizeState({
      isResizing: true,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      originWidth: element.opts.width || 100,
      originHeight: element.opts.height || 100,
      originX: element.opts.x || 0,
      originY: element.opts.y || 0,
    });
  }, [state]);

  /**
   * Gère le mouvement pendant le redimensionnement
   */
  const handleResizeMove = useCallback((e) => {
    if (!resizeState.isResizing || !selected) return;

    e.preventDefault();

    const deltaX = e.clientX - resizeState.startX;
    const deltaY = e.clientY - resizeState.startY;

    const newState = { ...state };
    const element = newState.pages[state.currentPage].elements.find(
      (el) => el.id === selected
    );

    if (!element) return;

    const { handle, originWidth, originHeight, originX, originY } = resizeState;

    let newWidth = originWidth;
    let newHeight = originHeight;
    let newX = originX;
    let newY = originY;

    // Calculer les nouvelles dimensions selon la poignée
    switch (handle) {
      case 'se': // Sud-Est (bas-droite)
        newWidth = Math.max(20, originWidth + deltaX);
        newHeight = Math.max(20, originHeight + deltaY);
        break;

      case 'sw': // Sud-Ouest (bas-gauche)
        newWidth = Math.max(20, originWidth - deltaX);
        newHeight = Math.max(20, originHeight + deltaY);
        newX = originX + (originWidth - newWidth);
        break;

      case 'ne': // Nord-Est (haut-droite)
        newWidth = Math.max(20, originWidth + deltaX);
        newHeight = Math.max(20, originHeight - deltaY);
        newY = originY + (originHeight - newHeight);
        break;

      case 'nw': // Nord-Ouest (haut-gauche)
        newWidth = Math.max(20, originWidth - deltaX);
        newHeight = Math.max(20, originHeight - deltaY);
        newX = originX + (originWidth - newWidth);
        newY = originY + (originHeight - newHeight);
        break;

      case 'e': // Est (droite)
        newWidth = Math.max(20, originWidth + deltaX);
        break;

      case 'w': // Ouest (gauche)
        newWidth = Math.max(20, originWidth - deltaX);
        newX = originX + (originWidth - newWidth);
        break;

      case 's': // Sud (bas)
        newHeight = Math.max(20, originHeight + deltaY);
        break;

      case 'n': // Nord (haut)
        newHeight = Math.max(20, originHeight - deltaY);
        newY = originY + (originHeight - newHeight);
        break;

      default:
        break;
    }

    // Mettre à jour l'élément
    element.opts.width = Math.round(newWidth);
    element.opts.height = Math.round(newHeight);
    element.opts.x = Math.round(newX);
    element.opts.y = Math.round(newY);

    setState(newState);
  }, [resizeState, selected, state, setState]);

  /**
   * Termine le redimensionnement
   */
  const handleResizeEnd = useCallback(() => {
    if (resizeState.isResizing) {
      setResizeState((prev) => ({ ...prev, isResizing: false }));
      saveToLocalStorage(state);
    }
  }, [resizeState.isResizing, state, saveToLocalStorage]);

  // Événements globaux pour le redimensionnement
  useEffect(() => {
    if (resizeState.isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);

      return () => {
        document.removeEventListener('mousemove', handleResizeMove);
        document.removeEventListener('mouseup', handleResizeEnd);
      };
    }
  }, [resizeState.isResizing, handleResizeMove, handleResizeEnd]);

  return {
    resizeState,
    handleResizeStart,
  };
};
