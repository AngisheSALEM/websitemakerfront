// utils/adminNotifications.js
// Fonctions utilitaires pour envoyer des notifications admin automatiques

const API_BASE_URL = 'http://localhost:3000';

/**
 * Créer une notification admin
 */
async function createAdminNotification(notificationData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/notifications`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notificationData)
    });

    if (!response.ok) {
      throw new Error('Erreur création notification');
    }

    return await response.json();
  } catch (error) {
    console.error('❌ Erreur notification admin:', error);
    return null;
  }
}

/**
 * Notifier qu'un utilisateur a été banni
 */
export async function notifyUserBanned(userName, userEmail, reason, adminName) {
  return createAdminNotification({
    type: 'WARNING',
    title: 'Utilisateur banni',
    message: `${adminName} a banni l'utilisateur ${userName} (${userEmail}). Raison: ${reason}`,
    metadata: {
      action: 'USER_BANNED',
      userName,
      userEmail,
      reason,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un utilisateur a été réhabilité
 */
export async function notifyUserRehabilitatedAdmin(userName, userEmail, adminName) {
  return createAdminNotification({
    type: 'SUCCESS',
    title: 'Utilisateur réhabilité',
    message: `${adminName} a réhabilité l'utilisateur ${userName} (${userEmail})`,
    metadata: {
      action: 'USER_REHABILITATED',
      userName,
      userEmail,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un composant a été ajouté
 */
export async function notifyComponentAdded(componentName, categoryName, adminName) {
  return createAdminNotification({
    type: 'SUCCESS',
    title: 'Nouveau composant',
    message: `${adminName} a ajouté le composant "${componentName}" dans la catégorie "${categoryName}"`,
    metadata: {
      action: 'COMPONENT_ADDED',
      componentName,
      categoryName,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un composant a été supprimé
 */
export async function notifyComponentDeleted(componentName, adminName) {
  return createAdminNotification({
    type: 'INFO',
    title: 'Composant supprimé',
    message: `${adminName} a supprimé le composant "${componentName}"`,
    metadata: {
      action: 'COMPONENT_DELETED',
      componentName,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un projet a été déployé
 */
export async function notifyProjectDeployed(projectName, userName, userEmail, deploymentUrl) {
  return createAdminNotification({
    type: 'INFO',
    title: 'Nouveau déploiement',
    message: `${userName} (${userEmail}) vient d'héberger le projet "${projectName}"`,
    metadata: {
      action: 'PROJECT_DEPLOYED',
      projectName,
      userName,
      userEmail,
      deploymentUrl,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier les statistiques journalières de déploiement
 */
export async function notifyDailyDeploymentStats(count, date = new Date().toLocaleDateString('fr-FR')) {
  return createAdminNotification({
    type: 'INFO',
    title: 'Statistiques journalières',
    message: `Nombre d'hébergements aujourd'hui (${date}): ${count} projet${count > 1 ? 's' : ''}`,
    metadata: {
      action: 'DAILY_STATS',
      count,
      date,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un nouvel utilisateur s'est inscrit
 */
export async function notifyUserRegistered(userName, userEmail) {
  return createAdminNotification({
    type: 'SUCCESS',
    title: 'Nouvel utilisateur',
    message: `${userName} (${userEmail}) vient de s'inscrire sur la plateforme`,
    metadata: {
      action: 'USER_REGISTERED',
      userName,
      userEmail,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un nouveau projet a été créé
 */
export async function notifyProjectCreated(projectName, userName, userEmail, templateType) {
  return createAdminNotification({
    type: 'INFO',
    title: 'Nouveau projet',
    message: `${userName} (${userEmail}) a créé le projet "${projectName}" (Template: ${templateType})`,
    metadata: {
      action: 'PROJECT_CREATED',
      projectName,
      userName,
      userEmail,
      templateType,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un feedback a été reçu
 */
export async function notifyFeedbackReceived(userName, userEmail, subject, priority = 'normal') {
  return createAdminNotification({
    type: priority === 'high' ? 'WARNING' : 'INFO',
    title: 'Nouveau feedback',
    message: `${userName} (${userEmail}) a envoyé un feedback: "${subject}"`,
    metadata: {
      action: 'FEEDBACK_RECEIVED',
      userName,
      userEmail,
      subject,
      priority,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'un projet a été supprimé
 */
export async function notifyProjectDeleted(projectName, adminName) {
  return createAdminNotification({
    type: 'WARNING',
    title: 'Projet supprimé',
    message: `${adminName} a supprimé le projet "${projectName}"`,
    metadata: {
      action: 'PROJECT_DELETED',
      projectName,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier qu'une catégorie a été ajoutée
 */
export async function notifyCategoryAdded(categoryName, adminName) {
  return createAdminNotification({
    type: 'SUCCESS',
    title: 'Nouvelle catégorie',
    message: `${adminName} a créé la catégorie "${categoryName}"`,
    metadata: {
      action: 'CATEGORY_ADDED',
      categoryName,
      adminName,
      timestamp: new Date().toISOString()
    }
  });
}

/**
 * Notifier les statistiques hebdomadaires
 */
export async function notifyWeeklyStats(stats) {
  const { newUsers, newProjects, deployments, feedbacks } = stats;
  return createAdminNotification({
    type: 'INFO',
    title: 'Statistiques hebdomadaires',
    message: `Cette semaine: ${newUsers} nouveaux utilisateurs, ${newProjects} projets créés, ${deployments} déploiements, ${feedbacks} feedbacks`,
    metadata: {
      action: 'WEEKLY_STATS',
      ...stats,
      timestamp: new Date().toISOString()
    }
  });
}
