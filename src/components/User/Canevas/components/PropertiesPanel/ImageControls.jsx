import React from 'react';

const ImageControls = ({ selectedElement, handlePropertyChange }) => {
  if (selectedElement?.type !== 'image') return null;

  return (
    <>
      <div className="field">
        <label htmlFor="imgSrcUrl">Source (URL)</label>
        <input
          type="text"
          id="imgSrcUrl"
          value={selectedElement?.opts?.src || ''}
          onChange={(e) => handlePropertyChange('src', e.target.value)}
          placeholder="https://exemple.com/mon-image.jpg"
        />
      </div>
      <div className="field">
        <label htmlFor="imgSrcFile">Fichier local</label>
        <input
          type="file"
          id="imgSrcFile"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              const dataUrl = ev.target?.result;
              if (typeof dataUrl === 'string') {
                handlePropertyChange('src', dataUrl);
              }
            };
            reader.readAsDataURL(file);
          }}
        />
      </div>
      <div className="field">
        <label htmlFor="imgAlt">Texte alternatif (alt)</label>
        <input
          type="text"
          id="imgAlt"
          value={selectedElement?.opts?.alt || ''}
          onChange={(e) => handlePropertyChange('ialt', e.target.value)}
          placeholder="Description de l'image"
        />
      </div>

      {/* Dimensions */}
      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Largeur (px)</label>
          <input
            type="number"
            value={selectedElement?.opts?.width ?? 320}
            min={1}
            onChange={(e) => handlePropertyChange('iw', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Hauteur (px)</label>
          <input
            type="number"
            value={selectedElement?.opts?.height ?? 200}
            min={1}
            onChange={(e) => handlePropertyChange('ih', e.target.value)}
          />
        </div>
      </div>

      {/* Ajustements visuels */}
      <div className="field">
        <label>Filtre</label>
        <select
          value={selectedElement?.opts?.filter || 'none'}
          onChange={(e) => handlePropertyChange('ifilter', e.target.value)}
        >
          <option value="none">Aucun (utiliser Blur/Brightness)</option>
          <option value="grayscale(100%)">Grayscale</option>
          <option value="sepia(100%)">Sepia</option>
          <option value="invert(100%)">Invert</option>
          <option value="contrast(150%)">Contrast +</option>
          <option value="saturate(150%)">Saturate +</option>
          <option value="hue-rotate(90deg)">Hue Rotate 90°</option>
        </select>
      </div>

      <div className="field inline">
        <div className="field" style={{ flex: 1 }}>
          <label>Flou (px)</label>
          <input
            type="number"
            min={0}
            value={selectedElement?.opts?.blur ?? 0}
            onChange={(e) => handlePropertyChange('iblur', e.target.value)}
          />
        </div>
        <div className="field" style={{ flex: 1 }}>
          <label>Brillance (%)</label>
          <input
            type="number"
            min={0}
            max={300}
            value={selectedElement?.opts?.brightness ?? 100}
            onChange={(e) => handlePropertyChange('ibr', e.target.value)}
          />
        </div>
      </div>

      {/* ✅ Opacité */}
      <div className="field">
        <label>Opacité</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={selectedElement?.opts?.opacity ?? 1}
          onChange={(e) => handlePropertyChange('op', e.target.value)}
        />
        <span style={{ marginLeft: '8px', fontSize: '12px' }}>
          {Math.round((selectedElement?.opts?.opacity ?? 1) * 100)}%
        </span>
      </div>
    </>
  );
};

export default ImageControls;
