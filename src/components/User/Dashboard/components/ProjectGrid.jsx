import React, { useMemo } from "react";
import ProjectCard from "./ProjectCard";

const ProjectGrid = ({
  projects,
  searchInput,
  statusFilter,
  typeFilter,
  sortSelect,
  setSelectedProject,
  setInfoModalOpen,
  deleteProject,
  fetchProjects,
  showToast
}) => {
  console.log(' ProjectGrid: Rendu avec props:', {
    projects,
    projectsLength: projects?.length,
    projectsType: typeof projects,
    isArray: Array.isArray(projects),
    searchInput,
    statusFilter,
    typeFilter,
    sortSelect
  });

  // Vérification de sécurité pour éviter les erreurs
  if (!projects) {
    console.log(' ProjectGrid: projects est null/undefined');
    return (
      <main className="content">
        <div className="grid" aria-live="polite">
          <div className="empty-state">
            <div className="empty-icon">
              <i className="ri-loader-line"></i>
            </div>
            <h3 className="empty-title">Chargement...</h3>
            <p className="empty-description">
              Récupération de vos projets en cours...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Mémorisation du filtrage et tri pour éviter les recalculs
  const filteredAndSortedProjects = useMemo(() => {
    console.log('🔄 ProjectGrid: Recalcul du filtrage/tri');
    
    return projects
      .filter((p) => {
        const matchesSearch = p.name.toLowerCase().includes(searchInput.toLowerCase());
        const matchesStatus = statusFilter === "all" || p.status === statusFilter;
        const matchesType = typeFilter === "all" || p.type?.toLowerCase() === typeFilter.toLowerCase();
        
        console.log(`🔍 Projet ${p.name}:`, {
          matchesSearch,
          matchesStatus: `${p.status} vs ${statusFilter}`,
          matchesType: `${p.type} vs ${typeFilter}`,
          included: matchesSearch && matchesStatus && matchesType
        });
        
        return matchesSearch && matchesStatus && matchesType;
      })
      .sort((a, b) => {
        switch (sortSelect) {
          case "date_desc":
            return new Date(b.createdAt) - new Date(a.createdAt);
          case "date_asc":
            return new Date(a.createdAt) - new Date(b.createdAt);
          case "name_asc":
            return a.name.localeCompare(b.name);
          case "size_desc":
            return (b.size || 0) - (a.size || 0);
          default:
            return 0;
        }
      });
  }, [projects, searchInput, statusFilter, typeFilter, sortSelect]);

  console.log(' ProjectGrid: Après filtrage/tri:', {
    originalCount: projects.length,
    filteredCount: filteredAndSortedProjects.length,
    filteredProjects: filteredAndSortedProjects
  });

  return (
    <main className="content">
      <div className="grid" aria-live="polite">
        {(!projects || projects.length === 0) ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="ri-folder-line"></i>
            </div>
            <h3 className="empty-title">Aucun projet créé pour l'instant</h3>
            <p className="empty-description">
              Commencez votre aventure créative en créant votre premier projet WebsiteMaker
            </p>
            <button 
              className="btn  create-first-project"
              onClick={() => document.querySelector('[data-create-button]')?.click()}
            >
              <i className="ri-add-line"></i>
              Créer mon premier projet
            </button>
          </div>
        ) : filteredAndSortedProjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="ri-search-line"></i>
            </div>
            <h3 className="empty-title">Aucun projet trouvé</h3>
            <p className="empty-description">
              Aucun projet ne correspond à vos critères de recherche. Modifiez vos filtres ou créez un nouveau projet.
            </p>
          </div>
        ) : (
          filteredAndSortedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              setSelectedProject={setSelectedProject}
              setInfoModalOpen={setInfoModalOpen}
              deleteProject={deleteProject}
              fetchProjects={fetchProjects}
              showToast={showToast}
            />
          ))
        )}
      </div>
    </main>
  );
};

export default ProjectGrid;