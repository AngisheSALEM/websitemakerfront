import React from 'react';

const AnchorControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'anchor') return null;

  return (
    <>
      <div className="field">
        <label>URL</label>
        <input
          type="text"
          value={selectedElement?.opts?.href || '#'}
          onChange={(e) => handlePropertyChange('ahref', e.target.value)}
          placeholder="https://example.com"
        />
      </div>

      <div className="field">
        <label>Type d'ancre</label>
        <select
          value={selectedElement?.opts?.anchorType || 'button'}
          onChange={(e) => handlePropertyChange('atype', e.target.value)}
        >
          <option value="button">Bouton</option>
          <option value="text">Texte</option>
          <option value="icon">Icône</option>
        </select>
      </div>

      {/* Propriétés communes */}
      <div className="field">
        <label>Texte</label>
        <input
          type="text"
          value={selectedElement?.opts?.text || 'Lien'}
          onChange={(e) => handlePropertyChange('txt', e.target.value)}
        />
      </div>

      <div className="field">
        <label>Couleur</label>
        <input
          type="color"
          value={selectedElement?.opts?.color || '#0d1321'}
          onChange={(e) => handlePropertyChange('cl', e.target.value)}
        />
      </div>

      {/* Propriétés spécifiques au type bouton */}
      {selectedElement?.opts?.anchorType === 'button' && (
        <>
          <div className="field">
            <label>Style</label>
            <select
              value={selectedElement?.opts?.kind || 'solid'}
              onChange={(e) => handlePropertyChange('kind', e.target.value)}
            >
              <option value="solid">Plein</option>
              <option value="outline">Contour</option>
            </select>
          </div>

          <div className="field">
            <label>Couleur de fond</label>
            <input
              type="color"
              value={selectedElement?.opts?.bg || '#c2c2c2'}
              onChange={(e) => handlePropertyChange('bg', e.target.value)}
            />
          </div>

          <div className="field inline">
            <div className="field">
              <label>Padding H</label>
              <input
                type="number"
                value={selectedElement?.opts?.paddingH || 18}
                onChange={(e) => handlePropertyChange('padx', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Padding V</label>
              <input
                type="number"
                value={selectedElement?.opts?.paddingV || 10}
                onChange={(e) => handlePropertyChange('pady', e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Rayon</label>
            <input
              type="number"
              value={selectedElement?.opts?.radius || 10}
              onChange={(e) => handlePropertyChange('rad', e.target.value)}
            />
          </div>

          <div className="field">
            <label>Taille police</label>
            <input
              type="number"
              value={selectedElement?.opts?.fontSize || 16}
              onChange={(e) => handlePropertyChange('fs', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Propriétés spécifiques au type texte */}
      {selectedElement?.opts?.anchorType === 'text' && (
        <>
          <div className="field">
            <label>Taille police</label>
            <input
              type="number"
              value={selectedElement?.opts?.fontSize || 18}
              onChange={(e) => handlePropertyChange('fs', e.target.value)}
            />
          </div>

          <div className="field">
            <label>Police</label>
            <select
              value={selectedElement?.opts?.fontFamily || 'Inter'}
              onChange={(e) => handlePropertyChange('ff', e.target.value)}
            >
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
            </select>
          </div>

          <div className="field">
            <label>Poids</label>
            <select
              value={selectedElement?.opts?.fontWeight || 'normal'}
              onChange={(e) => handlePropertyChange('fw', e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="bold">Gras</option>
              <option value="lighter">Léger</option>
            </select>
          </div>

          <div className="field">
            <label>Style</label>
            <select
              value={selectedElement?.opts?.fontStyle || 'normal'}
              onChange={(e) => handlePropertyChange('fst', e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="italic">Italique</option>
            </select>
          </div>

          <div className="field">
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

          <div className="field">
            <label>Alignement</label>
            <select
              value={selectedElement?.opts?.textAlign || 'left'}
              onChange={(e) => handlePropertyChange('ta', e.target.value)}
            >
              <option value="left">Gauche</option>
              <option value="center">Centre</option>
              <option value="right">Droite</option>
              <option value="justify">Justifié</option>
            </select>
          </div>
        </>
      )}

      {/* Propriétés spécifiques au type icône */}
      {selectedElement?.opts?.anchorType === 'icon' && (
        <>
          <div className="field">
            <label>Icône (préset)</label>
            <select
              value={selectedElement?.opts?.iconClass || 'ri-heart-line'}
              onChange={(e) => handlePropertyChange('iclass', e.target.value)}
            >
              <option value="ri-heart-line">Cœur</option>
              <option value="ri-star-line">Étoile</option>
              <option value="ri-home-line">Maison</option>
              <option value="ri-user-line">Utilisateur</option>
              <option value="ri-mail-line">Mail</option>
              <option value="ri-phone-line">Téléphone</option>
              <option value="ri-map-pin-line">Localisation</option>
            </select>
          </div>

          <div className="field">
            <label>HTML personnalisé</label>
            <input
              type="text"
              value={selectedElement?.opts?.iconHTML || ''}
              onChange={(e) => handlePropertyChange('ihtml', e.target.value)}
              placeholder='<i class="ri-heart-line"></i>'
            />
          </div>

          <div className="field">
            <label>Taille</label>
            <input
              type="number"
              value={selectedElement?.opts?.size ?? 24}
              onChange={(e) => handlePropertyChange('isize', e.target.value)}
            />
          </div>

          <div className="field">
            <label>Épaisseur</label>
            <select
              value={selectedElement?.opts?.weight || 'normal'}
              onChange={(e) => handlePropertyChange('iweight', e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="bold">Gras</option>
              <option value="light">Léger</option>
            </select>
          </div>
        </>
      )}
    </>
  );
};

export default AnchorControls;
