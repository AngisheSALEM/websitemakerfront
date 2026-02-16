import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks';
import SettingsPage from './Settings';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SettingsWrapper() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [collaboratorsCount, setCollaboratorsCount] = useState(0);
  const [loadingCollabs, setLoadingCollabs] = useState(true);

  // Récupérer le nombre de collaborateurs depuis la DB
  useEffect(() => {
    const fetchCollaborators = async () => {
      if (!user?.id) return;
      
      try {
        setLoadingCollabs(true);
        const response = await axios.get(`${API_URL}/collaborators?userId=${user.id}`, {
          withCredentials: true
        });
        
        if (response.data?.collaborators) {
          // Compter les collaborateurs uniques (enlever les doublons)
          const uniqueCollaborators = new Set();
          response.data.collaborators.forEach(collab => {
            if (collab.userId !== user.id) {
              uniqueCollaborators.add(collab.userId);
            }
          });
          setCollaboratorsCount(uniqueCollaborators.size);
        }
      } catch (error) {
        console.error('❌ Erreur lors de la récupération des collaborateurs:', error);
        setCollaboratorsCount(0);
      } finally {
        setLoadingCollabs(false);
      }
    };

    fetchCollaborators();
  }, [user?.id]);

  // Formater la date de création
  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Extraire prénom et nom depuis le nom complet
  const getFirstName = () => {
    if (!user?.name) return '';
    const parts = user.name.split(' ');
    return parts[0] || '';
  };

  const getLastName = () => {
    if (!user?.name) return '';
    const parts = user.name.split(' ');
    return parts.slice(1).join(' ') || '';
  };

  if (loading || loadingCollabs) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: 'var(--bg)'
      }}>
        <div style={{ color: 'var(--text)' }}>Chargement...</div>
      </div>
    );
  }

  // Préparer les données utilisateur pour Settings
  const userData = {
    firstName: getFirstName(),
    lastName: getLastName(),
    email: user?.email || '',
    status: user?.role === 'admin' ? 'Administrateur' : 'Utilisateur',
    createdAt: formatDate(user?.createdAt),
    collaborators: collaboratorsCount
  };

  return (
    <SettingsPage 
      user={userData}
      onBack={() => navigate('/dashboard')}
    />
  );
}
