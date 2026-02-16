import React from 'react';

const PositionControls = ({ 
  selectedElement, 
  updateElementPosition, 
  deleteElement, 
  selected 
}) => {
  if (!selectedElement) return null;

  const posX = selectedElement?.opts?.x ?? 0;
  const posY = selectedElement?.opts?.y ?? 0;

  return (
    <div className="card">
      <div className="field inline">
        <div className="field-position-container">
          <div className="field">
            <label htmlFor="posX">X</label>
            <input
              type="number"
              id="posX"
              value={posX}
              min={0}
              onChange={(e) => {
                const nx = Number.isNaN(parseInt(e.target.value, 10)) ? 0 : parseInt(e.target.value, 10);
                const ny = selectedElement?.opts?.y ?? 0;
                if (selected && updateElementPosition) {
                  updateElementPosition(selected, nx, ny);
                }
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="posY">Y</label>
            <input
              type="number"
              id="posY"
              value={posY}
              min={0}
              onChange={(e) => {
                const ny = Number.isNaN(parseInt(e.target.value, 10)) ? 0 : parseInt(e.target.value, 10);
                const nx = selectedElement?.opts?.x ?? 0;
                if (selected && updateElementPosition) {
                  updateElementPosition(selected, nx, ny);
                }
              }}
            />
          </div>
        </div>
        <button className="btn danger" style={{marginLeft: 'auto'}} onClick={deleteElement}>
          <i className="ri-delete-bin-6-line"></i>
          Supprimer
        </button>
      </div>
    </div>
  );
};

export default PositionControls;
