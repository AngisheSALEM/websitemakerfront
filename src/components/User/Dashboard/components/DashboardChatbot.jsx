import React, { useState, useRef, useEffect } from 'react';
import './DashboardChatbot.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DashboardChatbot = ({ isOpen, toggleChatbot, showToast }) => {
  const [messages, setMessages] = useState([
    {
      id: Date.now(),
      role: 'bot',
      content: 'Bonjour ! Je suis votre assistant WebsiteMaker. Je peux vous aider à naviguer dans l\'application et répondre à vos questions. Comment puis-je vous aider ?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus sur l'input quand le chat s'ouvre
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Formater l'heure
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  // Envoyer un message
  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Préparer l'historique de conversation
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role === 'bot' ? 'assistant' : 'user',
        content: msg.content
      }));

      // Appeler l'API
      const response = await fetch(`${API_URL}/ai/dashboard-help`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          message: messageText,
          context: 'dashboard',
          conversationHistory
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec l\'IA');
      }

      const data = await response.json();
      
      const botMessage = {
        id: Date.now() + 1,
        role: 'bot',
        content: data.response || data.message,
        timestamp: new Date().toISOString(),
        suggestions: data.suggestions || []
      };

      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      console.error('Erreur chatbot:', error);
      
      // Réponse locale de secours
      const fallbackResponse = getFallbackResponse(messageText);
      
      const botMessage = {
        id: Date.now() + 1,
        role: 'bot',
        content: fallbackResponse.message,
        timestamp: new Date().toISOString(),
        suggestions: fallbackResponse.suggestions || []
      };
      
      setMessages(prev => [...prev, botMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Réponses de secours locales
  const getFallbackResponse = (question) => {
    const q = question.toLowerCase();
    
    if (q.includes('créer') || q.includes('nouveau projet')) {
      return {
        message: '🎨 Pour créer un nouveau projet :\n\n1. Cliquez sur le bouton "+ Nouveau projet" en haut à droite\n2. Remplissez le nom et la description\n3. Choisissez un template (Portfolio, Blog, E-commerce, Landing)\n4. Cliquez sur "Créer le projet"\n\nVotre projet sera créé avec un schéma de base de données adapté !',
        suggestions: ['Comment modifier un projet ?', 'Où trouver mes projets hébergés ?']
      };
    }
    
    if (q.includes('héberg') || q.includes('deploy') || q.includes('publier')) {
      return {
        message: '🚀 Pour héberger votre projet :\n\n1. Ouvrez votre projet en cliquant sur "Ouvrir"\n2. Dans le Canvas, cliquez sur l\'onglet "Hébergement" en haut\n3. Configurez votre déploiement Vercel\n4. Cliquez sur "Déployer"\n\nVotre projet sera automatiquement marqué comme "Hébergé" dans le dashboard !',
        suggestions: ['Comment filtrer mes projets ?', 'Où voir mes collaborateurs ?']
      };
    }
    
    if (q.includes('filtre') || q.includes('recherche') || q.includes('trouver')) {
      return {
        message: '🔍 Pour filtrer vos projets :\n\n• **Barre de recherche** : Recherchez par nom de projet\n• **Statuts** : En cours / Terminé / Hébergé\n• **Types** : Portfolio / Blog / E-commerce / Landing\n• **Tri** : Par date ou par nom\n\nUtilisez les menus déroulants en haut de la page !',
        suggestions: ['Comment supprimer un projet ?', 'Comment inviter un collaborateur ?']
      };
    }
    
    if (q.includes('collaborat') || q.includes('invit') || q.includes('partag')) {
      return {
        message: '👥 Pour gérer les collaborateurs :\n\n1. Cliquez sur "Collaborateurs" dans la sidebar gauche\n2. Cliquez sur "+ Inviter un collaborateur"\n3. Entrez l\'email du collaborateur\n4. Envoyez l\'invitation\n\nVous pouvez aussi voir tous vos collaborateurs dans la liste !',
        suggestions: ['Comment créer un projet ?', 'Où voir les statistiques ?']
      };
    }
    
    if (q.includes('supprim') || q.includes('efface') || q.includes('delete')) {
      return {
        message: '🗑️ Pour supprimer un projet :\n\n1. Trouvez votre projet dans la grille\n2. Cliquez sur le bouton "..." (trois points)\n3. Sélectionnez "Supprimer"\n4. Confirmez la suppression\n\n⚠️ Attention : Cette action est irréversible !',
        suggestions: ['Comment créer un nouveau projet ?', 'Comment héberger un projet ?']
      };
    }
    
    if (q.includes('statist') || q.includes('nombre') || q.includes('combien')) {
      return {
        message: '📊 Les statistiques se trouvent dans la sidebar gauche :\n\n• **Créés** : Nombre total de projets créés\n• **Exportés** : Projets exportés\n• **Hébergés** : Projets déployés en ligne\n• **Trafic** : Statistiques de visites (bientôt disponible)\n\nVous pouvez aussi filtrer par statut pour voir chaque catégorie !',
        suggestions: ['Comment filtrer mes projets ?', 'Comment inviter un collaborateur ?']
      };
    }
    
    if (q.includes('canvas') || q.includes('éditeur') || q.includes('modifier')) {
      return {
        message: '🎨 Pour accéder au Canvas (éditeur) :\n\n1. Cliquez sur le bouton "Ouvrir" sur la carte de votre projet\n2. Vous serez redirigé vers l\'éditeur Canvas\n3. Là, vous pourrez :\n   • Ajouter des éléments (texte, images, boutons...)\n   • Modifier le design\n   • Gérer les pages\n   • Configurer la base de données\n   • Héberger votre site',
        suggestions: ['Comment créer un projet ?', 'Comment héberger un projet ?']
      };
    }
    
    // Réponse par défaut
    return {
      message: '🤔 Je peux vous aider avec :\n\n• Créer et gérer vos projets\n• Héberger vos sites\n• Filtrer et rechercher\n• Inviter des collaborateurs\n• Naviguer dans l\'application\n\nPosez-moi une question plus précise !',
      suggestions: [
        'Comment créer un nouveau projet ?',
        'Comment héberger mon site ?',
        'Où trouver mes collaborateurs ?'
      ]
    };
  };

  // Gérer l'envoi du formulaire
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  // Gérer les suggestions
  const handleSuggestion = (suggestionText) => {
    sendMessage(suggestionText);
  };

  if (!isOpen) return null;

  return (
    <div className="dashboard-chatbot">
      <div className="chatbot-header">
        <h4><i className="ri-customer-service-2-line"></i> Assistant WebsiteMaker</h4>
        <button className="icon-btn" onClick={toggleChatbot} title="Fermer le chat">
          <i className="ri-close-line"></i>
        </button>
      </div>
      
      <div className="chat-messages">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className={`message ${message.role === 'bot' ? 'bot-message' : 'user-message'}`}
          >
            <div className="message-avatar">
              <i className={message.role === 'bot' ? 'ri-robot-line' : 'ri-user-line'}></i>
            </div>
            <div className="message-content">
              <p style={{ whiteSpace: 'pre-line' }}>{message.content}</p>
              {message.suggestions && message.suggestions.length > 0 && (
                <div className="message-suggestions">
                  {message.suggestions.map((suggestion, idx) => (
                    <button 
                      key={idx} 
                      className="suggestion-chip"
                      onClick={() => handleSuggestion(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
              <span className="message-time">{formatTime(message.timestamp)}</span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message bot-message loading-message">
            <div className="message-avatar">
              <i className="ri-robot-line"></i>
            </div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="chat-input-container">
        <form onSubmit={handleSubmit} className="chat-input-wrapper">
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Posez votre question..." 
            maxLength="500"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="send-btn" 
            title="Envoyer"
            disabled={isLoading || !inputValue.trim()}
          >
            <i className="ri-send-plane-line"></i>
          </button>
        </form>
        <div className="chat-quick-actions">
          <button 
            className="quick-action-btn"
            onClick={() => handleSuggestion('Comment créer un nouveau projet ?')}
            disabled={isLoading}
          >
            <i className="ri-add-circle-line"></i>
            Créer un projet
          </button>
          <button 
            className="quick-action-btn"
            onClick={() => handleSuggestion('Comment héberger mon site ?')}
            disabled={isLoading}
          >
            <i className="ri-rocket-line"></i>
            Héberger
          </button>
          <button 
            className="quick-action-btn"
            onClick={() => handleSuggestion('Où trouver mes collaborateurs ?')}
            disabled={isLoading}
          >
            <i className="ri-team-line"></i>
            Collaborateurs
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardChatbot;
