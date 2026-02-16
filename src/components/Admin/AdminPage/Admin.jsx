import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../../hooks';
import useAdminData from '../../../hooks/admin/useAdminData';
import './Admin.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Users from './components/Users';
import Projects from './components/Projects';
import Hosting from './components/Hosting';
import Components from './components/Components';
import Feedback from './components/Feedback';
import Bannissement from './components/Bannissement';
import Loader from './components/Loader';
import MobileOverlay from './components/MobileOverlay';
import useMobileSwipe from './hooks/useMobileSwipe';

const Admin = () => {
  const location = useLocation();
  const { user } = useAuth();
  
  // 🚀 Hook centralisé pour toutes les données Admin
  const { data, loading, error, isInitialLoad, refresh, invalidateCache } = useAdminData();
  
  const [activeMenu, setActiveMenu] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [navToggle, setNavToggle] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showMobileOverlay, setShowMobileOverlay] = useState(false);

  const menuItems = [
    { name: 'Dashboard', icon: 'ri-dashboard-line' },
    { name: 'Utilisateurs', icon: 'ri-group-line' },
    { name: 'Projets', icon: 'ri-folder-3-line' },
    { name: 'Hebergements', icon: 'ri-upload-2-line' },
    { name: 'Composents', icon: 'ri-tools-line' },
    { name: 'Feedback', icon: 'ri-feedback-line' },
    { name: 'Bannissement', icon: 'ri-error-warning-line' }
  ];

  // Gestion du swipe mobile
  const handleSwipeRight = () => {
    if (isMobile && !navToggle) {
      setNavToggle(true);
      setShowMobileOverlay(true);
    }
  };

  const handleSwipeLeft = () => {
    if (isMobile && navToggle) {
      setNavToggle(false);
      setShowMobileOverlay(false);
    }
  };

  const swipeRef = useMobileSwipe(handleSwipeRight, handleSwipeLeft, 80);

  useEffect(() => {
    // Simuler le chargement de la page
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);


  useEffect(() => {
    // Détecter si on est sur mobile
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 480);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Gérer l'overlay mobile
    if (isMobile) {
      setShowMobileOverlay(navToggle);
    } else {
      setShowMobileOverlay(false);
    }
  }, [navToggle, isMobile]);

  const handleMenuClick = (index) => {
    setActiveMenu(index);
  };

  const handleCardClick = (menuIndex) => {
    setActiveMenu(menuIndex);
  };

  const handleMobileMenuClick = (index) => {
    setActiveMenu(index);
    // Fermer la sidebar sur mobile après sélection
    if (isMobile) {
      setNavToggle(false);
      setShowMobileOverlay(false);
    }
  };
  const handleOverlayClose = () => {
    setNavToggle(false);
    setShowMobileOverlay(false);
  };

  const renderActiveComponent = () => {
    switch (activeMenu) {
      case 0:
        return (
          <Dashboard 
            onCardClick={handleCardClick}
            statsData={data.stats}
            loading={loading.stats}
            refresh={() => refresh('stats')}
          />
        );
      case 1:
        return (
          <Users 
            usersData={data.users}
            loading={loading.users}
            refresh={() => refresh('users')}
            invalidateCache={() => invalidateCache('users')}
          />
        );
      case 2:
        return (
          <Projects 
            projectsData={data.projects}
            loading={loading.projects}
            refresh={() => refresh('projects')}
            invalidateCache={() => invalidateCache('projects')}
          />
        );
      case 3:
        return (
          <Hosting 
            hostingData={data.hosting}
            loading={loading.hosting}
            refresh={() => refresh('hosting')}
            invalidateCache={() => invalidateCache('hosting')}
          />
        );
      case 4:
        return (
          <Components 
            categoriesData={data.components.categories}
            componentsData={data.components.items}
            loading={loading.components}
            refresh={() => refresh('components')}
            invalidateCache={() => invalidateCache('components')}
          />
        );
      case 5:
        return (
          <Feedback 
            feedbackData={data.feedback}
            loading={loading.feedback}
            refresh={() => refresh('feedback')}
            invalidateCache={() => invalidateCache('feedback')}
          />
        );
      case 6:
        return (
          <Bannissement 
            bannedUsersData={data.bans}
            loading={loading.bans}
            refresh={() => refresh('bans')}
            invalidateCache={() => invalidateCache('bans')}
          />
        );
      default:
        return (
          <Dashboard 
            onCardClick={handleCardClick}
            statsData={data.stats}
            loading={loading.stats}
            refresh={() => refresh('stats')}
          />
        );
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  // 🚨 DIAGNOSTIC GLOBAL AVANT RENDU
  console.log('🚨 DIAGNOSTIC ADMIN GLOBAL:', {
    activeMenu,
    isLoading,
    navToggle,
    showMobileOverlay,
    windowSize: { width: window.innerWidth, height: window.innerHeight }
  });

  return (
    <div className=" container" ref={swipeRef}>
      <input 
        type="checkbox" 
        id="nav-toggle" 
        checked={navToggle}
        onChange={(e) => setNavToggle(e.target.checked)}
      />
      
      <Sidebar 
        menuItems={menuItems}
        activeMenu={activeMenu}
        onMenuClick={isMobile ? handleMobileMenuClick : handleMenuClick}
        className={navToggle && isMobile ? styles[' mobile-open'] : ''}
      />
      
      <MobileOverlay 
        isVisible={showMobileOverlay}
        onClose={handleOverlayClose}
      />
      
      <div style={{
        marginLeft: '290px',
        width: 'calc(100% - 290px)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <Header 
          navToggle={navToggle}
          setNavToggle={setNavToggle}
          currentPageTitle={menuItems[activeMenu].name}
        />
        
        <main className=" page-container">
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  );
};

export default Admin;