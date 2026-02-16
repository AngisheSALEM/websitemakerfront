import React from 'react';

const SpecialControls = ({ selectedElement, handlePropertyChange }) => {
  if (!selectedElement) return null;

  const specialTypes = ['nav', 'fancybtn', 'footer', 'contact', 'card', 'icons'];
  if (!specialTypes.includes(selectedElement.type)) return null;

  return (
    <>
      {/* Contrôles spécifiques: Navigation */}
      {selectedElement?.type === 'nav' && (
        <>
          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#ffffff'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Couleur du texte</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#000000'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Contrôles spécifiques: Bouton fantaisie */}
      {selectedElement?.type === 'fancybtn' && (
        <>
          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#3b82f6'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Couleur du texte</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#0d1321'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Contrôles spécifiques: Footer */}
      {selectedElement?.type === 'footer' && (
        <>
          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#1a1a1a'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Couleur du texte</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#ffffff'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Contrôles spécifiques: Contact */}
      {selectedElement?.type === 'contact' && (
        <>
          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#f8f9fa'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Couleur du texte</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#000000'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Contrôles spécifiques: Card */}
      {selectedElement?.type === 'card' && (
        <>
          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#25304a'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Couleur du texte</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#ffffff'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Contrôles spécifiques: Icons (groupe d'icônes) */}
      {selectedElement?.type === 'icons' && (
        <>
          <div className="field">
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.color || '#000000'}
              onChange={(e) => handlePropertyChange('tc', e.target.value)}
            />
          </div>
        </>
      )}
    </>
  );
};

export default SpecialControls;
