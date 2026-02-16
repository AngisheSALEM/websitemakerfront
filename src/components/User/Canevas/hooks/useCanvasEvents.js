import { useState, useEffect, useCallback, useRef } from 'react';
import { generatePropertyFields } from '../elementUtils';

/**
 * Hook personnalisé pour gérer les événements et interactions du canvas
 * Centralise la logique de drag & drop, sélection, et raccourcis clavier
 */
export const useCanvasEvents = ({
  state,
  setState,
  selected,
  setSelected,
  setPropertyFields,
  deleteElement,
  duplicateSelectedElement,
  saveToLocalStorage,
}) => {
  const canvasRef = useRef(null);
  
  // État du drag & drop
  const [dragState, setDragState] = useState({
    isDragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  // Calcule les limites utilisables du canevas (en pixels)
  const getCanvasBounds = useCallback(() => {
    const el = canvasRef.current;
    if (!el) {
      // Valeurs par défaut correspondant à 1200x675 (16:9)
      return { maxX: 1200, maxY: 675 };
    }
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    return { maxX: Math.max(0, width), maxY: Math.max(0, height) };
  }, []);

  // Mesure la taille réelle (px) d'un élément rendu sur le canevas
  const getElementBoundsPx = useCallback((elementId) => {
    const fallback = { width: 100, height: 100 };
    if (!elementId) return fallback;

    // Essayer de lire via le DOM
    const node = document.querySelector(`[data-id="${elementId}"]`);
    if (node) {
      const rect = node.getBoundingClientRect();
      const width = Math.max(0, Math.round(rect.width));
      const height = Math.max(0, Math.round(rect.height));
      if (width && height) return { width, height };
      
      const cs = window.getComputedStyle(node);
      const w = parseFloat(cs.width) || fallback.width;
      const h = parseFloat(cs.height) || fallback.height;
      return { width: Math.max(0, Math.round(w)), height: Math.max(0, Math.round(h)) };
    }

    // Fallback aux données d'opts si DOM inaccessible
    const page = state.pages[state.currentPage];
    const el = page?.elements?.find((e) => e.id === elementId);
    if (el?.opts) {
      const ow = typeof el.opts.width === 'number' ? el.opts.width : fallback.width;
      const oh = typeof el.opts.height === 'number' ? el.opts.height : fallback.height;
      return { width: Math.max(0, ow), height: Math.max(0, oh) };
    }
    return fallback;
  }, [state]);

  // Mise à jour de la position d'un élément (bornée aux limites du canevas)
  const updateElementPosition = useCallback(
    (elementId, x, y) => {
      // ✅ Vérification de sécurité
      if (!state?.pages || !Array.isArray(state.pages)) {
        console.warn('⚠️ updateElementPosition: State.pages invalide');
        return;
      }

      const currentPage = state.pages[state.currentPage];
      
      if (!currentPage || !currentPage.elements) {
        console.warn('⚠️ updateElementPosition: Page ou éléments invalides');
        return;
      }

      const newState = { ...state };
      const element = newState.pages[state.currentPage].elements.find(
        (el) => el.id === elementId
      );
      if (element) {
        const { maxX, maxY } = getCanvasBounds();
        const { width: elW, height: elH } = getElementBoundsPx(elementId);

        // Borne les valeurs pour éviter de sortir du canevas
        const bx = Math.max(0, Math.min(x, Math.max(0, maxX - elW)));
        const by = Math.max(0, Math.min(y, Math.max(0, maxY - elH)));

        const finalX = state.snap ? Math.round(bx / 10) * 10 : bx;
        const finalY = state.snap ? Math.round(by / 10) * 10 : by;

        element.opts.x = finalX;
        element.opts.y = finalY;
        setState(newState);
        saveToLocalStorage(newState);
      }
    },
    [state, getCanvasBounds, getElementBoundsPx, setState, saveToLocalStorage]
  );

  // Sélection d'un élément
  const selectElement = useCallback((elementId) => {
    setSelected(elementId);

    if (elementId) {
      const element = document.querySelector(`[data-id="${elementId}"]`);
      if (element) {
        const type = element.dataset.type;
        const fields = generatePropertyFields(
          type,
          element,
          element.dataset.locked === "true"
        );
        setPropertyFields(fields);
      }
    } else {
      setPropertyFields([]);
    }
  }, [setSelected, setPropertyFields]);

  // Gestion du drag & drop
  const handleMouseDown = useCallback(
    (e, elementId) => {
      if (e.target.closest("input,select,textarea,button")) return;

      // ✅ Vérification de sécurité
      if (!state?.pages || !Array.isArray(state.pages)) {
        console.warn('⚠️ handleMouseDown: State.pages invalide');
        return;
      }

      const currentPage = state.pages[state.currentPage];
      
      if (!currentPage || !currentPage.elements) {
        console.warn('⚠️ handleMouseDown: Page ou éléments invalides');
        return;
      }

      selectElement(elementId);
      const element = currentPage.elements.find((el) => el.id === elementId);
      if (!element) return;

      setDragState({
        isDragging: true,
        startX: e.clientX,
        startY: e.clientY,
        originX: element.opts.x,
        originY: element.opts.y,
      });
    },
    [state, selectElement]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!dragState.isDragging || !selected) return;

      e.preventDefault();
      const deltaX = e.clientX - dragState.startX;
      const deltaY = e.clientY - dragState.startY;
      const newX = dragState.originX + deltaX;
      const newY = dragState.originY + deltaY;

      updateElementPosition(selected, newX, newY);
    },
    [dragState, selected, updateElementPosition]
  );

  const handleMouseUp = useCallback(() => {
    setDragState((prev) => ({ ...prev, isDragging: false }));
  }, []);

  // Événements globaux pour le drag & drop
  useEffect(() => {
    if (dragState.isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [dragState.isDragging, handleMouseMove, handleMouseUp]);

  // Raccourcis clavier: Shift+C (copie), Shift+Backspace (suppression)
  useEffect(() => {
    const onKeyDown = (e) => {
      // Ignorer si focus dans un champ éditable
      const tag =
        e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        e.isComposing
      ) {
        return;
      }

      // Shift + C -> dupliquer
      if (e.shiftKey && (e.key === "C" || e.key === "c")) {
        e.preventDefault();
        duplicateSelectedElement();
        return;
      }

      // Shift + Backspace -> supprimer
      if (e.shiftKey && e.key === "Backspace") {
        e.preventDefault();
        deleteElement();
        return;
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [duplicateSelectedElement, deleteElement]);

  return {
    canvasRef,
    dragState,
    getCanvasBounds,
    getElementBoundsPx,
    updateElementPosition,
    selectElement,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
};
