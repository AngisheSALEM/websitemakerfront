import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../hooks';
import { useInvitations } from '../../hooks/useInvitations';
import SkeletonLoader from '../../components/common/SkeletonLoader';

const InvitePage = () => {
  const router = useRouter();
  const { token } = router.query;
  const { user, isAuthenticated, login } = useAuth();
  const { acceptInvitation, loading } = useInvitations();
  
  const [invitationData, setInvitationData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, success, error, expired, invalid
  const [errorMessage, setErrorMessage] = useState('');

  // Vérifier et traiter l'invitation
  useEffect(() => {
    if (token && typeof token === 'string') {
      handleInvitation(token);
    }
  }, [token, isAuthenticated]);

  const handleInvitation = async (inviteToken) => {
    try {
      setStatus('loading');
      
      // Si l'utilisateur n'est pas connecté, on stocke le token et on redirige vers la connexion
      if (!isAuthenticated) {
        localStorage.setItem('pendingInvitation', inviteToken);
        router.push(`/auth/login?redirect=/invite/${inviteToken}`);
        return;
      }

      // Accepter l'invitation
      const result = await acceptInvitation(inviteToken);
      
      setInvitationData(result);
      setStatus('success');
      
      // Redirection automatique vers le projet après 2 secondes
      setTimeout(() => {
        if (result.projectId) {
          router.push(`/project/${result.projectId}`);
        } else {
          router.push('/dashboard');
        }
      }, 2000);
      
    } catch (error) {
      console.error('Erreur acceptation invitation:', error);
      
      if (error.message.includes('expired')) {
        setStatus('expired');
      } else if (error.message.includes('invalid') || error.message.includes('not found')) {
        setStatus('invalid');
      } else {
        setStatus('error');
        setErrorMessage(error.message);
      }
    }
  };

  // Traiter les invitations en attente après connexion
  useEffect(() => {
    const pendingToken = localStorage.getItem('pendingInvitation');
    if (pendingToken && isAuthenticated) {
      localStorage.removeItem('pendingInvitation');
      handleInvitation(pendingToken);
    }
  }, [isAuthenticated]);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return <SkeletonLoader type="simple" message="Traitement de l'invitation..." fullScreen={true} />;

      case 'success':
        return (
          <div className="invite-status success">
            <div className="status-icon">
              <i className="ri-check-circle-line"></i>
            </div>
            <h2>🎉 Invitation acceptée !</h2>
            <div className="invitation-details">
              <p>Félicitations ! Vous avez rejoint le projet :</p>
              <div className="project-card">
                <h3>{invitationData?.project?.name || 'Projet'}</h3>
                <p>Rôle : <span className="role-badge">{invitationData?.role}</span></p>
              </div>
            </div>
            <p className="redirect-info">
              <i className="ri-arrow-right-line"></i>
              Redirection automatique vers le projet...
            </p>
          </div>
        );

      case 'expired':
        return (
          <div className="invite-status expired">
            <div className="status-icon">
              <i className="ri-time-line"></i>
            </div>
            <h2>⏰ Invitation expirée</h2>
            <p>Cette invitation a expiré. Veuillez demander une nouvelle invitation au propriétaire du projet.</p>
            <div className="actions">
              <button 
                className="btn primary"
                onClick={() => router.push('/dashboard')}
              >
                <i className="ri-home-line"></i>
                Retour au tableau de bord
              </button>
            </div>
          </div>
        );

      case 'invalid':
        return (
          <div className="invite-status invalid">
            <div className="status-icon">
              <i className="ri-error-warning-line"></i>
            </div>
            <h2>❌ Invitation invalide</h2>
            <p>Ce lien d'invitation n'est pas valide ou a déjà été utilisé.</p>
            <div className="actions">
              <button 
                className="btn primary"
                onClick={() => router.push('/dashboard')}
              >
                <i className="ri-home-line"></i>
                Retour au tableau de bord
              </button>
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="invite-status error">
            <div className="status-icon">
              <i className="ri-alert-line"></i>
            </div>
            <h2>🚫 Erreur</h2>
            <p>Une erreur s'est produite lors du traitement de l'invitation :</p>
            <div className="error-details">
              <code>{errorMessage}</code>
            </div>
            <div className="actions">
              <button 
                className="btn secondary"
                onClick={() => handleInvitation(token)}
                disabled={loading}
              >
                <i className="ri-refresh-line"></i>
                Réessayer
              </button>
              <button 
                className="btn primary"
                onClick={() => router.push('/dashboard')}
              >
                <i className="ri-home-line"></i>
                Tableau de bord
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="invite-page">
      <div className="invite-container">
        <div className="invite-header">
          <div className="logo">
            <i className="ri-team-line"></i>
            <span>WebsiteMaker</span>
          </div>
        </div>
        
        <div className="invite-content">
          {renderContent()}
        </div>
        
        <div className="invite-footer">
          <p>
            <i className="ri-shield-check-line"></i>
            Invitation sécurisée - WebsiteMaker
          </p>
        </div>
      </div>

      <style jsx>{`
        .invite-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .invite-container {
          background: white;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          width: 100%;
          overflow: hidden;
        }

        .invite-header {
          background: #f8f9fa;
          padding: 30px;
          text-align: center;
          border-bottom: 1px solid #e9ecef;
        }

        .logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 24px;
          font-weight: bold;
          color: #495057;
        }

        .logo i {
          font-size: 32px;
          color: #667eea;
        }

        .invite-content {
          padding: 40px 30px;
        }

        .invite-status {
          text-align: center;
        }

        .status-icon {
          font-size: 64px;
          margin-bottom: 20px;
        }

        .status-icon i {
          display: block;
        }

        .loading .status-icon i {
          color: #6c757d;
        }

        .success .status-icon i {
          color: #28a745;
        }

        .expired .status-icon i {
          color: #ffc107;
        }

        .invalid .status-icon i,
        .error .status-icon i {
          color: #dc3545;
        }

        .invite-status h2 {
          margin-bottom: 15px;
          color: #495057;
        }

        .project-card {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 20px;
          margin: 20px 0;
          border-left: 4px solid #667eea;
        }

        .project-card h3 {
          margin: 0 0 10px 0;
          color: #495057;
        }

        .role-badge {
          background: #667eea;
          color: white;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }

        .redirect-info {
          color: #6c757d;
          font-style: italic;
          margin-top: 20px;
        }

        .error-details {
          background: #f8d7da;
          border: 1px solid #f5c6cb;
          border-radius: 4px;
          padding: 15px;
          margin: 15px 0;
          font-family: monospace;
          font-size: 14px;
          color: #721c24;
        }

        .actions {
          display: flex;
          gap: 15px;
          justify-content: center;
          margin-top: 30px;
        }

        .btn {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .btn.primary {
          background: #667eea;
          color: white;
        }

        .btn.primary:hover {
          background: #5a6fd8;
        }

        .btn.secondary {
          background: #6c757d;
          color: white;
        }

        .btn.secondary:hover {
          background: #5a6268;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .invite-footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          color: #6c757d;
          font-size: 14px;
          border-top: 1px solid #e9ecef;
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default InvitePage;
