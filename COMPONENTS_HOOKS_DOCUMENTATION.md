# 📚 Documentation Complète - Composants et Hooks WebsiteMaker

## 🎯 Vue d'ensemble

Cette documentation détaille tous les composants et hooks de l'application WebsiteMaker, organisés par fonctionnalité avec leurs imports et utilisations.

---

## 🎨 **COMPOSANTS CANVAS (Éditeur Visuel)**

### 📁 Structure : `src/components/Canevas/`

#### **Composant Principal**
- **`CanvasWithHooks.jsx`** - Éditeur principal avec intégration hooks
  ```javascript
  import CanvasWithHooks from './components/Canevas/CanvasWithHooks';
  // Utilisation : <CanvasWithHooks projectId={id} pageId={pageId} />
  ```

#### **Composants de l'Interface Canvas**

1. **`Canvas.jsx`** - Zone de dessin principale
   ```javascript
   import Canvas from './components/Canevas/components/Canvas';
   // Gère l'affichage et manipulation des éléments visuels
   ```

2. **`TopBar.jsx`** - Barre d'outils supérieure
   ```javascript
   import TopBar from './components/Canevas/components/TopBar';
   // Actions : Sauvegarder, Prévisualiser, Exporter, Partager
   ```

3. **`ToolsPanel.jsx`** - Panneau d'outils latéral
   ```javascript
   import ToolsPanel from './components/Canevas/components/ToolsPanel';
   // Outils : Sélection, Texte, Formes, Images, etc.
   ```

4. **`ElementsPanel.jsx`** - Bibliothèque d'éléments
   ```javascript
   import ElementsPanel from './components/Canevas/components/ElementsPanel';
   // Éléments prédéfinis : Boutons, Cards, Navigation, Footer
   ```

5. **`PropertiesPanel.jsx`** - Panneau des propriétés
   ```javascript
   import PropertiesPanel from './components/Canevas/components/PropertiesPanel';
   // Édition : Styles, Dimensions, Couleurs, Typographie
   ```

#### **Composants Fonctionnels Canvas**

6. **`Prev.jsx`** - Système de prévisualisation
   ```javascript
   import Prev from './components/Canevas/components/Prev';
   // Prévisualisation responsive : Desktop, Tablet, Mobile
   // Zoom et modes d'affichage
   ```

7. **`ChatbotPanel.jsx`** - Assistant IA intégré
   ```javascript
   import ChatbotPanel from './components/Canevas/components/ChatbotPanel';
   // Assistant pour génération automatique de contenu
   ```

8. **`ToastSystem.jsx`** - Notifications en temps réel
   ```javascript
   import ToastSystem from './components/Canevas/components/ToastSystem';
   // Messages : Succès, Erreurs, Informations
   ```

#### **Modales Canvas**

9. **`SaveDialog.jsx`** - Modal de sauvegarde
   ```javascript
   import SaveDialog from './components/Canevas/components/SaveDialog';
   // Sauvegarde avec nom et description
   ```

10. **`ExportDialog.jsx`** - Modal d'exportation
    ```javascript
    import ExportDialog from './components/Canevas/components/ExportDialog';
    // Export : HTML/CSS, React, Vue, Angular
    ```

11. **`InviteDialog.jsx`** - Modal de collaboration
    ```javascript
    import InviteDialog from './components/Canevas/components/InviteDialog';
    // Invitation de collaborateurs par email
    ```

12. **`RenameProjectDialog.jsx`** - Modal de renommage
    ```javascript
    import RenameProjectDialog from './components/Canevas/components/RenameProjectDialog';
    // Renommer projet avec validation
    ```

---

## 🏠 **COMPOSANTS DASHBOARD**

### 📁 Structure : `src/components/Dashboard/`

#### **Composant Principal**
- **`DashboardComplete.jsx`** - Dashboard principal avec hooks
  ```javascript
  import DashboardComplete from './components/Dashboard/DashboardComplete';
  // Vue d'ensemble : Projets, Statistiques, Notifications
  ```

#### **Composants Interface Dashboard**

1. **`TopBar.jsx`** - Barre de navigation supérieure
   ```javascript
   import TopBar from './components/Dashboard/components/TopBar';
   // Navigation : Profil, Notifications, Recherche
   ```

2. **`Sidebar.jsx`** - Menu latéral
   ```javascript
   import Sidebar from './components/Dashboard/components/Sidebar';
   // Navigation : Dashboard, Projets, Paramètres, Admin
   ```

3. **`ProjectGrid.jsx`** - Grille des projets
   ```javascript
   import ProjectGrid from './components/Dashboard/components/ProjectGrid';
   // Affichage en grille des projets utilisateur
   ```

4. **`ProjectCard.jsx`** - Carte de projet individuelle
   ```javascript
   import ProjectCard from './components/Dashboard/components/ProjectCard';
   // Aperçu : Nom, Image, Date, Actions (Éditer, Supprimer)
   ```

#### **Modales Dashboard**

5. **`CreateProjectModal.jsx`** - Création de projet
   ```javascript
   import CreateProjectModal from './components/Dashboard/components/CreateProjectModal';
   // Nouveau projet : Nom, Template, Description
   ```

6. **`ProjectInfoModal.jsx`** - Informations détaillées
   ```javascript
   import ProjectInfoModal from './components/Dashboard/components/ProjectInfoModal';
   // Détails : Métadonnées, Collaborateurs, Historique
   ```

7. **`CollaboratorModals.jsx`** - Gestion collaborateurs
   ```javascript
   import CollaboratorModals from './components/Dashboard/components/CollaboratorModals';
   // Ajout, Suppression, Modification des permissions
   ```

#### **Composants Utilitaires Dashboard**

8. **`NotificationsPanel.jsx`** - Panneau notifications
   ```javascript
   import NotificationsPanel from './components/Dashboard/components/NotificationsPanel';
   // Notifications : Collaborations, Déploiements, Système
   ```

9. **`PageLoader.jsx`** - Chargement de page
   ```javascript
   import PageLoader from './components/Dashboard/components/PageLoader';
   // Spinner et états de chargement
   ```

---

## 👑 **COMPOSANTS ADMIN**

### 📁 Structure : `src/components/Admin/`

#### **Composant Principal**
- **`Admin.jsx`** - Interface d'administration
  ```javascript
  import Admin from './components/Admin/Admin';
  // Panneau admin complet avec navigation
  ```

#### **Composants Interface Admin**

1. **`Header.jsx`** - En-tête admin
   ```javascript
   import Header from './components/Admin/components/Header';
   // Navigation admin et informations utilisateur
   ```

2. **`Sidebar.jsx`** - Menu latéral admin
   ```javascript
   import Sidebar from './components/Admin/components/Sidebar';
   // Navigation : Dashboard, Utilisateurs, Projets, etc.
   ```

3. **`Dashboard.jsx`** - Tableau de bord admin
   ```javascript
   import Dashboard from './components/Admin/components/Dashboard';
   // Statistiques globales et métriques système
   ```

#### **Modules de Gestion Admin**

4. **`Users.jsx`** - Gestion des utilisateurs
   ```javascript
   import Users from './components/Admin/components/Users';
   // CRUD utilisateurs : Liste, Création, Modification, Suppression
   ```

5. **`Projects.jsx`** - Gestion des projets
   ```javascript
   import Projects from './components/Admin/components/Projects';
   // Vue admin des projets : Modération, Statistiques
   ```

6. **`Hosting.jsx`** - Gestion hébergement
   ```javascript
   import Hosting from './components/Admin/components/Hosting';
   // Serveurs, Déploiements, Monitoring
   ```

7. **`Components.jsx`** - Gestion des composants
   ```javascript
   import Components from './components/Admin/components/Components';
   // Bibliothèque de composants système
   ```

8. **`Feedback.jsx`** - Gestion du feedback
   ```javascript
   import Feedback from './components/Admin/components/Feedback';
   // Commentaires utilisateurs et support
   ```

9. **`Bannissement.jsx`** - Gestion des sanctions
   ```javascript
   import Bannissement from './components/Admin/components/Bannissement';
   // Modération : Bannissements, Restrictions
   ```

#### **Composants Utilitaires Admin**

10. **`Loader.jsx`** - Chargement admin
    ```javascript
    import Loader from './components/Admin/components/Loader';
    // Indicateurs de chargement spécialisés
    ```

11. **`MobileOverlay.jsx`** - Interface mobile
    ```javascript
    import MobileOverlay from './components/Admin/components/MobileOverlay';
    // Adaptation mobile de l'interface admin
    ```

12. **`NotificationPanel.jsx`** - Notifications admin
    ```javascript
    import NotificationPanel from './components/Admin/components/NotificationPanel';
    // Alertes système et notifications admin
    ```

---

## 🪝 **HOOKS PERSONNALISÉS**

### 📁 Localisation : `src/hooks/index.js`

#### **1. Hook d'Authentification**
```javascript
import { useAuth } from '../hooks';

const {
  user,                    // Données utilisateur connecté
  isAuthenticated,         // État d'authentification (boolean)
  loading,                 // État de chargement (boolean)
  isFirstVisit,           // Première visite détectée (boolean)
  error,                  // Erreurs d'authentification
  login,                  // Connexion email/password
  signup,                 // Inscription classique
  loginWithGoogle,        // Connexion Google OAuth
  logout                  // Déconnexion complète
} = useAuth();
```
**Utilité :** Gestion complète de l'authentification avec NextAuth Google, détection première visite, persistance session.

#### **2. Hook de Gestion des Projets**
```javascript
import { useProjects } from '../hooks';

const {
  projects,               // Liste des projets utilisateur
  loading,               // État de chargement
  error,                 // Erreurs de l'API
  fetchProjects,         // Récupérer la liste
  createProject,         // Créer un nouveau projet
  updateProject,         // Mettre à jour un projet
  deleteProject,         // Supprimer un projet
  refresh                // Rafraîchir la liste
} = useProjects();
```
**Utilité :** CRUD complet des projets avec gestion d'état automatique et rafraîchissement.

#### **3. Hook du Canvas (Éditeur)**
```javascript
import { useCanvas } from '../hooks';

const {
  canvasData,            // Données du canvas (layout, config)
  components,            // Liste des composants sur le canvas
  isDirty,              // Modifications non sauvegardées
  isSaving,             // Sauvegarde en cours
  lastSaved,            // Timestamp dernière sauvegarde
  updateCanvas,         // Mettre à jour les données canvas
  updateComponent,      // Ajouter/modifier un composant
  removeComponent,      // Supprimer un composant
  saveNow,             // Sauvegarder immédiatement
  reload               // Recharger depuis le serveur
} = useCanvas(projectId, pageId);
```
**Utilité :** Cœur de l'éditeur visuel avec sauvegarde automatique (debounce 2s), gestion des composants.

#### **4. Hook des Statistiques**
```javascript
import { useStats } from '../hooks';

const {
  data: {
    hostedProjects,      // Nombre de projets hébergés
    monthlyTraffic,      // Trafic mensuel
    finishedProjects,    // Projets terminés
    notifications,       // Notifications non lues
    totalProjects,       // Total des projets
    totalPages,          // Total des pages
    totalComponents,     // Total des composants
    collaborativeProjects // Projets collaboratifs
  },
  loading,              // État de chargement
  error,               // Erreurs
  refresh              // Rafraîchir les stats
} = useStats();
```
**Utilité :** Métriques et statistiques pour le dashboard utilisateur.

#### **5. Hook des Notifications**
```javascript
import { useNotifications } from '../hooks';

const {
  notifications,         // Liste des notifications
  unreadCount,          // Nombre de non lues
  loading,              // État de chargement
  fetchNotifications,   // Récupérer les notifications
  markAsRead,           // Marquer comme lu
  refresh               // Rafraîchir (auto toutes les 30s)
} = useNotifications();
```
**Utilité :** Système de notifications temps réel avec compteur et auto-refresh.

#### **6. Hook des Collaborateurs**
```javascript
import { useCollaborators } from '../hooks';

const {
  collaborators,         // Liste des collaborateurs
  loading,              // État de chargement
  error,               // Erreurs
  addCollaborator,      // Ajouter par email
  removeCollaborator,   // Supprimer un collaborateur
  updateRole,           // Modifier les permissions
  refresh               // Rafraîchir la liste
} = useCollaborators(projectId);
```
**Utilité :** Gestion complète du travail collaboratif avec rôles (viewer, editor, admin).

#### **7. Hook de Déploiement**
```javascript
import { useDeploy } from '../hooks';

const {
  deployments,          // Historique des déploiements
  loading,             // État de chargement
  isDeploying,         // Déploiement en cours
  error,               // Erreurs de déploiement
  deploy,              // Lancer un déploiement
  refresh              // Rafraîchir l'historique
} = useDeploy(projectId);
```
**Utilité :** Gestion des déploiements avec suivi du statut et environnements multiples.

#### **8. Hook du Profil Utilisateur**
```javascript
import { useUserProfile } from '../hooks';

const {
  profile: {
    name,                // Nom complet
    email,              // Email
    avatar,             // Photo de profil
    preferences,        // Préférences interface
    notifications,      // Paramètres notifications
    subscription        // Plan d'abonnement
  },
  loading,             // État de chargement
  error,               // Erreurs
  updateProfile,       // Mettre à jour le profil
  refresh              // Rafraîchir les données
} = useUserProfile();
```
**Utilité :** Gestion complète du profil et préférences utilisateur.

#### **9. Hook de l'Historique**
```javascript
import { useHistory } from '../hooks';

const {
  history,             // Liste des versions
  loading,             // État de chargement
  error,               // Erreurs
  fetchHistory,        // Récupérer l'historique
  restore,             // Restaurer une version
  refresh              // Rafraîchir
} = useHistory(projectId, pageId);
```
**Utilité :** Système de versioning avec restauration et comparaison des modifications.

---

## 🎯 **HOOKS DE ROUTING**

### 📁 Localisation : `src/lib/router/hooks.js`

#### **10. Hook de Navigation**
```javascript
import { useRouter } from '../lib/router';

const {
  pathname,            // Chemin actuel
  search,              // Paramètres de requête
  push,                // Naviguer vers une route
  replace,             // Remplacer la route actuelle
  back,                // Retour historique
  forward              // Avancer historique
} = useRouter();
```
**Utilité :** Navigation programmatique dans l'application.

#### **11. Hook des Paramètres de Route**
```javascript
import { useRouteParams } from '../lib/router';

const params = useRouteParams();
// Exemple : /canvas/:projectId/:pageId
// params = { projectId: "123", pageId: "456" }
```
**Utilité :** Accès aux paramètres dynamiques des routes.

#### **12. Hook des Paramètres de Recherche**
```javascript
import { useSearchParams } from '../lib/router';

const [searchParams, setSearchParams] = useSearchParams();
// Exemple : ?tab=settings&view=grid
// searchParams.get('tab') // "settings"
```
**Utilité :** Gestion des paramètres de requête URL.

---

## 🔧 **UTILISATION PRATIQUE**

### **Exemple Canvas Complet**
```javascript
import React from 'react';
import { useCanvas, useCollaborators } from '../hooks';
import { useRouteParams } from '../lib/router';

const CanvasEditor = () => {
  const { projectId, pageId } = useRouteParams();
  
  const {
    components,
    updateComponent,
    isDirty,
    saveNow
  } = useCanvas(projectId, pageId);
  
  const { collaborators } = useCollaborators(projectId);
  
  const handleAddElement = (type) => {
    const newComponent = {
      id: Date.now(),
      type,
      opts: { x: 100, y: 100, width: 200, height: 100 }
    };
    updateComponent(newComponent);
  };
  
  return (
    <div>
      {isDirty && <div>Modifications non sauvegardées</div>}
      <button onClick={() => handleAddElement('text')}>
        Ajouter Texte
      </button>
      <button onClick={saveNow}>Sauvegarder</button>
      <div>Collaborateurs: {collaborators.length}</div>
    </div>
  );
};
```

### **Exemple Dashboard Complet**
```javascript
import React from 'react';
import { useAuth, useProjects, useStats } from '../hooks';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { projects, createProject } = useProjects();
  const { data: stats } = useStats();
  
  const handleNewProject = async () => {
    try {
      await createProject({
        name: 'Nouveau Projet',
        template: 'blank'
      });
    } catch (error) {
      console.error('Erreur création:', error);
    }
  };
  
  return (
    <div>
      <h1>Bonjour {user?.name}</h1>
      <div>
        <p>Projets: {stats?.totalProjects}</p>
        <p>Hébergés: {stats?.hostedProjects}</p>
      </div>
      <button onClick={handleNewProject}>
        Nouveau Projet
      </button>
      <div>
        {projects.map(project => (
          <div key={project.id}>{project.name}</div>
        ))}
      </div>
    </div>
  );
};
```

---

## 📋 **Résumé des Imports Essentiels**

### **Hooks Principaux**
```javascript
// Authentification et utilisateur
import { useAuth, useUserProfile } from '../hooks';

// Projets et canvas
import { useProjects, useCanvas } from '../hooks';

// Collaboration et déploiement
import { useCollaborators, useDeploy } from '../hooks';

// Interface et données
import { useStats, useNotifications, useHistory } from '../hooks';

// Navigation
import { useRouter, useRouteParams, useSearchParams } from '../lib/router';
```

### **Composants Principaux**
```javascript
// Pages principales
import DashboardComplete from './components/Dashboard/DashboardComplete';
import CanvasWithHooks from './components/Canevas/CanvasWithHooks';
import Admin from './components/Admin/Admin';

// Authentification
import AuthForm from './components/Auth/AuthForm';
```

Cette documentation couvre l'ensemble des composants et hooks de WebsiteMaker avec leurs utilisations pratiques ! 🚀
