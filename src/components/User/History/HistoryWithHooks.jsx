// src/components/History/HistoryWithHooks.jsx
// Composant History avec intégration complète des hooks backend

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  useHistory,
  useProjects, 
  useAuth,
  useCollaborators 
} from "../../../hooks";
import SkeletonLoader from '../../common/SkeletonLoader';
import './History.css';

/**
 * Composant History avec intégration des hooks backend
 * 
 * Récupère depuis le backend:
 * - Les dernières modifications effectuées
 * - L'heure de chaque modification
 * - Les pages modifiées
 * - Le nombre de collaborateurs
 * - Le nom de la version actuelle du projet
 */
const HistoryWithHooks = () => {
  const navigate = useNavigate();
  const { projectId } = useParams(); // Si on veut l'historique d'un projet spécifique
  
  // ===== HOOKS BACKEND =====
  const { user } = useAuth();
  const { projects, loading: projectsLoading } = useProjects();
  const [selectedProjectId, setSelectedProjectId] = useState(projectId || null);
  
  // Hook pour l'historique du projet sélectionné
  const { 
    history, 
    loading: historyLoading, 
    error: historyError,
    restore,
    refresh: refreshHistory
  } = useHistory(selectedProjectId);
  
  // Hook pour les collaborateurs du projet sélectionné
  const { collaborators } = useCollaborators(selectedProjectId);
  
  // ===== ÉTATS LOCAUX =====
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // date, type, author
  const [filterType, setFilterType] = useState('all'); // all, feature, bugfix, update, design
  const [expandedModifications, setExpandedModifications] = useState({});
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(null);
  
  // ===== EFFECTS =====
  
  // Sélectionner le projet actuel si un ID est fourni
  useEffect(() => {
    if (selectedProjectId && projects.length > 0) {
      const project = projects.find(p => p.id === selectedProjectId);
      setSelectedProject(project);
    }
  }, [selectedProjectId, projects]);
  
  // Rafraîchir l'historique périodiquement
  useEffect(() => {
    if (selectedProjectId) {
      const interval = setInterval(() => {
        refreshHistory();
      }, 30000); // Toutes les 30 secondes
      
      return () => clearInterval(interval);
    }
  }, [selectedProjectId, refreshHistory]);
  
  // ===== HANDLERS =====
  
  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };
  
  const handleProjectSelect = (project) => {
    setSelectedProjectId(project.id);
    setSelectedProject(project);
  };
  
  const handleRestoreVersion = async (historyId, versionName) => {
    if (window.confirm(`Êtes-vous sûr de vouloir restaurer la version "${versionName}" ?`)) {
      try {
        await restore(historyId);
        alert('Version restaurée avec succès');
        refreshHistory();
      } catch (error) {
        console.error('Erreur lors de la restauration:', error);
        alert('Erreur lors de la restauration de la version');
      }
    }
    setShowRestoreConfirm(null);
  };
  
  const toggleModificationDetails = (modId) => {
    setExpandedModifications(prev => ({
      ...prev,
      [modId]: !prev[modId]
    }));
  };
  
  // ===== FORMATAGE =====
  
  /**
   * Formater la date et l'heure pour affichage
   */
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffHours < 1) {
      const diffMins = Math.floor(diffMs / 60000);
      return `Il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
    } else if (diffHours < 24) {
      return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
    } else if (diffDays < 7) {
      return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };
  
  /**
   * Déterminer l'icône selon le type de modification
   */
  const getModificationIcon = (type) => {
    switch (type) {
      case 'feature':
        return '✨';
      case 'bugfix':
        return '🐛';
      case 'update':
        return '🔄';
      case 'design':
        return '🎨';
      case 'content':
        return '📝';
      case 'deploy':
        return '🚀';
      default:
        return '📋';
    }
  };
  
  /**
   * Déterminer la couleur du badge selon le type
   */
  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'feature':
        return 'badge-feature';
      case 'bugfix':
        return 'badge-bugfix';
      case 'update':
        return 'badge-update';
      case 'design':
        return 'badge-design';
      default:
        return 'badge-default';
    }
  };
  
  // ===== FILTRAGE ET TRI =====
  
  /**
   * Filtrer et trier l'historique
   */
  const filteredAndSortedHistory = useMemo(() => {
    if (!history) return [];
    
    let filtered = [...history];
    
    // Filtrer par recherche
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.changes?.some(change => change.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    
    // Filtrer par type
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
    }
    
    // Trier
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'author':
          return (a.author || '').localeCompare(b.author || '');
        default:
          return 0;
      }
    });
    
    return filtered;
  }, [history, searchTerm, filterType, sortBy]);
  
  // ===== STATS =====
  
  /**
   * Calculer les statistiques
   */
  const stats = useMemo(() => {
    if (!selectedProject || !history) {
      return {
        totalModifications: 0,
        todayModifications: 0,
        weekModifications: 0,
        pagesModified: 0,
        currentVersion: 'N/A'
      };
    }
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const todayMods = history.filter(h => new Date(h.createdAt) >= today).length;
    const weekMods = history.filter(h => new Date(h.createdAt) >= weekAgo).length;
    
    // Pages modifiées uniques
    const uniquePages = new Set(history.map(h => h.pageId).filter(Boolean));
    
    // Version actuelle (dernière modification)
    const currentVersion = history[0]?.version || selectedProject.version || '1.0.0';
    
    return {
      totalModifications: history.length,
      todayModifications: todayMods,
      weekModifications: weekMods,
      pagesModified: uniquePages.size,
      currentVersion: currentVersion
    };
  }, [selectedProject, history]);
  
  // ===== RENDU =====
  
  if (projectsLoading) {
    return <SkeletonLoader type="simple" message="Chargement de l'historique..." fullScreen={true} />;
  }
  
  return (
    <div className="history-container">
      <div className="history-header">
        <button 
          className="back-button"
          onClick={handleBackToDashboard}
        >
          <i className="ri-arrow-left-line"></i>
          Retour au Dashboard
        </button>
        <h1>Historique des Modifications</h1>
        <div className="header-user">
          <i className="ri-user-line"></i>
          {user?.name || 'Utilisateur'}
        </div>
      </div>
      
      <div className="history-layout">
        {/* Sidebar avec liste des projets */}
        <aside className="projects-sidebar">
          <h2>Projets</h2>
          <div className="projects-list">
            {projects.map(project => (
              <div 
                key={project.id}
                className={`project-item ${selectedProjectId === project.id ? 'active' : ''}`}
                onClick={() => handleProjectSelect(project)}
              >
                <h3>{project.name}</h3>
                <p>{project.description || 'Pas de description'}</p>
                <div className="project-meta">
                  <span className="status">{project.status}</span>
                  <span className="date">
                    {formatDateTime(project.updatedAt || project.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </aside>
        
        {/* Contenu principal */}
        <main className="history-content">
          {selectedProject ? (
            <>
              {/* En-tête du projet sélectionné */}
              <div className="project-header">
                <div className="project-info">
                  <h2>{selectedProject.name}</h2>
                  <p>{selectedProject.description}</p>
                  <div className="project-stats">
                    <div className="stat">
                      <i className="ri-git-branch-line"></i>
                      <span>Version: {stats.currentVersion}</span>
                    </div>
                    <div className="stat">
                      <i className="ri-team-line"></i>
                      <span>{collaborators.length} collaborateur{collaborators.length > 1 ? 's' : ''}</span>
                    </div>
                    <div className="stat">
                      <i className="ri-pages-line"></i>
                      <span>{stats.pagesModified} page{stats.pagesModified > 1 ? 's' : ''} modifiée{stats.pagesModified > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                
                {/* Stats rapides */}
                <div className="quick-stats">
                  <div className="stat-card">
                    <h4>{stats.totalModifications}</h4>
                    <p>Modifications totales</p>
                  </div>
                  <div className="stat-card">
                    <h4>{stats.todayModifications}</h4>
                    <p>Aujourd'hui</p>
                  </div>
                  <div className="stat-card">
                    <h4>{stats.weekModifications}</h4>
                    <p>Cette semaine</p>
                  </div>
                </div>
              </div>
              
              {/* Barre de filtres */}
              <div className="filters-bar">
                <div className="search-box">
                  <i className="ri-search-line"></i>
                  <input 
                    type="text"
                    placeholder="Rechercher dans l'historique..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <select 
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">Tous les types</option>
                  <option value="feature">Fonctionnalité</option>
                  <option value="bugfix">Correction</option>
                  <option value="update">Mise à jour</option>
                  <option value="design">Design</option>
                </select>
                
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="date">Plus récent</option>
                  <option value="type">Par type</option>
                  <option value="author">Par auteur</option>
                </select>
                
                <button 
                  className="refresh-btn"
                  onClick={refreshHistory}
                  disabled={historyLoading}
                >
                  <i className="ri-refresh-line"></i>
                  Actualiser
                </button>
              </div>
              
              {/* Timeline des modifications */}
              <div className="modifications-timeline">
                {historyLoading ? (
                  <SkeletonLoader type="simple" message="Chargement de l'historique..." fullScreen={false} />
                ) : historyError ? (
                  <div className="error-state">
                    <i className="ri-error-warning-line"></i>
                    <p>Erreur lors du chargement de l'historique</p>
                    <button onClick={refreshHistory}>Réessayer</button>
                  </div>
                ) : filteredAndSortedHistory.length === 0 ? (
                  <div className="empty-state">
                    <i className="ri-history-line"></i>
                    <p>Aucune modification trouvée</p>
                    {searchTerm && (
                      <button onClick={() => setSearchTerm('')}>
                        Effacer la recherche
                      </button>
                    )}
                  </div>
                ) : (
                  filteredAndSortedHistory.map(modification => (
                    <div 
                      key={modification.id}
                      className="modification-item"
                    >
                      <div className="modification-header">
                        <div className="mod-left">
                          <span className="mod-icon">
                            {getModificationIcon(modification.type)}
                          </span>
                          <div className="mod-info">
                            <h3>{modification.description || 'Modification'}</h3>
                            <div className="mod-meta">
                              <span className={`badge ${getTypeBadgeClass(modification.type)}`}>
                                {modification.type}
                              </span>
                              <span className="author">
                                <i className="ri-user-3-line"></i>
                                {modification.author || 'Système'}
                              </span>
                              <span className="date">
                                <i className="ri-time-line"></i>
                                {formatDateTime(modification.createdAt)}
                              </span>
                              {modification.version && (
                                <span className="version">
                                  <i className="ri-git-branch-line"></i>
                                  v{modification.version}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mod-actions">
                          <button 
                            className="btn-expand"
                            onClick={() => toggleModificationDetails(modification.id)}
                            title={expandedModifications[modification.id] ? 'Réduire' : 'Voir détails'}
                          >
                            <i className={`ri-arrow-${expandedModifications[modification.id] ? 'up' : 'down'}-s-line`}></i>
                          </button>
                          <button 
                            className="btn-restore"
                            onClick={() => setShowRestoreConfirm(modification.id)}
                            title="Restaurer cette version"
                          >
                            <i className="ri-history-line"></i>
                          </button>
                        </div>
                      </div>
                      
                      {/* Détails expandables */}
                      {expandedModifications[modification.id] && (
                        <div className="modification-details">
                          {modification.changes && modification.changes.length > 0 && (
                            <div className="changes-list">
                              <h4>Changements effectués:</h4>
                              <ul>
                                {modification.changes.map((change, idx) => (
                                  <li key={idx}>
                                    <i className="ri-checkbox-circle-line"></i>
                                    {change}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {modification.pageId && (
                            <div className="page-info">
                              <h4>Page modifiée:</h4>
                              <p>{modification.pageName || `Page ${modification.pageId}`}</p>
                            </div>
                          )}
                          
                          {modification.components && modification.components.length > 0 && (
                            <div className="components-info">
                              <h4>Composants modifiés:</h4>
                              <div className="components-tags">
                                {modification.components.map((comp, idx) => (
                                  <span key={idx} className="component-tag">
                                    {comp}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Confirmation de restauration */}
                      {showRestoreConfirm === modification.id && (
                        <div className="restore-confirm">
                          <p>Voulez-vous vraiment restaurer cette version ?</p>
                          <div className="confirm-actions">
                            <button 
                              className="btn btn-danger"
                              onClick={() => handleRestoreVersion(modification.id, modification.description)}
                            >
                              Restaurer
                            </button>
                            <button 
                              className="btn btn-secondary"
                              onClick={() => setShowRestoreConfirm(null)}
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="no-project-selected">
              <i className="ri-folder-history-line"></i>
              <h2>Sélectionnez un projet</h2>
              <p>Choisissez un projet dans la liste pour voir son historique de modifications</p>
            </div>
          )}
        </main>
        
        {/* Panel des collaborateurs (optionnel) */}
        {selectedProject && collaborators.length > 0 && (
          <aside className="collaborators-panel">
            <h3>Collaborateurs</h3>
            <div className="collaborators-list">
              {collaborators.map(collab => (
                <div key={collab.id} className="collaborator">
                  <div className="avatar">
                    {collab.name?.[0] || collab.email?.[0] || 'U'}
                  </div>
                  <div className="collab-info">
                    <p className="name">{collab.name || collab.email}</p>
                    <p className="role">{collab.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default HistoryWithHooks;
