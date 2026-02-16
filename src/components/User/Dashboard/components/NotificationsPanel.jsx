import React, { useState } from "react";
import { useNotifications } from "../../../../hooks";
import { useCollaborators } from "../../../../hooks";

const NotificationsPanel = ({ notifMenuOpen, setNotifMenuOpen, showToast }) => {
  const {
    notifications,
    unreadCount = 0,
    markAsRead,
    deleteNotification,
    loading,
    error
  } = useNotifications();

  const { acceptRequest, rejectRequest } = useCollaborators();
  const [processingNotifications, setProcessingNotifications] = useState(new Set());

  console.log('NotificationsPanel: État:', {
    notifMenuOpen,
    notifications,
    notificationsLength: notifications?.length,
    unreadCount,
    loading,
    error
  });
  
  // Debug: Afficher la première notification pour voir sa structure
  if (notifications && notifications.length > 0) {
    console.log('NotificationsPanel: Première notification:', notifications[0]);
  }

  // Fonction pour supprimer une notification
  const handleDismiss = async (notificationId) => {
    try {
      await deleteNotification(notificationId);
      await markAsRead(notificationId);
    } catch (error) {
      console.error('Erreur suppression notification:', error);
    }
  };

  // Fonction pour accepter une demande de collaboration
  const handleAcceptCollaboratorRequest = async (notification) => {
    if (processingNotifications.has(notification.id)) return;
    
    setProcessingNotifications(prev => new Set(prev).add(notification.id));
    
    try {
      const requestId = notification.data?.requestId;
      if (!requestId) {
        throw new Error('ID de demande manquant');
      }

      await acceptRequest(requestId);
      await markAsRead(notification.id);
      
      if (showToast) {
        showToast('Demande acceptée ! Vous êtes maintenant collaborateurs', 'success');
      }
    } catch (error) {
      console.error('Erreur acceptation demande:', error);
      if (showToast) {
        showToast(error.message || 'Erreur lors de l\'acceptation', 'error');
      }
    } finally {
      setProcessingNotifications(prev => {
        const newSet = new Set(prev);
        newSet.delete(notification.id);
        return newSet;
      });
    }
  };

  // Fonction pour refuser une demande de collaboration
  const handleRejectCollaboratorRequest = async (notification) => {
    if (processingNotifications.has(notification.id)) return;
    
    setProcessingNotifications(prev => new Set(prev).add(notification.id));
    
    try {
      const requestId = notification.data?.requestId;
      if (!requestId) {
        throw new Error('ID de demande manquant');
      }

      await rejectRequest(requestId);
      await markAsRead(notification.id);
      
      if (showToast) {
        showToast('Demande refusée', 'info');
      }
    } catch (error) {
      console.error('Erreur refus demande:', error);
      if (showToast) {
        showToast(error.message || 'Erreur lors du refus', 'error');
      }
    } finally {
      setProcessingNotifications(prev => {
        const newSet = new Set(prev);
        newSet.delete(notification.id);
        return newSet;
      });
    }
  };

  // Formater le temps relatif
  const getRelativeTime = (dateString) => {
    if (!dateString) return 'Date inconnue';
    
    const date = new Date(dateString);
    
    // Vérifier si la date est valide
    if (isNaN(date.getTime())) {
      console.error('Date invalide:', dateString);
      return 'Date invalide';
    }
    
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'À l\'instant';
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `Il y a ${Math.floor(diffInSeconds / 86400)}j`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  if (!notifMenuOpen) {
    console.log('NotificationsPanel: Panel fermé, pas de rendu');
    return null;
  }

  return (
    <div className="notifications-panel  active">
      <div className="notifications-header">
        <h3 className="notifications-title">Notifications</h3>
        <button
          className="close"
          onClick={() => setNotifMenuOpen(false)}
        >
          &times;
        </button>
      </div>
      <div className="notifications-body">
        {loading ? (
          <div className="notification-item">
            <div className="notification-content">
              <div className="notification-text">
                <i className="ri-loader-4-line animate-spin"></i> Chargement...
              </div>
            </div>
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-item ${notification.read ? "" : "unread"}`}
            >
              <div className="notification-content">
                <div className="notification-text">
                  <strong>{notification.title}</strong>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.9em', opacity: 0.9 }}>
                    {notification.message}
                  </p>
                </div>
                <div className="notification-time">
                  {getRelativeTime(notification.createdAt)}
                </div>
              </div>
              <div className="notification-actions">
                <button
                  className="btn-icon"
                  onClick={() => handleDismiss(notification.id)}
                  title="Supprimer"
                >
                  <i className="ri-close-line"></i>
                </button>
                {(notification.type === "collaborator_request" || notification.type === "COLLABORATOR_REQUEST") && (
                  <>
                    <button
                      className="btn btn-outline"
                      style={{ padding: "5px 10px", fontSize: "0.8rem", marginRight: "5px" }}
                      onClick={() => handleRejectCollaboratorRequest(notification)}
                      disabled={processingNotifications.has(notification.id)}
                    >
                      <i className="ri-close-line"></i> Refuser
                    </button>
                    <button
                      className="btn btn-primary"
                      style={{ padding: "5px 10px", fontSize: "0.8rem" }}
                      onClick={() => handleAcceptCollaboratorRequest(notification)}
                      disabled={processingNotifications.has(notification.id)}
                    >
                      {processingNotifications.has(notification.id) ? (
                        <>
                          <i className="ri-loader-4-line animate-spin"></i> Traitement...
                        </>
                      ) : (
                        <>
                          <i className="ri-check-line"></i> Accepter
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="notification-item">
            <div className="notification-content">
              <div className="notification-text">
                <i className="ri-notification-off-line"></i> Aucune notification
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPanel;
