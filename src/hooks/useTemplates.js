// hooks/useTemplates.js
import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:3000';

const useTemplates = (projectType = null) => {
  const [template, setTemplate] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Charger un template spécifique par type
  const loadTemplate = async (type) => {
    try {
      setLoading(true);
      setError(null);

      console.log(`📋 Chargement du template ${type}...`);

      const response = await fetch(`${API_BASE_URL}/api/templates?type=${type}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement du template');
      }

      const data = await response.json();
      
      if (data.success && data.template) {
        console.log(`✅ Template ${type} chargé:`, data.template);
        setTemplate(data.template);
        return data.template;
      } else {
        throw new Error('Template non trouvé');
      }
    } catch (err) {
      console.error('❌ Erreur chargement template:', err);
      setError(err.message);
      setTemplate(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Charger la liste de tous les templates disponibles
  const loadAllTemplates = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('📋 Chargement de tous les templates...');

      const response = await fetch(`${API_BASE_URL}/api/templates`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des templates');
      }

      const data = await response.json();
      
      if (data.success && data.templates) {
        console.log(`✅ ${data.templates.length} templates chargés`);
        setTemplates(data.templates);
        return data.templates;
      } else {
        throw new Error('Templates non trouvés');
      }
    } catch (err) {
      console.error('❌ Erreur chargement templates:', err);
      setError(err.message);
      setTemplates([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Charger automatiquement le template si un type est fourni
  useEffect(() => {
    if (projectType) {
      loadTemplate(projectType);
    }
  }, [projectType]);

  return {
    template,
    templates,
    loading,
    error,
    loadTemplate,
    loadAllTemplates
  };
};

export default useTemplates;
