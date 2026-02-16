import React from 'react';
import useAdminNotifications from '../../../../hooks/admin/useAdminNotifications';

const NotificationPanel = ({ isVisible, onClose }) => {
  const { 
    notifications, 
    loading, 
    unreadCount,
    markAsRead,
    deleteNotification 
  } = useAdminNotifications();

  const handleNotificationClose = async (id) => {
    await deleteNotification(id);
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }
  };

  // Fonction pour afficher l'icône selon le type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'SUCCESS':
        return '✅';
      case 'WARNING':
        return '⚠️';
      case 'ERROR':
        return '❌';
      case 'INFO':
      default:
        return 'ℹ️';
    }
  };

  if (!isVisible) return null;

  return (
    <div className=" notifications-panel" id="notifMenu">
      <div className=" notifications-header">
        <h3 className=" notifications-title">
          Notifications {unreadCount > 0 && `(${unreadCount})`}
        </h3>
        <button className=" modal-close" onClick={onClose}>&times;</button>
      </div>
      <div className=" notifications-body">
        {loading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
            <i className="ri-loader-4-line" style={{ fontSize: '24px', animation: 'spin 1s linear infinite' }}></i>
            <p style={{ marginTop: '10px' }}>Chargement des notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>
            Aucune notification
          </div>
        ) : (
          notifications.map((notification) => (
            <div 
              key={notification.id} 
              className={` notification-item ${!notification.read ? ' unread' : ''}`}
              onClick={() => handleNotificationClick(notification)}
              style={{ cursor: 'pointer' }}
            >
              <div className=" notification-content">
                {notification.title && (
                  <div style={{ fontWeight: '600', marginBottom: '4px', fontSize: '0.9rem' }}>
                    {getNotificationIcon(notification.type)} {notification.title}
                  </div>
                )}
                <div className=" notification-text">
                  {notification.message}
                </div>
                <div className=" notification-time">{notification.time}</div>
              </div>
              <div className=" notification-actions">
                <button 
                  className=" btn-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNotificationClose(notification.id);
                  }}
                  title="Supprimer"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
