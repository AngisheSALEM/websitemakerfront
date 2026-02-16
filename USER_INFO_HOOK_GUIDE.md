# 📋 Guide d'Utilisation - Hook useUserInfo

## 🎯 **Vue d'ensemble**

Le hook `useUserInfo` fournit un accès complet aux informations utilisateur selon le schéma Prisma, avec gestion de l'authentification et mise en cache automatique.

## 🔧 **Import et Utilisation de Base**

```javascript
import { useUserInfo } from '../../../hooks';

const MyComponent = () => {
  const {
    userInfo,
    loading,
    error,
    displayName,
    initials,
    isPro,
    updateProfile,
    refresh
  } = useUserInfo();
  
  if (loading) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error.message}</div>;
  if (!userInfo) return <div>Aucune donnée utilisateur</div>;
  
  return (
    <div>
      <h1>Bonjour {displayName}</h1>
      <p>Plan: {userInfo.subscription.plan}</p>
    </div>
  );
};
```

## 📊 **Structure des Données Retournées**

### **Informations de Base**
```javascript
userInfo: {
  id: "user_123",
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  fullName: "John Doe",
  avatar: "https://...",
  bio: "Développeur passionné",
  emailVerified: true,
  role: "USER", // USER, ADMIN, MODERATOR
  status: "ACTIVE", // ACTIVE, SUSPENDED, PENDING
  lastLoginAt: "2024-01-15T10:30:00Z",
  createdAt: "2023-06-01T08:00:00Z",
  updatedAt: "2024-01-15T10:30:00Z"
}
```

### **Préférences Utilisateur**
```javascript
userInfo.preferences: {
  theme: "dark", // light, dark, auto
  language: "fr",
  timezone: "Europe/Paris",
  emailNotifications: true,
  pushNotifications: true,
  marketingEmails: false,
  weeklyDigest: true
}
```

### **Abonnement et Limites**
```javascript
userInfo.subscription: {
  plan: "PRO", // FREE, PRO, ENTERPRISE
  status: "ACTIVE",
  startDate: "2024-01-01T00:00:00Z",
  endDate: "2024-12-31T23:59:59Z",
  autoRenew: true,
  limits: {
    projects: 50,
    storage: 1000, // MB
    collaborators: 10,
    customDomains: 5,
    exportFormats: ["HTML", "React", "Vue"]
  }
}
```

### **Statistiques d'Utilisation**
```javascript
userInfo.stats: {
  totalProjects: 15,
  publishedProjects: 8,
  totalPages: 45,
  totalComponents: 120,
  storageUsed: 250, // MB
  collaborativeProjects: 3,
  deploymentsCount: 12,
  lastActivityAt: "2024-01-15T09:45:00Z"
}
```

### **Profil Étendu**
```javascript
userInfo.profile: {
  company: "Tech Corp",
  website: "https://johndoe.dev",
  location: "Paris, France",
  phone: "+33123456789",
  socialLinks: {
    twitter: "@johndoe",
    linkedin: "johndoe",
    github: "johndoe",
    portfolio: "https://portfolio.johndoe.dev"
  }
}
```

## 🛠 **Fonctions Disponibles**

### **1. Récupération des Données**
```javascript
const { fetchUserInfo, refresh } = useUserInfo();

// Rafraîchir manuellement
await refresh();

// Récupérer avec gestion d'erreur
try {
  const data = await fetchUserInfo();
  console.log('Données récupérées:', data);
} catch (error) {
  console.error('Erreur:', error);
}
```

### **2. Mise à Jour du Profil**
```javascript
const { updateProfile } = useUserInfo();

const handleUpdateProfile = async () => {
  try {
    await updateProfile({
      firstName: "Jane",
      lastName: "Smith",
      bio: "Nouvelle bio",
      profile: {
        company: "New Company",
        website: "https://newsite.com"
      }
    });
  } catch (error) {
    console.error('Erreur mise à jour:', error);
  }
};
```

### **3. Mise à Jour des Préférences**
```javascript
const { updatePreferences } = useUserInfo();

const handleThemeChange = async (newTheme) => {
  try {
    await updatePreferences({
      theme: newTheme,
      emailNotifications: true
    });
  } catch (error) {
    console.error('Erreur préférences:', error);
  }
};
```

### **4. Changement d'Avatar**
```javascript
const { updateAvatar } = useUserInfo();

const handleAvatarUpload = async (file) => {
  try {
    await updateAvatar(file);
    console.log('Avatar mis à jour');
  } catch (error) {
    console.error('Erreur avatar:', error);
  }
};

// Dans le JSX
<input 
  type="file" 
  accept="image/*" 
  onChange={(e) => handleAvatarUpload(e.target.files[0])} 
/>
```

### **5. Mise à Jour Générale**
```javascript
const { updateUserInfo } = useUserInfo();

const handleCompleteUpdate = async () => {
  try {
    await updateUserInfo({
      firstName: "New Name",
      preferences: {
        theme: "dark",
        language: "en"
      },
      profile: {
        company: "Updated Company"
      }
    });
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

## 🎨 **Helpers et Données Dérivées**

### **Helpers d'Interface**
```javascript
const {
  displayName,    // "John Doe" ou "John" ou "user@example.com"
  initials,       // "JD" ou "J" ou "U"
  isPro,          // true si plan !== 'FREE'
  canCreateProjects, // true si sous la limite
  storagePercentage, // 25 (pour 25%)
  isLoading,      // alias pour loading
  hasError,       // true si error existe
  isAuthenticated // état d'authentification
} = useUserInfo();
```

### **Utilisation dans l'Interface**
```javascript
// Avatar avec initiales de fallback
{userInfo.avatar ? (
  <img src={userInfo.avatar} alt={displayName} />
) : (
  <div className="avatar-placeholder">{initials}</div>
)}

// Badge de plan
{isPro && <span className="pro-badge">PRO</span>}

// Barre de progression du stockage
<div className="storage-bar">
  <div 
    className="storage-fill" 
    style={{ width: `${storagePercentage}%` }}
  />
  <span>{storagePercentage}% utilisé</span>
</div>

// Limitation de création
<button 
  disabled={!canCreateProjects}
  onClick={createNewProject}
>
  {canCreateProjects ? 'Nouveau Projet' : 'Limite atteinte'}
</button>
```

## 🔄 **Gestion du Cache**

### **Cache Automatique**
- Les données sont automatiquement mises en cache dans `localStorage`
- Récupération depuis le cache en cas d'erreur réseau
- Mise à jour du cache à chaque récupération réussie

### **Nettoyage du Cache**
```javascript
// Le cache est automatiquement nettoyé lors de la déconnexion
const { deleteAccount } = useUserInfo();

// Ou manuellement
localStorage.removeItem('userInfo');
```

## 🚨 **Gestion des Erreurs**

### **Types d'Erreurs Communes**
```javascript
const { error, hasError } = useUserInfo();

if (hasError) {
  switch (error.message) {
    case 'Utilisateur non authentifié':
      // Rediriger vers login
      break;
    case 'Token expiré':
      // Rafraîchir le token
      break;
    case 'Réseau indisponible':
      // Utiliser les données en cache
      break;
    default:
      // Erreur générique
      console.error('Erreur:', error);
  }
}
```

### **Retry et Fallback**
```javascript
const { error, refresh, userInfo } = useUserInfo();

const handleRetry = async () => {
  try {
    await refresh();
  } catch (retryError) {
    // Utiliser les données en cache si disponibles
    const cachedInfo = localStorage.getItem('userInfo');
    if (cachedInfo) {
      console.log('Utilisation des données en cache');
    }
  }
};
```

## 📱 **Exemples d'Utilisation Pratique**

### **1. Composant de Profil Utilisateur**
```javascript
const UserProfile = () => {
  const { 
    userInfo, 
    loading, 
    displayName, 
    updateProfile 
  } = useUserInfo();
  
  if (loading) return <ProfileSkeleton />;
  
  return (
    <div className="profile">
      <h1>{displayName}</h1>
      <ProfileForm 
        initialData={userInfo} 
        onSave={updateProfile} 
      />
    </div>
  );
};
```

### **2. Menu Utilisateur**
```javascript
const UserMenu = () => {
  const { userInfo, displayName, initials, isPro } = useUserInfo();
  
  return (
    <div className="user-menu">
      <div className="user-avatar">
        {userInfo?.avatar ? (
          <img src={userInfo.avatar} alt={displayName} />
        ) : (
          <span>{initials}</span>
        )}
      </div>
      <div className="user-info">
        <span className="name">{displayName}</span>
        {isPro && <span className="badge">PRO</span>}
      </div>
    </div>
  );
};
```

### **3. Dashboard avec Statistiques**
```javascript
const Dashboard = () => {
  const { userInfo, storagePercentage, canCreateProjects } = useUserInfo();
  
  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard 
          title="Projets" 
          value={userInfo?.stats.totalProjects} 
        />
        <StatCard 
          title="Stockage" 
          value={`${storagePercentage}%`} 
        />
      </div>
      
      <button 
        disabled={!canCreateProjects}
        className="create-project-btn"
      >
        Nouveau Projet
      </button>
    </div>
  );
};
```

### **4. Paramètres Utilisateur**
```javascript
const UserSettings = () => {
  const { 
    userInfo, 
    updatePreferences, 
    updateProfile 
  } = useUserInfo();
  
  const handleThemeChange = (theme) => {
    updatePreferences({
      ...userInfo.preferences,
      theme
    });
  };
  
  return (
    <div className="settings">
      <ThemeSelector 
        value={userInfo?.preferences.theme}
        onChange={handleThemeChange}
      />
      <ProfileEditor 
        data={userInfo?.profile}
        onSave={updateProfile}
      />
    </div>
  );
};
```

## 🔐 **Sécurité et Bonnes Pratiques**

### **1. Vérification d'Authentification**
```javascript
const { isAuthenticated, userInfo } = useUserInfo();

// Toujours vérifier avant d'utiliser les données
if (!isAuthenticated || !userInfo) {
  return <LoginPrompt />;
}
```

### **2. Gestion des Permissions**
```javascript
const { userInfo } = useUserInfo();

// Vérifier le rôle avant d'afficher du contenu admin
if (userInfo?.role === 'ADMIN') {
  return <AdminPanel />;
}

// Vérifier le statut du compte
if (userInfo?.status === 'SUSPENDED') {
  return <AccountSuspendedMessage />;
}
```

### **3. Validation des Données**
```javascript
const { updateProfile } = useUserInfo();

const handleSave = async (formData) => {
  // Valider avant d'envoyer
  if (!formData.firstName?.trim()) {
    throw new Error('Le prénom est requis');
  }
  
  if (formData.email && !isValidEmail(formData.email)) {
    throw new Error('Email invalide');
  }
  
  await updateProfile(formData);
};
```

---

## 🎯 **Résumé**

Le hook `useUserInfo` est votre interface principale pour :
- **Récupérer** toutes les informations utilisateur
- **Mettre à jour** le profil et les préférences  
- **Gérer** l'avatar et les données personnelles
- **Accéder** aux statistiques et limites d'abonnement
- **Bénéficier** de helpers pour l'interface utilisateur

Il s'intègre parfaitement avec le système d'authentification existant et fournit une expérience utilisateur fluide avec mise en cache automatique ! 🚀
