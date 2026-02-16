// src/hooks/usePrismaSchema.js
import { useMemo } from 'react';
import { PRISMA_SCHEMA_TEMPLATES } from '../config/prismaSchemaTemplates';

/**
 * Hook pour gérer les schémas Prisma selon le type de projet
 */
export function usePrismaSchema() {
  
  /**
   * Récupère le schéma Prisma pour un type de template donné
   * @param {string} templateType - Type de template (blog, portfolio, ecommerce, landing, blank)
   * @returns {object} Schéma Prisma correspondant
   */
  const getSchemaByTemplate = (templateType) => {
    const normalizedType = templateType?.toLowerCase() || 'blank';
    return PRISMA_SCHEMA_TEMPLATES[normalizedType] || PRISMA_SCHEMA_TEMPLATES.blank;
  };

  /**
   * Convertit le schéma en format JSON pour la base de données
   * @param {string} templateType - Type de template
   * @returns {string} Schéma au format JSON stringifié
   */
  const getSchemaJSON = (templateType) => {
    const schema = getSchemaByTemplate(templateType);
    return JSON.stringify(schema, null, 2);
  };

  /**
   * Récupère la liste de tous les modèles d'un template
   * @param {string} templateType - Type de template
   * @returns {array} Liste des modèles
   */
  const getModels = (templateType) => {
    const schema = getSchemaByTemplate(templateType);
    return schema.models || [];
  };

  /**
   * Récupère un modèle spécifique par son nom
   * @param {string} templateType - Type de template
   * @param {string} modelName - Nom du modèle
   * @returns {object|null} Modèle trouvé ou null
   */
  const getModelByName = (templateType, modelName) => {
    const models = getModels(templateType);
    return models.find(model => model.name === modelName) || null;
  };

  /**
   * Génère un aperçu du schéma pour l'affichage
   * @param {string} templateType - Type de template
   * @returns {object} Aperçu du schéma
   */
  const getSchemaPreview = (templateType) => {
    const schema = getSchemaByTemplate(templateType);
    return {
      name: schema.name,
      description: schema.description,
      modelCount: schema.models.length,
      models: schema.models.map(model => ({
        name: model.name,
        displayName: model.displayName,
        icon: model.icon,
        fieldCount: model.fields.length
      }))
    };
  };

  /**
   * Valide si un schéma est valide
   * @param {object} schema - Schéma à valider
   * @returns {object} { valid: boolean, errors: array }
   */
  const validateSchema = (schema) => {
    const errors = [];

    if (!schema) {
      errors.push("Le schéma est vide");
      return { valid: false, errors };
    }

    if (!schema.name) {
      errors.push("Le schéma doit avoir un nom");
    }

    if (!Array.isArray(schema.models)) {
      errors.push("Le schéma doit contenir un tableau de modèles");
    } else {
      schema.models.forEach((model, index) => {
        if (!model.name) {
          errors.push(`Le modèle à l'index ${index} doit avoir un nom`);
        }
        if (!Array.isArray(model.fields)) {
          errors.push(`Le modèle "${model.name}" doit avoir un tableau de champs`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors
    };
  };

  /**
   * Génère un schéma Prisma textuel (format .prisma)
   * @param {string} templateType - Type de template
   * @returns {string} Schéma au format Prisma
   */
  const generatePrismaFile = (templateType) => {
    const schema = getSchemaByTemplate(templateType);
    let prismaCode = `// Schéma Prisma généré pour: ${schema.name}\n`;
    prismaCode += `// ${schema.description}\n\n`;

    schema.models.forEach(model => {
      prismaCode += `model ${model.name} {\n`;
      
      model.fields.forEach(field => {
        let fieldLine = `  ${field.name}`;
        
        // Type
        fieldLine += ` ${field.type}`;
        
        // Modificateurs
        if (field.isPrimary) fieldLine += ` @id`;
        if (field.default) fieldLine += ` @default(${field.default})`;
        if (field.unique) fieldLine += ` @unique`;
        if (!field.required && !field.isPrimary) fieldLine += `?`;
        
        prismaCode += fieldLine + '\n';
      });
      
      prismaCode += `}\n\n`;
    });

    return prismaCode;
  };

  /**
   * Liste tous les templates disponibles
   * @returns {array} Liste des templates
   */
  const getAllTemplates = useMemo(() => {
    return Object.keys(PRISMA_SCHEMA_TEMPLATES).map(key => ({
      value: key,
      label: PRISMA_SCHEMA_TEMPLATES[key].name,
      description: PRISMA_SCHEMA_TEMPLATES[key].description,
      modelCount: PRISMA_SCHEMA_TEMPLATES[key].models.length
    }));
  }, []);

  return {
    getSchemaByTemplate,
    getSchemaJSON,
    getModels,
    getModelByName,
    getSchemaPreview,
    validateSchema,
    generatePrismaFile,
    getAllTemplates,
    templates: PRISMA_SCHEMA_TEMPLATES
  };
}

export default usePrismaSchema;
