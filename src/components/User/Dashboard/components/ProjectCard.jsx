import React, { memo } from "react";

const ProjectCard = memo(({ project, setSelectedProject, setInfoModalOpen, deleteProject, fetchProjects, showToast }) => {
  console.log('🃏 ProjectCard: Rendu pour projet:', {
    projectId: project?.id,
    projectName: project?.name,
    projectStatus: project?.status,
    project: project
  });

  if (!project) {
    console.log('⚠️ ProjectCard: Projet null/undefined');
    return null;
  }

  if (!project.id) {
    console.log('⚠️ ProjectCard: Projet sans ID:', project);
  }

  return (
    <div className="project-card">
      <div className="project-header">
        <h4 className="project-title">{project.name}</h4>
        <span className="project-status">
          {project.status === "in-progress"
            ? "En cours"
            : project.status === "finished"
            ? "Terminé"
            : "Hébergé"}
        </span>
      </div>

      <p className="project-desc">
        {project.description
          ? project.description.substring(0, 100) +
            (project.description.length > 100 ? "..." : "")
          : "Aucune description"}
      </p>

      <div className="project-meta">
        <div className="meta-item">
          <i className="ri-calendar-line"></i>
          <span>{new Date(project.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="meta-item">
          <i className="ri-database-2-line"></i>
          <span>{(project.size || 0).toFixed(1)} Mo</span>
        </div>
        <div className="meta-item">
          <i className="ri-file-list-3-line"></i>
          <span>
            {project.nbrPages || project.pages || 1} page
            {(project.nbrPages || project.pages) > 1 ? "s" : ""}
          </span>
        </div>
        <div className="meta-item">
          <i className="ri-file-edit-line"></i>
          <span>
            {project.databaseSchema?.name || project.template
              ? (project.databaseSchema?.name || project.template)
              : "Aucun modèle"}
          </span>
        </div>
      </div>

      <div className="project-footer">
        <div className="project-collab">
          <span className="collab-count">
            {project.members && project.members.length > 0
              ? project.members.length + " collab."
              : project.collaborators && project.collaborators.length > 0
              ? project.collaborators.length + " collab."
              : "Aucun collab."}
          </span>
          {((project.members && project.members.length > 0) ||
            (project.collaborators && project.collaborators.length > 0)) && (
              <div className="collab-avatars">
                {(project.members || project.collaborators)
                  .slice(0, 3)
                  .map((member, index) => {
                    const user = member.user || member;
                    const name = user.name || user.email || 'User';
                    return (
                      <span
                        key={index}
                        className="collab-avatar"
                        title={name}
                      >
                        {name[0].toUpperCase()}
                      </span>
                    );
                  })}
                {(project.members || project.collaborators).length > 3 && (
                  <span className="collab-avatar">
                    +{(project.members || project.collaborators).length - 3}
                  </span>
                )}
              </div>
            )}
        </div>

        <div className="project-actions">
          <a
            className="btn  small  open"
            href={`/Canevas/${project.id}`}
          >
            <i className="ri-pencil-line"></i>
            Ouvrir
          </a>
          <button
            className="btn  small  info  info-btn"
            onClick={() => {
              setSelectedProject(project);
              setInfoModalOpen(true);
            }}
          >
            <i className="ri-information-line"></i> Info
          </button>
          <button
            className="btn  small  delete"
            onClick={async () => {
              if (window.confirm("Supprimer ce projet ?")) {
                try {
                  await deleteProject(project.id);
                  showToast("Projet supprimé", "info");
                  // Optionnel: rafraîchir la liste
                  fetchProjects();
                } catch (error) {
                  showToast("Erreur lors de la suppression", "error");
                }
              }
            }}
          >
            <i className="ri-delete-bin-line"></i>
          </button>
        </div>
      </div>
    </div>
  );
});

ProjectCard.displayName = 'ProjectCard';

export default ProjectCard;