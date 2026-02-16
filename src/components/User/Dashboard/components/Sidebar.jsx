import React from "react";
import { useAuth } from "../../../../hooks";
import { useNavigate } from "react-router-dom";

const Sidebar = ({
  sidebarOpen,
  closeSidebar,
  statusFilter,
  handleNavClick,
  setCreateModalOpen,
  collabListOpen,
  setCollabListOpen,
  collaborators,
  showCollabProfile,
  setSettingsModalOpen,
  projects,
  formatSize
}) => {
  // ✅ Récupérer l'utilisateur authentifié
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  // ✅ Fonction de déconnexion
  const handleLogout = async () => {
    try {
      console.log('🔓 Déconnexion en cours...');
      await logout(); // Appelle l'API de déconnexion
      console.log('✅ Déconnexion réussie');
      navigate('/auth'); // Redirige vers la page d'authentification
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on redirige vers auth
      navigate('/auth');
    }
  };
  
  // ✅ Générer les initiales depuis le nom ou l'email
  const getInitials = (name, email) => {
    if (name) {
      const parts = name.split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
    }
    if (email) {
      return email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const userName = user?.name || user?.email?.split('@')[0] || "Utilisateur";
  const userInitials = getInitials(user?.name, user?.email);

  return (
    <aside
      className={` sidebar ${sidebarOpen ? "open" : ""}`}
      id="sidebar"
      aria-label="Menu latéral"
    >
      <div className="brand" aria-label="WebsiteMaker">
        <div className="">
          <i className="ri-code-s-slash-line" aria-hidden="true"></i>
          <span>WebsiteMaker</span>
        </div>
        <div className="close-sidebar">
          <button
            className="icon-btn"
            aria-label="Fermer"
            onClick={closeSidebar}
          >
            <i className="ri-close-line"></i>
          </button>
        </div>
      </div>

      <div 
        className="profile" 
        aria-label="Profil"
        onClick={() => navigate('/settings')}
        style={{ cursor: 'pointer' }}
        title="Accéder aux paramètres"
      >
        <div className="avatar" aria-hidden="true" title={userName}>
          {userInitials}
        </div>
        <div className="">
          <div className="name">{userName}</div>
        </div>
      </div>

      <nav>
        <div className="section-title">Navigation</div>
        <ul className="nav-list">
          <li
            className={` nav-item ${statusFilter === "all" ? "active" : ""}`}
          >
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("all");
              }}
            >
              <i className="ri-layout-grid-line"></i> Tous
            </a>
          </li>
          <li
            className={` nav-item ${
              statusFilter === "hosted" ? "active" : ""
            }`}
          >
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("hosted");
              }}
            >
              <i className="ri-earth-line"></i> Hébergés
            </a>
          </li>
          <li
            className={` nav-item ${
              statusFilter === "finished" ? "active" : ""
            }`}
          >
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("finished");
              }}
            >
              <i className="ri-checkbox-circle-line"></i> Finis
            </a>
          </li>
          <li
            className={` nav-item ${
              statusFilter === "in-progress" ? "active" : ""
            }`}
          >
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("in-progress");
              }}
            >
              <i className="ri-pencil-line"></i> En cours
            </a>
          </li>
          <li className="nav-item">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCreateModalOpen(true);
              }}
            >
              <i className="ri-add-circle-line"></i> Nouveau projet
            </a>
          </li>
        </ul>

        <div className="collabs-wrapper">
          <div className="collabs-title">
            <div className="section-title">Collaborateurs</div>
            <i
              className="ri-arrow-down-s-line"
              style={{
                transform: collabListOpen ? "rotate(180deg)" : "rotate(0deg)",
              }}
              title="ouvrir/fermer la liste"
              onClick={() => setCollabListOpen(!collabListOpen)}
            ></i>
          </div>
          <div className={` collabs-list ${collabListOpen ? "opened" : ""}`}>
            <ul>
              {collaborators.map((collab, index) => (
                <li
                  key={index}
                  className="collab-name"
                  onClick={() => showCollabProfile(collab.fullName)}
                >
                  <i className="ri-group-line"></i>
                  {collab.fullName}
                </li>
              ))}
              <li
                className="collab-name"
                onClick={() => setSettingsModalOpen(true)}
              >
                <i className="ri-add-fill"></i>Ajouter
              </li>
            </ul>
          </div>
        </div>

        <div className="section-title">Statistiques</div>
        <div className="mini-stats" aria-live="polite">
          <div className="row">
            <div className="stat">
              <div className="label">Créés</div>
              <div className="kpi">{projects.length}</div>
            </div>
            <div className="stat">
              <div className="label">Exportés</div>
              <div className="kpi">
                {projects.filter((p) => p.status === "finished").length}
              </div>
            </div>
            <div className="stat">
              <div className="label">Hébergés</div>
              <div className="kpi">
                {projects.filter((p) => p.hosted).length}
              </div>
            </div>
            <div className="stat">
              <div className="label">Trafic (mois)</div>
              <div className="kpi">{Math.floor(Math.random() * 1000)}</div>
            </div>
          </div>
          <div className="storage">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <small>Stockage</small>
              <small>
                {formatSize(projects.reduce((sum, p) => sum + p.size, 0))} /{" "}
                {formatSize(1024)}
              </small>
            </div>
            <div
              className="progress-wrap"
              aria-label="Utilisation du stockage"
              aria-valuemin="0"
              aria-valuemax="100"
              role="progressbar"
            >
              <div
                className="progress"
                style={{
                  width: `${
                    (projects.reduce((sum, p) => sum + p.size, 0) / 1024) *
                    100
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        <div className="section-title">Projets hébergés</div>
        <div className="hosted-list" aria-live="polite">
          {projects
            .filter((p) => p.hosted)
            .map((p) => (
              <div key={p.id} className="hosted-project">
                {p.name}
              </div>
            ))}
        </div>
      </nav>

      <div className="logout">
        <button className="btn-outline" onClick={handleLogout}>
          <i className="ri-logout-box-r-line" aria-hidden="true"></i>
          Déconnexion
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
