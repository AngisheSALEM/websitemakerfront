import React from "react";

const TopBar = ({
  toggleSidebar,
  searchInput,
  setSearchInput,
  statusFilter,
  setStatusFilter,
  typeFilter,
  setTypeFilter,
  sortSelect,
  setSortSelect,
  setCreateModalOpen,
  notifMenuOpen,
  setNotifMenuOpen,
  notifications
}) => {
  return (
    <header className="topbar">
      <div className="left-tools">
        <button
          className="hamburger"
          aria-label="Ouvrir/fermer le menu"
          onClick={toggleSidebar}
        >
          <i className="ri-menu-line"></i>
        </button>
        <div className="searchbar" role="search">
          <i className="ri-search-2-line" aria-hidden="true"></i>
          <input
            type="search"
            placeholder="Rechercher..."
            aria-label="Rechercher par nom de projet"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="filters">
          <div className="select">
            <i className="ri-filter-3-line" aria-hidden="true"></i>
            <select
              aria-label="Filtrer par statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Statuts</option>
              <option value="in-progress">En cours</option>
              <option value="finished">Terminé</option>
              <option value="hosted">Hébergé</option>
            </select>
          </div>
          <div className="select">
            <i className="ri-stack-line" aria-hidden="true"></i>
            <select
              aria-label="Filtrer par type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">Types</option>
              <option value="portfolio">Portfolio</option>
              <option value="blog">Blog</option>
              <option value="ecommerce">E‑commerce</option>
              <option value="landing">Landing</option>
            </select>
          </div>
          <div className="select">
            <i className="ri-sort-desc"></i>
            <select
              aria-label="Trier"
              value={sortSelect}
              onChange={(e) => setSortSelect(e.target.value)}
            >
              <option value="date_desc">Date (récent)</option>
              <option value="date_asc">Date (ancien)</option>
              <option value="name_asc">Nom (A→Z)</option>
              <option value="size_desc">Taille (desc.)</option>
            </select>
          </div>
        </div>
      </div>
      <div className="actions">
        <button className="create-projet-button" onClick={() => setCreateModalOpen(true)}>
          <i className="ri-add-line" aria-hidden="true"></i>
          <span>Nouveau projet</span>
        </button>
        <button className="icon-btn">
          <a href="../history/history.html">
            <i className="ri-history-line"></i>
          </a>
        </button>
        <button
          className="icon-btn notif"
          aria-haspopup="true"
          aria-expanded={notifMenuOpen}
          aria-label="Notifications"
          onClick={() => setNotifMenuOpen(!notifMenuOpen)}
        >
          <i className="ri-notification-3-line"></i>
          <span className="badge" hidden={notifications.length === 0}>
            {notifications.length}
          </span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;
