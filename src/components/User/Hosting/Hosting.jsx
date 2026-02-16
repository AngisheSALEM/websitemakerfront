import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDeployment } from '../../../hooks/useDeployment';
import SkeletonLoader from '../../common/SkeletonLoader';
import './hosting.css';

const Hosting = () => {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const { 
        isDeploying, 
        progress, 
        progressMessage, 
        error, 
        deploymentUrl,
        deployProject,
        getDeployments,
        downloadZip,
        reset 
    } = useDeployment();

    const [domainName, setDomainName] = useState('');
    const [validationMessage, setValidationMessage] = useState({
        text: 'Entrez un nom de domaine valide (lettres, chiffres et traits d\'union uniquement)',
        type: 'info'
    });
    const [advancedOptionsOpen, setAdvancedOptionsOpen] = useState(false);
    const [deployments, setDeployments] = useState([]);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    // Charger les données du projet
    useEffect(() => {
        const loadProjectData = async () => {
            if (!projectId) return;
            
            try {
                setLoading(true);
                const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
                
                // Charger le projet
                const projectResponse = await fetch(`${API_URL}/api/projects/${projectId}`, {
                    credentials: 'include'
                });
                
                if (projectResponse.ok) {
                    const projectData = await projectResponse.json();
                    setProject(projectData);
                    console.log('✅ Projet chargé:', projectData);
                }
                
                // Charger les déploiements
                const deploymentsData = await getDeployments(projectId);
                setDeployments(deploymentsData);
                
            } catch (error) {
                console.error('❌ Erreur chargement projet:', error);
            } finally {
                setLoading(false);
            }
        };
        
        loadProjectData();
    }, [projectId, getDeployments]);

    const validateDomain = (value) => {
        const domainRegex = /^[a-zA-Z0-9-]+$/;
        if (!value) {
            setValidationMessage({
                text: 'Entrez un nom de domaine valide (lettres, chiffres et traits d\'union uniquement)',
                type: 'info'
            });
        } else if (domainRegex.test(value)) {
            setValidationMessage({
                text: 'Nom de domaine valide',
                type: 'valid'
            });
        } else {
            setValidationMessage({
                text: 'Nom de domaine invalide. Utilisez uniquement des lettres, chiffres et traits d\'union',
                type: 'invalid'
            });
        }
    };

    const handleDomainChange = (e) => {
        const value = e.target.value;
        setDomainName(value);
        validateDomain(value);
    };

    const toggleAdvancedOptions = () => {
        setAdvancedOptionsOpen(!advancedOptionsOpen);
    };

    const handleDeploy = async () => {
        if (validationMessage.type === 'valid' && !isDeploying) {
            setShowConfirmation(true);
        }
    };

    const confirmDeploy = async () => {
        setShowConfirmation(false);
        const result = await deployProject(projectId, domainName);
        
        if (result.success) {
            // Recharger la liste des déploiements
            const updatedDeployments = await getDeployments(projectId);
            setDeployments(updatedDeployments);
            
            // ✅ Afficher une notification de succès
            alert(`🎉 Déploiement réussi !\n\nVotre site est maintenant en ligne :\n${result.url}\n\nLe statut du projet a été mis à jour à "Hébergé".`);
            
            // ✅ Optionnel : Recharger la page pour mettre à jour le statut
            // setTimeout(() => window.location.reload(), 2000);
        }
    };

    const handleBackToCanvas = () => {
        navigate(`/canvas/${projectId}`);
    };

    const handleDownloadZip = async () => {
        if (projectId) {
            await downloadZip(projectId);
        }
    };

    return (
        <div className="hosting-container">
            <header className="hosting-header">
                <div className="logo">
                    <i className="ri-code-s-slash-line"></i>
                    <span>WebsiteMaker</span>
                </div>
                <div className="breadcrumb">
                    <a href="#" onClick={handleBackToCanvas}>Canevas</a>
                    <i className="ri-arrow-right-s-line"></i>
                    <span>Hébergement</span>
                </div>
            </header>

            <main className="hosting-main">
                <h1 className="page-title">Déploiement sur Vercel</h1>
                <p className="page-subtitle">Configurez et déployez votre projet en quelques clics</p>

                <div className="hosting-card">
                    <div className="card-title">
                        <i className="ri-stack-line"></i>
                        <span>Détails du projet</span>
                    </div>
                    
                    <div className="project-preview">
                        <div className="project-thumbnail">
                            Visualiser le projet
                        </div>
                        
                        <div className="project-details">
                            {loading ? (
                                <SkeletonLoader type="simple" fullScreen={false} />
                            ) : project ? (
                                <div className="metadata">
                                    <div className="metadata-item">
                                        <span className="metadata-label">Nom du projet</span>
                                        <span className="metadata-value">{project.name || 'Sans nom'}</span>
                                    </div>
                                    <div className="metadata-item">
                                        <span className="metadata-label">Auteur</span>
                                        <span className="metadata-value">{project.owner?.name || project.owner?.email || 'Inconnu'}</span>
                                    </div>
                                    <div className="metadata-item">
                                        <span className="metadata-label">Date de création</span>
                                        <span className="metadata-value">
                                            {project.createdAt ? new Date(project.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="metadata-item">
                                        <span className="metadata-label">Type</span>
                                        <span className="metadata-value">{project.type || 'N/A'}</span>
                                    </div>
                                    <div className="metadata-item">
                                        <span className="metadata-label">Nombre de pages</span>
                                        <span className="metadata-value">{project.canvasPages?.length || 0}</span>
                                    </div>
                                    <div className="metadata-item">
                                        <span className="metadata-label">Statut</span>
                                        <span className={`status-badge ${deployments.length > 0 ? 'deployed' : ''}`}>
                                            {deployments.length > 0 ? 'Hébergé' : 'Non hébergé'}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <div className="error">Impossible de charger le projet</div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="hosting-card">
                    <div className="card-title">
                        <i className="ri-server-line"></i>
                        <span>Configuration du déploiement</span>
                    </div>
                    
                    <div className="deployment-form">
                        <div className="form-group">
                            <label htmlFor="domain">Nom de domaine personnalisé</label>
                            <div className="domain-input-container">
                                <input 
                                    type="text" 
                                    id="domain" 
                                    className="domain-input" 
                                    placeholder="mon-projet"
                                    value={domainName}
                                    onChange={handleDomainChange}
                                />
                                <span className="domain-suffix">.vercel.app</span>
                            </div>
                            <div className={`validation-message ${validationMessage.type}`}>
                                <i className="ri-information-line"></i>
                                <span>{validationMessage.text}</span>
                            </div>
                        </div>
                        
                        <div className="advanced-options">
                            <div className="options-toggle" onClick={toggleAdvancedOptions}>
                                <i className="ri-settings-3-line"></i>
                                <span>Options avancées</span>
                            </div>
                            {advancedOptionsOpen && (
                                <div className="options-content">
                                    <div className="option-item">
                                        <label>Variables d'environnement</label>
                                        <input type="text" placeholder="Ajouter des variables..." />
                                    </div>
                                    <div className="option-item">
                                        <label>Commande de build</label>
                                        <input type="text" placeholder="npm run build" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="hosting-card">
                    <div className="card-title">
                        <i className="ri-team-line"></i>
                        <span>Collaborateurs</span>
                    </div>
                    
                    <div className="collaborators-list">
                        <div className="collaborator">
                            <div className="avatar">JD</div>
                            <div className="collaborator-info">
                                <div className="collaborator-name">Jean Dupont</div>
                                <div className="collaborator-role">Propriétaire</div>
                            </div>
                            <span className="role-badge">Admin</span>
                        </div>
                        
                        <div className="collaborator">
                            <div className="avatar">MP</div>
                            <div className="collaborator-info">
                                <div className="collaborator-name">Marie Petit</div>
                                <div className="collaborator-role">Collaborateur</div>
                            </div>
                            <span className="role-badge">Edit</span>
                        </div>
                        
                        <div className="collaborator">
                            <div className="avatar">LM</div>
                            <div className="collaborator-info">
                                <div className="collaborator-name">Luc Martin</div>
                                <div className="collaborator-role">Colaborateur</div>
                            </div>
                            <span className="role-badge">Edit</span>
                        </div>
                    </div>
                </div>
                
                {/* Indicateur de progression */}
                {isDeploying && (
                    <div className="hosting-card">
                        <div className="card-title">
                            <i className="ri-loader-4-line"></i>
                            <span>Déploiement en cours...</span>
                        </div>
                        <div className="deployment-progress">
                            <div className="progress-bar">
                                <div className="progress-fill" style={{width: `${progress}%`}}></div>
                            </div>
                            <p className="progress-text">{progressMessage}</p>
                        </div>
                    </div>
                )}

                {/* Bannière d'erreur */}
                {error && (
                    <div className="error-banner">
                        <i className="ri-error-warning-line"></i>
                        <span>{error}</span>
                        <button onClick={() => reset()}>
                            <i className="ri-close-line"></i>
                        </button>
                    </div>
                )}

                {/* Bannière de succès */}
                {deploymentUrl && (
                    <div className="success-banner">
                        <i className="ri-checkbox-circle-line"></i>
                        <span>Déploiement réussi ! Votre site est disponible sur : </span>
                        <a href={deploymentUrl} target="_blank" rel="noopener noreferrer">
                            {deploymentUrl}
                        </a>
                    </div>
                )}
                
                <div className="actions">
                    <button 
                        className="btn btn-primary" 
                        disabled={validationMessage.type !== 'valid' || isDeploying}
                        onClick={handleDeploy}
                    >
                        <i className="ri-deploy-line"></i>
                        {isDeploying ? 'Déploiement en cours...' : 'Déployer sur Vercel'}
                    </button>
                    
                    <button 
                        className="btn btn-secondary" 
                        onClick={handleDownloadZip}
                        title="Télécharger les fichiers Next.js en ZIP"
                    >
                        <i className="ri-download-2-line"></i>
                        Télécharger ZIP
                    </button>
                    
                    <button className="btn btn-secondary" onClick={handleBackToCanvas}>
                        <i className="ri-arrow-left-line"></i>
                        Retour au canevas
                    </button>
                </div>
            </main>
            
            {/* Modal de confirmation */}
            {showConfirmation && (
                <div className="confirmation-modal">
                    <div className="modal-content">
                        <h3>Confirmer le déploiement</h3>
                        <p>Votre site sera déployé sur : <strong>{domainName}.vercel.app</strong></p>
                        <div className="modal-actions">
                            <button className="btn btn-primary" onClick={confirmDeploy}>
                                Confirmer
                            </button>
                            <button className="btn btn-secondary" onClick={() => setShowConfirmation(false)}>
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            <footer className="hosting-footer">
                <p>En déployant ce projet, vous acceptez les <a href="https://vercel.com/legal/terms" target="_blank" rel="noopener noreferrer">conditions d'utilisation de Vercel</a>.</p>
            </footer>
        </div>
    );
};

export default Hosting;