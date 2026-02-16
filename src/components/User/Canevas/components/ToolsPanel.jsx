import React from 'react';
import useCanvasComponents from '../../../../hooks/useCanvasComponents';

const ToolsPanel = ({ 
  canvasHeightMultiplier,
  onIncreaseCanvasHeight,
  onDecreaseCanvasHeight,
  addElement, 
  formInputs, 
  setFormInputs, 
  specialComponentsOpen, 
  setSpecialComponentsOpen, 
  categoryStates, 
  setCategoryStates,
  activePanel,
  onToggle,
}) => {
  // Charger les composants personnalisés depuis la base de données
  const { customComponents, categories: customCategories, loading, error } = useCanvasComponents();

  // Fonction pour ajouter un composant personnalisé
  const addCustomComponent = (component) => {
    console.log('🎨 Ajout composant personnalisé:', component);
    
    if (component.code && component.code.type) {
      // Le composant a un code défini, l'utiliser
      addElement(component.code.type, component.code.opts);
    } else {
      // Fallback: ajouter comme conteneur
      addElement('container', {
        text: component.name,
        bg: '#f0f0f0',
        color: '#333'
      });
    }
  };

  return (
    <aside className="tools">
      <h4>Panel</h4>
      <div className="panels-show-toggler">
        <button 
          className={`toggler-panel ${activePanel === 'components' ? 'active' : ''}`}
          onClick={() => onToggle && onToggle('components')}
        >
          Comps
        </button>
        <button 
          className={`toggler-panel ${activePanel === 'elements' ? 'active' : ''}`}
          onClick={() => onToggle && onToggle('elements')}
        >
          Elements
        </button>
      </div>
      <h4>Sections</h4>
      <div className="tool-group sections-control">
        <button 
          className="tbtn section-btn-add"
          onClick={() => onIncreaseCanvasHeight && onIncreaseCanvasHeight()}
          disabled={canvasHeightMultiplier >= 7}
          title={canvasHeightMultiplier >= 7 ? 'Taille maximale atteinte (7 sections)' : 'Ajouter une section'}
        >
          <i className="ri-add-line"></i>
          <span>Ajouter une section</span>
        </button>
        
        <button 
          className="tbtn section-btn-remove"
          onClick={() => onDecreaseCanvasHeight && onDecreaseCanvasHeight()}
          disabled={canvasHeightMultiplier <= 1}
          title={canvasHeightMultiplier <= 1 ? 'Taille minimale (1 section)' : 'Supprimer une section'}
        >
          <i className="ri-subtract-line"></i>
          <span>Suppr. une section</span>
        </button>
        
        <div className="sections-info-simple">
          {canvasHeightMultiplier} × 100vh (multiplié par {canvasHeightMultiplier})
        </div>
      </div>

      <h4>Formes de base</h4>
      <div className="tool-group tool-row">
        <button className="tbtn" onClick={() => addElement('rect')}>
          <i className="ri-square-line"></i> Carré
        </button>
      </div>

      <h4>Composants standards</h4>
      <div className="tool-group">
        <div className="tool-row">
          <button className="tbtn" onClick={() => addElement('text')}>
            <i className="ri-text"></i> Texte
          </button>
          <button className="tbtn" onClick={() => addElement('button')}>
            <i className="ri-focus-2-line"></i> Bouton
          </button>
          <button className="tbtn" onClick={() => addElement('anchor')}>
            <i className="ri-link"></i> Ancre
          </button>
          <button className="tbtn" onClick={() => addElement('image')}>
            <i className="ri-image-2-line"></i> Image
          </button>
          <button className="tbtn" onClick={() => addElement('input')}>
            <i className="ri-input-method-line"></i> Champ
          </button>
          <button className="tbtn" onClick={() => addElement('icon')}>
            <i className="ri-remixicon-line"></i> Icône
          </button>
          <button className="tbtn" onClick={() => addElement('container')}>
            <i className="ri-layout-2-line"></i> Conteneur
          </button>
          <button className="tbtn" onClick={() => addElement('divider')}>
            <i className="ri-separator"></i> Séparateur
          </button>
        </div>
        <div className="tool-row" style={{marginTop: '8px'}}>
          <div className="select">
            <i className="ri-file-list-3-line"></i>
            <select 
              value={formInputs} 
              onChange={(e) => setFormInputs(parseInt(e.target.value))}
            >
              <option value="1">Formulaire (1)</option>
              <option value="2">Formulaire (2)</option>
              <option value="3">Formulaire (3)</option>
              <option value="4">Formulaire (4)</option>
            </select>
          </div>
          <button className="tbtn" onClick={() => addElement('form', { inputs: formInputs })}>
            <i className="ri-formkit-line"></i> Ajouter Formulaire
          </button>
        </div>
      </div>

      {/* Composants spéciaux */}
      <h4 className="special-component-container">
        <div>Composants spéciaux</div>
        <i 
          className="ri-arrow-down-s-line see-special-component"
          style={{ transform: specialComponentsOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
          onClick={() => setSpecialComponentsOpen(!specialComponentsOpen)}
        ></i>
      </h4>
      <div className={`tool-group tool-row special-component-content ${specialComponentsOpen ? 'open' : ''}`}>
        {/* Catégories de composants spéciaux */}
        {[
          { title: 'Boutons', components: [{ key: 'fancybtn', icon: 'ri-magic-line', label: 'Bouton+ (préset)' }] },
          { title: 'Formulaires', components: [
            { key: 'card', icon: 'ri-bank-card-2-line', label: 'Carte' },
            { key: 'contact', icon: 'ri-mail-line', label: 'Contact' }
          ]},
          { title: 'Menus', components: [
            { key: 'nav', icon: 'ri-menu-line', label: 'Nav Menu' },
            { key: 'footer', icon: 'ri-footer-line', label: 'Footer' },
            { key: 'icons', icon: 'ri-share-line', label: 'Icônes' }
          ]}
        ].map((category, idx) => (
          <div key={idx} className="category-comp">
            <div className="category-title">
              <span>{category.title}</span>
              <i 
                className="ri-arrow-down-s-line"
                style={{ transform: categoryStates[idx] ? 'rotate(180deg)' : 'rotate(0deg)' }}
                onClick={() => setCategoryStates(prev => ({ ...prev, [idx]: !prev[idx] }))}
              ></i>
            </div>
            <div className={`category-content ${categoryStates[idx] ? 'open' : ''}`}>
              {category.components.map(comp => (
                <button key={comp.key} className="tbtn" onClick={() => addElement(comp.key)}>
                  <i className={comp.icon}></i> {comp.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="hint text-hint">
        Les composants spéciaux ne permettent de modifier que les couleurs (fond & texte) pour préserver le design.
      </p>

      {/* Composants personnalisés depuis la base de données */}
      {!loading && customCategories && customCategories.length > 0 && (
        <>
          <h4 className="special-component-container" style={{ marginTop: '20px' }}>
            <div>
              <i className="ri-star-line" style={{ marginRight: '5px' }}></i>
              Composants personnalisés
            </div>
          </h4>
          <div className="tool-group tool-row">
            {customCategories.map((category, catIdx) => {
              const categoryComponents = customComponents[category.id] || [];
              if (categoryComponents.length === 0) return null;

              return (
                <div key={category.id} className="category-comp">
                  <div className="category-title">
                    <span>
                      <i className={category.icon || 'ri-folder-line'} style={{ marginRight: '5px' }}></i>
                      {category.name}
                    </span>
                    <i 
                      className="ri-arrow-down-s-line"
                      style={{ transform: categoryStates[`custom-${catIdx}`] ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      onClick={() => setCategoryStates(prev => ({ ...prev, [`custom-${catIdx}`]: !prev[`custom-${catIdx}`] }))}
                    ></i>
                  </div>
                  <div className={`category-content ${categoryStates[`custom-${catIdx}`] ? 'open' : ''}`}>
                    {categoryComponents.map(comp => (
                      <button 
                        key={comp.id} 
                        className="tbtn" 
                        onClick={() => addCustomComponent(comp)}
                        title={comp.description || comp.name}
                      >
                        <i className={comp.icon}></i> {comp.name}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="hint text-hint">
            <i className="ri-information-line"></i> Composants ajoutés par l'administrateur
          </p>
        </>
      )}

      {loading && (
        <div style={{ padding: '10px', textAlign: 'center', fontSize: '12px', color: '#666' }}>
          <i className="ri-loader-4-line"></i> Chargement des composants personnalisés...
        </div>
      )}

      {error && (
        <div style={{ padding: '10px', textAlign: 'center', fontSize: '12px', color: '#ff6b6b' }}>
          <i className="ri-error-warning-line"></i> Erreur de chargement
        </div>
      )}
    </aside>
  );
};

export default ToolsPanel;