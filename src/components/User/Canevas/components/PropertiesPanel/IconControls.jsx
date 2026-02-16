import React from 'react';

const IconControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'icon') return null;

  return (
    <>
      <div className="field">
        <label>Icône (préset)</label>
        <select
          value={selectedElement?.opts?.iconClass || 'ri-remixicon-line'}
          onChange={(e) => handlePropertyChange('iclass', e.target.value)}
        >
          <optgroup label="Populaires">
            <option value="ri-remixicon-line">RemixIcon</option>
            <option value="ri-home-line">Maison</option>
            <option value="ri-user-line">Utilisateur</option>
            <option value="ri-mail-line">Courrier</option>
            <option value="ri-phone-line">Téléphone</option>
            <option value="ri-settings-3-line">Paramètres</option>
            <option value="ri-heart-line">Cœur</option>
            <option value="ri-star-line">Étoile</option>
            <option value="ri-search-line">Recherche</option>
            <option value="ri-shopping-cart-line">Panier</option>
          </optgroup>
        </select>
      </div>

      <div className="field">
        <label>Choix manuel (HTML)</label>
        <input
          type="text"
          value={selectedElement?.opts?.iconClass ? `<i class="${selectedElement.opts.iconClass}"></i>` : ''}
          onChange={(e) => handlePropertyChange('ihtml', e.target.value)}
          placeholder='<i class="ri-home-line"></i>'
        />
      </div>

      <div className="field">
        <label>Taille (px)</label>
        <input
          type="number"
          value={selectedElement?.opts?.size ?? 32}
          min={8}
          max={200}
          onChange={(e) => handlePropertyChange('isize', e.target.value)}
        />
      </div>

      <div className="field">
        <label>Poids</label>
        <select
          value={selectedElement?.opts?.weight || 'normal'}
          onChange={(e) => handlePropertyChange('iweight', e.target.value)}
        >
          <option value="lighter">Lighter</option>
          <option value="normal">Normal</option>
          <option value="bold">Bold</option>
          <option value="bolder">Bolder</option>
        </select>
      </div>

      <div className="field">
        <label>Couleur</label>
        <input
          type="color"
          value={selectedElement?.opts?.color || '#000000'}
          onChange={(e) => handlePropertyChange('icolor', e.target.value)}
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

export default IconControls;
