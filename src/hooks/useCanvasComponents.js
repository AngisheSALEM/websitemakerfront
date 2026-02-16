// hooks/useCanvasComponents.js
// Hook pour charger les composants personnalisés depuis la base de données
import { useState, useEffect } from 'react';

const useCanvasComponents = () => {
  const [customComponents, setCustomComponents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCustomComponents = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🎨 useCanvasComponents: Chargement des composants personnalisés...');

      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';
      
      // Timeout de 5 secondes pour éviter de bloquer
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${API_URL}/api/admin/components`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Composants personnalisés reçus:', data);

      // Organiser les composants par catégorie
      const componentsByCategory = {};
      
      if (data.components && Array.isArray(data.components)) {
        data.components.forEach(comp => {
          const categoryId = comp.categoryId;
          if (!componentsByCategory[categoryId]) {
            componentsByCategory[categoryId] = [];
          }
          
          // Parser le code JSON si c'est une string
          let parsedCode = comp.code;
          if (typeof comp.code === 'string') {
            try {
              parsedCode = JSON.parse(comp.code);
            } catch (e) {
              console.warn('⚠️ Impossible de parser le code du composant:', comp.id);
            }
          }

          componentsByCategory[categoryId].push({
            id: comp.id,
            key: `custom-${comp.id}`,
            name: comp.name,
            icon: comp.icon || 'ri-code-box-line',
            description: comp.description,
            category: comp.category,
            categoryId: comp.categoryId,
            code: parsedCode,
            isCustom: true // Marquer comme composant personnalisé
          });
        });
      }

      setCustomComponents(componentsByCategory);
      setCategories(data.categories || []);
      
      console.log(`✅ ${Object.keys(componentsByCategory).length} catégories de composants personnalisés chargées`);

    } catch (err) {
      // Ne pas afficher d'erreur si c'est juste un timeout ou backend non disponible
      if (err.name === 'AbortError') {
        console.warn('⏱️ Timeout: Backend non disponible, composants personnalisés désactivés');
      } else if (err.message.includes('Failed to fetch')) {
        console.warn('⚠️ Backend non accessible, composants personnalisés désactivés');
      } else {
        console.error('❌ Erreur chargement composants personnalisés:', err);
        setError(err.message);
      }
      
      // Continuer sans composants personnalisés (pas bloquant)
      setCustomComponents({});
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomComponents();
  }, []);

  return {
    customComponents,
    categories,
    loading,
    error,
    refresh: fetchCustomComponents
  };
};

export default useCanvasComponents;
