import React, { useState } from 'react';

/**
 * Composant pour éditer les propriétés d'un élément de navigation
 */
const NavProperties = ({ element, updateElement, state }) => {
  const opts = element.opts || {};
  const [editingLinkIndex, setEditingLinkIndex] = useState(null);

  // Mettre à jour une propriété
  const handleChange = (key, value) => {
    updateElement(element.id, { ...opts, [key]: value });
  };

  // Ajouter un nouveau lien
  const addLink = () => {
    const newLinks = [...(opts.links || []), { 
      label: "Nouveau lien", 
      page: "page-1", 
      enabled: true 
    }];
    handleChange('links', newLinks);
  };

  // Supprimer un lien
  const removeLink = (index) => {
    const newLinks = opts.links.filter((_, i) => i !== index);
    handleChange('links', newLinks);
  };

  // Mettre à jour un lien
  const updateLink = (index, key, value) => {
    const newLinks = [...opts.links];
    newLinks[index] = { ...newLinks[index], [key]: value };
    handleChange('links', newLinks);
  };

  // Déplacer un lien vers le haut
  const moveLinkUp = (index) => {
    if (index === 0) return;
    const newLinks = [...opts.links];
    [newLinks[index - 1], newLinks[index]] = [newLinks[index], newLinks[index - 1]];
    handleChange('links', newLinks);
  };

  // Déplacer un lien vers le bas
  const moveLinkDown = (index) => {
    if (index === opts.links.length - 1) return;
    const newLinks = [...opts.links];
    [newLinks[index], newLinks[index + 1]] = [newLinks[index + 1], newLinks[index]];
    handleChange('links', newLinks);
  };

  // Générer les options de pages disponibles
  const pageOptions = state.pages.map((page, index) => ({
    value: `page-${index + 1}`,
    label: page.name || page.title || `Page ${index + 1}`
  }));

  return (
    <div className="nav-properties">
      <h4>Navigation</h4>

      {/* Logo */}
      <div className="property-group">
        <label className="property-label">
          <input
            type="checkbox"
            checked={opts.logoEnabled !== false}
            onChange={(e) => handleChange('logoEnabled', e.target.checked)}
          />
          <span>Afficher le logo</span>
        </label>
        
        {opts.logoEnabled !== false && (
          <input
            type="text"
            className="property-input"
            value={opts.logo || 'Logo'}
            onChange={(e) => handleChange('logo', e.target.value)}
            placeholder="Texte du logo"
          />
        )}
      </div>

      {/* Liens de navigation */}
      <div className="property-group">
        <div className="property-header">
          <label className="property-label">Liens de navigation</label>
          <button 
            className="btn-add-link"
            onClick={addLink}
            title="Ajouter un lien"
          >
            <i className="ri-add-line"></i>
          </button>
        </div>

        <div className="nav-links-list">
          {(opts.links || []).map((link, index) => (
            <div key={index} className="nav-link-item">
              <div className="nav-link-header">
                <input
                  type="checkbox"
                  checked={link.enabled !== false}
                  onChange={(e) => updateLink(index, 'enabled', e.target.checked)}
                  title="Activer/Désactiver"
                />
                <span className="nav-link-number">#{index + 1}</span>
                <div className="nav-link-actions">
                  <button
                    className="btn-icon"
                    onClick={() => moveLinkUp(index)}
                    disabled={index === 0}
                    title="Monter"
                  >
                    <i className="ri-arrow-up-line"></i>
                  </button>
                  <button
                    className="btn-icon"
                    onClick={() => moveLinkDown(index)}
                    disabled={index === opts.links.length - 1}
                    title="Descendre"
                  >
                    <i className="ri-arrow-down-line"></i>
                  </button>
                  <button
                    className="btn-icon btn-delete"
                    onClick={() => removeLink(index)}
                    title="Supprimer"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>
              </div>

              {link.enabled !== false && (
                <div className="nav-link-content">
                  <div className="property-field">
                    <label>Libellé</label>
                    <input
                      type="text"
                      className="property-input"
                      value={link.label || ''}
                      onChange={(e) => updateLink(index, 'label', e.target.value)}
                      placeholder="Ex: Accueil"
                    />
                  </div>

                  <div className="property-field">
                    <label>Page de destination</label>
                    <select
                      className="property-select"
                      value={link.page || 'page-1'}
                      onChange={(e) => updateLink(index, 'page', e.target.value)}
                    >
                      {pageOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Style de la navigation */}
      <div className="property-group">
        <h5>Style</h5>

        <div className="property-field">
          <label>Disposition</label>
          <select
            className="property-select"
            value={opts.layout || 'horizontal'}
            onChange={(e) => handleChange('layout', e.target.value)}
          >
            <option value="horizontal">Horizontale</option>
            <option value="vertical">Verticale</option>
          </select>
        </div>

        <div className="property-field">
          <label>Alignement</label>
          <select
            className="property-select"
            value={opts.alignment || 'space-between'}
            onChange={(e) => handleChange('alignment', e.target.value)}
          >
            <option value="flex-start">Début</option>
            <option value="center">Centre</option>
            <option value="space-between">Espacé</option>
            <option value="space-around">Réparti</option>
          </select>
        </div>

        <div className="property-field">
          <label>Espacement (px)</label>
          <input
            type="number"
            className="property-input"
            value={opts.gap || 14}
            onChange={(e) => handleChange('gap', parseInt(e.target.value) || 0)}
            min="0"
            max="100"
          />
        </div>

        <div className="property-field">
          <label>Padding (px)</label>
          <input
            type="number"
            className="property-input"
            value={opts.padding || 16}
            onChange={(e) => handleChange('padding', parseInt(e.target.value) || 0)}
            min="0"
            max="100"
          />
        </div>

        <div className="property-field">
          <label>Rayon de bordure (px)</label>
          <input
            type="number"
            className="property-input"
            value={opts.radius || 12}
            onChange={(e) => handleChange('radius', parseInt(e.target.value) || 0)}
            min="0"
            max="100"
          />
        </div>
      </div>

      {/* Couleurs */}
      <div className="property-group">
        <h5>Couleurs</h5>

        <div className="property-field">
          <label>Fond</label>
          <input
            type="color"
            className="property-color"
            value={opts.bg || '#0c1017'}
            onChange={(e) => handleChange('bg', e.target.value)}
          />
        </div>

        <div className="property-field">
          <label>Couleur des liens</label>
          <input
            type="color"
            className="property-color"
            value={opts.linkColor || '#e8eef7'}
            onChange={(e) => handleChange('linkColor', e.target.value)}
          />
        </div>

        <div className="property-field">
          <label>Couleur au survol</label>
          <input
            type="color"
            className="property-color"
            value={opts.linkHoverColor || '#ff9770'}
            onChange={(e) => handleChange('linkHoverColor', e.target.value)}
          />
        </div>
      </div>

      {/* Typographie des liens */}
      <div className="property-group">
        <h5>Typographie des liens</h5>

        <div className="property-field">
          <label>Taille de police (px)</label>
          <input
            type="number"
            className="property-input"
            value={opts.linkFontSize || 16}
            onChange={(e) => handleChange('linkFontSize', parseInt(e.target.value) || 12)}
            min="10"
            max="48"
          />
        </div>

        <div className="property-field">
          <label>Graisse</label>
          <select
            className="property-select"
            value={opts.linkFontWeight || 'normal'}
            onChange={(e) => handleChange('linkFontWeight', e.target.value)}
          >
            <option value="normal">Normal</option>
            <option value="500">Medium</option>
            <option value="600">Semi-Bold</option>
            <option value="700">Bold</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default NavProperties;
