import React, { useState } from 'react';
import { useAdminFeedback } from '../../../../hooks';
import SkeletonLoader from '../../../common/SkeletonLoader';

const Feedback = () => {
  const [filter, setFilter] = useState('all');

  const { 
    feedbackData, 
    loading, 
    error, 
    refreshFeedback, 
    markAsRead, 
    markAsImportant, 
    deleteFeedback 
  } = useAdminFeedback();

  // 💬 Logs Feedback
  console.log('💬 Feedback: Données reçues:', { 
    feedbackData: feedbackData?.length, 
    loading,
    error
  });
  console.log('💬 Feedback: Messages complets:', feedbackData);

  const [selectedMessage, setSelectedMessage] = useState(null);

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  const handleMarkAsRead = async (id) => {
    await markAsRead(id);
  };

  const handleMarkAsImportant = async (id) => {
    await markAsImportant(id);
  };

  const handleDeleteFeedback = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce feedback ?')) {
      await deleteFeedback(id);
    }
  };

  const filteredFeedback = feedbackData.filter(feedback => {
    switch (filter) {
      case 'unread':
        return feedback.status === 'unread';
      case 'read':
        return feedback.status === 'read';
      case 'important':
        return feedback.priority === 'high';
      default:
        return true;
    }
  });

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high':
        return 'priority-high';
      case 'low':
        return 'priority-low';
      default:
        return 'priority-normal';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return 'ri-error-warning-line';
      case 'low':
        return 'ri-information-line';
      default:
        return 'ri-message-3-line';
    }
  };

  if (loading) {
    return <SkeletonLoader type="admin" message="Chargement des feedbacks..." fullScreen={false} />;
  }

  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <p>Erreur lors du chargement des feedbacks: {error}</p>
        <button onClick={refreshFeedback} style={{ marginTop: '10px', padding: '10px 20px' }}>
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <section className="feedback-section">
      <div className="feedback-header">
        <h2>Feedback des utilisateurs</h2>
        <div className="feedback-filters">
          <select 
            id="feedback-filter" 
            className="filter-select"
            value={filter}
            onChange={handleFilterChange}
          >
            <option value="all">Tous les messages</option>
            <option value="unread">Non lus</option>
            <option value="read">Lus</option>
            <option value="important">Importants</option>
          </select>
        </div>
      </div>

      <div className="feedback-list">
        {filteredFeedback && filteredFeedback.length > 0 ? (
          filteredFeedback.map((feedback) => (
            <div 
              key={feedback.id} 
              className={`feedback-item ${feedback.status === 'unread' ? 'unread' : ''} ${getPriorityClass(feedback.priority)}`}
            >
              <div className="feedback-header-item">
                <div className="feedback-user">
                  <div className="user-avatar">
                    {feedback.user.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="user-info">
                    <h4>{feedback.user}</h4>
                    <span className="user-email">{feedback.email}</span>
                  </div>
                </div>
                <div className="feedback-meta">
                  <span className="feedback-date">
                    {new Date(feedback.date).toLocaleDateString('fr-FR')}
                  </span>
                  <i className={`priority-icon ${getPriorityIcon(feedback.priority)}`}></i>
                </div>
              </div>
              
              <div className="feedback-content">
                <h3 className="feedback-subject">{feedback.subject}</h3>
                <p className="feedback-message">{feedback.message}</p>
              </div>
              
              <div className="feedback-actions">
                {feedback.status === 'unread' && (
                  <button 
                    className="btn btn-outline"
                    onClick={() => handleMarkAsRead(feedback.id)}
                  >
                    <i className="ri-check-line"></i> Marquer comme lu
                  </button>
                )}
                <button 
                  className="btn btn-outline"
                  onClick={() => handleMarkAsImportant(feedback.id)}
                >
                  <i className="ri-star-line"></i> Important
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => handleDeleteFeedback(feedback.id)}
                >
                  <i className="ri-delete-bin-line"></i> Supprimer
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-feedback">
            <i className="ri-message-3-line"></i>
            <p>Aucun feedback trouvé pour ce filtre.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Feedback;
