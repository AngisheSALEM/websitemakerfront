import { useState, useRef, useEffect, useCallback } from "react";

const useCanvasNavigation = () => {
  // État pour la navigation et le zoom
  const [viewState, setViewState] = useState({
    zoom: 1,
    panX: 0,
    panY: 0,
  });

  const [isPanning, setIsPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 });
  const [isScrolling, setIsScrolling] = useState(false);
  const canvasWrapRef = useRef(null);
  const scrollContainerRef = useRef(null);

  // Limites de zoom
  const MIN_ZOOM = 0.4;
  const MAX_ZOOM = 5;

  // Gestion du zoom avec molette (sensibilité réduite)
  const handleWheel = useCallback(
    (e) => {
      // Ignorer si l'événement provient d'un panneau latéral (tools, props, chatbot)
      if (
        e.target &&
        (e.target.closest?.(".tools") ||
          e.target.closest?.(".props") ||
          e.target.closest?.(".chatbot"))
      ) {
        return;
      }
      // Si on est déjà en train de naviguer par pan, ne pas traiter le scroll
      if (isPanning) return;
      // Si Ctrl/Cmd est pressé, c'est un zoom
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();

        const rect = canvasWrapRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Calculer la position dans le canvas avant zoom
        const canvasX = (mouseX - viewState.panX) / viewState.zoom;
        const canvasY = (mouseY - viewState.panY) / viewState.zoom;

        // Facteur de zoom réduit pour plus de précision (1.1 -> 1.05)
        const zoomFactor = e.deltaY > 0 ? 0.95 : 1.05;
        const newZoom = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, viewState.zoom * zoomFactor)
        );

        // Calculer les nouveaux offsets pour maintenir le point sous la souris
        const newPanX = mouseX - canvasX * newZoom;
        const newPanY = mouseY - canvasY * newZoom;

        setViewState({
          zoom: newZoom,
          panX: newPanX,
          panY: newPanY,
        });
      }
      // Sinon, c'est une navigation par défilement
      else {
        e.preventDefault();
        setIsScrolling(true);

        // Facteur de défilement pour une navigation fluide
        const scrollFactor = 1.5;
        const deltaX = e.deltaX * scrollFactor;
        const deltaY = e.deltaY * scrollFactor;

        setViewState((prev) => ({
          ...prev,
          panX: prev.panX - deltaX,
          panY: prev.panY - deltaY,
        }));

        // Arrêter l'indicateur de scroll après un délai
        setTimeout(() => setIsScrolling(false), 150);
      }
    },
    [viewState, isPanning]
  );

  // Gestion du pan avec clic molette et trackpad
  const handleMouseDownPan = useCallback(
    (e) => {
      // Ignorer si l'événement provient d'un panneau latéral (tools, props, chatbot)
      if (
        e.target &&
        (e.target.closest?.(".tools") ||
          e.target.closest?.(".props") ||
          e.target.closest?.(".chatbot"))
      ) {
        return;
      }
      // Ne pas permettre le pan si on est déjà en train de scroller
      if (isScrolling) return;
      // Clic molette pour souris
      if (e.button === 1) {
        e.preventDefault();
        e.stopPropagation();
        setIsPanning(true);
        setLastPanPoint({ x: e.clientX, y: e.clientY });
        document.body.style.cursor = "grabbing";
      }
      // Clic gauche + Ctrl/Cmd pour trackpad (alternative)
      else if (e.button === 0 && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        e.stopPropagation();
        setIsPanning(true);
        setLastPanPoint({ x: e.clientX, y: e.clientY });
        document.body.style.cursor = "grabbing";
      }
    },
    [isScrolling]
  );

  const handleMouseMovePan = useCallback(
    (e) => {
      if (isPanning) {
        e.preventDefault();
        const deltaX = e.clientX - lastPanPoint.x;
        const deltaY = e.clientY - lastPanPoint.y;

        setViewState((prev) => ({
          ...prev,
          panX: prev.panX + deltaX,
          panY: prev.panY + deltaY,
        }));

        setLastPanPoint({ x: e.clientX, y: e.clientY });
      }
    },
    [isPanning, lastPanPoint]
  );

  const handleMouseUpPan = useCallback(() => {
    if (isPanning) {
      setIsPanning(false);
      document.body.style.cursor = "default";
    }
  }, [isPanning]);

  // Gestion du défilement par barres de défilement
  const handleScroll = useCallback(
    (e) => {
      if (!isScrolling) {
        setIsScrolling(true);

        const scrollLeft = e.target.scrollLeft;
        const scrollTop = e.target.scrollTop;

        setViewState((prev) => ({
          ...prev,
          panX: -scrollLeft,
          panY: -scrollTop,
        }));

        setTimeout(() => setIsScrolling(false), 100);
      }
    },
    [isScrolling]
  );

  // Gestion spécifique du trackpad (navigation à deux doigts)
  const handleTouchStart = useCallback((e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      setIsPanning(true);
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const centerX = (touch1.clientX + touch2.clientX) / 2;
      const centerY = (touch1.clientY + touch2.clientY) / 2;
      setLastPanPoint({ x: centerX, y: centerY });
    }
  }, []);

  const handleTouchMove = useCallback(
    (e) => {
      if (e.touches.length === 2 && isPanning) {
        e.preventDefault();
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const centerX = (touch1.clientX + touch2.clientX) / 2;
        const centerY = (touch1.clientY + touch2.clientY) / 2;

        const deltaX = centerX - lastPanPoint.x;
        const deltaY = centerY - lastPanPoint.y;

        setViewState((prev) => ({
          ...prev,
          panX: prev.panX + deltaX,
          panY: prev.panY + deltaY,
        }));

        setLastPanPoint({ x: centerX, y: centerY });
      }
    },
    [isPanning, lastPanPoint]
  );

  const handleTouchEnd = useCallback((e) => {
    if (e.touches.length < 2) {
      setIsPanning(false);
      document.body.style.cursor = "default";
    }
  }, []);

  // Fonctions de contrôle du zoom (sensibilité réduite)
  const zoomIn = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      zoom: Math.min(MAX_ZOOM, prev.zoom * 1.1),
    }));
  }, []);

  const zoomOut = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      zoom: Math.max(MIN_ZOOM, prev.zoom / 1.1),
    }));
  }, []);

  const resetView = useCallback(() => {
    setViewState({ zoom: 1, panX: 0, panY: 0 });
  }, []);

  // Écouteurs d'événements globaux
  useEffect(() => {
    const canvasWrap = canvasWrapRef.current;
    const scrollContainer = scrollContainerRef.current;
    if (!canvasWrap) return;

    canvasWrap.addEventListener("wheel", handleWheel, { passive: false });
    canvasWrap.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    canvasWrap.addEventListener("touchmove", handleTouchMove, {
      passive: false,
    });
    canvasWrap.addEventListener("touchend", handleTouchEnd, { passive: false });

    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll, {
        passive: true,
      });
    }

    if (isPanning) {
      document.addEventListener("mousemove", handleMouseMovePan);
      document.addEventListener("mouseup", handleMouseUpPan);
    }

    return () => {
      canvasWrap.removeEventListener("wheel", handleWheel);
      canvasWrap.removeEventListener("touchstart", handleTouchStart);
      canvasWrap.removeEventListener("touchmove", handleTouchMove);
      canvasWrap.removeEventListener("touchend", handleTouchEnd);
      if (scrollContainer) {
        scrollContainer.removeEventListener("scroll", handleScroll);
      }
      document.removeEventListener("mousemove", handleMouseMovePan);
      document.removeEventListener("mouseup", handleMouseUpPan);
    };
  }, [
    handleWheel,
    handleMouseMovePan,
    handleMouseUpPan,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleScroll,
    isPanning,
  ]);

  // Gestion des raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + molette pour zoom (déjà géré par handleWheel)
      // Ctrl/Cmd + 0 pour reset
      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        resetView();
      }
      // Ctrl/Cmd + Plus pour zoom in
      if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "=")) {
        e.preventDefault();
        zoomIn();
      }
      // Ctrl/Cmd + Moins pour zoom out
      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        zoomOut();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [resetView, zoomIn, zoomOut]);

  return {
    viewState,
    setViewState, // ✅ Exposer setViewState pour permettre la modification du zoom
    isPanning,
    isScrolling,
    canvasWrapRef,
    scrollContainerRef,
    handleMouseDownPan,
    zoomIn,
    zoomOut,
    resetView,
  };
};

export default useCanvasNavigation;
