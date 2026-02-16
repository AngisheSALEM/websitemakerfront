// src/lib/router/AppRouter.jsx
// Système de routing similaire à Next.js App Router
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { generateRoutes } from './routeGenerator';
import LoadingSpinner from './LoadingSpinner';

// Import des composants avec la nouvelle arborescence
import { useAuth } from '../../hooks';

// ✅ Lazy Loading pour TOUS les composants (isolation CSS complète)
const Dashboard = lazy(() => import('../../components/User/Dashboard/Dashboard'));
const Landing = lazy(() => import('../../Landing/Landing'));
const AuthForm = lazy(() => import('../../components/Auth/AuthForm/AuthForm'));
const Canevas = lazy(() => import('../../components/User/Canevas/Canevas'));
const Hosting = lazy(() => import('../../components/User/Hosting/Hosting'));
const Admin = lazy(() => import('../../components/Admin/AdminPage/Admin'));
const Settings = lazy(() => import('../../components/User/Settings/SettingsWrapper'));
const AdminSettingsPage = lazy(() => import('../../components/Admin/settings/settings'));
const History = lazy(() => import('../../components/User/History/History'));

// Composant Route racine avec gestion intelligente selon vos spécifications
const RootRoute = () => {
  console.log('🏠 RootRoute: Composant appelé');
 
  const { isAuthenticated, loading, isFirstVisit, user } = useAuth();
  
  // Vérifier si c'est un retour de connexion OAuth
  const urlParams = new URLSearchParams(window.location.search);
  const authSuccess = urlParams.get('auth') === 'success';

  console.log('🏠 RootRoute: État auth =>', {
    isAuthenticated,
    loading,
    isFirstVisit,
    authSuccess,
    user: user ? { id: user.id, name: user.name, role: user.role } : null
  });
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  // PREMIÈRE VISITE : Toujours rediriger vers dashboard
  if (isFirstVisit && !authSuccess) {
    return (
      <Suspense fallback={<LoadingSpinner />}>
        <Landing />
      </Suspense>
    );
  }
  
  // VISITES SUIVANTES : Si authentifié, rediriger selon le rôle
  if (isAuthenticated && user) {
    // Si l'utilisateur est admin, rediriger vers l'interface admin
    if (user.role?.toLowerCase() === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Sinon, rediriger vers le dashboard utilisateur normal
    return <Navigate to="/dashboard" replace />;
  }
  
  // VISITES SUIVANTES : Si pas authentifié, afficher landing page
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Landing />
    </Suspense>
  );
};

// Composant Route d'authentification avec gestion de redirection
const AuthRoute = () => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  // Si déjà authentifié, rediriger selon le rôle
  if (isAuthenticated && user) {
    // Si l'utilisateur est admin, rediriger vers l'interface admin
    if (user.role?.toLowerCase() === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    // Sinon, rediriger vers le dashboard utilisateur normal
    return <Navigate to="/dashboard" replace />;
  }
  
  // Afficher le formulaire d'authentification avec les hooks connectés
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <AuthForm />
    </Suspense>
  );
};

// Composant Route admin avec redirection intelligente
const AdminRoute = () => {
  const { isAuthenticated, loading, user } = useAuth();
  
  console.log('🔧 AdminRoute: État auth =>', {
    isAuthenticated,
    loading,
    user: user ? { id: user.id, role: user.role } : null
  });
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  // Si pas authentifié, rediriger vers auth
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  // Si authentifié mais pas admin, rediriger vers dashboard
  if (user?.role?.toLowerCase() !== 'admin') {
    console.log('🚫 AdminRoute: Utilisateur non-admin redirigé vers dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  // Si admin, afficher l'interface admin
  console.log('✅ AdminRoute: Admin autorisé, affichage interface');
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Admin />
    </Suspense>
  );
};

// Configuration des routes avec composants directs
const routeConfig = {
  // Route racine avec logique de première visite
  '/': {
    component: RootRoute,
  },
  
  // Route Landing page
  '/landing': {
    component: Landing,
  },
  
  // Routes d'authentification
  '/auth': {
    component: AuthRoute,
  },
  
  // Routes du dashboard
  '/dashboard': {
    component: Dashboard,
    protected: true,
  },
  
  // Routes du Canevas
  '/Canevas/[projectId]': {
    component: Canevas,
    protected: true,
  },
  '/Canevas/[projectId]/[pageId]': {
    component: Canevas,
    protected: true,
  },
  
  // Routes d'hébergement
  '/hosting/:projectId': {
    component: Hosting,
    protected: true,
  },
  
  // Routes d'historique
  '/history/[projectId]': {
    component: History,
    protected: true,
  },
  
  // Routes des paramètres
  '/settings': {
    component: Settings,
    protected: true,
  },
  
  // Route admin avec redirection intelligente
  '/admin': {
    component: AdminRoute,
    protected: true,
  },
  
  // Route paramètres admin
  '/admin/settings': {
    component: AdminSettingsPage,
    protected: true,
    adminOnly: true,
  },
};

// Composant pour les routes protégées avec gestion d'authentification NextAuth
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  // Afficher le spinner pendant le chargement de l'authentification
  if (loading) {
    return <LoadingSpinner />;
  }
  
  // Si l'utilisateur n'est pas authentifié, rediriger vers la page d'auth
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  
  // Si la route nécessite des droits admin et que l'utilisateur n'est pas admin
  // ✅ Comparaison insensible à la casse pour gérer ADMIN/admin
  if (adminOnly && user?.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  // L'utilisateur est authentifié et a les bonnes permissions, afficher le contenu
  return children;
};

// Composant pour wrapper les layouts
const LayoutWrapper = ({ Layout, children }) => {
  if (!Layout) return children;
  
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Layout>{children}</Layout>
    </Suspense>
  );
};

// Composant pour les pages avec lazy loading
const PageWrapper = ({ Component, layout: Layout, protected: isProtected, adminOnly }) => {
  // Component est déjà un composant React (lazy ou normal)
  const content = (
    <LayoutWrapper Layout={Layout}>
      <Suspense fallback={<LoadingSpinner />}>
        <Component />
      </Suspense>
    </LayoutWrapper>
  );
  
  if (isProtected) {
    return (
      <ProtectedRoute adminOnly={adminOnly}>
        {content}
      </ProtectedRoute>
    );
  }
  
  return content;
};

// Fonction pour convertir les routes dynamiques en format React Router
const convertDynamicRoute = (path) => {
  return path.replace(/\[([^\]]+)\]/g, ':$1');
};

// Composant AppRouter principal
const AppRouter = () => {
  const routes = generateRoutes(routeConfig);
  
  return (
    <BrowserRouter>
      <Routes>
        {routes.map(({ path, component, layout, protected: isProtected, adminOnly }) => {
          const routePath = convertDynamicRoute(path);
          
          return (
            <Route
              key={path}
              path={routePath}
              element={
                <PageWrapper
                  Component={component}
                  layout={layout}
                  protected={isProtected}
                  adminOnly={adminOnly}
                />
              }
            />
          );
        })}
        
        {/* Route de fallback pour les 404 */}
        <Route 
          path="*" 
          element={
            <Suspense fallback={<LoadingSpinner />}>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                minHeight: '100vh',
                textAlign: 'center'
              }}>
                <h1>404 - Page non trouvée</h1>
                <p>La page que vous cherchez n'existe pas.</p>
                <a href="/" style={{ marginTop: '1rem', color: '#3b82f6' }}>
                  Retour à l'accueil
                </a>
              </div>
            </Suspense>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
