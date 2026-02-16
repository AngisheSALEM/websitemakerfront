import React from "react";

const ProjectInfoModal = ({ infoModalOpen, setInfoModalOpen, selectedProject }) => {
  if (!infoModalOpen || !selectedProject) return null;

  return (
    <div
      className="backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="infoTitle"
    >
      <div className="modal">
        <header>
          <h3>
            <i className="ri-information-line"></i> Informations du projet
          </h3>
          <button
            className="icon-btn"
            aria-label="Fermer"
            onClick={() => setInfoModalOpen(false)}
          >
            <i className="ri-close-line"></i>
          </button>
        </header>
        <div className="body">
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div>
              <strong>Nom du projet :</strong> {selectedProject.name}
            </div>
            <div>
              <strong>Description :</strong>{" "}
              {selectedProject.description || "Aucune"}
            </div>
            <div>
              <strong>Template :</strong>{" "}
              {selectedProject.databaseSchema?.name || selectedProject.template || "Aucun"}
            </div>
            <div>
              <strong>Status :</strong> {selectedProject.status}
            </div>
            <div>
              <strong>Date de création :</strong>{" "}
              {new Date(selectedProject.createdAt).toLocaleDateString()}
            </div>
            <div>
              <strong>Dernière modification :</strong>{" "}
              {new Date(selectedProject.updatedAt).toLocaleDateString()}
            </div>
            <div>
              <strong>Nombre de pages :</strong>{" "}
              {selectedProject.nbrPages || 1}
            </div>
            <div>
              <strong>Collaborateurs :</strong>{" "}
              {selectedProject.members && selectedProject.members.length > 0
                ? selectedProject.members.map(m => m.user?.name || m.user?.email || 'User').join(", ")
                : selectedProject.collaborators && selectedProject.collaborators.length > 0
                ? selectedProject.collaborators.join(", ")
                : "Aucun"}
            </div>
          </div>
        </div>
        <div className="footer">
          <button
            type="button"
            className="btn secondary"
            onClick={() => setInfoModalOpen(false)}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectInfoModal;