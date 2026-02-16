import React from 'react';

const RectContainerControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'rect' && selectedElement?.type !== 'container') return null;

  return (
    <>
      {/* Dimensions & style de base */}
      <div className="field-group">
        <div className="inline-fields">
          <div className="field with-unit">
            <label htmlFor="width-input">Largeur</label>
            <div className="input-with-unit">
              <input
                id="width-input"
                type="number"
                min="1"
                value={selectedElement?.opts?.width ?? 160}
                onChange={(e) => handlePropertyChange('w', e.target.value)}
                className="dimension-input"
              />
            </div>
          </div>
          <div className="field with-unit">
            <label htmlFor="height-input">Hauteur</label>
            <div className="input-with-unit">
              <input
                id="height-input"
                type="number"
                min="1"
                value={selectedElement?.opts?.height ?? 120}
                onChange={(e) => handlePropertyChange('h', e.target.value)}
                className="dimension-input"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Arrière-plan</label>
          <input
            type="color"
            value={selectedElement?.opts?.background || '#2b3347'}
            onChange={(e) => handlePropertyChange('bg', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Border radius</label>
          <input
            type="number"
            value={selectedElement?.opts?.borderRadius ?? 0}
            onChange={(e) => handlePropertyChange('br', e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label>Bordure (texte)</label>
        <input
          type="text"
          value={selectedElement?.opts?.border || '1px solid #3a4257'}
          onChange={(e) => handlePropertyChange('bd', e.target.value)}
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
      {/* Ombrage avancé */}
      <div className="field">
        <label>Ombrage</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="rect_shadow_enabled"
              checked={!!selectedElement?.opts?.shadowEnabled}
              onChange={() => handlePropertyChange('rshadow', true)}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="rect_shadow_enabled"
              checked={!selectedElement?.opts?.shadowEnabled}
              onChange={() => handlePropertyChange('rshadow', false)}
            />
            Non
          </label>
        </div>
      </div>

      {/* Contrôles d'ombrage conditionnels */}
      {selectedElement?.opts?.shadowEnabled && (
        <>
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage X</label>
            <input
              type="number"
              value={selectedElement?.opts?.shadowOffsetX ?? 1}
              onChange={(e) => handlePropertyChange('rshx', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage Y</label>
            <input
              type="number"
              value={selectedElement?.opts?.shadowOffsetY ?? 1}
              onChange={(e) => handlePropertyChange('rshy', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Flou</label>
            <input
              type="number"
              value={selectedElement?.opts?.shadowBlur ?? 1}
              onChange={(e) => handlePropertyChange('rshb', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Étalement</label>
            <input
              type="number"
              value={selectedElement?.opts?.shadowSpread ?? 0}
              onChange={(e) => handlePropertyChange('rshs', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.shadowColor || 'rgba(0,0,0,0.2)'}
              onChange={(e) => handlePropertyChange('rshc', e.target.value)}
            />
          </div>
        </>
      )}
    </>
  );
};

export default RectContainerControls;
