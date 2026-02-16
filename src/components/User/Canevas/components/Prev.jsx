import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { createElementHTML } from '../elementUtils';

const Prev = ({ 
  isPreviewOpen, 
  setIsPreviewOpen, 
  state, 
  getElementInlineStyles 
}) => {
  const [zoomLevel, setZoomLevel] = useState(100);
  const [viewMode, setViewMode] = useState('desktop'); // desktop, tablet, mobile
  const [isTransitioning, setIsTransitioning] = useState(false);
  const previewCanvasRef = useRef(null);
  const containerRef = useRef(null);

  // Dimensions du canvas original (basé sur Canevas.css)
  const ORIGINAL_CANVAS = useMemo(() => ({
    width: 1200, // max-width du canvas
    height: 675,  // calculé avec aspect-ratio 16/9
    aspectRatio: 16 / 9
  }), []);

  // Calcul des dimensions réelles selon le mode d'affichage
  const viewportDimensions = useMemo(() => {
    if (typeof window === 'undefined') return { width: 1920, height: 1080 };
    
    switch (viewMode) {
      case 'mobile':
        return { width: 375, height: 812 };
      case 'tablet':
        return { width: 768, height: 1024 };
      case 'desktop':
      default:
        return { 
          width: window.innerWidth, 
          height: window.innerHeight 
        };
    }
  }, [viewMode]);

  // Calcul du ratio de scale pour adapter le contenu du canvas aux dimensions réelles
  const scaleRatio = useMemo(() => {
    const scaleX = viewportDimensions.width / ORIGINAL_CANVAS.width;
    
    // ✅ Pour desktop avec plusieurs sections, on scale uniquement sur X
    // La hauteur est gérée par les sections (100vh chacune)
    if (viewMode === 'desktop') {
      return scaleX; // ✅ Scale uniquement sur la largeur
    }
    
    // Pour mobile/tablet, on garde les proportions
    const scaleY = viewportDimensions.height / ORIGINAL_CANVAS.height;
    return Math.min(scaleX, scaleY);
  }, [viewportDimensions, viewMode, ORIGINAL_CANVAS.width, ORIGINAL_CANVAS.height]);

  // Dimensions du frame de l'appareil (pour mobile/tablet)
  const deviceFrameStyles = useMemo(() => {
    const baseStyles = {
      position: 'relative',
      margin: '0 auto',
      transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    };

    switch (viewMode) {
      case 'mobile':
        return {
          ...baseStyles,
          width: '395px', // 375 + 20px border
          height: '832px', // 812 + 20px border
          borderRadius: '36px',
          border: '10px solid #1a1a1a',
          boxShadow: '0 25px 80px rgba(0, 0, 0, 0.35), inset 0 0 0 2px rgba(255, 255, 255, 0.1)',
          background: '#000',
          overflow: 'hidden'
        };
      case 'tablet':
        return {
          ...baseStyles,
          width: '792px', // 768 + 24px border
          height: '1048px', // 1024 + 24px border
          borderRadius: '24px',
          border: '12px solid #1a1a1a',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3), inset 0 0 0 2px rgba(255, 255, 255, 0.1)',
          background: '#000',
          overflow: 'hidden'
        };
      case 'desktop':
      default:
        return {
          ...baseStyles,
          width: '100%',
          height: '100%',
          borderRadius: '0',
          border: 'none',
          boxShadow: 'none',
          background: 'transparent'
        };
    }
  }, [viewMode]);

  // Gestion du zoom avec transitions fluides
  const handleZoomIn = useCallback(() => {
    setIsTransitioning(true);
    setZoomLevel(prev => Math.min(prev + 25, 200));
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  const handleZoomOut = useCallback(() => {
    setIsTransitioning(true);
    setZoomLevel(prev => Math.max(prev - 25, 50));
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  const handleZoomReset = useCallback(() => {
    setIsTransitioning(true);
    setZoomLevel(100);
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  // Gestion du changement de mode avec transition
  const handleViewModeChange = useCallback((newMode) => {
    if (newMode !== viewMode) {
      setIsTransitioning(true);
      setViewMode(newMode);
      setTimeout(() => setIsTransitioning(false), 400);
    }
  }, [viewMode]);

  // Rendu des éléments avec mise à l'échelle précise
  const renderScaledElements = () => {
    const currentPage = state.pages[state.currentPage];
    if (!currentPage || !currentPage.elements) return null;

    return currentPage.elements.map(element => {
      const { id, type, opts } = element;
      
      // Calcul des positions et tailles mises à l'échelle
      const scaledX = (opts.x || 0) * scaleRatio;
      const scaledY = (opts.y || 0) * scaleRatio;
      
      // Mise à l'échelle des dimensions si elles existent
      const scaledStyles = {
        ...getElementInlineStyles(type, opts),
        transform: `translate(${scaledX}px, ${scaledY}px) scale(${scaleRatio})`,
        transformOrigin: 'top left',
        pointerEvents: 'none'
      };

      // Ajustement spécifique pour certains types d'éléments
      if (opts.width) {
        scaledStyles.width = typeof opts.width === 'number' ? `${opts.width}px` : opts.width;
      }
      if (opts.height) {
        scaledStyles.height = typeof opts.height === 'number' ? `${opts.height}px` : opts.height;
      }
      
      return (
        <div
          key={id}
          className="preview-element"
          style={{
            position: 'absolute',
            ...scaledStyles
          }}
          dangerouslySetInnerHTML={{ __html: createElementHTML(type, opts) }}
        />
      );
    });
  };

  // Calcul de la hauteur totale basée sur les sections
  const getTotalHeight = () => {
    const currentPage = state.pages[state.currentPage];
    const sections = currentPage?.sections || 1;
    
    if (viewMode === 'desktop') {
      return `${sections * 100}vh`;
    }
    return viewportDimensions.height;
  };

  // Gestion des raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPreviewOpen) return;
      
      // Échap pour fermer
      if (e.key === 'Escape') {
        setIsPreviewOpen(false);
        return;
      }
      
      // Raccourcis avec Ctrl/Cmd
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case '0':
            e.preventDefault();
            handleZoomReset();
            break;
          case '=':
          case '+':
            e.preventDefault();
            handleZoomIn();
            break;
          case '-':
            e.preventDefault();
            handleZoomOut();
            break;
          case '1':
            e.preventDefault();
            handleViewModeChange('desktop');
            break;
          case '2':
            e.preventDefault();
            handleViewModeChange('tablet');
            break;
          case '3':
            e.preventDefault();
            handleViewModeChange('mobile');
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewOpen, setIsPreviewOpen, handleViewModeChange, handleZoomIn, handleZoomOut, handleZoomReset]);

  // Early return si la prévisualisation n'est pas ouverte
  if (!isPreviewOpen) return null;

  return (
    <div className="preview-overlay-enhanced">
      {/* Fond esthétique avec gradient */}
      <div className="preview-background" />
      
      {/* Barre de contrôle supérieure modernisée */}
      <div className="preview-header">
        {/* Contrôles principaux */}
        <div className="preview-controls-modern">
          {/* Contrôles de zoom */}
          <div className="control-group">
            <span className="control-label">Zoom</span>
            <div className="zoom-controls-modern">
              <button 
                className="control-btn"
                onClick={handleZoomOut}
                disabled={zoomLevel <= 50 || isTransitioning}
                title="Zoom arrière (Ctrl + -)"  
              >
                <i className="ri-subtract-line"></i>
              </button>
              <div className="zoom-display">{zoomLevel}%</div>
              <button 
                className="control-btn"
                onClick={handleZoomIn}
                disabled={zoomLevel >= 200 || isTransitioning}
                title="Zoom avant (Ctrl + +)"
              >
                <i className="ri-add-line"></i>
              </button>
              <button 
                className="control-btn reset-btn"
                onClick={handleZoomReset}
                disabled={isTransitioning}
                title="Réinitialiser (Ctrl + 0)"
              >
                <i className="ri-refresh-line"></i>
              </button>
            </div>
          </div>

          {/* Séparateur moderne */}
          <div className="modern-separator"></div>

          {/* Contrôles de vue responsive */}
          <div className="control-group">
            <span className="control-label">Appareil</span>
            <div className="view-controls-modern">
              <button 
                className={`device-btn ${viewMode === 'desktop' ? 'active' : ''}`}
                onClick={() => handleViewModeChange('desktop')}
                disabled={isTransitioning}
                title="Vue bureau (plein écran)"
              >
                <i className="ri-computer-line"></i>
                <span>Bureau</span>
              </button>
              <button 
                className={`device-btn ${viewMode === 'tablet' ? 'active' : ''}`}
                onClick={() => handleViewModeChange('tablet')}
                disabled={isTransitioning}
                title="Vue tablette (768×1024)"
              >
                <i className="ri-tablet-line"></i>
                <span>Tablette</span>
              </button>
              <button 
                className={`device-btn ${viewMode === 'mobile' ? 'active' : ''}`}
                onClick={() => handleViewModeChange('mobile')}
                disabled={isTransitioning}
                title="Vue mobile (375×812)"
              >
                <i className="ri-smartphone-line"></i>
                <span>Mobile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Informations et bouton fermer */}
        <div className="preview-header-right">
          <div className="preview-info-modern">
            <span className="project-name">{state.projectName}</span>
            <span className="page-info">Page {state.currentPage + 1}</span>
            <span className="scale-info">Échelle: {Math.round(scaleRatio * 100)}%</span>
          </div>
          <button 
            className="close-btn-modern"
            onClick={() => setIsPreviewOpen(false)}
            title="Fermer la prévisualisation (Échap)"
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
      </div>

      {/* Zone de prévisualisation principale */}
      <div className="preview-main" ref={containerRef}>
        <div className="preview-container">
          {/* Device frame pour mobile/tablet */}
          <div 
            className={`device-frame ${viewMode}`}
            style={{
              ...deviceFrameStyles,
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: 'center center'
            }}
          >
            {/* Éléments physiques de l'appareil mobile */}
            {viewMode === 'mobile' && (
              <>
                {/* Encoche iPhone moderne */}
                <div className="mobile-notch">
                  <div className="camera-sensor" />
                  <div className="speaker-grill" />
                </div>
                
                {/* Boutons latéraux */}
                <div className="mobile-buttons">
                  <div className="volume-buttons" />
                  <div className="power-button" />
                </div>
                
                {/* Indicateur home moderne */}
                <div className="home-indicator" />
              </>
            )}
            
            {/* Éléments physiques de l'appareil tablet */}
            {viewMode === 'tablet' && (
              <>
                {/* Caméra frontale */}
                <div className="tablet-camera" />
                
                {/* Bouton home physique */}
                <div className="tablet-home-button" />
              </>
            )}
            
            {/* Canvas de contenu mis à l'échelle */}
            <div 
              className="scaled-canvas"
              ref={previewCanvasRef}
              style={{
                width: viewMode === 'desktop' ? '100vw' : `${viewportDimensions.width}px`,
                height: viewMode === 'desktop' ? getTotalHeight() : `${viewportDimensions.height}px`,
                background: '#ffffff',
                position: 'relative',
                overflow: viewMode === 'desktop' ? 'auto' : 'hidden',
                borderRadius: viewMode === 'mobile' ? '26px' : viewMode === 'tablet' ? '12px' : '0',
                margin: '0 auto'
              }}
            >
              {/* Rendu des éléments mis à l'échelle */}
              {renderScaledElements()}
              
              {/* Indicateur de sections pour desktop */}
              {viewMode === 'desktop' && (
                <div className="sections-indicator">
                  {Array.from({ length: state.pages[state.currentPage]?.sections || 1 }).map((_, index) => (
                    <div 
                      key={index}
                      className="section-marker"
                      style={{
                        position: 'absolute',
                        top: `${index * 100}vh`,
                        left: 0,
                        right: 0,
                        height: '1px',
                        background: 'rgba(255, 151, 112, 0.3)',
                        zIndex: 1000
                      }}
                    >
                      <span className="section-label">Section {index + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Barre d'état inférieure */}
      <div className="preview-status-bar">
        <div className="status-left">
          <div className="transition-indicator" style={{ opacity: isTransitioning ? 1 : 0 }}>
            <i className="ri-loader-4-line"></i>
            <span>Transition en cours...</span>
          </div>
        </div>
        
        <div className="status-center">
          <span className="viewport-info">
            {viewMode === 'desktop' ? `${viewportDimensions.width}×${viewportDimensions.height}px (Bureau)` : 
             viewMode === 'tablet' ? '768×1024px (iPad Pro)' : 
             '375×812px (iPhone 13)'}
          </span>
        </div>
        
        <div className="status-right">
          <span className="performance-info">
            {state.pages[state.currentPage]?.elements?.length || 0} éléments • 
            {state.pages[state.currentPage]?.sections || 1} sections
          </span>
        </div>
      </div>
    </div>
  );
};

export default Prev;