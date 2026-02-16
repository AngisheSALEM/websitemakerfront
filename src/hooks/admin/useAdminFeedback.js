// hooks/admin/useAdminFeedback.js
import { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const useAdminFeedback = () => {
  const [feedbackData, setFeedbackData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_URL}/feedback`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des feedbacks');
      }

      const data = await response.json();
      
      // Formater les données depuis la nouvelle API
      const formattedFeedback = (data.feedbacks || []).map(feedback => ({
        id: feedback.id,
        user: feedback.user?.name || 'Utilisateur anonyme',
        email: feedback.user?.email || '',
        subject: 'Feedback utilisateur',
        message: feedback.message,
        date: feedback.createdAt,
        status: feedback.status === 'PENDING' ? 'unread' : 'read',
        priority: feedback.status === 'RESOLVED' ? 'low' : 'normal',
        isRead: feedback.status !== 'PENDING',
        isImportant: false,
        userId: feedback.userId
      }));

      setFeedbackData(formattedFeedback);
    } catch (err) {
      console.error('Erreur useAdminFeedback:', err);
      setError(err.message);
      setFeedbackData([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (feedbackId) => {
    try {
      const response = await fetch(`${API_URL}/feedback/${feedbackId}/status`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'READ' })
      });

      if (!response.ok) {
        throw new Error('Erreur lors du marquage comme lu');
      }

      // Mettre à jour localement
      setFeedbackData(prev => prev.map(feedback => 
        feedback.id === feedbackId 
          ? { ...feedback, status: 'read', isRead: true }
          : feedback
      ));

      return true;
    } catch (err) {
      console.error('Erreur mark as read:', err);
      setError(err.message);
      return false;
    }
  };

  const markAsImportant = async (feedbackId) => {
    try {
      const response = await fetch(`${API_URL}/feedback/${feedbackId}/status`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'RESOLVED' })
      });

      if (!response.ok) {
        throw new Error('Erreur lors du marquage comme résolu');
      }

      // Mettre à jour localement
      setFeedbackData(prev => prev.map(feedback => 
        feedback.id === feedbackId 
          ? { ...feedback, priority: 'high', isImportant: true }
          : feedback
      ));

      return true;
    } catch (err) {
      console.error('Erreur mark as important:', err);
      setError(err.message);
      return false;
    }
  };

  const deleteFeedback = async (feedbackId) => {
    try {
      const response = await fetch(`${API_URL}/feedback/${feedbackId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du feedback');
      }

      // Mettre à jour localement
      setFeedbackData(prev => prev.filter(feedback => feedback.id !== feedbackId));

      return true;
    } catch (err) {
      console.error('Erreur delete feedback:', err);
      setError(err.message);
      return false;
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const refreshFeedback = () => {
    fetchFeedback();
  };

  return {
    feedbackData,
    loading,
    error,
    refreshFeedback,
    markAsRead,
    markAsImportant,
    deleteFeedback
  };
};

export default useAdminFeedback;
