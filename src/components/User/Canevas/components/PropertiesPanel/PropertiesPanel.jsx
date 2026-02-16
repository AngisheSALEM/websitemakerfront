import React from 'react';
import PositionControls from './PositionControls';
import ButtonControls from './ButtonControls';
import FormControls from './FormControls';
import InputControls from './InputControls';
import ImageControls from './ImageControls';
import IconControls from './IconControls';
import RectContainerControls from './RectContainerControls';
import AnchorControls from './AnchorControls';
import TextControls from './TextControls';
import DividerControls from './DividerControls';
import SpecialControls from './SpecialControls';
import PagePropertiesControls from './PagePropertiesControls';
import NavProperties from './NavProperties';

const PropertiesPanel = ({ 
  state, 
  setState, 
  propertyFields, 
  handlePropertyChange, 
  deleteElement,
  selected,
  updateElementPosition,
}) => {
  // Récupère l'élément sélectionné à partir de l'état
  const selectedElement = selected
    ? state.pages[state.currentPage]?.elements?.find(e => e.id === selected)
    : null;

  return (
    <aside className="props">
      <h4>Propriétés</h4>
      
      {/* Contrôles de position et suppression */}
      <PositionControls 
        selectedElement={selectedElement}
        updateElementPosition={updateElementPosition}
        deleteElement={deleteElement}
        selected={selected}
      />

      <div className="card">
        <div className="fields">
          {/* Contrôles spécifiques par type d'élément */}
          {selectedElement?.type === 'nav' && (
            <NavProperties 
              element={selectedElement} 
              updateElement={(id, opts) => {
                const newState = { ...state };
                const element = newState.pages[state.currentPage].elements.find(e => e.id === id);
                if (element) {
                  element.opts = opts;
                  setState(newState);
                }
              }}
              state={state}
            />
          )}
          <ButtonControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <FormControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <InputControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <ImageControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <IconControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <RectContainerControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <AnchorControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <TextControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <DividerControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />
          <SpecialControls selectedElement={selectedElement} handlePropertyChange={handlePropertyChange} />

          {/* Rendu générique pour les types non couverts par les composants spécialisés */}
          {propertyFields.map((field, index) => {
            // Exclure les types qui ont des composants dédiés
            const excludedTypes = ['anchor', 'rect', 'container', 'button', 'input', 'form', 'image', 'icon', 'text', 'divider', 'nav', 'fancybtn', 'footer', 'contact', 'card', 'icons'];
            if (excludedTypes.includes(selectedElement?.type)) {
              return null;
            }

            // Rendu générique par défaut
            return (
              <div key={index} className="field">
                <label htmlFor={`prop_${field.id}`}>{field.label}</label>
                {field.input.startsWith('text:') && (
                  <input 
                    type="text" 
                    id={`prop_${field.id}`}
                    defaultValue={field.input.split(':')[1]}
                    onChange={e => handlePropertyChange(field.id, e.target.value)}
                  />
                )}
                {field.input.startsWith('number:') && (
                  <input 
                    type="number" 
                    id={`prop_${field.id}`}
                    defaultValue={field.input.split(':')[1]}
                    onChange={e => handlePropertyChange(field.id, e.target.value)}
                  />
                )}
                {field.input.startsWith('color:') && (
                  <input 
                    type="color" 
                    id={`prop_${field.id}`}
                    defaultValue={field.input.split(':')[1]}
                    onChange={e => handlePropertyChange(field.id, e.target.value)}
                  />
                )}
                {field.input.startsWith('range:') && (
                  <input 
                    type="range" 
                    id={`prop_${field.id}`}
                    min="0"
                    max="1"
                    step="0.05"
                    defaultValue={field.input.split(':')[1]}
                    onChange={e => handlePropertyChange(field.id, e.target.value)}
                  />
                )}
                {field.input.startsWith('textarea:') && (
                  <textarea 
                    id={`prop_${field.id}`}
                    defaultValue={field.input.split(':')[1]}
                    onChange={e => handlePropertyChange(field.id, e.target.value)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card last-card">
        <div className="field inline">
          <label>
            <input 
              type="checkbox" 
              checked={state.lockAspect}
              onChange={(e) => setState(prev => ({ ...prev, lockAspect: e.target.checked }))}
            /> 
            Verrouiller proportions (Images)
          </label>
          <label>
            <input 
              type="checkbox" 
              checked={state.snap}
              onChange={(e) => setState(prev => ({ ...prev, snap: e.target.checked }))}
            /> 
            Aimantation grille 10px
          </label>
        </div>
      </div>

      {/* Propriétés de la page - affiché uniquement quand aucun élément n'est sélectionné */}
      {!selectedElement && (
        <PagePropertiesControls state={state} setState={setState} />
      )}
    </aside>
  );
};

export default PropertiesPanel;
