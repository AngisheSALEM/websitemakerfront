import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useProjects, useCollaborators, useNotifications } from "../../../hooks";
import './Dashboard.css';
import {
  PageLoader,
  Sidebar,
  TopBar,
  ProjectGrid,
  NotificationsPanel,
  CreateProjectModal,
  ProjectInfoModal,
  CollaboratorModals,
} from "./components";
import DashboardChatbot from "./components/DashboardChatbot";

const Dashboard = () => {
  console.log('Dashboard: Composant rendu');
  
  // États pour l'interface
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [collabProfileModalOpen, setCollabProfileModalOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [collabListOpen, setCollabListOpen] = useState(false);
  const [inviteCollabPropsOpen, setInviteCollabPropsOpen] = useState(false);
  const [pageLoaderVisible, setPageLoaderVisible] = useState(true);
  const [chatbotOpen, setChatbotOpen] = useState(false);

  // États pour les données API
  const {
    projects,
    loading,
    createProject,
    deleteProject,
    fetchProjects
  } = useProjects();
  
  console.log('Dashboard: État des projets:', {
    projects: projects,
    projectsLength: projects?.length,
    loading,
    projectsType: typeof projects,
    isArray: Array.isArray(projects)
  });

  const {
    notifications,
    unreadCount,
    markAsRead,
    deleteNotification,
    loading: notificationsLoading
  } = useNotifications();
  
  console.log('Dashboard: État des notifications:', {
    notifications: notifications,
    notificationsLength: notifications?.length,
    unreadCount,
    notificationsLoading
  });

  const {
    collaborators,
    loading: collaboratorsLoading,
    addCollaborator,
    removeCollaborator
  } = useCollaborators();

  // États pour l'interface utilisateur (gardés locaux)
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentCollabName, setCurrentCollabName] = useState(null);
  const [selectedCollaborators, setSelectedCollaborators] = useState([]);

  // États pour les filtres et recherche
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortSelect, setSortSelect] = useState("date_desc");

  // États pour les formulaires
  const [createFormData, setCreateFormData] = useState({
    name: "",
    template: "blank",
    description: "",
    sections: 3,
    pages: 1,
    collaborators: "",
  });
  const [inviteEmail, setInviteEmail] = useState("");

  // Collaborateurs disponibles par défaut
  

  // Effet pour le loader de page
  useEffect(() => {
    console.log('Dashboard: Démarrage du timer de loader');
    const timer = setTimeout(() => {
      console.log('Dashboard: Masquage du loader');
      setPageLoaderVisible(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // Les collaborateurs sont chargés directement dans CreateProjectModal via useCollaborators

  // Fonctions utilitaires mémorisées pour éviter les re-rendus
  const showToast = useCallback((message, type = "success") => {
    console.log(`Toast: ${message} (${type})`);
  }, []);

  const formatSize = useCallback((sizeMB) => {
    return sizeMB >= 1024
      ? `${(sizeMB / 1024).toFixed(2)} Go`
      : `${sizeMB.toFixed(2)} Mo`;
  }, []);

  const generateId = useCallback(() => {
    return Math.random().toString(36).substr(2, 9);
  }, []);

  
  // Navigation dans la sidebar mémorisée
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  // Navigation dans la sidebar
  const handleNavClick = (filter) => {
    setStatusFilter(filter === "all" ? "all" : filter);
    if (window.innerWidth <= 640) {
      setSidebarOpen(false);
    }
  };

  // Gestion du profil collaborateur
  const showCollabProfile = (collabName) => {
    setCurrentCollabName(collabName);
    setCollabProfileModalOpen(true);
  };


  console.log('Dashboard: Rendu avec états:', {
    pageLoaderVisible,
    sidebarOpen,
    projectsCount: projects?.length || 0,
    notificationsCount: notifications?.length || 0,
    loading,
    notificationsLoading
  });
  
  return (
    <div className="app" style={{ isolation: 'isolate' }}>
      {/* Page Loader */}
      <PageLoader visible={pageLoaderVisible} />

      {/* Sidebar */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        closeSidebar={closeSidebar}
        statusFilter={statusFilter}
        handleNavClick={handleNavClick}
        setCreateModalOpen={setCreateModalOpen}
        collabListOpen={collabListOpen}
        setCollabListOpen={setCollabListOpen}
        collaborators={collaborators}
        showCollabProfile={showCollabProfile}
        setSettingsModalOpen={setSettingsModalOpen}
        projects={projects}
        formatSize={formatSize}
      />

      {/* Main Content */}
      <div className="main">
        {/* Top Bar */}
        <TopBar
          toggleSidebar={toggleSidebar}
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          sortSelect={sortSelect}
          setSortSelect={setSortSelect}
          setCreateModalOpen={setCreateModalOpen}
          notifMenuOpen={notifMenuOpen}
          setNotifMenuOpen={setNotifMenuOpen}
          notifications={notifications}
        />

        {/* Project Grid */}
      

        {/* Project Grid */}
        <ProjectGrid
          projects={projects || []}
          searchInput={searchInput}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
          sortSelect={sortSelect}
          setSelectedProject={setSelectedProject}
          setInfoModalOpen={setInfoModalOpen}
          deleteProject={deleteProject}
          fetchProjects={fetchProjects}
          showToast={showToast}
        />
      </div>

      {/* Modals */}
      <CreateProjectModal
        createModalOpen={createModalOpen}
        setCreateModalOpen={setCreateModalOpen}
        createFormData={createFormData}
        setCreateFormData={setCreateFormData}
        selectedCollaborators={selectedCollaborators}
        setSelectedCollaborators={setSelectedCollaborators}
        inviteCollabPropsOpen={inviteCollabPropsOpen}
        setInviteCollabPropsOpen={setInviteCollabPropsOpen}
        projects={projects}
        createProject={createProject}
        fetchProjects={fetchProjects}
        generateId={generateId}
        showToast={showToast}
      />
      

      <ProjectInfoModal
        infoModalOpen={infoModalOpen}
        setInfoModalOpen={setInfoModalOpen}
        selectedProject={selectedProject}
      />

      <NotificationsPanel
        notifMenuOpen={notifMenuOpen}
        setNotifMenuOpen={setNotifMenuOpen}
        showToast={showToast}
      />

      <CollaboratorModals
        settingsModalOpen={settingsModalOpen}
        setSettingsModalOpen={setSettingsModalOpen}
        linkModalOpen={linkModalOpen}
        setLinkModalOpen={setLinkModalOpen}
        resultModalOpen={resultModalOpen}
        setResultModalOpen={setResultModalOpen}
        collabProfileModalOpen={collabProfileModalOpen}
        setCollabProfileModalOpen={setCollabProfileModalOpen}
        currentCollabName={currentCollabName}
        inviteEmail={inviteEmail}
        setInviteEmail={setInviteEmail}
        showToast={showToast}
        projects={projects}
        fetchProjects={fetchProjects}
      />

      {/* ================ Toaster ================= */}
      <div id="toasts" aria-live="polite" aria-atomic="true"></div>

      {/* ================ Chatbot ================= */}
      <DashboardChatbot 
        isOpen={chatbotOpen}
        toggleChatbot={() => setChatbotOpen(!chatbotOpen)}
        showToast={showToast}
      />

      {/* Bouton flottant pour ouvrir le chatbot */}
      {!chatbotOpen && (
        <button 
          className="chatbot-fab"
          onClick={() => setChatbotOpen(true)}
          title="Besoin d'aide ?"
          aria-label="Ouvrir l'assistant"
        >
          <i className="ri-customer-service-2-line"></i>
        </button>
      )}
    </div>
  );
};

export default Dashboard;
