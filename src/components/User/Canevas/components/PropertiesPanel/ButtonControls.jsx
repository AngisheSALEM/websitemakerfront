import React from 'react';

const ButtonControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'button') return null;

  return (
    <>
      <div className="field">
        <label>Texte</label>
        <input
          type="text"
          value={selectedElement?.opts?.text || 'Bouton'}
          onChange={(e) => handlePropertyChange('txt', e.target.value)}
        />
      </div>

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

      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Fond</label>
          <input
            type="color"
            value={selectedElement?.opts?.bg || '#c2c2c2'}
            onChange={(e) => handlePropertyChange('bg', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Texte</label>
          <input
            type="color"
            value={selectedElement?.opts?.color || '#0d1321'}
            onChange={(e) => handlePropertyChange('cl', e.target.value)}
          />
        </div>
      </div>

      <div className="field inline">
        <label>Espacement</label>
        <div className="field-position-container">
          <div className="field">
            <label htmlFor="btnPadX">X</label>
            <input
              type="number"
              id="btnPadX"
              value={selectedElement?.opts?.paddingH ?? 18}
              min={0}
              onChange={(e) => handlePropertyChange('padx', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="btnPadY">Y</label>
            <input
              type="number"
              id="btnPadY"
              value={selectedElement?.opts?.paddingV ?? 10}
              min={0}
              onChange={(e) => handlePropertyChange('pady', e.target.value)}
            />
          </div>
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
        <label htmlFor="btnFontSize">Taille du texte</label>
        <input
          type="number"
          id="btnFontSize"
          value={selectedElement?.opts?.fontSize ?? 16}
          min={8}
          max={72}
          onChange={(e) => handlePropertyChange('bfs', e.target.value)}
        />
      </div>

      <div className="field">
        <label>Largeur</label>
        <input
          type="text"
          value={selectedElement?.opts?.width || 'auto'}
          onChange={(e) => handlePropertyChange('bwidth', e.target.value)}
          placeholder="200 ou 100%"
        />
      </div>

      {/* Bordure personnalisée */}
      <div className="field">
        <label>Bordure personnalisée</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="button_border_enabled"
              checked={!!selectedElement?.opts?.borderEnabled}
              onChange={() => handlePropertyChange('bborder', true)}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="button_border_enabled"
              checked={!selectedElement?.opts?.borderEnabled}
              onChange={() => handlePropertyChange('bborder', false)}
            />
            Non
          </label>
        </div>
      </div>

      {/* Contrôles de bordure conditionnels */}
      {selectedElement?.opts?.borderEnabled && (
        <>
          <div className="field" style={{ flex: 1 }}>
            <label>Épaisseur</label>
            <input
              type="number"
              value={selectedElement?.opts?.borderWidth ?? 1}
              onChange={(e) => handlePropertyChange('bbw', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.borderColor || '#0d1321'}
              onChange={(e) => handlePropertyChange('bbc', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Style</label>
            <select
              value={selectedElement?.opts?.borderStyle || 'solid'}
              onChange={(e) => handlePropertyChange('bbs', e.target.value)}
            >
              <option value="solid">Solide</option>
              <option value="dashed">Tirets</option>
              <option value="dotted">Pointillés</option>
            </select>
          </div>
        </>
      )}

      {/* Ombrage du bouton */}
      <div className="field">
        <label>Ombrage</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="button_shadow_enabled"
              checked={!!selectedElement?.opts?.btnShadowEnabled}
              onChange={() => handlePropertyChange('bshadow', true)}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="button_shadow_enabled"
              checked={!selectedElement?.opts?.btnShadowEnabled}
              onChange={() => handlePropertyChange('bshadow', false)}
            />
            Non
          </label>
        </div>
      </div>

      {/* Contrôles d'ombrage conditionnels */}
      {selectedElement?.opts?.btnShadowEnabled && (
        <>
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage X</label>
            <input
              type="number"
              value={selectedElement?.opts?.btnShadowOffsetX ?? 1}
              onChange={(e) => handlePropertyChange('bshx', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Décalage Y</label>
            <input
              type="number"
              value={selectedElement?.opts?.btnShadowOffsetY ?? 1}
              onChange={(e) => handlePropertyChange('bshy', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Flou</label>
            <input
              type="number"
              value={selectedElement?.opts?.btnShadowBlur ?? 1}
              onChange={(e) => handlePropertyChange('bshb', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Étalement</label>
            <input
              type="number"
              value={selectedElement?.opts?.btnShadowSpread ?? 0}
              onChange={(e) => handlePropertyChange('bshs', e.target.value)}
            />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label>Couleur</label>
            <input
              type="color"
              value={selectedElement?.opts?.btnShadowColor || 'rgba(0,0,0,0.2)'}
              onChange={(e) => handlePropertyChange('bshc', e.target.value)}
            />
          </div>
        </>
      )}

      {/* Icône dans le bouton */}
      <div className="field">
        <label>Icône</label>
        <div className="inline" style={{ display: 'flex', gap: 10 }}>
          <label>
            <input
              type="radio"
              name="button_icon_enabled"
              checked={!!selectedElement?.opts?.iconEnabled}
              onChange={() => handlePropertyChange('bicon', true)}
            />
            Oui
          </label>
          <label>
            <input
              type="radio"
              name="button_icon_enabled"
              checked={!selectedElement?.opts?.iconEnabled}
              onChange={() => handlePropertyChange('bicon', false)}
            />
            Non
          </label>
        </div>
      </div>

      {selectedElement?.opts?.iconEnabled && (
        <div className="field">
          <label>HTML de l'icône</label>
          <input
            type="text"
            value={selectedElement?.opts?.iconHTML || ''}
            onChange={(e) => handlePropertyChange('biconhtml', e.target.value)}
            placeholder='<i class="ri-heart-line"></i>'
          />
        </div>
      )}
    </>
  );
};

export default ButtonControls;
