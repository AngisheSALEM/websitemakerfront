import React, { useState } from 'react';
import './ExportDeployDialog.css';

const ExportDeployDialog = ({ isOpen, onClose, projectId, projectName }) => {
  const [activeTab, setActiveTab] = useState('export'); // 'export' | 'deploy'
  const [isExporting, setIsExporting] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  /**
   * Exporter le projet en ZIP
   * ✅ Utilise exportUtils.js v3.0 via le backend pour générer le HTML
   * - Détection automatique des headers
   * - Groupes horizontaux avec flexbox
   * - Effets hover intelligents
   * - Z-index calculé selon position Y
   * - Responsive design (3 breakpoints)
   * - HTML sémantique
   */
  const handleExport = async () => {
    setIsExporting(true);
    setError(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await fetch(
        `${API_URL}/projects/${projectId}/export`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Erreur lors de l\'export');
      }

      // Télécharger le fichier ZIP
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const fileName = projectName 
        ? `${projectName.toLowerCase().replace(/\s+/g, '-')}.zip`
        : `project-${projectId}.zip`;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log('✅ Export réussi');
    } catch (err) {
      console.error('❌ Erreur export:', err);
      setError(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * Déployer le projet automatiquement
   * ✅ Utilise project-generator.ts qui intègre exportUtils.js v3.0
   * - Génération Next.js avec HTML v3.0
   * - Déploiement sur Vercel
   * - Attente du build complet
   * - Retour de l'URL publique
   */
  const handleDeploy = async () => {
    setIsDeploying(true);
    setError(null);
    setDeploymentUrl(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const response = await fetch(
        `${API_URL}/projects/${projectId}/deploy`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Erreur lors du déploiement');
      }

      const result = await response.json();
      setDeploymentUrl(result.url);
      console.log('✅ Déploiement réussi:', result.url);
    } catch (err) {
      console.error('❌ Erreur déploiement:', err);
      setError(err.message);
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="export-deploy-overlay">
      <div className="export-deploy-dialog">
        {/* Header */}
        <div className="dialog-header">
          <h2>
            <i className="ri-rocket-line"></i>
            Exporter / Déployer
          </h2>
          <button className="btn-close-dialog" onClick={onClose}>
            <i className="ri-close-line"></i>
          </button>
        </div>

        {/* Tabs */}
        <div className="dialog-tabs">
          <button
            className={`tab ${activeTab === 'export' ? 'active' : ''}`}
            onClick={() => setActiveTab('export')}
          >
            <i className="ri-download-line"></i>
            Exporter (ZIP)
          </button>
          <button
            className={`tab ${activeTab === 'deploy' ? 'active' : ''}`}
            onClick={() => setActiveTab('deploy')}
          >
            <i className="ri-cloud-line"></i>
            Déployer
          </button>
        </div>

        {/* Content */}
        <div className="dialog-content">
          {error && (
            <div className="alert alert-error">
              <i className="ri-error-warning-line"></i>
              {error}
            </div>
          )}

          {activeTab === 'export' && (
            <div className="export-section">
              <div className="section-icon">
                <i className="ri-file-zip-line"></i>
              </div>
              <h3>Exporter votre projet</h3>
              <p className="section-description">
                Téléchargez votre projet complet en ZIP avec :
              </p>
              <ul className="feature-list">
                <li>
                  <i className="ri-check-line"></i>
                  Code source Next.js complet
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  Schéma Prisma configuré
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  Dockerfile et docker-compose
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  Documentation complète
                </li>
              </ul>

              <div className="deployment-steps">
                <h4>📋 Après l'export :</h4>
                <ol>
                  <li>Extraire le fichier ZIP</li>
                  <li>Créer une base de données PostgreSQL</li>
                  <li>Configurer le fichier <code>.env</code></li>
                  <li>Exécuter <code>npm install</code></li>
                  <li>Lancer <code>npm run dev</code></li>
                </ol>
              </div>

              <button
                className="btn-primary btn-large"
                onClick={handleExport}
                disabled={isExporting}
              >
                {isExporting ? (
                  <>
                    <i className="ri-loader-4-line rotating"></i>
                    Export en cours...
                  </>
                ) : (
                  <>
                    <i className="ri-download-line"></i>
                    Télécharger le ZIP
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="deploy-section">
              <div className="section-icon">
                <i className="ri-cloud-line"></i>
              </div>
              <h3>Déploiement automatique</h3>
              <p className="section-description">
                Déployez votre projet en un clic sur notre infrastructure :
              </p>
              <ul className="feature-list">
                <li>
                  <i className="ri-check-line"></i>
                  Base de données PostgreSQL dédiée
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  SSL automatique (HTTPS)
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  Domaine personnalisé
                </li>
                <li>
                  <i className="ri-check-line"></i>
                  Monitoring et logs
                </li>
              </ul>

              {deploymentUrl ? (
                <div className="deployment-success">
                  <div className="success-icon">
                    <i className="ri-checkbox-circle-line"></i>
                  </div>
                  <h4>🎉 Déploiement réussi !</h4>
                  <p>Votre projet est maintenant en ligne :</p>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="deployment-url"
                  >
                    {deploymentUrl}
                    <i className="ri-external-link-line"></i>
                  </a>
                  <button
                    className="btn-secondary"
                    onClick={() => window.open(deploymentUrl, '_blank')}
                  >
                    <i className="ri-eye-line"></i>
                    Voir le site
                  </button>
                </div>
              ) : (
                <>
                  <div className="pricing-info">
                    <div className="price-tag">
                      <span className="price">Gratuit</span>
                      <span className="period">pendant 30 jours</span>
                    </div>
                    <p className="price-note">
                      Puis 9.99€/mois pour l'hébergement
                    </p>
                  </div>

                  <button
                    className="btn-primary btn-large"
                    onClick={handleDeploy}
                    disabled={isDeploying}
                  >
                    {isDeploying ? (
                      <>
                        <i className="ri-loader-4-line rotating"></i>
                        Déploiement en cours...
                      </>
                    ) : (
                      <>
                        <i className="ri-rocket-line"></i>
                        Déployer maintenant
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportDeployDialog;
