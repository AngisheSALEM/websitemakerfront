import React from "react";

const Minimap = ({ viewState }) => {
  // Ne pas afficher la minimap si on est à la vue par défaut
  if (viewState.zoom === 1 && viewState.panX === 0 && viewState.panY === 0) {
    return null;
  }

  return (
    <div className="minimap" title="Aperçu de la navigation">
      <div className="minimap-content">
        <div className="minimap-canvas" />
        <div
          className="minimap-viewport"
          style={{
            transform: `translate(${Math.max(0, Math.min(100, 50 - viewState.panX / 20))}%, ${Math.max(0, Math.min(70, 35 - viewState.panY / 20))}%)`,
            width: `${Math.max(10, Math.min(80, 40 / viewState.zoom))}%`,
            height: `${Math.max(10, Math.min(60, 30 / viewState.zoom))}%`,
          }}
        />
      </div>
    </div>
  );
};

export default Minimap;
