# Guide d'Authentification WebsiteMaker

## Vue d'ensemble

Le système d'authentification de WebsiteMaker a été amélioré pour intégrer **NextAuth avec Google OAuth** et gérer intelligemment la première visite des utilisateurs.

## 🔄 Flux d'Authentification

### 1. Première Visite
- **Détection automatique** : Le système détecte si c'est la première visite de l'utilisateur
- **Redirection intelligente** : Redirige automatiquement vers `/dashboard`
- **Gestion de l'authentification** : Si non authentifié, redirige vers `/auth`

### 2. Visites Suivantes
- **Vérification de session** : Contrôle automatique de l'état d'authentification
- **Redirection conditionnelle** :
  - Si authentifié → `/dashboard`
  - Si non authentifié → Landing page ou `/auth`

## 🛠 Composants Modifiés

### Hook `useAuth` (`src/hooks/index.js`)

**Nouvelles fonctionnalités :**
```javascript
// Détection de première visite
const [isFirstVisit, setIsFirstVisit] = useState(false);

// Connexion Google OAuth
const loginWithGoogle = useCallback(async () => {
  window.location.href = `${API_BASE_URL}auth/google`;
}, []);

// Gestion des callbacks NextAuth
const urlParams = new URLSearchParams(window.location.search);
const token = urlParams.get('token');
const userParam = urlParams.get('user');
```

**Fonctions disponibles :**
- `loginWithGoogle()` : Connexion avec Google OAuth
- `login(email, password)` : Connexion classique
- `signup(userData)` : Inscription classique
- `logout()` : Déconnexion complète
- `isFirstVisit` : Booléen pour détecter la première visite
- `isAuthenticated` : État d'authentification
- `user` : Données utilisateur
- `loading` : État de chargement

### AppRouter (`src/lib/router/AppRouter.jsx`)

**Composants de routing intelligents :**

#### `RootRoute`
```javascript
const RootRoute = () => {
  const { isAuthenticated, loading, isFirstVisit } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  
  // Si authentifié, toujours vers dashboard
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  
  // Si première visite, vers dashboard (qui redirigera vers auth)
  if (isFirstVisit) return <Navigate to="/dashboard" replace />;
  
  // Sinon, landing page
  return <Landing />;
};
```

#### `AuthRoute`
```javascript
const AuthRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  
  return <AuthForm />;
};
```

#### `ProtectedRoute`
```javascript
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  
  return children;
};
```

### AuthForm (`src/components/Auth/AuthForm.jsx`)

**Nouvelles fonctionnalités :**
- **Bouton Google OAuth** prioritaire
- **Redirection automatique** si déjà authentifié
- **Gestion d'erreurs** améliorée
- **Interface moderne** avec séparateur

**Structure de l'interface :**
```jsx
{/* Bouton Google - Prioritaire */}
<button onClick={handleGoogleLogin} className="google-auth-button">
  <GoogleIcon />
  Continuer avec Google
</button>

{/* Séparateur */}
<div className="auth-separator"><span>ou</span></div>

{/* Formulaire classique */}
<form onSubmit={handleSubmit}>
  {/* Champs email/password */}
</form>
```

## 🎨 Styles CSS

### Bouton Google (`AuthForm.css`)
```css
.google-auth-button {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  background: white;
  color: #374151;
  transition: all 0.2s ease;
}

.google-auth-button:hover:not(:disabled) {
  border-color: #d1d5db;
  background: #f9fafb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
```

### Séparateur
```css
.auth-separator {
  display: flex;
  align-items: center;
  margin: 24px 0;
}

.auth-separator::before,
.auth-separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.auth-separator span {
  padding: 0 16px;
  color: #6b7280;
  font-size: 14px;
}
```

## 🔧 Configuration Backend Requise

### Endpoints NextAuth
Votre backend doit exposer ces endpoints :

```javascript
// Connexion Google OAuth
GET /api/auth/google
// Callback après authentification Google
GET /api/auth/callback/google
// Vérification de session
GET /api/auth/me
// Déconnexion
POST /api/auth/signout
```

### Format de Callback
Après authentification Google, rediriger vers :
```
http://localhost:3000/?token=JWT_TOKEN&user=ENCODED_USER_DATA
```

## 📱 Flux Utilisateur

### Première Visite
1. Utilisateur arrive sur `/`
2. Détection de première visite
3. Redirection vers `/dashboard`
4. Redirection vers `/auth` (non authentifié)
5. Affichage du formulaire avec bouton Google prioritaire

### Connexion Google
1. Clic sur "Continuer avec Google"
2. Redirection vers backend NextAuth
3. Authentification Google
4. Callback avec token et données utilisateur
5. Stockage automatique en localStorage
6. Redirection vers `/dashboard`

### Visites Suivantes
1. Vérification automatique de la session
2. Si token valide → Dashboard direct
3. Si token invalide → Nettoyage et auth

## 🔒 Sécurité

### Stockage Local
- **Token JWT** : `localStorage.getItem('token')`
- **Données utilisateur** : `localStorage.getItem('user')`
- **Flag première visite** : `localStorage.getItem('hasVisited')`

### Vérification Session
- Contrôle côté serveur avec `Authorization: Bearer TOKEN`
- Nettoyage automatique des tokens invalides
- Gestion des erreurs réseau

### Protection des Routes
- Toutes les routes applicatives sont protégées
- Redirection automatique vers `/auth` si non authentifié
- Gestion des droits admin pour `/admin`

## 🚀 Utilisation

### Dans un Composant
```javascript
import { useAuth } from '../hooks';

function MyComponent() {
  const { 
    user, 
    isAuthenticated, 
    loading, 
    loginWithGoogle, 
    logout 
  } = useAuth();
  
  if (loading) return <div>Chargement...</div>;
  
  if (!isAuthenticated) {
    return <button onClick={loginWithGoogle}>Se connecter</button>;
  }
  
  return (
    <div>
      <p>Bonjour {user.name}</p>
      <button onClick={logout}>Se déconnecter</button>
    </div>
  );
}
```

### Navigation Programmatique
```javascript
import { useRouter } from '../lib/router';

function MyComponent() {
  const router = useRouter();
  
  const handleRedirect = () => {
    router.push('/dashboard');
  };
}
```

## 📋 Checklist de Déploiement

- [ ] Configuration NextAuth côté backend
- [ ] Variables d'environnement Google OAuth
- [ ] Endpoints d'authentification fonctionnels
- [ ] Test du flux complet de connexion
- [ ] Test de la redirection première visite
- [ ] Test de la persistance de session
- [ ] Test de la déconnexion
- [ ] Test des routes protégées

---

**Note** : Ce système est conçu pour être robuste et gérer tous les cas d'usage d'authentification moderne avec une expérience utilisateur optimale.
