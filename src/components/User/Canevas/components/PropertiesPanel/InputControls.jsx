import React from 'react';

const InputControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'input') return null;

  return (
    <>
      <div className="field">
        <label>Type de champ</label>
        <select
          value={selectedElement?.opts?.inputType || 'text'}
          onChange={(e) => handlePropertyChange('inptype', e.target.value)}
        >
          <option value="text">Texte</option>
          <option value="password">Mot de passe</option>
          <option value="email">Email</option>
          <option value="number">Nombre</option>
          <option value="tel">Téléphone</option>
          <option value="url">URL</option>
          <option value="date">Date</option>
          <option value="time">Heure</option>
          <option value="search">Recherche</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="input_placeholder">Placeholder</label>
        <input
          id="input_placeholder"
          type="text"
          value={selectedElement?.opts?.placeholder || ''}
          onChange={(e) => handlePropertyChange('inph', e.target.value)}
          placeholder="Nouveau placeholder"
        />
      </div>

      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Fond</label>
          <input
            type="color"
            value={selectedElement?.opts?.bg || '#ffffff'}
            onChange={(e) => handlePropertyChange('ibg', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Texte</label>
          <input
            type="color"
            value={selectedElement?.opts?.color || '#0d1321'}
            onChange={(e) => handlePropertyChange('itc', e.target.value)}
          />
        </div>
      </div>

      <div className="field inline">
        <label>Espacement</label>
        <div className="field-position-container">
          <div className="field">
            <label htmlFor="inPadX">X</label>
            <input
              type="number"
              id="inPadX"
              value={selectedElement?.opts?.paddingH ?? 12}
              min={0}
              onChange={(e) => handlePropertyChange('ipadx', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="inPadY">Y</label>
            <input
              type="number"
              id="inPadY"
              value={selectedElement?.opts?.paddingV ?? 10}
              min={0}
              onChange={(e) => handlePropertyChange('ipady', e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="field">
        <label>Bordure</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="input_border"
              checked={!!selectedElement?.opts?.borderEnabled}
              onChange={() => handlePropertyChange('iborder', 'yes')}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="input_border"
              checked={!selectedElement?.opts?.borderEnabled}
              onChange={() => handlePropertyChange('iborder', 'no')}
            />
            Non
          </label>
        </div>
      </div>

      {selectedElement?.opts?.borderEnabled && (
        <div className="field inline">
          <div className="field" style={{ flex: 1 }}>
            <label>Épaisseur</label>
            <input
              type="number"
              min={0}
              value={selectedElement?.opts?.borderWidth ?? 1}
              onChange={(e) => handlePropertyChange('ibw', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.borderColor || '#3a4257'}
              onChange={(e) => handlePropertyChange('ibc', e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="field">
        <label>Label</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="input_label"
              checked={!!selectedElement?.opts?.labelEnabled}
              onChange={() => handlePropertyChange('ilabel', 'yes')}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="input_label"
              checked={!selectedElement?.opts?.labelEnabled}
              onChange={() => handlePropertyChange('ilabel', 'no')}
            />
            Non
          </label>
        </div>
      </div>

      {selectedElement?.opts?.labelEnabled && (
        <div className="field">
          <label htmlFor="input_label_text">Texte du label</label>
          <input
            id="input_label_text"
            type="text"
            value={selectedElement?.opts?.labelText || ''}
            onChange={(e) => handlePropertyChange('ilabeltext', e.target.value)}
            placeholder="Entrer le texte du label"
          />
        </div>
      )}
    </>
  );
};

export default InputControls;
