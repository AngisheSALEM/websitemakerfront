import React from "react";

const CanvasControls = ({ viewState, zoomIn, zoomOut, resetView }) => {
  return (
    <div className="zoom-controls">
      <div className="zoom-info" title="Niveau de zoom actuel">
        {Math.round(viewState.zoom * 100)}%
      </div>
      <button
        className="zoom-btn"
        onClick={zoomOut}
        title="Zoom arrière (Ctrl + -)"
      >
        <i className="ri-subtract-line"></i>
      </button>
      <button
        className="zoom-btn"
        onClick={resetView}
        title="Réinitialiser la vue (Ctrl + 0)"
      >
        <i className="ri-focus-3-line"></i>
      </button>
      <button
        className="zoom-btn"
        onClick={zoomIn}
        title="Zoom avant (Ctrl + +)"
      >
        <i className="ri-add-line"></i>
      </button>
    </div>
  );
};

export default CanvasControls;
