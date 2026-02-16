# 🚀 Démarrage Rapide - WebsiteMaker Frontend

## 📋 Configuration initiale

### 1. Page d'authentification comme page d'accueil

✅ **C'est maintenant fait !** La page d'authentification est maintenant la première page qui s'affiche.

### 2. Structure de l'application

```
src/
├── App.jsx                 # Point d'entrée principal avec routage et auth
├── App.css                 # Styles globaux
├── hooks/
│   ├── index.js           # Hooks principaux (boîte noire)
│   └── additional-hooks.js # Hooks supplémentaires
└── components/
    ├── Auth/
    │   ├── AuthForm.jsx           # Ancien composant (conservé)
    │   └── AuthFormWithHooks.jsx  # Nouveau avec intégration hooks
    ├── Dashboard/
    │   └── DashboardWithHooks.jsx # Dashboard avec hooks
    └── Canevas/
        └── CanvasWithHooks.jsx    # Canvas avec hooks
```

## 🔧 Installation et démarrage

### 1. Installer les dépendances
```bash
cd websitemakerfrontend
npm install
```

### 2. Configurer l'environnement
```bash
# Copier le fichier d'exemple
cp .env.example .env

# Modifier .env si nécessaire (par défaut: http://localhost:3000/api)
```

### 3. Démarrer l'application
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5174`

## 🔐 Flux d'authentification

### 1. Page d'accueil = Authentification
- ✅ L'utilisateur arrive directement sur la page de connexion/inscription
- ✅ Interface moderne avec validation en temps réel
- ✅ Gestion des erreurs intégrée

### 2. Après authentification
- ✅ Redirection automatique vers le Dashboard
- ✅ Navigation persistante avec déconnexion
- ✅ Routage simple avec hash (#dashboard, #admin, #canvas)

### 3. États de l'application
```javascript
// Non authentifié
if (!isAuthenticated) {
  return <AuthFormWithHooks />;
}

// Authentifié
return <ApplicationWithNavigation />;
```

## 📱 Navigation

### URLs disponibles
- `#dashboard` - Tableau de bord (par défaut)
- `#admin` - Page d'administration
- `#canvas/projectId` - Éditeur de canvas
- `#canvas/projectId/pageId` - Éditeur de page spécifique

### Navigation programmatique
```javascript
// Dans un composant
const navigate = (route, params) => {
  window.location.hash = `#${route}/${params.projectId || ''}`;
};

// Exemples
navigate('dashboard');
navigate('canvas', { projectId: '123' });
navigate('admin');
```

## 🎨 Composants avec hooks

### Dashboard
```javascript
import { useAuth, useProjects, useStats } from '../hooks';

function Dashboard() {
  const { user } = useAuth();
  const { projects, createProject } = useProjects();
  const { data: stats } = useStats();
  
  // Interface utilisateur simple
}
```

### Canvas
```javascript
import { useCanvas, useCollaborators } from '../hooks';

function Canvas({ projectId, pageId }) {
  const { components, updateComponent } = useCanvas(projectId, pageId);
  const { collaborators } = useCollaborators(projectId);
  
  // Éditeur avec sauvegarde automatique
}
```

## 🔄 Hooks disponibles

### Authentification
- `useAuth()` - Connexion, inscription, déconnexion
- `useUserProfile()` - Profil utilisateur

### Projets
- `useProjects()` - Liste, création, modification
- `usePages(projectId)` - Gestion des pages
- `useCanvas(projectId, pageId)` - Éditeur canvas

### Collaboration
- `useCollaborators(projectId)` - Gestion des membres
- `useNotifications()` - Notifications temps réel

### Déploiement
- `useDeploy(projectId)` - Déploiement et hosting
- `useHistory(projectId)` - Historique des modifications

### Médias et assets
- `useMediaLibrary(projectId)` - Upload et gestion
- `useTheme(projectId)` - Personnalisation

## 🎯 Utilisation type

### 1. Démarrage utilisateur
1. Utilisateur ouvre l'app → Page d'auth
2. Connexion/Inscription → Dashboard
3. Création de projet → Canvas
4. Édition → Sauvegarde automatique
5. Déploiement → Site en ligne

### 2. Développement
```javascript
// Nouveau composant avec hooks
import { useProjects, useAuth } from '../hooks';

function MonComposant() {
  const { user } = useAuth();
  const { projects, loading } = useProjects();
  
  if (loading) return <Loader />;
  
  return (
    <div>
      <h1>Bonjour {user.name}</h1>
      <p>Vous avez {projects.length} projets</p>
    </div>
  );
}
```

## 🚨 Points importants

### 1. Hooks comme boîte noire
- ✅ Ne pas modifier les hooks directement
- ✅ Utiliser les méthodes exposées uniquement
- ✅ Gérer les états loading/error

### 2. Authentification
- ✅ Vérification automatique au démarrage
- ✅ Token stocké dans localStorage
- ✅ Redirection automatique si non connecté

### 3. Sauvegarde automatique
- ✅ Canvas sauvegardé toutes les 2 secondes
- ✅ Synchronisation serveur toutes les 30 secondes
- ✅ Mode hors ligne supporté

## 🔧 Dépannage

### Problème: Page blanche
```bash
# Vérifier la console pour les erreurs
# Vérifier que le backend est démarré sur :3000
# Vérifier les variables d'environnement
```

### Problème: Authentification échoue
```bash
# Vérifier l'URL de l'API dans .env
# Vérifier que les endpoints backend existent
# Vérifier la console réseau
```

### Problème: Hooks ne fonctionnent pas
```bash
# Vérifier l'import: import { useAuth } from '../hooks';
# Vérifier que le composant est dans un contexte React
# Vérifier les erreurs dans la console
```

## 📚 Ressources

- **Documentation hooks**: `/HOOKS_DOCUMENTATION.md`
- **Backend API**: `http://localhost:3000/api`
- **Admin panel**: `http://localhost:3000` (backend)
- **Frontend dev**: `http://localhost:5174`

## 🎉 C'est prêt !

Votre application WebsiteMaker est maintenant configurée avec :
- ✅ Page d'authentification en premier
- ✅ Hooks intégrés comme boîte noire
- ✅ Navigation fluide
- ✅ Sauvegarde automatique
- ✅ Interface moderne et responsive

**Commande pour démarrer :**
```bash
npm run dev
```

L'authentification sera la première chose que vos utilisateurs verront ! 🚀
