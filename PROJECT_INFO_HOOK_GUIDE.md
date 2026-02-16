# 📋 Guide d'Utilisation - Hook useProjectInfo

## 🎯 **Vue d'ensemble**

Le hook `useProjectInfo` fournit un accès complet aux informations d'un projet selon le schéma Prisma, incluant les collaborateurs, les permissions, et toutes les métadonnées du projet.

## 🔧 **Import et Utilisation de Base**

```javascript
import { useProjectInfo } from '../../../hooks';
import { useParams } from 'react-router-dom';

const ProjectComponent = () => {
  const { projectId } = useParams(); // Récupérer l'ID depuis l'URL
  
  const {
    projectInfo,
    loading,
    error,
    isOwner,
    canEdit,
    canInvite,
    totalCollaborators,
    inviteCollaborator,
    updateProjectInfo
  } = useProjectInfo(projectId);
  
  if (loading) return <div>Chargement du projet...</div>;
  if (error) return <div>Erreur: {error.message}</div>;
  if (!projectInfo) return <div>Projet non trouvé</div>;
  
  return (
    <div>
      <h1>{projectInfo.name}</h1>
      <p>Propriétaire: {projectInfo.owner.fullName}</p>
      <p>Collaborateurs: {totalCollaborators}</p>
    </div>
  );
};
```

## 📊 **Structure des Données Retournées**

### **Informations de Base**
```javascript
projectInfo: {
  id: "proj_123",
  name: "Mon Super Site",
  description: "Description du projet",
  slug: "mon-super-site",
  status: "PUBLISHED", // DRAFT, PUBLISHED, ARCHIVED, DELETED
  visibility: "PRIVATE", // PRIVATE, PUBLIC, UNLISTED
  version: "1.2.0",
  tags: ["e-commerce", "responsive"],
  category: "business",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-15T10:30:00Z",
  publishedAt: "2024-01-10T14:00:00Z"
}
```

### **Propriétaire du Projet**
```javascript
projectInfo.owner: {
  id: "user_456",
  firstName: "John",
  lastName: "Doe",
  fullName: "John Doe",
  email: "john@example.com",
  avatar: "https://...",
  role: "USER"
}
```

### **Collaborateurs avec Permissions**
```javascript
projectInfo.collaborators: [
  {
    id: "collab_789",
    userId: "user_101",
    firstName: "Jane",
    lastName: "Smith",
    fullName: "Jane Smith",
    email: "jane@example.com",
    avatar: "https://...",
    role: "EDITOR", // OWNER, ADMIN, EDITOR, VIEWER
    permissions: {
      canEdit: true,
      canDelete: false,
      canInvite: true,
      canPublish: false,
      canManageSettings: false,
      canViewAnalytics: true
    },
    joinedAt: "2024-01-05T09:00:00Z",
    lastActiveAt: "2024-01-15T08:30:00Z",
    invitedBy: {
      id: "user_456",
      name: "John Doe"
    },
    status: "ACTIVE" // PENDING, ACTIVE, INACTIVE
  }
]
```

### **Pages du Projet**
```javascript
projectInfo.pages: [
  {
    id: "page_001",
    name: "Accueil",
    slug: "home",
    order: 0,
    isHomePage: true,
    sections: 3,
    elements: [...], // Éléments de la page
    seoSettings: {
      title: "Accueil - Mon Site",
      description: "Page d'accueil",
      keywords: ["accueil", "site"],
      ogImage: "https://...",
      canonical: "https://monsite.com/"
    },
    settings: {
      showInNavigation: true,
      requireAuth: false,
      customCSS: "/* CSS personnalisé */",
      customJS: "// JS personnalisé"
    },
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-15T10:30:00Z"
  }
]
```

### **Paramètres de Design**
```javascript
projectInfo.design: {
  theme: "modern",
  primaryColor: "#3b82f6",
  secondaryColor: "#64748b",
  fontFamily: "Inter",
  customCSS: "/* CSS global */",
  favicon: "https://...",
  logo: "https://...",
  darkMode: false
}
```

### **Déploiement**
```javascript
projectInfo.deployment: {
  status: "DEPLOYED", // NOT_DEPLOYED, DEPLOYING, DEPLOYED, FAILED
  url: "https://mysite.netlify.app",
  customDomain: "https://monsite.com",
  sslEnabled: true,
  lastDeployedAt: "2024-01-15T10:00:00Z",
  deploymentHistory: [...],
  buildSettings: {
    framework: "html",
    buildCommand: "npm run build",
    outputDirectory: "dist",
    environmentVariables: {}
  }
}
```

### **Analytics et Statistiques**
```javascript
projectInfo.analytics: {
  views: 1250,
  uniqueVisitors: 890,
  bounceRate: 0.35,
  averageSessionDuration: 180, // secondes
  topPages: [
    { path: "/", views: 500 },
    { path: "/about", views: 200 }
  ],
  trafficSources: [
    { source: "direct", percentage: 45 },
    { source: "google", percentage: 30 }
  ],
  deviceStats: {
    desktop: 60,
    mobile: 35,
    tablet: 5
  },
  locationStats: {
    "France": 70,
    "Canada": 20,
    "Belgique": 10
  }
}
```

## 🛠 **Fonctions Disponibles**

### **1. Mise à Jour du Projet**
```javascript
const { updateProjectInfo } = useProjectInfo(projectId);

const handleUpdateProject = async () => {
  try {
    await updateProjectInfo({
      name: "Nouveau nom",
      description: "Nouvelle description",
      tags: ["nouveau", "tag"],
      design: {
        primaryColor: "#ff6b6b",
        theme: "dark"
      }
    });
    console.log('Projet mis à jour');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

### **2. Gestion des Collaborateurs**

#### **Inviter un Collaborateur**
```javascript
const { inviteCollaborator } = useProjectInfo(projectId);

const handleInvite = async () => {
  try {
    await inviteCollaborator(
      "nouveau@example.com", 
      "EDITOR", 
      {
        canEdit: true,
        canInvite: false,
        canPublish: false
      }
    );
    console.log('Invitation envoyée');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

#### **Supprimer un Collaborateur**
```javascript
const { removeCollaborator } = useProjectInfo(projectId);

const handleRemove = async (collaboratorId) => {
  try {
    await removeCollaborator(collaboratorId);
    console.log('Collaborateur supprimé');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

#### **Mettre à Jour les Permissions**
```javascript
const { updateCollaboratorPermissions } = useProjectInfo(projectId);

const handleUpdatePermissions = async (collaboratorId) => {
  try {
    await updateCollaboratorPermissions(
      collaboratorId,
      "ADMIN",
      {
        canEdit: true,
        canDelete: true,
        canInvite: true,
        canPublish: true,
        canManageSettings: true
      }
    );
    console.log('Permissions mises à jour');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

### **3. Actions sur le Projet**

#### **Dupliquer le Projet**
```javascript
const { duplicateProject } = useProjectInfo(projectId);

const handleDuplicate = async () => {
  try {
    const newProject = await duplicateProject("Copie de mon projet");
    console.log('Projet dupliqué:', newProject.id);
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

#### **Archiver le Projet**
```javascript
const { archiveProject } = useProjectInfo(projectId);

const handleArchive = async () => {
  try {
    await archiveProject();
    console.log('Projet archivé');
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

#### **Supprimer le Projet**
```javascript
const { deleteProject } = useProjectInfo(projectId);

const handleDelete = async () => {
  if (confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
    try {
      await deleteProject();
      console.log('Projet supprimé');
      // Rediriger vers le dashboard
      navigate('/dashboard');
    } catch (error) {
      console.error('Erreur:', error);
    }
  }
};
```

## 🎨 **Helpers et Données Dérivées**

### **Permissions et Rôles**
```javascript
const {
  isOwner,        // true si l'utilisateur est propriétaire
  canEdit,        // true si peut modifier le projet
  canInvite,      // true si peut inviter des collaborateurs
  canPublish,     // true si peut publier le projet
  totalCollaborators, // nombre total de collaborateurs (+ propriétaire)
  isPublished,    // true si le projet est publié
  isDraft,        // true si le projet est en brouillon
  isArchived,     // true si le projet est archivé
  deploymentUrl   // URL de déploiement (custom domain ou URL par défaut)
} = useProjectInfo(projectId);
```

### **Utilisation dans l'Interface**
```javascript
// Affichage conditionnel selon les permissions
{canEdit && (
  <button onClick={handleEdit}>Modifier</button>
)}

{canInvite && (
  <button onClick={handleInvite}>Inviter</button>
)}

{isOwner && (
  <button onClick={handleDelete} className="danger">
    Supprimer le projet
  </button>
)}

// Badge de statut
<span className={`status-badge ${projectInfo.status.toLowerCase()}`}>
  {isPublished ? 'Publié' : isDraft ? 'Brouillon' : 'Archivé'}
</span>

// Lien de déploiement
{deploymentUrl && (
  <a href={deploymentUrl} target="_blank" rel="noopener noreferrer">
    Voir le site
  </a>
)}
```

## 🔄 **Gestion du Cache**

### **Cache Automatique**
- Les données sont automatiquement mises en cache dans `localStorage` avec la clé `projectInfo_${projectId}`
- Récupération depuis le cache en cas d'erreur réseau
- Mise à jour du cache à chaque récupération réussie

### **Nettoyage du Cache**
```javascript
// Le cache est automatiquement nettoyé lors de la suppression du projet
const { deleteProject } = useProjectInfo(projectId);

// Ou manuellement
localStorage.removeItem(`projectInfo_${projectId}`);
```

## 🚨 **Gestion des Erreurs**

### **Types d'Erreurs Communes**
```javascript
const { error, hasError, refresh } = useProjectInfo(projectId);

if (hasError) {
  switch (error.message) {
    case 'Projet non accessible':
      // Rediriger vers le dashboard
      navigate('/dashboard');
      break;
    case 'Permissions insuffisantes':
      // Afficher un message d'erreur
      break;
    case 'Projet non trouvé':
      // Afficher une page 404
      break;
    default:
      console.error('Erreur:', error);
  }
}
```

### **Retry et Fallback**
```javascript
const { error, refresh, projectInfo } = useProjectInfo(projectId);

const handleRetry = async () => {
  try {
    await refresh();
  } catch (retryError) {
    // Utiliser les données en cache si disponibles
    const cachedInfo = localStorage.getItem(`projectInfo_${projectId}`);
    if (cachedInfo) {
      console.log('Utilisation des données en cache');
    }
  }
};
```

## 📱 **Exemples d'Utilisation Pratique**

### **1. Éditeur Canvas avec Informations Projet**
```javascript
const CanvasEditor = () => {
  const { projectId } = useParams();
  const {
    projectInfo,
    loading,
    canEdit,
    updateProjectInfo
  } = useProjectInfo(projectId);
  
  if (!canEdit) {
    return <div>Vous n'avez pas les permissions pour modifier ce projet</div>;
  }
  
  return (
    <div className="canvas-editor">
      <header>
        <h1>{projectInfo?.name}</h1>
        <span className="collaborators">
          {projectInfo?.totalCollaborators} collaborateur(s)
        </span>
      </header>
      {/* Interface d'édition */}
    </div>
  );
};
```

### **2. Panel de Collaborateurs**
```javascript
const CollaboratorPanel = () => {
  const { projectId } = useParams();
  const {
    projectInfo,
    canInvite,
    inviteCollaborator,
    removeCollaborator,
    updateCollaboratorPermissions
  } = useProjectInfo(projectId);
  
  return (
    <div className="collaborator-panel">
      <h3>Collaborateurs ({projectInfo?.totalCollaborators})</h3>
      
      {/* Propriétaire */}
      <div className="owner">
        <img src={projectInfo?.owner.avatar} alt={projectInfo?.owner.fullName} />
        <span>{projectInfo?.owner.fullName}</span>
        <span className="role">Propriétaire</span>
      </div>
      
      {/* Collaborateurs */}
      {projectInfo?.collaborators.map(collab => (
        <div key={collab.id} className="collaborator">
          <img src={collab.avatar} alt={collab.fullName} />
          <span>{collab.fullName}</span>
          <span className="role">{collab.role}</span>
          {canInvite && (
            <button onClick={() => removeCollaborator(collab.id)}>
              Supprimer
            </button>
          )}
        </div>
      ))}
      
      {/* Bouton d'invitation */}
      {canInvite && (
        <button onClick={handleInviteModal}>
          Inviter un collaborateur
        </button>
      )}
    </div>
  );
};
```

### **3. Paramètres du Projet**
```javascript
const ProjectSettings = () => {
  const { projectId } = useParams();
  const {
    projectInfo,
    isOwner,
    updateProjectInfo,
    archiveProject,
    deleteProject
  } = useProjectInfo(projectId);
  
  const handleSave = async (formData) => {
    try {
      await updateProjectInfo({
        name: formData.name,
        description: formData.description,
        visibility: formData.visibility,
        design: {
          primaryColor: formData.primaryColor,
          theme: formData.theme
        }
      });
    } catch (error) {
      console.error('Erreur:', error);
    }
  };
  
  return (
    <div className="project-settings">
      <ProjectForm 
        initialData={projectInfo}
        onSave={handleSave}
      />
      
      {isOwner && (
        <div className="danger-zone">
          <button onClick={archiveProject}>
            Archiver le projet
          </button>
          <button onClick={deleteProject} className="danger">
            Supprimer définitivement
          </button>
        </div>
      )}
    </div>
  );
};
```

### **4. Dashboard avec Aperçu Projet**
```javascript
const ProjectCard = ({ projectId }) => {
  const {
    projectInfo,
    loading,
    isPublished,
    totalCollaborators,
    deploymentUrl
  } = useProjectInfo(projectId);
  
  if (loading) return <ProjectCardSkeleton />;
  
  return (
    <div className="project-card">
      <h3>{projectInfo?.name}</h3>
      <p>{projectInfo?.description}</p>
      
      <div className="project-meta">
        <span className={`status ${projectInfo?.status.toLowerCase()}`}>
          {isPublished ? 'Publié' : 'Brouillon'}
        </span>
        <span className="collaborators">
          {totalCollaborators} collaborateur(s)
        </span>
      </div>
      
      <div className="project-actions">
        <Link to={`/canvas/${projectId}`}>Éditer</Link>
        {deploymentUrl && (
          <a href={deploymentUrl} target="_blank">Voir</a>
        )}
      </div>
    </div>
  );
};
```

---

## 🎯 **Résumé**

Le hook `useProjectInfo` est votre interface principale pour :
- **Récupérer** toutes les informations d'un projet
- **Gérer** les collaborateurs et leurs permissions
- **Mettre à jour** les paramètres et métadonnées
- **Contrôler** les actions selon les permissions utilisateur
- **Accéder** aux statistiques et données de déploiement

Il s'intègre parfaitement avec le système d'authentification et fournit une gestion complète des projets collaboratifs ! 🚀
