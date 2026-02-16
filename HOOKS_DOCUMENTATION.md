# 📚 Documentation des Hooks - WebsiteMaker Frontend

## 🎯 Vue d'ensemble

Les hooks sont utilisés comme une "boîte noire" pour connecter le frontend React avec le backend Next.js. Ils encapsulent toute la logique d'appel API, de gestion d'état et de synchronisation des données.

## 📦 Hooks Principaux

### 1. `useAuth()` - Authentification
Gère l'authentification utilisateur, la connexion et la déconnexion.

```javascript
const { user, loading, error, login, signup, logout, isAuthenticated } = useAuth();

// Connexion
await login('email@example.com', 'password');

// Inscription
await signup({ name: 'John', email: 'john@example.com', password: 'pass123' });

// Déconnexion
await logout();
```

### 2. `useProjects()` - Gestion des projets
Gère la liste des projets, création, modification et suppression.

```javascript
const { 
  projects, 
  loading, 
  error, 
  createProject, 
  updateProject, 
  deleteProject 
} = useProjects();

// Créer un projet
const newProject = await createProject({
  name: 'Mon Site',
  type: 'vitrine',
  description: 'Un super site'
});

// Mettre à jour
await updateProject(projectId, { name: 'Nouveau nom' });

// Supprimer
await deleteProject(projectId);
```

### 3. `useCanvas(projectId, pageId)` - Éditeur Canvas
Gère l'état du canvas avec sauvegarde automatique.

```javascript
const {
  canvasData,
  components,
  isDirty,
  isSaving,
  lastSaved,
  updateCanvas,
  updateComponent,
  removeComponent,
  saveNow
} = useCanvas(projectId, pageId);

// Ajouter/modifier un composant
updateComponent({
  id: 'comp-1',
  type: 'text',
  content: 'Hello World',
  styles: { color: '#000' }
});

// Supprimer un composant
removeComponent('comp-1');

// Forcer la sauvegarde
await saveNow();
```

### 4. `useStats()` - Statistiques
Récupère les statistiques utilisateur.

```javascript
const { data, loading, error, refresh } = useStats();

console.log(data.hostedProjects); // Nombre de projets hébergés
console.log(data.monthlyTraffic); // Trafic mensuel
```

### 5. `useNotifications()` - Notifications
Gère les notifications en temps réel.

```javascript
const { 
  notifications, 
  unreadCount, 
  markAsRead 
} = useNotifications();

// Marquer comme lu
await markAsRead(notificationId);
```

### 6. `useCollaborators(projectId)` - Collaborateurs
Gère les membres d'un projet.

```javascript
const { 
  collaborators, 
  addCollaborator, 
  removeCollaborator, 
  updateRole 
} = useCollaborators(projectId);

// Inviter un collaborateur
await addCollaborator('email@example.com', 'viewer');

// Changer le rôle
await updateRole(userId, 'editor');
```

### 7. `useDeploy(projectId)` - Déploiement
Gère le déploiement des projets.

```javascript
const { 
  deployments, 
  isDeploying, 
  deploy 
} = useDeploy(projectId);

// Déployer en production
const deployment = await deploy('production');
```

### 8. `useHistory(projectId, pageId)` - Historique
Gère l'historique des modifications.

```javascript
const { 
  history, 
  restore 
} = useHistory(projectId, pageId);

// Restaurer une version
await restore(historyId);
```

## 🚀 Hooks Additionnels

### `useTemplates()` - Templates de projet
```javascript
const { templates, applyTemplate } = useTemplates();
await applyTemplate(projectId, templateId);
```

### `usePages(projectId)` - Gestion des pages
```javascript
const { 
  pages, 
  currentPage, 
  createPage, 
  updatePage, 
  deletePage 
} = usePages(projectId);
```

### `useComponentLibrary(projectId)` - Bibliothèque de composants
```javascript
const { 
  components, 
  categories, 
  saveComponent, 
  deleteComponent 
} = useComponentLibrary(projectId);
```

### `useMediaLibrary(projectId)` - Médiathèque
```javascript
const { 
  media, 
  uploading, 
  progress, 
  uploadMedia, 
  deleteMedia 
} = useMediaLibrary(projectId);

// Upload d'un fichier
const file = new File(['...'], 'image.png');
await uploadMedia(file);
```

### `useTheme(projectId)` - Thèmes et styles
```javascript
const { 
  theme, 
  presets, 
  updateTheme, 
  applyPreset 
} = useTheme(projectId);

// Appliquer un preset
await applyPreset('dark');
```

### `useAnimations()` - Animations
```javascript
const { 
  animations, 
  animationPresets, 
  applyAnimation, 
  previewAnimation 
} = useAnimations();

// Appliquer une animation
applyAnimation(elementId, 'fadeIn');
```

### `useKeyboardShortcuts(shortcuts)` - Raccourcis clavier
```javascript
useKeyboardShortcuts({
  'ctrl+s': () => saveNow(),
  'ctrl+z': () => undo(),
  'ctrl+shift+z': () => redo(),
  'delete': () => deleteSelected()
});
```

### `useResponsive()` - Responsive design
```javascript
const { 
  viewport, 
  dimensions, 
  setViewportSize 
} = useResponsive();

// Changer la vue
setViewportSize('mobile'); // ou 'tablet', 'desktop'
```

### `useUndoRedo(initialState)` - Undo/Redo
```javascript
const { 
  state, 
  updateState, 
  undo, 
  redo, 
  canUndo, 
  canRedo 
} = useUndoRedo(initialCanvasState);

// Faire une modification
updateState(newState);

// Annuler
if (canUndo) undo();

// Refaire
if (canRedo) redo();
```

## 💡 Exemples d'utilisation

### Exemple 1: Dashboard avec hooks
```javascript
import { useAuth, useProjects, useStats } from '../../hooks';

function Dashboard() {
  const { user, logout } = useAuth();
  const { projects, createProject } = useProjects();
  const { data: stats } = useStats();

  return (
    <div>
      <h1>Bienvenue {user?.name}</h1>
      <p>Vous avez {projects.length} projets</p>
      <p>Trafic: {stats.monthlyTraffic} visiteurs</p>
      <button onClick={() => createProject({ name: 'Nouveau' })}>
        Créer un projet
      </button>
    </div>
  );
}
```

### Exemple 2: Canvas avec sauvegarde automatique
```javascript
import { useCanvas, useHistory } from '../../hooks';

function CanvasEditor({ projectId, pageId }) {
  const {
    components,
    isDirty,
    isSaving,
    updateComponent,
    removeComponent
  } = useCanvas(projectId, pageId);

  const { history, restore } = useHistory(projectId, pageId);

  return (
    <div>
      <div className="status">
        {isSaving ? 'Sauvegarde...' : isDirty ? 'Non sauvegardé' : 'Sauvegardé'}
      </div>
      
      <div className="canvas">
        {components.map(comp => (
          <div key={comp.id}>
            {comp.content}
            <button onClick={() => removeComponent(comp.id)}>
              Supprimer
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

### Exemple 3: Upload de média
```javascript
import { useMediaLibrary } from '../../hooks';

function MediaUploader({ projectId }) {
  const { media, uploading, progress, uploadMedia } = useMediaLibrary(projectId);

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (file) {
      await uploadMedia(file);
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileSelect} disabled={uploading} />
      {uploading && <progress value={progress} max="100" />}
      
      <div className="media-grid">
        {media.map(item => (
          <img key={item.id} src={item.url} alt={item.name} />
        ))}
      </div>
    </div>
  );
}
```

## 🔧 Configuration

### Variables d'environnement
Créer un fichier `.env` dans le frontend :

```env
REACT_APP_API_URL=http://localhost:3000/api
```

### Installation
```bash
# Installer les dépendances
npm install

# Lancer le développement
npm run dev
```

## 📝 Bonnes pratiques

1. **Toujours gérer les états de chargement**
   ```javascript
   if (loading) return <Spinner />;
   if (error) return <ErrorMessage />;
   ```

2. **Utiliser les hooks au niveau le plus haut nécessaire**
   - Éviter d'appeler le même hook dans plusieurs composants enfants
   - Passer les données via props

3. **Gérer les erreurs gracieusement**
   ```javascript
   try {
     await createProject(data);
     showToast('Succès!');
   } catch (error) {
     showToast('Erreur: ' + error.message);
   }
   ```

4. **Nettoyer les effets**
   - Les hooks gèrent automatiquement le nettoyage
   - Pas besoin de cleanup manuel pour les appels API

5. **Optimiser les re-renders**
   - Les hooks utilisent déjà `useCallback` et `useMemo`
   - Utiliser `React.memo` pour les composants lourds

## 🐛 Débogage

### Console de développement
```javascript
// Activer les logs de débogage
localStorage.setItem('DEBUG_HOOKS', 'true');
```

### Inspection de l'état
```javascript
// Dans la console du navigateur
window.__HOOK_STATE__ = { projects, canvas, stats };
```

### Monitoring des API
- Les appels API sont loggés dans le BroadcastChannel 'api-logs'
- Visible dans la page d'admin du backend

## 🚨 Gestion des erreurs

Tous les hooks retournent un objet `error` :

```javascript
const { data, loading, error } = useHook();

if (error) {
  switch (error.code) {
    case 'AUTH_REQUIRED':
      redirectToLogin();
      break;
    case 'PERMISSION_DENIED':
      showErrorMessage('Accès refusé');
      break;
    default:
      showErrorMessage(error.message);
  }
}
```

## 📱 Support mobile

Les hooks fonctionnent sur tous les appareils :
- Gestion du mode hors ligne
- Synchronisation automatique
- Optimisation des performances

## 🔄 Migration

Pour migrer depuis l'ancien système :

1. Remplacer les appels API directs par les hooks
2. Supprimer la gestion d'état locale redondante
3. Utiliser les hooks de sauvegarde automatique

```javascript
// Avant
const { projects, createProject, deleteProject } = useProjects();
useEffect(() => {
  fetch('/api/projects').then(res => res.json()).then(setProjects);
}, []);

// Après
const { projects } = useProjects();
```

## 🆘 Support

- Documentation complète : `/docs`
- Exemples : `/examples`
- Issues : GitHub Issues
- Discord : Communauté WebsiteMaker
