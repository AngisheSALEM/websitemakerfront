// hooks/admin/useAdminComponents.js
import { useState, useEffect } from 'react';

const useAdminComponents = () => {
  const [categories, setCategories] = useState([]);
  const [components, setComponents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchComponentsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔧 useAdminComponents: Début fetch');

      // Récupérer les catégories
      console.log('📂 Fetching categories...');
      const categoriesResponse = await fetch('http://localhost:3000/api/admin/components/categories', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('📂 Categories response status:', categoriesResponse.status);
      
      if (categoriesResponse.ok) {
        const categoriesData = await categoriesResponse.json();
        console.log('📂 Categories data received:', categoriesData);
        setCategories(categoriesData.categories || []);
        console.log('📂 Categories set:', categoriesData.categories?.length || 0, 'items');
      } else {
        console.error('❌ Categories fetch failed:', categoriesResponse.status);
      }

      // Récupérer les composants
      console.log('🔧 Fetching components...');
      const componentsResponse = await fetch('http://localhost:3000/api/admin/components', {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('🔧 Components response status:', componentsResponse.status);

      if (componentsResponse.ok) {
        const componentsData = await componentsResponse.json();
        console.log('🔧 Components data received:', componentsData);
        
        // Organiser les composants par catégorie
        const componentsByCategory = {};
        const components = Array.isArray(componentsData.components) ? componentsData.components : [];
        console.log('🔧 Components array:', components, 'Length:', components.length);
        
        components.forEach(component => {
          const categoryId = component.categoryId || component.category;
          if (!componentsByCategory[categoryId]) {
            componentsByCategory[categoryId] = [];
          }
          componentsByCategory[categoryId].push({
            id: component.id,
            name: component.name,
            icon: component.icon || 'ri-code-box-line',
            category: component.category
          });
        });

        console.log('🔧 Components organized by category:', componentsByCategory);
        console.log('🔧 Number of categories with components:', Object.keys(componentsByCategory).length);
        
        setComponents(componentsByCategory);
        console.log('🔧 Components state updated');
      } else {
        console.error('❌ Components fetch failed:', componentsResponse.status);
      }

    } catch (err) {
      console.error('Erreur useAdminComponents:', err);
      setError(err.message);
      
      // Fallback avec des données par défaut
      setCategories([
        { id: 'formulaires', name: 'Formulaires', icon: 'ri-input-cursor-move' },
        { id: 'boutons', name: 'Boutons', icon: 'ri-checkbox-blank-circle-line' },
        { id: 'menus', name: 'Menus', icon: 'ri-menu-line' },
        { id: 'footer', name: 'Footer', icon: 'ri-layout-bottom-2-line' },
        { id: 'input', name: 'Input', icon: 'ri-input-method-line' }
      ]);
      setComponents({});
    } finally {
      setLoading(false);
    }
  };

  const addCategory = async (categoryData) => {
    try {
      const response = await fetch('http://localhost:3000/api/admin/components/categories', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(categoryData)
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'ajout de la catégorie');
      }

      // Actualiser les catégories
      await fetchComponentsData();
      return true;
    } catch (err) {
      console.error('Erreur add category:', err);
      setError(err.message);
      return false;
    }
  };

  const addComponent = async (componentData) => {
    try {
      const response = await fetch('http://localhost:3000/api/admin/components', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(componentData)
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'ajout du composant');
      }

      // Actualiser les composants
      await fetchComponentsData();
      return true;
    } catch (err) {
      console.error('Erreur add component:', err);
      setError(err.message);
      return false;
    }
  };

  const deleteComponent = async (componentId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/admin/components/${componentId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du composant');
      }

      // Actualiser les composants
      await fetchComponentsData();
      return true;
    } catch (err) {
      console.error('Erreur delete component:', err);
      setError(err.message);
      return false;
    }
  };

  const getComponentDetails = async (componentId) => {
    try {
      const response = await fetch(`http://localhost:3000/api/admin/components/${componentId}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des détails');
      }

      const data = await response.json();
      return data.component;
    } catch (err) {
      console.error('Erreur get component details:', err);
      setError(err.message);
      return null;
    }
  };

  useEffect(() => {
    fetchComponentsData();
  }, []);

  const refreshComponents = () => {
    fetchComponentsData();
  };

  return {
    categories,
    components,
    loading,
    error,
    refreshComponents,
    addCategory,
    addComponent,
    deleteComponent,
    getComponentDetails
  };
};

export default useAdminComponents;
