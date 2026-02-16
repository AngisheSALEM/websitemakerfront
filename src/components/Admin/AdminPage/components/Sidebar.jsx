import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../../hooks';

const Sidebar = ({ menuItems, activeMenu, onMenuClick, className = '' }) => {
  const { logout } = useAuth();
  
  return (
    <div className={` sidebar ${className}`}>
      <div className=" sidebar-brand">
        <h2>
          <i className="ri-code-s-slash-line"></i><span>Admin</span>
        </h2>
      </div>
      <div className=" sidebar-menu">
        <div className=" side-menu-high">
          <ul>
            {menuItems.map((item, index) => (
              <li key={index}>
                <a 
                  href="#" 
                  className={` optional-menu ${activeMenu === index ? ' active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onMenuClick(index);
                  }}
                >
                  <i className={item.icon}></i>
                  <span>{item.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className=" side-menu-low">
          <ul>
            <li>
              <Link to="/admin/settings">
                <div>
                  <i className="ri-settings-4-line"></i>
                  <span>Paramètres</span>
                </div>
                <i className="ri-arrow-right-s-line"></i>
              </Link>
            </li>
            <li>
              <a 
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                }}
              >
                <div>
                  <i className="ri-logout-box-r-line"></i>
                  <span>Déconnexion</span>
                </div>
                <i className="ri-arrow-right-s-line"></i>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
