import React, { useMemo } from 'react';
import './ElementsPanel.css';

// Panneau listant les pages et les éléments du canevas
// Props:
// - state: état global contenant pages/elements
// - activePanel: 'components' | 'elements'
// - onToggle: (panel) => void
// - selectElement: (elementId) => void
// - switchPage: (pageIndex) => void (optionnel)
const ElementsPanel = ({ state, activePanel, onToggle, selectElement, switchPage }) => {
  // Crée une structure de libellés par type, avec numérotation
  const pagesWithLabeledElements = useMemo(() => {
    const labelForType = (type) => {
      switch (type) {
        case 'button': return 'Bouton';
        case 'text': return 'Texte';
        case 'image': return 'Image';
        case 'rect': return 'Bloc';
        case 'container': return 'Conteneur';
        case 'divider': return 'Séparateur';
        case 'form': return 'Formulaire';
        case 'nav': return 'Navigation';
        case 'fancybtn': return 'Bouton';
        case 'footer': return 'Pied de page';
        case 'contact': return 'Contact';
        case 'icons': return 'Icônes';
        case 'card': return 'Carte';
        default: return type;
      }
    };

    return state.pages.map((page, pIndex) => {
      // Compte par type pour numéroter correctement
      const counters = {};
      const labeled = page.elements.map((el) => {
        const base = labelForType(el.type);
        counters[base] = (counters[base] || 0) + 1;
        return {
          id: el.id,
          label: `${base}${counters[base]}`,
          type: el.type,
        };
      });
      return { index: pIndex, elements: labeled };
    });
  }, [state.pages]);

  return (
    <aside className="tools">
      <h4>Panel</h4>
      <div className="panels-show-toggler">
        <button
          className={`toggler-panel ${activePanel === 'components' ? 'active' : ''}`}
          onClick={() => onToggle('components')}
        >
          Comps
        </button>
        <button
          className={`toggler-panel ${activePanel === 'elements' ? 'active' : ''}`}
          onClick={() => onToggle('elements')}
        >
          Elements
        </button>
      </div>

      <h4 style={{ marginTop: 16 }}>Projet</h4>
      <div className="elements-list">
        {pagesWithLabeledElements.map((p) => (
          <div key={`page-${p.index}`} className={`page-item ${state.currentPage === p.index ? 'active-page' : ''}`}>
            <div
              className={`page-header ${state.currentPage === p.index ? 'active' : ''}`}
              onClick={() => switchPage && switchPage(p.index)}
            >
              <span className="page-title">Page {p.index + 1}</span>
              <span className="element-count">{p.elements.length} éléments</span>
            </div>
            {p.elements.length > 0 ? (
              <ul className="elements-list-ul">
                {p.elements.map((el) => (
                  <li key={el.id} className="element-item">
                    <button
                      className={`element-button ${state.currentPage === p.index && state.pages[p.index].elements.find(e => e.id === el.id) ? 'selected' : ''}`}
                      onClick={() => {
                        if (state.currentPage !== p.index && switchPage) {
                          switchPage(p.index);
                        }
                        // petite latence pour laisser la page changer puis sélectionner
                        setTimeout(() => selectElement && selectElement(el.id), 0);
                      }}
                      title={`Sélectionner ${el.label}`}
                    >
                      {el.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="no-elements">Aucun élément</div>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
};

export default ElementsPanel;
