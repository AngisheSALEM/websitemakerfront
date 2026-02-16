// Hook d'authentification NextAuth avec cookies HttpOnly
import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export function useSecureAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const navigate = useNavigate();

  // Vérification session NextAuth via cookies HttpOnly
  const checkSession = useCallback(async () => {
    console.log('🔄 checkSession: Début vérification session NextAuth...');
    try {
      // Vérifier d'abord le localStorage pour la première visite
      const hasVisited = localStorage.getItem('hasVisited');
      if (!hasVisited) {
        setIsFirstVisit(true);
        localStorage.setItem('hasVisited', 'true');
      }

      const url = `${API_BASE_URL}/auth/me`;
      console.log('🔄 checkSession: URL appelée =>', url);
      
      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include', // ✅ Inclure les cookies NextAuth
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('🔄 checkSession: Réponse reçue =>', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          console.log('🔐 Session NextAuth valide - utilisateur récupéré');
          setUser(data.user);
          // Mettre à jour le localStorage pour la persistance
          localStorage.setItem('user', JSON.stringify(data.user));
          return true;
        }
      }
      
      // Vérifier le localStorage en cas d'échec
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        console.log('🔐 Utilisateur chargé depuis localStorage:', userData.email);
        return true;
      }
      
      console.log('🔓 Session invalide - Status:', response.status);
      setUser(null);
      return false;
    } catch (error) {
      console.error('❌ Erreur vérification session:', error);
      // Vérifier le localStorage en cas d'erreur réseau
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        return true;
      }
      setUser(null);
      return false;
    }
  }, []);

  // Connexion avec Google via NextAuth
  const loginWithGoogle = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Redirection vers NextAuth Google
      window.location.href = `${API_BASE_URL}/auth/signin/google`;
    } catch (error) {
      console.error('❌ Erreur lors de la connexion Google:', error);
      setError(error.message);
      setLoading(false);
      throw error;
    }
  }, []);

  // Fonction de déconnexion
  const logout = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔓 Déconnexion NextAuth en cours...');
      
      // Déconnexion NextAuth - supprime la session côté serveur
      const response = await fetch(`${API_BASE_URL}/auth/signout`, {
        method: 'POST',
        credentials: 'include' // ✅ Important pour envoyer les cookies de session
      });
      
      console.log('✅ Session NextAuth supprimée côté serveur');
      
      // Nettoyer le localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('hasVisited');
      
      // Nettoyer l'état
      setUser(null);
      
      console.log('✅ Déconnexion complète - redirection vers /auth');
      
      // Redirection vers la page d'authentification
      navigate('/auth');
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error);
      // Même en cas d'erreur, on nettoie et redirige
      localStorage.removeItem('user');
      localStorage.removeItem('hasVisited');
      setUser(null);
      navigate('/auth');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // ✅ Fonction d'envoi OTP (vraie implémentation)
  const sendOTP = useCallback(async (email) => {
    try {
      console.log('📧 Envoi OTP pour:', email);
      
      const response = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Erreur envoi OTP:', data.error);
        setError(data.error);
        
        // Si c'est un cooldown (429), retourner le temps restant
        if (response.status === 429 && data.cooldown) {
          return { 
            success: false, 
            error: data.error,
            cooldown: data.cooldown 
          };
        }
        
        return { success: false, error: data.error };
      }

      console.log('✅ OTP envoyé avec succès');
      return { success: true };
      
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi de l\'OTP:', error);
      setError('Erreur lors de l\'envoi du code');
      return { success: false, error: 'Erreur lors de l\'envoi du code' };
    }
  }, []);

  // ✅ Fonction de vérification OTP (vraie implémentation)
  const verifyOTP = useCallback(async (email, code) => {
    try {
      console.log('🔍 Vérification OTP pour:', email);
      
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Erreur vérification OTP:', data.error);
        setError(data.error);
        return false;
      }

      console.log('✅ OTP vérifié avec succès');
      return true;
      
    } catch (error) {
      console.error('❌ Erreur lors de la vérification de l\'OTP:', error);
      setError('Erreur lors de la vérification du code');
      return false;
    }
  }, []);

  // ✅ Fonction d'inscription EMAIL/PASSWORD (crée le compte ET la session NextAuth)
  const signup = useCallback(async (userData) => {
    try {
      setLoading(true);
      console.log('📝 Inscription email/password pour:', userData.email);
      
      // Créer le compte (l'API créera aussi le cookie NextAuth)
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email: userData.email,
          password: userData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('❌ Erreur inscription:', data.error);
        setError(data.error);
        throw new Error(data.error);
      }

      console.log('✅ Inscription réussie avec session NextAuth:', data.user);
      
      // Vérifier la session NextAuth créée
      await checkSession();
      
      // ✅ Redirection automatique selon le rôle
      const userRole = data.user?.role?.toLowerCase();
      if (userRole === 'admin') {
        console.log('🔀 Redirection vers /admin');
        navigate('/admin');
      } else {
        console.log('🔀 Redirection vers /dashboard');
        navigate('/dashboard');
      }
      
      return data;
      
    } catch (error) {
      console.error('❌ Erreur lors de l\'inscription:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [navigate, checkSession]);

  // ✅ Fonction de connexion EMAIL/PASSWORD (crée une session NextAuth via notre API)
  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      console.log('🔐 Connexion email/password pour:', email);
      
      // Appeler notre API /auth/login qui vérifie les credentials
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        const errorMsg = data.error || 'Erreur de connexion';
        console.error('❌ Erreur connexion:', errorMsg);
        setError(errorMsg);
        throw new Error(errorMsg);
      }

      console.log('✅ Connexion réussie, récupération session...');
      
      // Vérifier la session
      await checkSession();
      
      // ✅ Redirection automatique selon le rôle
      const userRole = data.user?.role?.toLowerCase();
      if (userRole === 'admin') {
        console.log('🔀 Redirection vers /admin');
        navigate('/admin');
      } else {
        console.log('🔀 Redirection vers /dashboard');
        navigate('/dashboard');
      }
      
      return data;
      
    } catch (error) {
      console.error('❌ Erreur lors de la connexion:', error);
      setError(error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [navigate, checkSession]);

  // Référence stable pour checkSession
  const checkSessionRef = useRef(checkSession);
  useEffect(() => {
    checkSessionRef.current = checkSession;
  }, [checkSession]);

  // Vérification session au chargement (UNE SEULE FOIS)
  useEffect(() => {
    const initAuth = async () => {
      console.log('🔄 initAuth: Début initialisation auth NextAuth...');
      
      try {
        await checkSessionRef.current();
      } catch (error) {
        console.error('❌ initAuth: Erreur lors de la vérification session:', error);
        setUser(null);
      } finally {
        console.log('🔄 initAuth: Fin initialisation - setLoading(false)');
        setLoading(false);
      }
    };

    initAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // ✅ Vide = s'exécute UNE SEULE FOIS au montage

  console.log('🔐 useSecureAuth: État =>', { 
    userId: user?.id || null, 
    isAuthenticated: !!user, 
    loading, 
    isFirstVisit 
  });

  return {
    user,
    loading,
    error,
    isFirstVisit,
    login,
    signup,
    loginWithGoogle,
    sendOTP,
    verifyOTP,
    logout,
    checkSession,
    isAuthenticated: !!user,
  };
}
