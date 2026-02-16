import React from 'react';

/**
 * Composant pour éditer les propriétés de la page courante
 * Affiché uniquement quand aucun élément n'est sélectionné
 */
const PagePropertiesControls = ({ state, setState }) => {
  const currentPage = state.pages[state.currentPage];

  // ✅ Vérification de sécurité
  if (!currentPage) {
    return (
      <div className="card page-properties-card" style={{ marginTop: '10px' }}>
        <h5 style={{ marginBottom: '10px', fontSize: '14px', fontWeight: '600' }}>
          📄 Propriétés de la page
        </h5>
        <p style={{ fontSize: '12px', color: '#999' }}>Aucune page sélectionnée</p>
      </div>
    );
  }

  const handlePagePropertyChange = (property, value) => {
    setState(prev => {
      const newPages = [...prev.pages];
      newPages[prev.currentPage] = {
        ...newPages[prev.currentPage],
        [property]: value
      };
      return {
        ...prev,
        pages: newPages
      };
    });
  };

  return (
    <div className="card page-properties-card" style={{ marginTop: '10px' }}>
      <h5 style={{ marginBottom: '10px', fontSize: '14px', fontWeight: '600' }}>
        📄 Propriétés de la page
      </h5>
      <div className="fields">
        <div className="field">
          <label htmlFor="page_name">Nom de la page</label>
          <input
            type="text"
            id="page_name"
            value={currentPage.name || ''}
            onChange={(e) => handlePagePropertyChange('name', e.target.value)}
            placeholder={`Page ${state.currentPage + 1}`}
          />
        </div>

        <div className="field">
          <label htmlFor="page_title">Titre (SEO)</label>
          <input
            type="text"
            id="page_title"
            value={currentPage.title || ''}
            onChange={(e) => handlePagePropertyChange('title', e.target.value)}
            placeholder="Titre de la page pour les moteurs de recherche"
          />
        </div>

        <div className="field">
          <label htmlFor="page_description">Description (SEO)</label>
          <textarea
            id="page_description"
            value={currentPage.description || ''}
            onChange={(e) => handlePagePropertyChange('description', e.target.value)}
            placeholder="Description de la page pour les moteurs de recherche"
            rows="3"
          />
        </div>

        <div className="field">
          <label htmlFor="page_keywords">Mots-clés (SEO)</label>
          <input
            type="text"
            id="page_keywords"
            value={currentPage.keywords || ''}
            onChange={(e) => handlePagePropertyChange('keywords', e.target.value)}
            placeholder="mot1, mot2, mot3"
          />
        </div>

        <div className="field">
          <label style={{ fontSize: '12px', color: '#666', fontStyle: 'italic' }}>
            💡 Ces informations seront utilisées lors de l'export HTML
          </label>
        </div>
      </div>
    </div>
  );
};

export default PagePropertiesControls;
