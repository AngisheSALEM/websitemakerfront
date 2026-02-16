import React, { useState, useRef, useEffect } from 'react';
import { uid } from '../elementUtils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const ChatbotPanel = ({ toggleChatbot, state, setState, addElement, updateElement, deleteElement, showToast }) => {
  const [messages, setMessages] = useState([
    {
      id: uid(),
      role: 'bot',
      content: 'Bonjour ! Je suis votre assistant IA. Je peux vous aider à améliorer votre canvas en ajoutant, modifiant ou optimisant des éléments. Que souhaitez-vous faire ?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus sur l'input au montage
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Formater l'heure
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  // Envoyer un message à l'IA
  const sendMessage = async (messageText) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage = {
      id: uid(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Préparer le contexte du canvas
      const canvasContext = {
        currentPage: state.currentPage,
        pages: state.pages,
        selectedElement: state.selected,
        totalElements: state.pages?.[state.currentPage]?.elements?.length || 0,
        canvasSize: {
          width: state.canvasWidth,
          height: state.canvasHeight
        }
      };

      // Préparer l'historique de conversation (derniers 10 messages)
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role === 'bot' ? 'assistant' : 'user',
        content: msg.content
      }));

      // Appeler l'API
      const response = await fetch(`${API_URL}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          message: messageText,
          canvasState: canvasContext,
          conversationHistory
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec l\'IA');
      }

      const data = await response.json();
      const aiResponse = data.response;

      // Ajouter la réponse de l'IA
      const botMessage = {
        id: uid(),
        role: 'bot',
        content: aiResponse.message,
        timestamp: new Date().toISOString(),
        actions: aiResponse.actions || [],
        suggestions: aiResponse.suggestions || []
      };

      setMessages(prev => [...prev, botMessage]);

      // Exécuter les actions suggérées par l'IA
      if (aiResponse.actions && aiResponse.actions.length > 0) {
        executeAIActions(aiResponse.actions);
      }

    } catch (error) {
      console.error('Erreur chatbot:', error);
      const errorMessage = {
        id: uid(),
        role: 'bot',
        content: 'Désolé, une erreur s\'est produite. Veuillez réessayer.',
        timestamp: new Date().toISOString(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      showToast?.('Erreur de communication avec l\'IA', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Exécuter les actions suggérées par l'IA
  const executeAIActions = (actions) => {
    actions.forEach(action => {
      try {
        switch (action.type) {
          case 'ADD_ELEMENT':
            handleAddElement(action.data);
            break;
          case 'MODIFY_ELEMENT':
            handleModifyElement(action.data);
            break;
          case 'DELETE_ELEMENT':
            handleDeleteElement(action.data);
            break;
          case 'CHANGE_COLORS':
            handleChangeColors(action.data);
            break;
          case 'ADD_SECTION':
            handleAddSection(action.data);
            break;
          case 'OPTIMIZE_DESIGN':
            showToast?.(action.data.message || 'Optimisation suggérée', 'info');
            break;
          default:
            console.log('Action non reconnue:', action.type);
        }
      } catch (error) {
        console.error('Erreur lors de l\'exécution de l\'action:', action.type, error);
      }
    });
  };

  // Ajouter un élément
  const handleAddElement = (data) => {
    if (!addElement) {
      console.warn('addElement function not provided');
      return;
    }

    const newElement = {
      id: `el_${uid()}`,
      type: data.elementType || 'text',
      opts: {
        x: data.x || 100,
        y: data.y || 100,
        ...data.properties
      },
      locked: false
    };

    addElement(newElement);
    showToast?.(`Élément ${data.elementType} ajouté`, 'success');
  };

  // Modifier un élément
  const handleModifyElement = (data) => {
    if (!updateElement) {
      console.warn('updateElement function not provided');
      return;
    }

    const elementId = data.elementId || state.selected;
    if (!elementId) {
      showToast?.('Aucun élément sélectionné', 'warning');
      return;
    }

    updateElement(elementId, data.properties);
    showToast?.('Élément modifié', 'success');
  };

  // Supprimer un élément
  const handleDeleteElement = (data) => {
    if (!deleteElement) {
      console.warn('deleteElement function not provided');
      return;
    }

    const elementId = data.elementId || state.selected;
    if (!elementId) {
      showToast?.('Aucun élément sélectionné', 'warning');
      return;
    }

    deleteElement(elementId);
    showToast?.('Élément supprimé', 'success');
  };

  // Changer les couleurs
  const handleChangeColors = (data) => {
    if (!setState) {
      console.warn('setState function not provided');
      return;
    }

    // Appliquer le nouveau thème de couleurs
    setState(prev => ({
      ...prev,
      theme: {
        ...prev.theme,
        ...data.colors
      }
    }));

    showToast?.('Thème de couleurs mis à jour', 'success');
  };

  // Ajouter une section
  const handleAddSection = (data) => {
    if (!setState) {
      console.warn('setState function not provided');
      return;
    }

    setState(prev => {
      const newState = { ...prev };
      if (newState.pages && newState.pages[prev.currentPage]) {
        const currentSections = newState.pages[prev.currentPage].sections || 1;
        newState.pages[prev.currentPage].sections = Math.min(7, currentSections + 1);
      }
      return newState;
    });

    showToast?.('Section ajoutée', 'success');
  };

  // Gérer l'envoi du formulaire
  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  // Gérer les suggestions prédéfinies
  const handleSuggestion = (suggestionText) => {
    sendMessage(suggestionText);
  };

  return (
    <aside className="chatbot" style={{ display: 'flex' }}>
      <div className="chatbot-header">
        <h4><i className="ri-brain-line"></i> Assistant IA</h4>
        <button className="icon-btn" onClick={toggleChatbot} title="Fermer le chat">
          <i className="ri-close-line"></i>
        </button>
      </div>
      
      <div className="chat-messages">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className={`message ${message.role === 'bot' ? 'bot-message' : 'user-message'} ${message.isError ? 'error-message' : ''}`}
          >
            <div className="message-avatar">
              <i className={message.role === 'bot' ? 'ri-robot-line' : 'ri-user-line'}></i>
            </div>
            <div className="message-content">
              <p>{message.content}</p>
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
            placeholder="Tapez votre message..." 
            maxLength="500"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="send-btn" 
            title="Envoyer le message"
            disabled={isLoading || !inputValue.trim()}
          >
            <i className="ri-send-plane-line"></i>
          </button>
        </form>
        <div className="chat-suggestions">
          <button 
            className="suggestion-btn"
            onClick={() => handleSuggestion('Ajoute un bouton call-to-action au centre de la page')}
            disabled={isLoading}
          >
            Ajouter un bouton CTA
          </button>
          <button 
            className="suggestion-btn"
            onClick={() => handleSuggestion('Améliore les couleurs de mon design')}
            disabled={isLoading}
          >
            Améliorer les couleurs
          </button>
          <button 
            className="suggestion-btn"
            onClick={() => handleSuggestion('Optimise la disposition des éléments')}
            disabled={isLoading}
          >
            Optimiser le layout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default ChatbotPanel;
