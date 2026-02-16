// Service pour la gestion des invitations de collaborateurs
class InvitationService {
  constructor() {
    this.API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
  }

  // Fonction utilitaire pour les appels API
  async apiCall(url, options = {}) {
    const response = await fetch(`${this.API_BASE_URL}${url}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Erreur ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // 📧 Envoyer une invitation par email
  async sendEmailInvitation(data) {
    return await this.apiCall('/api/invitations/create', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        type: 'EMAIL'
      }),
    });
  }

  // 🔗 Générer un lien d'invitation
  async generateInviteLink(projectId, role = 'member') {
    const response = await this.apiCall('/api/invitations/generate-link', {
      method: 'POST',
      body: JSON.stringify({
        projectId,
        role,
        type: 'LINK'
      }),
    });

    return {
      ...response,
      fullUrl: `${window.location.origin}/invite/${response.token}`
    };
  }

  // ✅ Accepter une invitation via token
  async acceptInvitation(token) {
    return await this.apiCall(`/api/invitations/accept/${token}`, {
      method: 'POST',
    });
  }

  // 📋 Récupérer les invitations en attente d'un projet
  async getPendingInvitations(projectId) {
    return await this.apiCall(`/api/invitations/pending?projectId=${projectId}`);
  }

  // 🗑️ Révoquer une invitation
  async revokeInvitation(invitationId) {
    return await this.apiCall(`/api/invitations/${invitationId}/revoke`, {
      method: 'DELETE',
    });
  }

  // 🔄 Renvoyer une invitation
  async resendInvitation(invitationId) {
    return await this.apiCall(`/api/invitations/${invitationId}/resend`, {
      method: 'POST',
    });
  }

  // 📊 Statistiques des invitations
  async getInvitationStats(projectId) {
    return await this.apiCall(`/api/invitations/stats?projectId=${projectId}`);
  }
}

export const invitationService = new InvitationService();
export default invitationService;
