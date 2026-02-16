import React, { useState } from 'react';
import './TemplateImporter.css';

const TemplateImporter = ({ projectId, onImportSuccess, isOpen, onClose }) => {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.name.endsWith('.zip')) {
      setFile(selectedFile);
    } else {
      alert('Veuillez sélectionner un fichier ZIP');
    }
  };

  const handleImport = async () => {
    if (!file) {
      alert('Veuillez sélectionner un fichier');
      return;
    }

    setIsLoading(true);
    setProgress('📦 Upload du fichier...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      setProgress('🤖 Transformation par l\'IA...');

      const response = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api/projects/${projectId}/import-template`,
        {
          method: 'POST',
          body: formData,
          credentials: 'include'
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de l\'import');
      }

      const data = await response.json();
      
      setProgress('✅ Import réussi !');
      console.log('✅ Template importé:', data);

      // Notifier le parent
      if (onImportSuccess) {
        onImportSuccess(data.canvasData);
      }

      // Fermer après 1 seconde
      setTimeout(() => {
        if (onClose) onClose();
        setFile(null);
        setProgress('');
        setIsLoading(false);
      }, 1000);

    } catch (error) {
      console.error('❌ Erreur import:', error);
      alert('Erreur: ' + error.message);
      setProgress('');
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="template-importer-overlay">
      <div className="template-importer-modal">
        <div className="template-importer-header">
          <h2>
            <i className="ri-upload-cloud-line"></i>
            Importer un template Next.js
          </h2>
          <button 
            className="close-btn" 
            onClick={() => onClose && onClose()}
            disabled={isLoading}
          >
            <i className="ri-close-line"></i>
          </button>
        </div>

        <div className="template-importer-content">
          <div className="import-instructions">
            <h3>📋 Instructions</h3>
            <ol>
              <li>Téléchargez un projet Next.js depuis GitHub (Download ZIP)</li>
              <li>Sélectionnez le fichier ZIP ci-dessous</li>
              <li>L'IA transformera automatiquement le code en éléments Canvas</li>
            </ol>
          </div>

          <div className="file-upload-zone">
            <input
              type="file"
              accept=".zip"
              onChange={handleFileChange}
              disabled={isLoading}
              id="template-file-input"
            />
            <label htmlFor="template-file-input" className="file-upload-label">
              {file ? (
                <>
                  <i className="ri-file-zip-line"></i>
                  <span>{file.name}</span>
                  <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                </>
              ) : (
                <>
                  <i className="ri-upload-2-line"></i>
                  <span>Cliquez pour sélectionner un fichier ZIP</span>
                  <small>Projet Next.js téléchargé depuis GitHub</small>
                </>
              )}
            </label>
          </div>

          {progress && (
            <div className="import-progress">
              <div className="progress-spinner"></div>
              <p>{progress}</p>
            </div>
          )}

          <div className="template-importer-actions">
            <button
              className="btn-cancel"
              onClick={() => onClose && onClose()}
              disabled={isLoading}
            >
              Annuler
            </button>
            <button
              className="btn-import"
              onClick={handleImport}
              disabled={!file || isLoading}
            >
              {isLoading ? (
                <>
                  <i className="ri-loader-4-line rotating"></i>
                  Importation...
                </>
              ) : (
                <>
                  <i className="ri-magic-line"></i>
                  Importer avec l'IA
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateImporter;
