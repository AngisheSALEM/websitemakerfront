import React, { useState, useMemo } from 'react';
import { useProjectHistory, useModificationHistory } from '../../../hooks';
import './History.css';

const History = ({ onBackToDashboard }) => {
    const [selectedProject, setSelectedProject] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name'); // name, date, status
    const {
        projects,
        loading: projectsLoading,
        filterProjects,
        sortProjects,
        fetchProjectDetails
    } = useProjectHistory();
    
    const {
        getProjectModifications,
        fetchProjectModifications,
        loading: modificationsLoading
    } = useModificationHistory();
    
    // État de chargement combiné
    const loading = projectsLoading || modificationsLoading;
    const handleBackToDashboard = () => {
        if (typeof onBackToDashboard === 'function') {
            onBackToDashboard();
            return;
        }
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = '/';
        }
    };



    // Filtrage et tri des projets
    const filteredAndSortedProjects = useMemo(() => {
        const filtered = filterProjects(searchTerm);
        return sortProjects(filtered, sortBy);
    }, [filterProjects, sortProjects, searchTerm, sortBy]);

    const handleProjectSelect = async (project) => {
        console.log('🔍 Projet sélectionné:', project);
        setSelectedProject(project);
        try {
            const mods = await fetchProjectModifications(project.id);
            console.log('📊 Modifications chargées:', mods);
            console.log('📊 Détail première modification:', mods[0]);
        } catch (error) {
            console.error('❌ Erreur chargement modifications:', error);
        }
    };
   const handleBackToProjects = () => {
    setSelectedProject(null);
    // Les modifications restent en cache dans le hook
};

    const handleRevertToVersion = async (modification) => {
        if (!window.confirm(`Êtes-vous sûr de vouloir revenir à la version ${modification.version} ?\n\n"${modification.description}"\n\nCette action va restaurer le canvas à cet état.`)) {
            return;
        }

        try {
            console.log('🔄 Restauration de la version:', modification);
            
            const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
            const response = await fetch(`${API_BASE_URL}/projects/${selectedProject.id}/restore`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    historyId: modification.id
                })
            });

            if (!response.ok) {
                const error = await response.json();
                
                // Message spécifique pour les anciennes versions
                if (response.status === 400 && error.error?.includes('ne contient pas de données')) {
                    throw new Error('Cette version est trop ancienne et ne peut pas être restaurée.\n\nSeules les versions sauvegardées après la mise à jour du système peuvent être restaurées.\n\nFaites de nouvelles sauvegardes pour pouvoir les restaurer plus tard.');
                }
                
                throw new Error(error.error || 'Erreur lors de la restauration');
            }

            const result = await response.json();
            console.log('✅ Restauration réussie:', result);
            
            alert(`✅ Canvas restauré avec succès à la version ${modification.version} !\n\n"${modification.description}"\n\nRechargez le canvas pour voir les changements.`);
            
            // Recharger les modifications pour voir la nouvelle entrée de restauration
            await fetchProjectModifications(selectedProject.id);
            
        } catch (error) {
            console.error('❌ Erreur restauration:', error);
            alert(`❌ ${error.message}`);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'published': { label: 'Actif', class: 'status-active' },     // ✅ AJOUTER
            'draft': { label: 'Brouillon', class: 'status-draft' },      // ✅ AJOUTER
            'archived': { label: 'Archivé', class: 'status-archived' },
            'active': { label: 'Actif', class: 'status-active' },
            'completed': { label: 'Terminé', class: 'status-completed' },
            'in-progress': { label: 'En cours', class: 'status-progress' }
        };
        return statusConfig[status] || { label: status, class: 'status-default' };
    };

    const getModificationIcon = (type) => {
        const icons = {
            'feature': 'fas fa-plus-circle',
            'bugfix': 'fas fa-bug',
            'update': 'fas fa-sync-alt',
            'design': 'fas fa-paint-brush',
            'performance': 'fas fa-tachometer-alt'
        };
        return icons[type] || 'fas fa-code';
    };

    const getModificationColor = (type) => {
        const colors = {
            'feature': 'mod-feature',
            'bugfix': 'mod-bugfix',
            'update': 'mod-update',
            'design': 'mod-design',
            'performance': 'mod-performance'
        };
        return colors[type] || 'mod-default';
    };

    if (selectedProject) {
        return (
            <div className="history-container">
                <div className="history-header">
                    <button className="back-btn" onClick={handleBackToProjects}>
                        <i className="fas fa-arrow-left"></i>
                        Retour aux projets
                    </button>
                    <div className="project-info">
                        <h1>{selectedProject.name}</h1>
                        <p>{selectedProject.description}</p>
                        <div className="project-meta">
                            <span className={`status-badge ${getStatusBadge(selectedProject.status).class}`}>
                                {getStatusBadge(selectedProject.status).label}
                            </span>
                            <span className="version">v{selectedProject.version}</span>
                                <span className="collaborators">
                                 <i className="fas fa-users"></i>
                                {selectedProject.collaborators?.length || 0} collaborateur(s)
                            </span>
                        </div>
                    </div>
                </div>

                <div className="timeline-container">
                    <h2>
                        <i className="fas fa-history"></i>
                        Historique des modifications
                    </h2>
                    
                    {loading ? (
                        <div className="loading">
                            <div className="skeleton-timeline">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="skeleton-item"></div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="timeline">
                        {(() => {
                            const mods = getProjectModifications(selectedProject?.id);
                            console.log('🎨 Modifications à afficher:', mods);
                            return mods.map((mod) => (
                                <div key={mod.id} className={`timeline-item ${getModificationColor(mod.type)}`}>
                                    <div className="timeline-marker">
                                        <i className={getModificationIcon(mod.type)}></i>
                                    </div>
                                    <div className="timeline-content">
                                        <div className="timeline-header">
                                            <h3>{mod.description}</h3>
                                            <div className="timeline-meta">
                                                <span className="version-tag">v{mod.version}</span>
                                                {/* Vérifier si la modification est restaurable */}
                                                {mod.payload?.canvasData ? (
                                                    <button 
                                                        className="revert-btn"
                                                        onClick={() => handleRevertToVersion(mod)}
                                                        title="Revenir à cette version"
                                                    >
                                                        <i className="fas fa-undo"></i>
                                                        Revenir
                                                    </button>
                                                ) : (
                                                    <button 
                                                        className="revert-btn disabled"
                                                        disabled
                                                        title="Cette version est trop ancienne pour être restaurée"
                                                    >
                                                        <i className="fas fa-ban"></i>
                                                        Non restaurable
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className="timeline-info">
                                            <span className="author">
                                                <i className="fas fa-user"></i>
                                                {mod.author}
                                            </span>
                                            <span className="date">
                                                <i className="fas fa-clock"></i>
                                                {formatDate(mod.date)}
                                            </span>
                                            <span className={`type-badge type-${mod.type}`}>
                                                {mod.type}
                                            </span>
                                        </div>
                                        <div className="changes-list">
                                            <h4>Modifications :</h4>
                                            <ul>
                                                {mod.changes.map((change, idx) => (
                                                    <li key={idx}>{change}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ));
                        })()}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="history-container">
            <div className="history-header">
                <div>
                <h1>
                    <i className="fas fa-history"></i>
                    Historique des projets
                </h1>
                <p>Gérez et consultez l'historique de tous vos projets</p>
                </div>
                <button className="back-btn" /* onClick={handleBackToDashboard} */>
                    <i className="fas fa-home"></i>
                    Retour au dashboard
                </button>
            </div>

            <div className="history-controls">
                <div className="search-section">
                    <div className="searchbar">
                        <i className="fas fa-search"></i>
                        <input
                            type="text"
                            placeholder="Rechercher un projet..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                
                <div className="filters-section">
                    <div className="select">
                        <i className="fas fa-sort"></i>
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="name">Trier par nom</option>
                            <option value="date">Trier par date</option>
                            <option value="status">Trier par statut</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="projects-grid">
                {filteredAndSortedProjects.length === 0 ? (
                    <div className="no-results">
                        <i className="fas fa-search"></i>
                        <h3>Aucun projet trouvé</h3>
                        <p>Essayez de modifier vos critères de recherche</p>
                    </div>
                ) : (
                    filteredAndSortedProjects.map(project => (
                        <div key={project.id} className="project-card" onClick={() => handleProjectSelect(project)}>
                            <div className="project-header">
                                <h3>{project.name}</h3>
                                <span className={`status-badge ${getStatusBadge(project.status).class}`}>
                                    {getStatusBadge(project.status).label}
                                </span>
                            </div>
                            
                            <p className="project-description">{project.description || 'Aucune description'}</p>
                            
                            <div className="project-meta">
                                <div className="meta-item">
                                    <i className="fas fa-tag"></i>
                                    <span>v{project.version || '1.0.0'}</span>
                                </div>
                                <div className="meta-oratitem">
                                    <i className="fas fa-clock"></i>
                                    <span>{formatDate(project.lastModified || project.updatedAt || project.createdAt)}</span>
                                </div>
                            </div>
                            
                            <div className="project-footer">
                                <div className="collaborators-info">
                                    <i className="fas fa-users"></i>
                                    <span>{(project.collaborators || []).length} collaborateur(s)</span>
                                </div>
                                <div className="project-actions">
                                    <button className="btn btn-primary">
                                        <i className="fas fa-eye"></i>
                                        Voir l'historique
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default History;