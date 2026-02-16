import React from 'react';

const FormControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'form') return null;

  return (
    <>
      {/* Espacement entre champs */}
      <div className="field">
        <label>Espacement (gap)</label>
        <input
          type="number"
          min={0}
          value={selectedElement?.opts?.gap ?? 8}
          onChange={(e) => handlePropertyChange('form_gap', e.target.value)}
        />
      </div>

      {/* Texte et couleur du bouton */}
      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Texte bouton</label>
          <input
            type="text"
            value={selectedElement?.opts?.buttonText || 'Envoyer'}
            onChange={(e) => handlePropertyChange('form_btn_text', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Couleur bouton</label>
          <input
            type="color"
            value={selectedElement?.opts?.buttonColor || 'var(--main)'}
            onChange={(e) => handlePropertyChange('form_btn_color', e.target.value)}
          />
        </div>
      </div>

      {/* Alignement du bouton */}
      <div className="field">
        <label>Alignement bouton</label>
        <select
          value={selectedElement?.opts?.buttonAlign || 'start'}
          onChange={(e) => handlePropertyChange('form_btn_align', e.target.value)}
        >
          <option value="start">Début</option>
          <option value="center">Milieu</option>
          <option value="end">Fin</option>
          <option value="full">Plein</option>
        </select>
      </div>

      {/* Labels toggle */}
      <div className="field">
        <label>Labels</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="form_labels"
              checked={!!selectedElement?.opts?.labelsEnabled}
              onChange={() => handlePropertyChange('form_labels_enabled', 'yes')}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="form_labels"
              checked={!selectedElement?.opts?.labelsEnabled}
              onChange={() => handlePropertyChange('form_labels_enabled', 'no')}
            />
            Non
          </label>
        </div>
      </div>

      {/* Champs dynamiques par input */}
      {Array.from({ length: Math.max(0, parseInt(selectedElement?.opts?.inputs) || 0) }).map((_, i) => (
        <div className="field inline" key={`form_row_${i}`}>
          {/* Placeholder par champ */}
          <div className="field" style={{ flex: 1 }}>
            <label>{`Prétexte #${i + 1}`}</label>
            <input
              type="text"
              value={(selectedElement?.opts?.placeholders?.[i]) ?? ''}
              onChange={(e) => handlePropertyChange(`form_ph_${i}`, e.target.value)}
              placeholder={`Input ${i + 1}`}
            />
          </div>

          {/* Label par champ (si activé) */}
          {selectedElement?.opts?.labelsEnabled && (
            <div className="field" style={{ flex: 1 }}>
              <label>{`Label #${i + 1}`}</label>
              <input
                type="text"
                value={(selectedElement?.opts?.labels?.[i]) ?? ''}
                onChange={(e) => handlePropertyChange(`form_label_${i}`, e.target.value)}
                placeholder={`Label ${i + 1}`}
              />
            </div>
          )}

          {/* Type de champ par input */}
          <div className="field" style={{ flex: 1 }}>
            <label>Type de champ</label>
            <select
              value={(selectedElement?.opts?.inputTypes?.[i]) || 'text'}
              onChange={(e) => handlePropertyChange(`form_type_${i}`, e.target.value)}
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
        </div>
      ))}

      {/* Espacement entre champs */}
      <div className="field">
        <label>Espacement entre champs</label>
        <input
          type="number"
          min={0}
          value={selectedElement?.opts?.gap ?? 15}
          onChange={(e) => handlePropertyChange('fgap', e.target.value)}
        />
      </div>

      {/* Méthode */}
      <div className="field">
        <label>Méthode</label>
        <select
          value={selectedElement?.opts?.method || 'POST'}
          onChange={(e) => handlePropertyChange('fmethod', e.target.value)}
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>
      </div>

      {/* Action URL */}
      <div className="field">
        <label>Action (URL)</label>
        <input
          type="text"
          value={selectedElement?.opts?.action || '#'}
          onChange={(e) => handlePropertyChange('faction', e.target.value)}
          placeholder="URL de traitement"
        />
      </div>

      {/* Texte du bouton */}
      <div className="field">
        <label>Texte du bouton</label>
        <input
          type="text"
          value={selectedElement?.opts?.submitText || 'Envoyer'}
          onChange={(e) => handlePropertyChange('fsubmit', e.target.value)}
        />
      </div>

      {/* Couleur du bouton */}
      <div className="field">
        <label>Couleur du bouton</label>
        <input
          type="color"
          value={selectedElement?.opts?.submitColor || '#3b82f6'}
          onChange={(e) => handlePropertyChange('fsubmitcolor', e.target.value)}
        />
      </div>

      {/* Alignement du bouton */}
      <div className="field">
        <label>Alignement du bouton</label>
        <select
          value={selectedElement?.opts?.submitAlign || 'left'}
          onChange={(e) => handlePropertyChange('fsubmitalign', e.target.value)}
        >
          <option value="left">Gauche</option>
          <option value="center">Centre</option>
          <option value="right">Droite</option>
          <option value="justify">Justifié</option>
        </select>
      </div>
    </>
  );
};

export default FormControls;
