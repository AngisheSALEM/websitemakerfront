# 🧪 Guide de Test - Nouveau Système de Routing

## 🎯 **Objectifs des Tests**

Valider que le système de routing fonctionne selon vos spécifications :
1. **Première visite** → Redirection automatique vers dashboard
2. **Visites suivantes + Authentifié** → Dashboard avec données de session
3. **Visites suivantes + Non authentifié** → Landing page

## 🔧 **Outils de Test Disponibles**

### **1. Panel de Debug (Mode Développement)**
- **Localisation** : Coin supérieur droit de l'écran
- **Fonctionnalités** :
  - Affichage de l'état d'authentification en temps réel
  - Simulation de différents scénarios
  - Inspection du localStorage
  - Navigation rapide entre les routes

### **2. Console Navigateur**
- **F12** → Onglet Console
- **Application** → Local Storage → localhost:5174
- Vérification des données stockées

## 📋 **Scénarios de Test**

### **Test 1 : Première Visite Simulée**

#### **Étapes :**
1. **Ouvrir** http://127.0.0.1:55673
2. **Cliquer** sur "🔄 Simuler première visite" dans le debug panel
3. **Observer** la redirection automatique

#### **Résultat Attendu :**
```
✅ Redirection immédiate vers /dashboard
✅ Si non authentifié → Redirection vers /auth
✅ Affichage du formulaire d'authentification
```

### **Test 2 : Utilisateur Authentifié avec Session**

#### **Étapes :**
1. **Cliquer** sur "👤 Simuler utilisateur connecté" dans le debug panel
2. **Rafraîchir** la page (F5)
3. **Observer** le comportement

#### **Résultat Attendu :**
```
✅ Redirection automatique vers /dashboard
✅ Affichage du dashboard avec données utilisateur
✅ Pas de passage par la page d'authentification
✅ Données de session visibles (nom, email, etc.)
```

### **Test 3 : Utilisateur Non Authentifié (Visite Récurrente)**

#### **Étapes :**
1. **Cliquer** sur "🚪 Se déconnecter" dans le debug panel
2. **Aller** sur la route racine `/`
3. **Observer** l'affichage

#### **Résultat Attendu :**
```
✅ Affichage de la Landing Page
✅ Pas de redirection automatique
✅ Possibilité de naviguer vers /auth manuellement
```

### **Test 4 : Persistance des Données**

#### **Étapes :**
1. **Se connecter** avec un utilisateur simulé
2. **Fermer** l'onglet du navigateur
3. **Rouvrir** l'application
4. **Observer** la récupération des données

#### **Résultat Attendu :**
```
✅ Données utilisateur récupérées automatiquement
✅ Pas de nouvelle authentification requise
✅ Dashboard affiché directement
```

## 🔍 **Vérifications Techniques**

### **1. LocalStorage**
Ouvrir **F12** → **Application** → **Local Storage** → **localhost:5174**

#### **Données à Vérifier :**
```javascript
// Token d'authentification
token: "mock-jwt-token-123"

// Données utilisateur
user: '{"id":"123","name":"John Doe","email":"john@example.com","role":"user"}'

// Flag de visite
hasVisited: "true"
```

### **2. État du Hook useAuth**
Dans le debug panel, vérifier :

#### **Première Visite :**
```
État actuel: ❌ Non authentifié
Première visite: ✅ Oui
Utilisateur: Aucun
Route: /dashboard → /auth
```

#### **Utilisateur Connecté :**
```
État actuel: ✅ Authentifié
Première visite: ❌ Non
Utilisateur: John Doe
Route: /dashboard
```

### **3. Navigation Programmatique**
Tester les boutons de navigation rapide :
- **Home** → Route racine avec logique conditionnelle
- **Auth** → Formulaire d'authentification
- **Dashboard** → Tableau de bord (protégé)
- **Admin** → Interface admin (protégé + admin uniquement)

## 🚨 **Problèmes Potentiels et Solutions**

### **Problème 1 : Boucle de Redirection**
**Symptôme :** L'application redirige en boucle entre routes
**Solution :** Vérifier que `isFirstVisit` se met à `false` après la première visite

### **Problème 2 : Données Non Persistées**
**Symptôme :** L'utilisateur doit se reconnecter à chaque visite
**Solution :** Vérifier que le localStorage contient bien `token` et `user`

### **Problème 3 : Routes Non Trouvées**
**Symptôme :** Erreur 404 ou composants non trouvés
**Solution :** Vérifier les imports avec la nouvelle arborescence

## 📊 **Checklist de Validation**

### **Fonctionnalités de Base**
- [ ] **Première visite** → Dashboard automatique
- [ ] **Utilisateur authentifié** → Dashboard avec session
- [ ] **Utilisateur non authentifié** → Landing page
- [ ] **Routes protégées** → Redirection auth si nécessaire

### **Persistance des Données**
- [ ] **Token JWT** stocké et récupéré
- [ ] **Données utilisateur** persistées
- [ ] **Flag de visite** géré correctement
- [ ] **Session valide** après fermeture/réouverture

### **Interface Utilisateur**
- [ ] **Debug panel** visible en développement
- [ ] **Navigation fluide** entre les routes
- [ ] **Messages d'erreur** clairs si problème
- [ ] **Loading states** pendant les vérifications

### **Sécurité**
- [ ] **Routes admin** protégées par rôle
- [ ] **Tokens invalides** nettoyés automatiquement
- [ ] **Vérification serveur** des sessions
- [ ] **Redirection sécurisée** après authentification

## 🎯 **Résultats Attendus**

### **Expérience Utilisateur Optimale**
1. **Nouveaux utilisateurs** → Onboarding direct vers dashboard
2. **Utilisateurs récurrents** → Accès immédiat avec session
3. **Visiteurs** → Landing page attractive
4. **Transitions fluides** → Pas de clignotements ou erreurs

### **Performance**
- **Chargement rapide** grâce à la vérification localStorage
- **Lazy loading** des composants non critiques
- **Mise en cache** des données utilisateur
- **Optimisation** des re-renders

---

## 🚀 **Lancement des Tests**

### **URL de Test**
```
http://127.0.0.1:55673
```

### **Commandes Utiles**
```bash
# Redémarrer le serveur
npm run dev

# Vider le cache navigateur
Ctrl + Shift + R

# Ouvrir les outils développeur
F12
```

**L'application est maintenant prête pour les tests avec la nouvelle logique de routing !** 🎯

Utilisez le debug panel pour tester tous les scénarios et valider que le comportement correspond exactement à vos spécifications.
