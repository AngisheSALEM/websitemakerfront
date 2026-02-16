import React, { useState, useEffect } from 'react';
import { useCollaborators } from '../../../../hooks';

const CollaboratorRequestsPanel = ({ showToast }) => {
  const { fetchReceivedRequests, acceptRequest, rejectRequest, loading } = useCollaborators();
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    setLoadingRequests(true);
    try {
      const data = await fetchReceivedRequests('PENDING');
      setRequests(data);
    } catch (error) {
      console.error('Erreur chargement demandes:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await acceptRequest(requestId);
      showToast('Demande acceptée ! Vous êtes maintenant collaborateurs', 'success');
      // Retirer de la liste
      setRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (error) {
      showToast(error.message || 'Erreur lors de l\'acceptation', 'error');
    }
  };

  const handleReject = async (requestId) => {
    try {
      await rejectRequest(requestId);
      showToast('Demande refusée', 'info');
      // Retirer de la liste
      setRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (error) {
      showToast(error.message || 'Erreur lors du refus', 'error');
    }
  };

  if (loadingRequests) {
    return (
      <div className="collaborator-requests-panel">
        <h3>Demandes de collaboration</h3>
        <div className="loading-state">
          <i className="ri-loader-4-line animate-spin"></i>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  if (requests.length === 0) {
    return (
      <div className="collaborator-requests-panel">
        <h3>Demandes de collaboration</h3>
        <div className="empty-state">
          <i className="ri-user-add-line"></i>
          <p>Aucune demande en attente</p>
        </div>
      </div>
    );
  }

  return (
    <div className="collaborator-requests-panel">
      <h3>
        <i className="ri-user-add-line"></i>
        Demandes de collaboration ({requests.length})
      </h3>
      
      <div className="requests-list">
        {requests.map((request) => (
          <div key={request.id} className="request-card">
            <div className="request-header">
              <div className="sender-info">
                <div className="avatar">
                  {request.sender.avatar ? (
                    <img src={request.sender.avatar} alt={request.sender.fullName} />
                  ) : (
                    <span>{request.sender.fullName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                <div className="sender-details">
                  <strong>{request.sender.fullName}</strong>
                  <small>{request.sender.email}</small>
                </div>
              </div>
              <small className="request-date">
                {new Date(request.createdAt).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </small>
            </div>

            {request.message && (
              <div className="request-message">
                <p>"{request.message}"</p>
              </div>
            )}

            <div className="request-actions">
              <button
                className="btn secondary"
                onClick={() => handleReject(request.id)}
                disabled={loading}
              >
                <i className="ri-close-line"></i>
                Refuser
              </button>
              <button
                className="btn primary"
                onClick={() => handleAccept(request.id)}
                disabled={loading}
              >
                <i className="ri-check-line"></i>
                Accepter
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CollaboratorRequestsPanel;
