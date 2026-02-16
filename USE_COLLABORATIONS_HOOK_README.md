# 🤝 Hook useCollaborations - Guide d'Intégration

## 🎯 **Vue d'ensemble**

Le hook `useCollaborations` permet à l'utilisateur de gérer ses collaborations et invitations avec notifications temps réel selon le schéma Prisma.

## 🔧 **Import et Utilisation de Base**

```javascript
import { useCollaborations } from '../../../hooks';

const MyComponent = () => {
  const {
    collaborations,
    invitations,
    notifications,
    searchUsers,
    inviteUserToProject,
    acceptInvitation,
    totalUnreadNotifications
  } = useCollaborations();
  
  return (
    <div>
      <h2>Mes Collaborations ({collaborations.length})</h2>
      <span className="badge">{totalUnreadNotifications} notifications</span>
    </div>
  );
};
```

## 📊 **Structure des Données**

### **Collaborations**
```javascript
collaborations: [
  {
    id: "collab_123",
    role: "EDITOR", // OWNER, ADMIN, EDITOR, VIEWER
    permissions: {
      canEdit: true,
      canInvite: false,
      canPublish: true
    },
    joinedAt: "2024-01-01T00:00:00Z",
    status: "ACTIVE",
    
    project: {
      id: "proj_456",
      name: "Mon Projet",
      owner: { fullName: "John Doe", avatar: "..." },
      collaborators: [...],
      stats: { totalPages: 5, totalElements: 20 }
    },
    
    invitedBy: { fullName: "Jane Smith", email: "jane@example.com" }
  }
]
```

### **Invitations**
```javascript
invitations: [
  {
    id: "inv_789",
    email: "user@example.com",
    role: "EDITOR",
    status: "PENDING",
    createdAt: "2024-01-15T10:00:00Z",
    expiresAt: "2024-01-22T10:00:00Z",
    
    project: {
      id: "proj_456",
      name: "Projet Collaboratif",
      owner: { fullName: "Alice Martin" }
    },
    
    invitedBy: { fullName: "Bob Wilson" }
  }
]
```

### **Notifications Temps Réel**
```javascript
notifications: [
  {
    id: "notif_101",
    type: "INVITATION", // INVITATION, COLLABORATION_ACCEPTED, PROJECT_SHARED
    title: "Nouvelle invitation",
    message: "Alice vous invite à collaborer sur 'Mon Site'",
    read: false,
    createdAt: "2024-01-15T14:30:00Z",
    
    actions: [
      { type: 'accept', label: 'Accepter' },
      { type: 'reject', label: 'Refuser' }
    ],
    
    fromUser: { fullName: "Alice Martin", avatar: "..." },
    project: { id: "proj_456", name: "Mon Site" }
  }
]
```

## 🛠 **Fonctions Principales**

### **1. Recherche d'Utilisateurs**
```javascript
const { searchUsers, searchResults, clearSearchResults } = useCollaborations();

const handleSearch = async (query) => {
  await searchUsers(query); // Recherche par nom ou email
};

// Résultats
searchResults.map(user => (
  <div key={user.id}>
    <span>{user.fullName}</span>
    <span>{user.email}</span>
    <span>Projets: {user.stats.totalProjects}</span>
    {user.isAlreadyCollaborator && <span>Déjà collaborateur</span>}
  </div>
));
```

### **2. Invitation de Collaborateurs**
```javascript
const { inviteUserToProject } = useCollaborations();

const handleInvite = async () => {
  try {
    await inviteUserToProject(
      "proj_123",           // ID du projet
      "user@example.com",   // Email ou nom complet
      "EDITOR",             // Rôle
      {                     // Permissions
        canEdit: true,
        canPublish: false,
        canInvite: false
      }
    );
    console.log('Invitation envoyée');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

### **3. Gestion des Invitations**
```javascript
const { acceptInvitation, rejectInvitation, pendingInvitations } = useCollaborations();

// Accepter une invitation
const handleAccept = async (invitationId) => {
  try {
    await acceptInvitation(invitationId);
    console.log('Invitation acceptée');
  } catch (error) {
    console.error('Erreur:', error);
  }
};

// Refuser une invitation
const handleReject = async (invitationId) => {
  try {
    await rejectInvitation(invitationId);
    console.log('Invitation refusée');
  } catch (error) {
    console.error('Erreur:', error);
  }
};

// Afficher les invitations en attente
pendingInvitations.map(invitation => (
  <div key={invitation.id}>
    <p>{invitation.invitedBy.fullName} vous invite sur {invitation.project.name}</p>
    <button onClick={() => handleAccept(invitation.id)}>Accepter</button>
    <button onClick={() => handleReject(invitation.id)}>Refuser</button>
  </div>
));
```

### **4. Notifications Temps Réel**
```javascript
const { 
  notifications, 
  unreadNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  isConnected 
} = useCollaborations();

// Marquer comme lue
const handleMarkAsRead = async (notificationId) => {
  await markNotificationAsRead(notificationId);
};

// Marquer toutes comme lues
const handleMarkAllAsRead = async () => {
  await markAllNotificationsAsRead();
};

// Supprimer une notification
const handleDelete = async (notificationId) => {
  await deleteNotification(notificationId);
};

// Indicateur de connexion WebSocket
{isConnected ? (
  <span className="status online">🟢 Connecté</span>
) : (
  <span className="status offline">🔴 Déconnecté</span>
)}
```

## 🎨 **Intégration avec NotificationsPanel.jsx**

```javascript
// Dans NotificationsPanel.jsx
import { useCollaborations } from '../../../hooks';

const NotificationsPanel = ({ notifMenuOpen, setNotifMenuOpen }) => {
  const {
    notifications,
    unreadNotifications,
    acceptInvitation,
    rejectInvitation,
    markNotificationAsRead,
    deleteNotification,
    getRelativeTime
  } = useCollaborations();

  if (!notifMenuOpen) return null;

  return (
    <div className="notifications-panel active">
      <div className="notifications-header">
        <h3>Notifications ({unreadNotifications.length})</h3>
        <button onClick={() => setNotifMenuOpen(false)}>&times;</button>
      </div>
      
      <div className="notifications-body">
        {notifications.map(notif => (
          <div 
            key={notif.id} 
            className={`notification-item ${!notif.read ? 'unread' : ''}`}
          >
            <div className="notification-content">
              <div className="notification-text">{notif.message}</div>
              <div className="notification-time">
                {getRelativeTime(notif.createdAt)}
              </div>
            </div>
            
            <div className="notification-actions">
              {/* Actions spécifiques selon le type */}
              {notif.type === 'INVITATION' && notif.actions && (
                <>
                  <button 
                    className="btn btn-outline"
                    onClick={() => acceptInvitation(notif.data.invitationId)}
                  >
                    Accepter
                  </button>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => rejectInvitation(notif.data.invitationId)}
                  >
                    Refuser
                  </button>
                </>
              )}
              
              {/* Marquer comme lu */}
              {!notif.read && (
                <button 
                  className="btn-icon"
                  onClick={() => markNotificationAsRead(notif.id)}
                >
                  <i className="ri-check-line"></i>
                </button>
              )}
              
              {/* Supprimer */}
              <button 
                className="btn-icon"
                onClick={() => deleteNotification(notif.id)}
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

## 🔄 **WebSocket Temps Réel**

### **Configuration Automatique**
- Connexion automatique au WebSocket lors de l'authentification
- URL : `ws://localhost:3000/notifications/${userId}`
- Reconnexion automatique en cas de déconnexion

### **Types de Notifications Reçues**
```javascript
// Nouvelle invitation
{
  type: 'INVITATION',
  title: 'Nouvelle invitation',
  message: 'Alice vous invite à collaborer',
  data: { invitationId: 'inv_123', projectId: 'proj_456' }
}

// Invitation acceptée
{
  type: 'COLLABORATION_ACCEPTED',
  title: 'Invitation acceptée',
  message: 'Bob a accepté votre invitation',
  data: { userId: 'user_789', projectId: 'proj_456' }
}

// Projet partagé
{
  type: 'PROJECT_SHARED',
  title: 'Nouveau projet partagé',
  message: 'Charlie a partagé un projet avec vous',
  data: { projectId: 'proj_101' }
}
```

## 📱 **Exemples d'Utilisation Pratique**

### **1. Dashboard avec Collaborations**
```javascript
const Dashboard = () => {
  const { 
    collaborations, 
    ownedProjects, 
    editorProjects,
    totalUnreadNotifications 
  } = useCollaborations();
  
  return (
    <div className="dashboard">
      <header>
        <h1>Dashboard</h1>
        <div className="notifications-badge">
          {totalUnreadNotifications > 0 && (
            <span className="badge">{totalUnreadNotifications}</span>
          )}
        </div>
      </header>
      
      <section>
        <h2>Mes Projets ({ownedProjects.length})</h2>
        {ownedProjects.map(collab => (
          <ProjectCard key={collab.id} project={collab.project} />
        ))}
      </section>
      
      <section>
        <h2>Projets Collaboratifs ({editorProjects.length})</h2>
        {editorProjects.map(collab => (
          <CollaborativeProjectCard 
            key={collab.id} 
            collaboration={collab} 
          />
        ))}
      </section>
    </div>
  );
};
```

### **2. Recherche et Invitation**
```javascript
const CollaboratorSearch = () => {
  const [query, setQuery] = useState('');
  const { 
    searchUsers, 
    searchResults, 
    inviteUserToProject,
    clearSearchResults 
  } = useCollaborations();
  
  const handleSearch = async (e) => {
    const value = e.target.value;
    setQuery(value);
    
    if (value.length >= 2) {
      await searchUsers(value);
    } else {
      clearSearchResults();
    }
  };
  
  const handleInvite = async (userId, userEmail) => {
    try {
      await inviteUserToProject(
        currentProjectId,
        userEmail,
        'EDITOR',
        { canEdit: true, canPublish: false }
      );
      alert('Invitation envoyée !');
    } catch (error) {
      alert('Erreur lors de l\'invitation');
    }
  };
  
  return (
    <div className="collaborator-search">
      <input
        type="text"
        placeholder="Rechercher par nom ou email..."
        value={query}
        onChange={handleSearch}
      />
      
      <div className="search-results">
        {searchResults.map(user => (
          <div key={user.id} className="user-result">
            <img src={user.avatar} alt={user.fullName} />
            <div>
              <h4>{user.fullName}</h4>
              <p>{user.email}</p>
              <small>{user.stats.totalProjects} projets</small>
            </div>
            
            {!user.isAlreadyCollaborator ? (
              <button onClick={() => handleInvite(user.id, user.email)}>
                Inviter
              </button>
            ) : (
              <span className="already-collaborator">Déjà collaborateur</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
```

### **3. Liste des Invitations**
```javascript
const InvitationsList = () => {
  const { 
    pendingInvitations, 
    acceptInvitation, 
    rejectInvitation,
    getRelativeTime 
  } = useCollaborations();
  
  return (
    <div className="invitations-list">
      <h3>Invitations en attente ({pendingInvitations.length})</h3>
      
      {pendingInvitations.map(invitation => (
        <div key={invitation.id} className="invitation-card">
          <div className="invitation-info">
            <h4>{invitation.project.name}</h4>
            <p>
              Invité par <strong>{invitation.invitedBy.fullName}</strong>
            </p>
            <p>Rôle proposé : <span className="role">{invitation.role}</span></p>
            <small>Reçu {getRelativeTime(invitation.createdAt)}</small>
          </div>
          
          <div className="invitation-actions">
            <button 
              className="btn primary"
              onClick={() => acceptInvitation(invitation.id)}
            >
              Accepter
            </button>
            <button 
              className="btn secondary"
              onClick={() => rejectInvitation(invitation.id)}
            >
              Refuser
            </button>
          </div>
        </div>
      ))}
      
      {pendingInvitations.length === 0 && (
        <p className="empty-state">Aucune invitation en attente</p>
      )}
    </div>
  );
};
```

## 🚨 **Gestion des Erreurs**

```javascript
const { error, hasError, refresh } = useCollaborations();

if (hasError) {
  return (
    <div className="error-state">
      <h3>Erreur de chargement</h3>
      <p>{error.message}</p>
      <button onClick={refresh}>Réessayer</button>
    </div>
  );
}
```

## 🎯 **Helpers Utiles**

```javascript
const {
  totalCollaborations,      // Nombre total de collaborations
  totalUnreadNotifications, // Notifications non lues
  ownedProjects,           // Projets dont je suis propriétaire
  editorProjects,          // Projets où je suis éditeur
  viewerProjects,          // Projets où je suis lecteur
  isConnected,             // Statut WebSocket
  getRelativeTime          // Fonction pour temps relatif
} = useCollaborations();
```

## 🔧 **Configuration Backend Requise**

### **Endpoints API**
- `GET /users/:id/collaborations` - Récupérer les collaborations
- `GET /users/:id/invitations` - Récupérer les invitations
- `GET /users/:id/notifications` - Récupérer les notifications
- `GET /users/search?q=query` - Rechercher des utilisateurs
- `POST /projects/:id/collaborators/invite` - Inviter un collaborateur
- `POST /invitations/:id/accept` - Accepter une invitation
- `POST /invitations/:id/reject` - Refuser une invitation
- `PUT /notifications/:id/read` - Marquer comme lu
- `DELETE /notifications/:id` - Supprimer une notification

### **WebSocket**
- URL : `ws://localhost:3000/notifications/:userId`
- Authentification par token JWT
- Messages JSON avec type et données

---

## ✅ **Résumé**

Le hook `useCollaborations` fournit une solution complète pour :
- 🔍 **Rechercher** des utilisateurs par nom ou email
- 📧 **Inviter** des collaborateurs avec rôles et permissions
- ✅ **Gérer** les invitations (accepter/refuser)
- 🔔 **Recevoir** des notifications temps réel via WebSocket
- 👥 **Visualiser** toutes les collaborations actives
- 📊 **Suivre** les statistiques et métriques

Il s'intègre parfaitement avec le `NotificationsPanel.jsx` existant et respecte le schéma Prisma ! 🚀
