import React, { useState } from 'react';
import { useAdminComponents } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Components = () => {
  const { 
    categories, 
    components, 
    loading, 
    error, 
    refreshComponents,
    addCategory,
    addComponent,
    deleteComponent,
    getComponentDetails
  } = useAdminComponents();

  const [activeCategory, setActiveCategory] = useState(null);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddComponentModal, setShowAddComponentModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [activeTab, setActiveTab] = useState('html');
  const [hasJavaScript, setHasJavaScript] = useState(false);

  // Form states
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newComponentData, setNewComponentData] = useState({
    name: '',
    categoryId: '',
    htmlCode: '',
    cssCode: '',
    jsCode: ''
  });

  // 🔧 Logs de débogage
  console.log('🎨 Components: Rendu avec données:', { 
    categories: categories?.length, 
    components: Object.keys(components || {}).length,
    loading,
    error 
  });

  // Définir la première catégorie comme active au chargement
  React.useEffect(() => {
    if (categories && categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0].id);
    }
  }, [categories, activeCategory]);

  const handleCategoryClick = (categoryId) => {
    setActiveCategory(categoryId);
  };

  const handleComponentClick = async (component) => {
    try {
      const details = await getComponentDetails(component.id);
      
      // Décoder le code JSON s'il existe
      let parsedCode = { html: '', css: '', js: '' };
      if (details.code) {
        try {
          parsedCode = JSON.parse(details.code);
        } catch (e) {
          console.error('Erreur parsing code:', e);
        }
      }
      
      setSelectedComponent({
        ...details,
        htmlCode: parsedCode.html || '',
        cssCode: parsedCode.css || '',
        jsCode: parsedCode.js || ''
      });
      setShowDetailsModal(true);
    } catch (err) {
      console.error('Erreur lors de la récupération des détails:', err);
      setSelectedComponent(component);
      setShowDetailsModal(true);
    }
  };

  const closeModals = () => {
    setShowAddCategoryModal(false);
    setShowAddComponentModal(false);
    setShowDetailsModal(false);
    setSelectedComponent(null);
    setActiveTab('html');
    setHasJavaScript(false);
    setNewCategoryName('');
    setNewComponentData({
      name: '',
      categoryId: '',
      htmlCode: '',
      cssCode: '',
      jsCode: ''
    });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Veuillez entrer un nom de catégorie');
      return;
    }
    try {
      await addCategory({ name: newCategoryName });
      closeModals();
      refreshComponents();
    } catch (err) {
      alert('Erreur lors de l\'ajout de la catégorie');
    }
  };

  const handleAddComponent = async () => {
    if (!newComponentData.name.trim() || !newComponentData.categoryId) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      // Combiner les codes HTML, CSS et JS en un seul champ
      const combinedCode = JSON.stringify({
        html: newComponentData.htmlCode || '',
        css: newComponentData.cssCode || '',
        js: hasJavaScript ? newComponentData.jsCode : ''
      });

      await addComponent({
        name: newComponentData.name,
        categoryId: newComponentData.categoryId,
        code: combinedCode,
        icon: 'ri-code-box-line'
      });
      closeModals();
      refreshComponents();
    } catch (err) {
      alert('Erreur lors de l\'ajout du composant');
    }
  };

  const handleDeleteComponent = async () => {
    if (!selectedComponent) return;
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce composant ?')) return;
    
    try {
      await deleteComponent(selectedComponent.id);
      closeModals();
      refreshComponents();
    } catch (err) {
      alert('Erreur lors de la suppression du composant');
    }
  };

  const getCurrentCategoryName = () => {
    const category = categories?.find(cat => cat.id === activeCategory);
    return category ? category.name : '';
  };

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des composants..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des composants: {error}</p>
        <button onClick={refreshComponents} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <section className="components-section">
      {/* Header avec boutons */}
      <div className="components-header">
        <h2><i className="ri-stack-line"></i> Composants</h2>
        <div className="components-actions">
          <button 
            className="btn-add" 
            onClick={() => setShowAddCategoryModal(true)}
          >
            <i className="ri-add-line"></i> Catégorie
          </button>
          <button 
            className="btn-add" 
            onClick={() => {
              setNewComponentData({ ...newComponentData, categoryId: activeCategory || categories?.[0]?.id || '' });
              setShowAddComponentModal(true);
            }}
          >
            <i className="ri-add-line"></i> Composant
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="components-content">
        {/* Liste des catégories à gauche */}
        <div className="categories-panel">
          <h3>Catégories</h3>
          <div className="categories-list">
            {categories && categories.length > 0 ? (
              categories.map((category) => (
                <div 
                  key={category.id}
                  className={`category-item ${activeCategory === category.id ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(category.id)}
                >
                  <i className={category.icon || 'ri-folder-line'}></i>
                  <span>{category.name}</span>
                </div>
              ))
            ) : (
              <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                Aucune catégorie disponible
              </p>
            )}
          </div>
        </div>

        {/* Liste des composants à droite */}
        <div className="components-panel">
          <h3>Composants - {getCurrentCategoryName()}</h3>
          <div className="components-list">
            {activeCategory && components[activeCategory] && components[activeCategory].length > 0 ? (
              components[activeCategory].map((component) => (
                <div 
                  key={component.id}
                  className="component-card"
                  onClick={() => handleComponentClick(component)}
                >
                  <div className="component-info">
                    <i className={component.icon || 'ri-code-box-line'}></i>
                    <span>{component.name}</span>
                  </div>
                  <div className="component-category">{getCurrentCategoryName()}</div>
                </div>
              ))
            ) : (
              <p style={{ padding: '20px', textAlign: 'center', color: '#999' }}>
                Aucun composant dans cette catégorie
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Modal Ajouter Catégorie */}
      {showAddCategoryModal && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="ri-add-circle-line"></i> Ajouter une catégorie</h3>
              <button className="close-modal" onClick={closeModals}>
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="categoryName">Nom de la catégorie</label>
                <input 
                  type="text" 
                  id="categoryName" 
                  placeholder="Ex: Navigation, Cards..." 
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModals}>Annuler</button>
              <button className="btn-save" onClick={handleAddCategory}>Ajouter</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Composant */}
      {showAddComponentModal && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="ri-code-box-line"></i> Ajouter un composant</h3>
              <button className="close-modal" onClick={closeModals}>
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="componentCategory">Catégorie</label>
                <select 
                  id="componentCategory"
                  value={newComponentData.categoryId}
                  onChange={(e) => setNewComponentData({ ...newComponentData, categoryId: e.target.value })}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories && categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="componentName">Nom du composant</label>
                <input 
                  type="text" 
                  id="componentName" 
                  placeholder="Ex: Bouton primaire" 
                  value={newComponentData.name}
                  onChange={(e) => setNewComponentData({ ...newComponentData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="componentHTML">Code HTML</label>
                <textarea 
                  id="componentHTML" 
                  rows="4" 
                  placeholder="<div>...</div>"
                  value={newComponentData.htmlCode}
                  onChange={(e) => setNewComponentData({ ...newComponentData, htmlCode: e.target.value })}
                ></textarea>
              </div>
              <div className="form-group">
                <label htmlFor="componentCSS">Code CSS</label>
                <textarea 
                  id="componentCSS" 
                  rows="4" 
                  placeholder=".class { ... }"
                  value={newComponentData.cssCode}
                  onChange={(e) => setNewComponentData({ ...newComponentData, cssCode: e.target.value })}
                ></textarea>
              </div>
              <div className="form-group checkbox-group">
                <input 
                  type="checkbox" 
                  id="hasJavaScript"
                  checked={hasJavaScript}
                  onChange={(e) => setHasJavaScript(e.target.checked)}
                />
                <label htmlFor="hasJavaScript">Ce composant contient du JavaScript</label>
              </div>
              {hasJavaScript && (
                <div className="form-group js-group">
                  <label htmlFor="componentJS">Code JavaScript</label>
                  <textarea 
                    id="componentJS" 
                    rows="4" 
                    placeholder="document.querySelector..."
                    value={newComponentData.jsCode}
                    onChange={(e) => setNewComponentData({ ...newComponentData, jsCode: e.target.value })}
                  ></textarea>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeModals}>Annuler</button>
              <button className="btn-save" onClick={handleAddComponent}>Ajouter</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Détails Composant */}
      {showDetailsModal && selectedComponent && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="ri-information-line"></i> Détails du composant</h3>
              <button className="close-modal" onClick={closeModals}>
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="detailsComponentName">Nom du composant</label>
                <input type="text" id="detailsComponentName" value={selectedComponent.name} readOnly />
              </div>
              <div className="form-group">
                <label htmlFor="detailsComponentCategory">Catégorie</label>
                <input type="text" id="detailsComponentCategory" value={getCurrentCategoryName()} readOnly />
              </div>
              <div className="code-tabs">
                <div className="tab-buttons">
                  <button 
                    className={`tab-btn ${activeTab === 'html' ? 'active' : ''}`}
                    onClick={() => setActiveTab('html')}
                  >
                    HTML
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'css' ? 'active' : ''}`}
                    onClick={() => setActiveTab('css')}
                  >
                    CSS
                  </button>
                  <button 
                    className={`tab-btn ${activeTab === 'js' ? 'active' : ''}`}
                    onClick={() => setActiveTab('js')}
                  >
                    JavaScript
                  </button>
                </div>
                <div className="tab-content">
                  {activeTab === 'html' && (
                    <div className="tab-pane active">
                      <textarea rows="8" readOnly value={selectedComponent.htmlCode || '<div>Aucun code HTML</div>'}></textarea>
                    </div>
                  )}
                  {activeTab === 'css' && (
                    <div className="tab-pane active">
                      <textarea rows="8" readOnly value={selectedComponent.cssCode || '/* Aucun code CSS */'}></textarea>
                    </div>
                  )}
                  {activeTab === 'js' && (
                    <div className="tab-pane active">
                      <textarea rows="8" readOnly value={selectedComponent.jsCode || '// Aucun code JavaScript'}></textarea>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-delete" onClick={handleDeleteComponent}>
                <i className="ri-delete-bin-line"></i> Supprimer le composant
              </button>
              <button className="btn-save" onClick={closeModals}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Components;
