import React from 'react';

const DividerControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'divider') return null;

  return (
    <>
      <div className="field">
        <label>Largeur</label>
        <input
          type="number"
          value={selectedElement?.opts?.width ?? 240}
          onChange={(e) => handlePropertyChange('w', e.target.value)}
        />
      </div>

      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Épaisseur</label>
          <input
            type="number"
            min={1}
            value={selectedElement?.opts?.thickness ?? 1}
            onChange={(e) => handlePropertyChange('dthick', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Style</label>
          <select
            value={selectedElement?.opts?.style || 'solid'}
            onChange={(e) => handlePropertyChange('dstyle', e.target.value)}
          >
            <option value="solid">Solide</option>
            <option value="dashed">Tirets</option>
            <option value="dotted">Pointillés</option>
            <option value="double">Double</option>
            <option value="groove">Groove</option>
            <option value="ridge">Ridge</option>
            <option value="inset">Inset</option>
            <option value="outset">Outset</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label>Couleur</label>
        <input
          type="color"
          value={selectedElement?.opts?.color || '#3b4357'}
          onChange={(e) => handlePropertyChange('dcolor', e.target.value)}
        />
      </div>

      <div className="field">
        <label>Opacité</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={selectedElement?.opts?.opacity ?? 1}
          onChange={(e) => handlePropertyChange('op', e.target.value)}
        />
      </div>

    </>
  );
};

export default DividerControls;
