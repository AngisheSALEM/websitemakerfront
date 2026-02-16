import React from 'react';

const TextControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'text') return null;

  return (
    <>
      <div className="field">
        <label>Contenu</label>
        <textarea
          rows={3}
          value={selectedElement?.opts?.text || ''}
          onChange={(e) => handlePropertyChange('txt', e.target.value)}
        />
      </div>
      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Taille</label>
          <input
            type="number"
            value={selectedElement?.opts?.fontSize ?? 18}
            onChange={(e) => handlePropertyChange('fs', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Couleur</label>
          <input
            type="color"
            value={selectedElement?.opts?.color || '#000000'}
            onChange={(e) => handlePropertyChange('cl', e.target.value)}
          />
        </div>
      </div>
      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Poids</label>
          <select
            value={selectedElement?.opts?.fontWeight || 'normal'}
            onChange={(e) => handlePropertyChange('fw', e.target.value)}
          >
            <option value="300">Fin</option>
            <option value="400">Normal</option>
            <option value="700">Gras</option>
          </select>
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Style</label>
          <select
            value={selectedElement?.opts?.fontStyle || 'normal'}
            onChange={(e) => handlePropertyChange('fst', e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="italic">Italique</option>
            <option value="oblique">Oblique</option>
          </select>
        </div>
      </div>
      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Décoration</label>
          <select
            value={selectedElement?.opts?.textDecoration || 'none'}
            onChange={(e) => handlePropertyChange('td', e.target.value)}
          >
            <option value="none">Aucune</option>
            <option value="underline">Souligné</option>
            <option value="line-through">Barré</option>
          </select>
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Police</label>
          <select
            value={selectedElement?.opts?.fontFamily || 'Poppins, sans-serif'}
            onChange={(e) => handlePropertyChange('ff', e.target.value)}
          >
            <option value="Poppins, sans-serif">Poppins</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="Helvetica, sans-serif">Helvetica</option>
            <option value="Times New Roman, serif">Times New Roman</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="Courier New, monospace">Courier New</option>
            <option value="system-ui, sans-serif">System UI</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label>Espacement lettres</label>
        <input
          type="number"
          step={0.1}
          value={typeof selectedElement?.opts?.letterSpacing === 'number' ? selectedElement?.opts?.letterSpacing : parseFloat(selectedElement?.opts?.letterSpacing) || 0}
          onChange={(e) => handlePropertyChange('ls', e.target.value)}
        />
      </div>
      <div className="field">
        <label>Ombrage texte</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="text_shadow_enabled_main"
              checked={!!selectedElement?.opts?.textShadowEnabled}
              onChange={() => handlePropertyChange('tshadow', 'yes')}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="text_shadow_enabled_main"
              checked={!selectedElement?.opts?.textShadowEnabled}
              onChange={() => handlePropertyChange('tshadow', 'no')}
            />
            Non
          </label>
        </div>
      </div>
      {selectedElement?.opts?.textShadowEnabled && (
        <div className="field inline">
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage X</label>
            <input
              type="number"
              value={selectedElement?.opts?.textShadowOffsetX ?? 0}
              onChange={(e) => handlePropertyChange('tshx', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage Y</label>
            <input
              type="number"
              value={selectedElement?.opts?.textShadowOffsetY ?? 0}
              onChange={(e) => handlePropertyChange('tshy', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Flou</label>
            <input
              type="number"
              value={selectedElement?.opts?.textShadowBlur ?? 0}
              onChange={(e) => handlePropertyChange('tshb', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.textShadowColor || '#000000'}
              onChange={(e) => handlePropertyChange('tshc', e.target.value)}
            />
          </div>
        </div>
      )}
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

export default TextControls;
