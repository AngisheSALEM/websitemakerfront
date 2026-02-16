import React, { useState, useRef, useEffect } from 'react';
import { usePrismaGenerator } from '../../../../../hooks/usePrismaGenerator';
import './DatabaseSchemaEditor.css';

const DatabaseSchemaEditor = ({ isOpen, onClose, projectSchema, onSave, projectId }) => {
  const [schema, setSchema] = useState({ models: [] });
  const [selectedTable, setSelectedTable] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedTable, setDraggedTable] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  // Hook pour valider le schéma
  const { validateSchema } = usePrismaGenerator();

  // ✅ Charger le schéma depuis projectSchema quand il change
  useEffect(() => {
    console.log('🔄 useEffect - isOpen:', isOpen, 'projectSchema:', projectSchema);
    
    if (projectSchema && projectSchema.models) {
      console.log('📊 Chargement du schéma Prisma:', projectSchema);
      
      // Initialiser les positions des tables si elles n'existent pas
      const modelsWithPositions = projectSchema.models.map((model, index) => ({
        ...model,
        position: model.position || {
          x: 100 + (index % 3) * 280,
          y: 100 + Math.floor(index / 3) * 220
        }
      }));
      
      setSchema({
        ...projectSchema,
        models: modelsWithPositions
      });
      
      console.log('✅ Schéma chargé avec', modelsWithPositions.length, 'tables');
    } else if (projectSchema === null || (projectSchema && !projectSchema.models)) {
      // Si pas de schéma, initialiser vide
      console.log('⚠️ Aucun schéma trouvé, initialisation vide');
      setSchema({ models: [] });
    }
  }, [projectSchema, isOpen]);
  
  // Log des états pour debug
  useEffect(() => {
    console.log('📊 État actuel:', {
      isDragging,
      draggedTable,
      selectedTable,
      offset,
      nbTables: schema.models.length
    });
  }, [isDragging, draggedTable, selectedTable, offset, schema.models.length]);

  const handleAddTable = () => {
    const newTable = {
      name: `NewTable${schema.models.length + 1}`,
      displayName: `Nouvelle Table ${schema.models.length + 1}`,
      icon: 'ri-table-line',
      fields: [
        { name: 'id', type: 'String', isPrimary: true, default: 'uuid()' }
      ],
      position: { x: 100, y: 100 }
    };
    setSchema({ ...schema, models: [...schema.models, newTable] });
    setSelectedTable(schema.models.length);
  };

  const handleTableClick = (index) => {
    console.log('👆 Clic sur table', index);
    setSelectedTable(index);
  };

  const handleHeaderMouseDown = (e, index) => {
    console.log('🖱️ MouseDown sur HEADER de la table', index);
    console.log('Target:', e.target);
    
    e.preventDefault();
    e.stopPropagation();
    
    // Sélectionner la table
    setSelectedTable(index);
    
    console.log('✅ Début du drag');
    setIsDragging(true);
    setDraggedTable(index);
    
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const table = schema.models[index];
    
    // Calculer l'offset par rapport au canvas avec scroll
    const scrollLeft = canvasRef.current.scrollLeft;
    const scrollTop = canvasRef.current.scrollTop;
    
    const offsetX = e.clientX - canvasRect.left - table.position.x + scrollLeft;
    const offsetY = e.clientY - canvasRect.top - table.position.y + scrollTop;
    
    console.log('📐 Calcul offset:', {
      clientX: e.clientX,
      clientY: e.clientY,
      canvasLeft: canvasRect.left,
      canvasTop: canvasRect.top,
      tableX: table.position.x,
      tableY: table.position.y,
      scrollLeft,
      scrollTop,
      offsetX,
      offsetY
    });
    
    setOffset({ x: offsetX, y: offsetY });
  };

  const handleMouseMove = (e) => {
    if (isDragging && draggedTable !== null) {
      e.preventDefault();
      
      const canvasRect = canvasRef.current.getBoundingClientRect();
      
      // Calculer la nouvelle position en tenant compte du scroll
      const scrollLeft = canvasRef.current.scrollLeft;
      const scrollTop = canvasRef.current.scrollTop;
      
      const newX = e.clientX - canvasRect.left - offset.x + scrollLeft;
      const newY = e.clientY - canvasRect.top - offset.y + scrollTop;
      
      // Limiter les positions pour éviter les valeurs négatives
      const boundedX = Math.max(0, newX);
      const boundedY = Math.max(0, newY);
      
      console.log('🔄 MouseMove:', {
        clientX: e.clientX,
        clientY: e.clientY,
        offsetX: offset.x,
        offsetY: offset.y,
        newX,
        newY,
        boundedX,
        boundedY,
        isDragging,
        draggedTable
      });
      
      const updatedModels = [...schema.models];
      updatedModels[draggedTable] = {
        ...updatedModels[draggedTable],
        position: { x: boundedX, y: boundedY }
      };
      setSchema({ ...schema, models: updatedModels });
    }
  };

  const handleMouseUp = () => {
    console.log('🛑 MouseUp - Fin du drag');
    setIsDragging(false);
    setDraggedTable(null);
  };

  const handleAddField = () => {
    if (selectedTable === null) return;
    
    const updatedModels = [...schema.models];
    updatedModels[selectedTable].fields.push({
      name: `field${updatedModels[selectedTable].fields.length + 1}`,
      type: 'String',
      required: false
    });
    setSchema({ ...schema, models: updatedModels });
  };

  const handleFieldChange = (fieldIndex, property, value) => {
    if (selectedTable === null) return;
    
    const updatedModels = [...schema.models];
    updatedModels[selectedTable].fields[fieldIndex][property] = value;
    setSchema({ ...schema, models: updatedModels });
  };

  const handleTablePropertyChange = (property, value) => {
    if (selectedTable === null) return;
    
    const updatedModels = [...schema.models];
    updatedModels[selectedTable][property] = value;
    setSchema({ ...schema, models: updatedModels });
  };

  const handleDeleteField = (fieldIndex) => {
    if (selectedTable === null) return;
    
    const updatedModels = [...schema.models];
    updatedModels[selectedTable].fields.splice(fieldIndex, 1);
    setSchema({ ...schema, models: updatedModels });
  };

  const handleDeleteTable = () => {
    if (selectedTable === null) return;
    
    const updatedModels = [...schema.models];
    updatedModels.splice(selectedTable, 1);
    setSchema({ ...schema, models: updatedModels });
    setSelectedTable(null);
  };

  const handleSave = async () => {
    try {
      console.log('💾 Sauvegarde du schéma...');
      
      // ✅ 1. VALIDATION FRONTEND: Vérifier le schéma avant sauvegarde
      const validation = validateSchema(schema);
      
      if (!validation.valid) {
        console.error('❌ Schéma invalide:', validation.errors);
        alert('❌ Erreurs dans le schéma:\n\n' + validation.errors.join('\n'));
        return; // Bloquer la sauvegarde
      }
      
      console.log('✅ Schéma validé côté frontend');
      
      // 2. Sauvegarder le schéma dans la DB (la validation backend se fera automatiquement)
      await onSave(schema);
      
      console.log('✅ Schéma sauvegardé avec succès');
      onClose();
    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      alert('❌ Erreur: ' + (error.message || 'Erreur inconnue'));
      // Ne pas fermer en cas d'erreur
    }
  };

  const renderRelations = () => {
    const relations = [];
    schema.models.forEach((model, modelIndex) => {
      model.fields.forEach((field) => {
        if (field.relation) {
          const targetModel = schema.models.find(m => m.name === field.relation);
          if (targetModel) {
            const targetIndex = schema.models.indexOf(targetModel);
            const startX = model.position.x + 150;
            const startY = model.position.y + 40;
            const endX = targetModel.position.x;
            const endY = targetModel.position.y + 40;
            
            relations.push(
              <line
                key={`${modelIndex}-${field.name}`}
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke="#64B5F6"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
            );
          }
        }
      });
    });
    return relations;
  };

  if (!isOpen) return null;

  return (
    <div className="database-schema-editor-overlay">
      <div className="database-schema-editor">
        {/* Header */}
        <div className="db-editor-header">
          <h2>
            <i className="ri-database-2-line"></i>
            Database Schema Design
          </h2>
          <div className="db-editor-actions">
            <button 
              className="btn-save" 
              onClick={handleSave}
            >
              <i className="ri-save-line"></i>
              Sauvegarder
            </button>
            <button className="btn-close" onClick={onClose}>
              <i className="ri-close-line"></i>
            </button>
          </div>
        </div>

        <div className="db-editor-content">
          {/* Left Panel - Add Elements */}
          <div className="db-left-panel">
            <h3>
              <i className="ri-add-circle-line"></i>
              Ajouter
            </h3>
            <button className="add-table-btn" onClick={handleAddTable}>
              <i className="ri-table-line"></i>
              Nouvelle Table
            </button>
            <div className="field-types">
              <h4>Types de champs</h4>
              <div className="field-type-list">
                <div className="field-type-item">
                  <i className="ri-text"></i>
                  String
                </div>
                <div className="field-type-item">
                  <i className="ri-hashtag"></i>
                  Int
                </div>
                <div className="field-type-item">
                  <i className="ri-percent-line"></i>
                  Float
                </div>
                <div className="field-type-item">
                  <i className="ri-toggle-line"></i>
                  Boolean
                </div>
                <div className="field-type-item">
                  <i className="ri-calendar-line"></i>
                  DateTime
                </div>
                <div className="field-type-item">
                  <i className="ri-file-text-line"></i>
                  Text
                </div>
                <div className="field-type-item">
                  <i className="ri-braces-line"></i>
                  Json
                </div>
              </div>
            </div>
          </div>

          {/* Center Canvas */}
          <div 
            className={`db-canvas ${isDragging ? 'dragging' : ''}`}
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <svg className="relations-layer">
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3, 0 6" fill="#64B5F6" />
                </marker>
              </defs>
              {renderRelations()}
            </svg>
            
            {schema.models.map((model, index) => (
              <div
                key={index}
                className={`db-table ${selectedTable === index ? 'selected' : ''}`}
                style={{
                  left: model.position.x,
                  top: model.position.y
                }}
                onClick={() => handleTableClick(index)}
              >
                <div 
                  className="table-header"
                  onMouseDown={(e) => handleHeaderMouseDown(e, index)}
                >
                  <i className={model.icon || 'ri-table-line'}></i>
                  <strong>{model.displayName || model.name}</strong>
                </div>
                <div className="table-fields">
                  {model.fields.map((field, fieldIndex) => (
                    <div key={fieldIndex} className="table-field">
                      <span className="field-name">
                        {field.isPrimary && <i className="ri-key-line" title="Clé primaire"></i>}
                        {field.relation && <i className="ri-link" title="Relation"></i>}
                        {field.name}
                      </span>
                      <span className="field-type">{field.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right Panel - Properties */}
          <div className="db-right-panel">
            <h3>
              <i className="ri-settings-3-line"></i>
              Propriétés
            </h3>
            {selectedTable !== null ? (
              <div className="table-properties">
                <div className="property-group">
                  <label>Nom de la table</label>
                  <input
                    type="text"
                    value={schema.models[selectedTable].name}
                    onChange={(e) => handleTablePropertyChange('name', e.target.value)}
                  />
                </div>
                <div className="property-group">
                  <label>Nom d'affichage</label>
                  <input
                    type="text"
                    value={schema.models[selectedTable].displayName}
                    onChange={(e) => handleTablePropertyChange('displayName', e.target.value)}
                  />
                </div>
                <div className="property-group">
                  <label>Icône</label>
                  <input
                    type="text"
                    value={schema.models[selectedTable].icon}
                    onChange={(e) => handleTablePropertyChange('icon', e.target.value)}
                    placeholder="ri-table-line"
                  />
                </div>

                <h4>Champs</h4>
                <button className="add-field-btn" onClick={handleAddField}>
                  <i className="ri-add-line"></i>
                  Ajouter un champ
                </button>
                
                <div className="fields-list">
                  {schema.models[selectedTable].fields.map((field, fieldIndex) => (
                    <div key={fieldIndex} className="field-editor">
                      <div className="field-editor-header">
                        <strong>{field.name}</strong>
                        <button 
                          className="delete-field-btn"
                          onClick={() => handleDeleteField(fieldIndex)}
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                      <div className="field-editor-body">
                        <div className="property-group">
                          <label>Nom</label>
                          <input
                            type="text"
                            value={field.name}
                            onChange={(e) => handleFieldChange(fieldIndex, 'name', e.target.value)}
                          />
                        </div>
                        <div className="property-group">
                          <label>Type</label>
                          <select
                            value={field.type}
                            onChange={(e) => handleFieldChange(fieldIndex, 'type', e.target.value)}
                          >
                            <option value="String">String</option>
                            <option value="Int">Int</option>
                            <option value="Float">Float</option>
                            <option value="Boolean">Boolean</option>
                            <option value="DateTime">DateTime</option>
                            <option value="Text">Text</option>
                            <option value="Json">Json</option>
                          </select>
                        </div>
                        <div className="property-group">
                          <label>
                            <input
                              type="checkbox"
                              checked={field.isPrimary || false}
                              onChange={(e) => handleFieldChange(fieldIndex, 'isPrimary', e.target.checked)}
                            />
                            Clé primaire
                          </label>
                        </div>
                        <div className="property-group">
                          <label>
                            <input
                              type="checkbox"
                              checked={field.required || false}
                              onChange={(e) => handleFieldChange(fieldIndex, 'required', e.target.checked)}
                            />
                            Requis
                          </label>
                        </div>
                        <div className="property-group">
                          <label>
                            <input
                              type="checkbox"
                              checked={field.unique || false}
                              onChange={(e) => handleFieldChange(fieldIndex, 'unique', e.target.checked)}
                            />
                            Unique
                          </label>
                        </div>
                        <div className="property-group">
                          <label>Relation</label>
                          <select
                            value={field.relation || ''}
                            onChange={(e) => handleFieldChange(fieldIndex, 'relation', e.target.value || undefined)}
                          >
                            <option value="">Aucune</option>
                            {schema.models.map((model, idx) => (
                              <option key={idx} value={model.name}>{model.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="property-group">
                          <label>Valeur par défaut</label>
                          <input
                            type="text"
                            value={field.default || ''}
                            onChange={(e) => handleFieldChange(fieldIndex, 'default', e.target.value)}
                            placeholder="uuid(), now(), etc."
                          />
                        </div>
                        <div className="property-group">
                          <label>Label</label>
                          <input
                            type="text"
                            value={field.label || ''}
                            onChange={(e) => handleFieldChange(fieldIndex, 'label', e.target.value)}
                            placeholder="Nom d'affichage"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button className="delete-table-btn" onClick={handleDeleteTable}>
                  <i className="ri-delete-bin-line"></i>
                  Supprimer la table
                </button>
              </div>
            ) : (
              <div className="no-selection">
                <i className="ri-cursor-line"></i>
                <p>Sélectionnez une table pour voir ses propriétés</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseSchemaEditor;
