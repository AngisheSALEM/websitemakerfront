import React, { useState } from 'react';
import NotificationPanel from './NotificationPanel';
import useAdminNotifications from '../../../../hooks/admin/useAdminNotifications';

const Header = ({ navToggle, setNavToggle, currentPageTitle }) => {
  const [searchValue, setSearchValue] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Utiliser le hook pour le compteur de notifications
  const { unreadCount } = useAdminNotifications();

  const handleSearchFocus = () => {
    // Logique pour afficher les résultats de recherche
  };

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
  };

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  return (
    <>
      <header>
        <span>
          <label 
            htmlFor="nav-toggle" 
            className=" nav-toggle"
            onClick={() => setNavToggle(!navToggle)}
          >
            <i className="ri-menu-line"></i>
          </label>
          <span className=" nav-name-title">
            {currentPageTitle}
          </span>
        </span>
        
        <div className=" search-wrapper">
          <i className="ri-search-line"></i>
          <input 
            type="search" 
            placeholder="Rechercher ici" 
            id="searchBar"
            value={searchValue}
            onChange={handleSearchChange}
            onFocus={handleSearchFocus}
          />
        </div>
        
        <div className=" search-result-box-container">
          Resultats de la recherche :
        </div>
        
        <div className=" user-wrapper">
          <button 
            className=" icon-btn  notif" 
            id="notifBtn" 
            aria-haspopup="true" 
            aria-expanded={showNotifications} 
            aria-label="Notifications"
            onClick={toggleNotifications}
          >
            <i className="ri-notification-3-line"></i>
            {unreadCount > 0 && (
              <span className=" badge" id="notifBadge">{unreadCount}</span>
            )}
          </button>
          <div className=" user-profil-letters">
            GY
          </div>
        </div>
      </header>

      <NotificationPanel 
        isVisible={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
};

export default Header;
