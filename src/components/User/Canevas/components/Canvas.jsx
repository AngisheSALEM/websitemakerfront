import React from "react";
import useCanvasNavigation from "../hooks/useCanvasNavigation";
import useActiveSectionDetection from "../hooks/useActiveSectionDetection";
import CanvasControls from "./CanvasControls";
import CanvasElement from "./CanvasElement";
import NavigationHelp from "./NavigationHelp";
import Minimap from "./Minimap";
import NavigationIndicator from "./NavigationIndicator";
import SectionsIndicator from "./SectionsIndicator";

const Canvas = ({
  state,
  canvasRef,
  selected,
  selectElement,
  handleMouseDown,
  getElementInlineStyles,
  canvasHeightMultiplier = 1,
  activeSection, // ✅ Section active depuis Canevas.jsx
  setActiveSection, // ✅ Setter pour la section active
  onResizeStart, // ✅ Handler pour le redimensionnement
}) => {
  // Utilisation du hook de navigation
  const {
    viewState,
    setViewState,
    isPanning,
    isScrolling,
    canvasWrapRef,
    scrollContainerRef,
    handleMouseDownPan,
    zoomIn,
    zoomOut,
    resetView,
  } = useCanvasNavigation();

  // ✅ Détection automatique de la section active
  const {
    detectActiveSection,
    scrollToSectionWithZoom
  } = useActiveSectionDetection(scrollContainerRef, canvasHeightMultiplier, viewState, activeSection, setActiveSection);

  // ✅ Fonction pour scroller vers une section avec zoom à 100%
  const scrollToSection = (sectionIndex) => {
    scrollToSectionWithZoom(sectionIndex, setViewState);
  };

  // Rendu des éléments sur le canvas
  const renderCanvasElements = () => {
    // ✅ Vérification de sécurité
    if (!state?.pages || !Array.isArray(state.pages)) {
      return null;
    }

    const currentPage = state.pages[state.currentPage];
    
    if (!currentPage || !currentPage.elements) {
      return null;
    }

    return currentPage.elements.map((element) => (
      <CanvasElement
        key={element.id}
        element={element}
        isSelected={selected === element.id}
        onMouseDown={handleMouseDown}
        onSelect={selectElement}
        getElementInlineStyles={getElementInlineStyles}
        onResizeStart={onResizeStart}
      />
    ));
  };

  return (
    <section className="center">
      {/* Contrôles de zoom */}
      <CanvasControls
        viewState={viewState}
        zoomIn={zoomIn}
        zoomOut={zoomOut}
        resetView={resetView}
      />

      {/* Instructions de navigation */}
      <NavigationHelp />

      {/* Conteneur de défilement pour la navigation */}
      <div
        ref={scrollContainerRef}
        className={`scroll-container ${isScrolling ? "scrolling" : ""}`}
      >
        <div
          ref={canvasWrapRef}
          className={`canvas-wrap ${isPanning ? "panning" : ""} ${isScrolling ? "scrolling" : ""}`}
          onMouseDown={handleMouseDownPan}
        >
          <div
            className={`canvas-viewport ${isPanning ? "panning" : ""}`}
            style={{
              transform: `translate(${viewState.panX}px, ${viewState.panY}px) scale(${viewState.zoom})`,
              transformOrigin: "0 0",
            }}
          >
            <div
              ref={canvasRef}
              className={`canvas ${!state.showGrid ? "nogrid" : ""}`}
              style={{
                height: `calc(${Math.max(1, Math.min(7, canvasHeightMultiplier))} * calc(70vw / 1.78))`,
              }}
              aria-label="Zone de création"
              tabIndex="0"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  selectElement(null);
                }
              }}
            >
              {/* Guides visuels des sections */}
              {canvasHeightMultiplier > 1 && Array.from({ length: canvasHeightMultiplier - 1 }).map((_, i) => {
                const sectionHeight = 100 / canvasHeightMultiplier;
                const topPosition = (i + 1) * sectionHeight;
                
                return (
                  <div
                    key={`section-divider-${i}`}
                    className="section-divider"
                    style={{
                      position: 'absolute',
                      top: `${topPosition}%`,
                      left: 0,
                      right: 0,
                      height: '2px',
                      background: 'linear-gradient(90deg, rgba(255, 151, 112, 0.6) 0%, rgba(255, 151, 112, 0.3) 50%, rgba(255, 151, 112, 0.6) 100%)',
                      zIndex: 999,
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <span
                      className="section-label"
                      style={{
                        position: 'absolute',
                        left: '10px',
                        top: '-10px',
                        background: 'rgba(255, 151, 112, 0.9)',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                      }}
                    >
                      Section {i + 2} (100vh)
                    </span>
                  </div>
                );
              })}
              
              {/* Marqueur de la première section */}
              {canvasHeightMultiplier >= 1 && (
                <div
                  className="section-marker-first"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    background: 'rgba(255, 151, 112, 0.9)',
                    color: 'white',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    zIndex: 999,
                    pointerEvents: 'none',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                  }}
                >
                  Section 1 (100vh)
                </div>
              )}
              
              {renderCanvasElements()}
            </div>
          </div>
        </div>
      </div>

      {/* Indicateur de navigation */}
      <NavigationIndicator isPanning={isPanning} isScrolling={isScrolling} />

      {/* Mini-carte de navigation */}
      <Minimap viewState={viewState} />
      
      {/* Indicateur de sections scrollables */}
      <SectionsIndicator 
        sectionsCount={canvasHeightMultiplier}
        currentSection={activeSection}
        onSectionClick={scrollToSection}
      />
    </section>
  );
};

export default Canvas;
