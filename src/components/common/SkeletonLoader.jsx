import React from 'react';
import './SkeletonLoader.css';

/**
 * Skeleton Loader professionnel
 * Remplace les spinners par des animations de chargement modernes
 */
const SkeletonLoader = ({ 
  type = 'dashboard', 
  message = 'Chargement...',
  fullScreen = true 
}) => {
  const renderDashboardSkeleton = () => (
    <div className="skeleton-content">
      {/* Header skeleton */} 
      <div className="skeleton-header">
        <div className="skeleton-avatar"></div>
        <div className="skeleton-header-text">
          <div className="skeleton-line skeleton-line-title"></div>
          <div className="skeleton-line skeleton-line-subtitle"></div>
        </div>
      </div>

      {/* Stats cards skeleton */}
      <div className="skeleton-stats">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-line skeleton-line-short"></div>
            <div className="skeleton-line skeleton-line-number"></div>
          </div>
        ))}
      </div>

      {/* Projects grid skeleton */}
      <div className="skeleton-projects">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="skeleton-project-card">
            <div className="skeleton-thumbnail"></div>
            <div className="skeleton-project-info">
              <div className="skeleton-line skeleton-line-medium"></div>
              <div className="skeleton-line skeleton-line-long"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCanvasSkeleton = () => (
    <div className="skeleton-content">
      {/* Toolbar skeleton */}
      <div className="skeleton-toolbar">
        <div className="skeleton-line skeleton-line-short"></div>
        <div className="skeleton-toolbar-buttons">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-button"></div>
          ))}
        </div>
      </div>

      {/* Canvas area skeleton */}
      <div className="skeleton-canvas-area">
        <div className="skeleton-sidebar-left">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton-tool-item"></div>
          ))}
        </div>
        
        <div className="skeleton-canvas-center">
          <div className="skeleton-canvas-placeholder">
            <div className="skeleton-pulse-icon">
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>

        <div className="skeleton-sidebar-right">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-property-item"></div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAdminSkeleton = () => (
    <div className="skeleton-content">
      {/* Admin header */}
      <div className="skeleton-admin-header">
        <div className="skeleton-line skeleton-line-title"></div>
        <div className="skeleton-button"></div>
      </div>

      {/* Admin table skeleton */}
      <div className="skeleton-table">
        <div className="skeleton-table-header">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton-line skeleton-line-short"></div>
          ))}
        </div>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="skeleton-table-row">
            {[1, 2, 3, 4, 5].map((j) => (
              <div key={j} className="skeleton-line skeleton-line-medium"></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const renderSimpleSkeleton = () => (
    <div className="skeleton-content skeleton-simple">
      <div className="skeleton-pulse-icon">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
          <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="skeleton-message">{message}</div>
      <div className="skeleton-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (type) {
      case 'dashboard':
        return renderDashboardSkeleton();
      case 'canvas':
        return renderCanvasSkeleton();
      case 'admin':
        return renderAdminSkeleton();
      case 'simple':
      default:
        return renderSimpleSkeleton();
    }
  };

  return (
    <div className={`skeleton-loader ${fullScreen ? 'skeleton-fullscreen' : ''}`}>
      {renderContent()}
    </div>
  );
};

export default SkeletonLoader;
