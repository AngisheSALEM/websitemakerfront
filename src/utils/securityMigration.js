// Script de migration sécurisée - Nettoie les données sensibles du localStorage
// À exécuter UNE FOIS lors du déploiement de la version sécurisée

export function migrateToSecureAuth() {
  console.log('🔒 MIGRATION SÉCURISÉE : Début du nettoyage...');

  // ❌ Données sensibles à supprimer
  const sensitiveKeys = [
    'user',           // Données utilisateur complètes
    'token',          // Tokens JWT exposés
    'authToken',      // Anciens tokens
    'userData',       // Variantes de données utilisateur
    'userInfo',
    'session',
    'userSession'
  ];

  // ✅ Données non-sensibles à conserver
  const safeKeys = [
    'hasVisited',     // Préférence première visite
    'theme',          // Thème UI
    'language',       // Langue
    'userPreferences' // Préférences générales
  ];

  let deletedCount = 0;
  let keptCount = 0;

  // Parcourir tout le localStorage
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    
    if (sensitiveKeys.includes(key)) {
      console.log(`🗑️ Suppression donnée sensible: ${key}`);
      localStorage.removeItem(key);
      deletedCount++;
    } else if (safeKeys.includes(key)) {
      console.log(`✅ Conservation donnée sûre: ${key}`);
      keptCount++;
    } else {
      // Vérifier si la clé contient des patterns sensibles
      const isSensitive = sensitiveKeys.some(pattern => 
        key.toLowerCase().includes(pattern.toLowerCase())
      );
      
      if (isSensitive) {
        console.log(`🗑️ Suppression pattern sensible: ${key}`);
        localStorage.removeItem(key);
        deletedCount++;
      } else {
        console.log(`⚠️ Clé inconnue conservée: ${key}`);
        keptCount++;
      }
    }
  }

  // Ajouter un marqueur de migration
  localStorage.setItem('securityMigrationCompleted', new Date().toISOString());

  console.log(`✅ MIGRATION TERMINÉE: ${deletedCount} supprimées, ${keptCount} conservées`);
  
  return {
    deleted: deletedCount,
    kept: keptCount,
    migrationDate: new Date().toISOString()
  };
}

// Vérifier si la migration a déjà été effectuée
export function isMigrationCompleted() {
  return !!localStorage.getItem('securityMigrationCompleted');
}

// Vérifier les vulnérabilités actuelles
export function auditLocalStorageSecurity() {
  const vulnerabilities = [];
  const sensitivePatterns = ['user', 'token', 'auth', 'session', 'password', 'email'];
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    
    // Vérifier les clés sensibles
    const hasSensitiveKey = sensitivePatterns.some(pattern => 
      key.toLowerCase().includes(pattern)
    );
    
    // Vérifier les valeurs sensibles (emails, IDs, etc.)
    const hasSensitiveValue = value && (
      value.includes('@') ||           // Email
      value.includes('eyJ') ||         // JWT token
      /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i.test(value) // UUID
    );
    
    if (hasSensitiveKey || hasSensitiveValue) {
      vulnerabilities.push({
        key,
        reason: hasSensitiveKey ? 'Clé sensible' : 'Valeur sensible détectée',
        severity: hasSensitiveKey ? 'HIGH' : 'MEDIUM',
        preview: value ? value.substring(0, 50) + '...' : null
      });
    }
  }
  
  return {
    vulnerabilityCount: vulnerabilities.length,
    vulnerabilities,
    isSecure: vulnerabilities.length === 0
  };
}

// Auto-migration au chargement de l'app (une seule fois)
export function autoMigrateOnAppStart() {
  if (!isMigrationCompleted()) {
    console.log('🔒 Auto-migration sécurisée détectée...');
    const result = migrateToSecureAuth();
    
    // Optionnel : notifier l'utilisateur
    if (result.deleted > 0) {
      console.log('🔒 Migration sécurisée terminée pour protéger vos données');
    }
    
    return result;
  } else {
    console.log('✅ Migration sécurisée déjà effectuée');
    return null;
  }
}
