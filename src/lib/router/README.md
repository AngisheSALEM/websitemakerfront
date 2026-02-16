# Système de Routing App Router

Ce système de routing est inspiré de Next.js App Router et permet de définir les routes automatiquement basé sur la structure de fichiers.

## Structure des dossiers

```
src/
├── app/                          # Dossier principal des routes
│   ├── layout.jsx               # Layout racine
│   ├── page.jsx                 # Page d'accueil (/)
│   ├── auth/                    # Route /auth
│   │   ├── layout.jsx          # Layout pour l'auth
│   │   ├── page.jsx            # Page /auth
│   │   ├── login/              # Route /auth/login
│   │   │   └── page.jsx
│   │   └── register/           # Route /auth/register
│   │       └── page.jsx
│   ├── dashboard/              # Route /dashboard
│   │   ├── layout.jsx          # Layout pour le dashboard
│   │   ├── page.jsx            # Page /dashboard
│   │   ├── projects/           # Route /dashboard/projects
│   │   │   └── page.jsx
│   │   └── settings/           # Route /dashboard/settings
│   │       └── page.jsx
│   ├── canvas/                 # Routes canvas
│   │   ├── layout.jsx
│   │   └── [projectId]/        # Route dynamique /canvas/:projectId
│   │       ├── page.jsx
│   │       └── [pageId]/       # Route /canvas/:projectId/:pageId
│   │           └── page.jsx
│   └── admin/                  # Route /admin (protégée admin)
│       ├── layout.jsx
│       └── page.jsx
└── lib/
    └── router/                 # Système de routing
        ├── AppRouter.jsx       # Routeur principal
        ├── routeGenerator.js   # Utilitaires de génération
        ├── hooks.js           # Hooks personnalisés
        ├── Link.jsx           # Composant Link
        └── LoadingSpinner.jsx # Composant de chargement
```

## Conventions de fichiers

- **`page.jsx`** : Définit une page accessible publiquement
- **`layout.jsx`** : Définit un layout qui wrappe les pages enfants
- **`[paramName]`** : Dossier avec paramètre dynamique (ex: `[projectId]`)

## Configuration des routes

Les routes sont configurées dans `AppRouter.jsx` :

```javascript
const routeConfig = {
  '/': {
    component: () => import('../../app/page'),
    layout: () => import('../../app/layout'),
  },
  '/dashboard': {
    component: () => import('../../app/dashboard/page'),
    layout: () => import('../../app/dashboard/layout'),
    protected: true, // Route protégée par authentification
  },
  '/admin': {
    component: () => import('../../app/admin/page'),
    layout: () => import('../../app/admin/layout'),
    protected: true,
    adminOnly: true, // Route réservée aux admins
  },
};
```

## Utilisation des hooks

### useRouteParams()
Accède aux paramètres de route dynamiques :

```javascript
import { useRouteParams } from '../lib/router';

function ProjectPage() {
  const { projectId, pageId } = useRouteParams();
  return <div>Projet: {projectId}, Page: {pageId}</div>;
}
```

### useRouter()
Navigation programmatique :

```javascript
import { useRouter } from '../lib/router';

function MyComponent() {
  const router = useRouter();
  
  const handleClick = () => {
    router.push('/dashboard');
    // ou router.replace('/dashboard');
  };
  
  return <button onClick={handleClick}>Aller au Dashboard</button>;
}
```

### useSearchParams()
Gestion des paramètres de query string :

```javascript
import { useSearchParams } from '../lib/router';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const query = searchParams.query || '';
  
  const handleSearch = (newQuery) => {
    setSearchParams({ query: newQuery });
  };
  
  return (
    <input 
      value={query}
      onChange={(e) => handleSearch(e.target.value)}
    />
  );
}
```

### useActiveRoute()
Vérifier si une route est active :

```javascript
import { useActiveRoute } from '../lib/router';

function Navigation() {
  const isDashboardActive = useActiveRoute('/dashboard');
  
  return (
    <nav>
      <a 
        href="/dashboard" 
        className={isDashboardActive ? 'active' : ''}
      >
        Dashboard
      </a>
    </nav>
  );
}
```

## Composant Link

Utilisation du composant Link personnalisé :

```javascript
import { Link } from '../lib/router';

function MyComponent() {
  return (
    <div>
      {/* Lien simple */}
      <Link href="/dashboard">Dashboard</Link>
      
      {/* Lien avec paramètres dynamiques */}
      <Link 
        href="/canvas/[projectId]" 
        params={{ projectId: '123' }}
      >
        Éditer le projet
      </Link>
      
      {/* Lien avec query parameters */}
      <Link 
        href="/dashboard/projects" 
        searchParams={{ filter: 'active', sort: 'date' }}
      >
        Projets actifs
      </Link>
    </div>
  );
}
```

## Protection des routes

Les routes peuvent être protégées de deux manières :

1. **`protected: true`** : Nécessite une authentification
2. **`adminOnly: true`** : Nécessite des droits d'administration

La logique d'authentification est gérée dans le composant `ProtectedRoute` dans `AppRouter.jsx`.

## Lazy Loading

Toutes les pages sont chargées de manière lazy (à la demande) pour optimiser les performances. Un spinner de chargement est affiché pendant le chargement des composants.

## Layouts

Les layouts permettent de partager des éléments communs (navigation, sidebar, etc.) entre plusieurs pages :

```javascript
// src/app/dashboard/layout.jsx
function DashboardLayout({ children }) {
  return (
    <div>
      <DashboardNav />
      <main>{children}</main>
    </div>
  );
}
```

## Migration depuis React Router classique

Pour migrer vos composants existants :

1. Déplacez vos composants dans la structure `app/`
2. Renommez-les en `page.jsx`
3. Créez des `layout.jsx` si nécessaire
4. Mettez à jour les imports dans vos composants
5. Utilisez les nouveaux hooks au lieu de ceux de React Router

## Avantages de ce système

- **Structure claire** : Organisation basée sur les fichiers
- **Lazy loading** : Chargement à la demande
- **Layouts partagés** : Réutilisation des composants de layout
- **Protection des routes** : Système intégré d'authentification
- **TypeScript ready** : Prêt pour TypeScript
- **Performance** : Optimisé pour les grandes applications

## 🔄 Flux de Navigation Mis à Jour

### Route Racine (`/`)
- **PREMIÈRE VISITE** → Redirection automatique vers `/dashboard`
- **VISITES SUIVANTES + Authentifié** → Redirection vers `/dashboard` avec données de session
- **VISITES SUIVANTES + Non authentifié** → Affichage de la Landing Page

### Logique de Première Visite
- Détection via `localStorage.getItem('hasVisited')`
- Si `null` → Première visite détectée
- Redirection immédiate vers dashboard pour onboarding
