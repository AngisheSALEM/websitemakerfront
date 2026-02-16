import { useState, useCallback } from 'react';

/**
 * Hook pour générer et appliquer les schémas Prisma
 * Communique avec le backend pour exécuter prisma generate, migrate, etc.
 */
export const usePrismaGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

  /**
   * Ajoute un log
   */
  const addLog = useCallback((message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp, message, type }]);
    console.log(`[${type.toUpperCase()}] ${message}`);
  }, []);

  /**
   * Convertit le schéma JSON en format Prisma (.prisma)
   */
  const jsonToPrismaSchema = useCallback((schema) => {
    if (!schema || !schema.models) {
      throw new Error('Schéma invalide');
    }

    let prismaCode = `// Schéma Prisma généré automatiquement\n`;
    prismaCode += `// Généré le: ${new Date().toISOString()}\n\n`;
    
    // Configuration du générateur et de la base de données
    prismaCode += `generator client {\n`;
    prismaCode += `  provider = "prisma-client-js"\n`;
    prismaCode += `}\n\n`;
    
    prismaCode += `datasource db {\n`;
    prismaCode += `  provider = "postgresql"\n`;
    prismaCode += `  url      = env("DATABASE_URL")\n`;
    prismaCode += `}\n\n`;

    // Première passe : Collecter toutes les relations pour générer les champs inverses
    const relationMap = new Map(); // { modelName: [{ field, targetModel, sourceModel }] }
    
    schema.models.forEach(model => {
      model.fields.forEach(field => {
        if (field.relation) {
          if (!relationMap.has(field.relation)) {
            relationMap.set(field.relation, []);
          }
          relationMap.get(field.relation).push({
            field: field.name,
            sourceModel: model.name,
            targetModel: field.relation
          });
        }
      });
    });

    // Génération des modèles
    schema.models.forEach(model => {
      prismaCode += `model ${model.name} {\n`;
      
      // Champs normaux
      model.fields.forEach(field => {
        // Ignorer les champs de relation (ils seront générés séparément)
        if (field.relation) {
          return;
        }
        
        // Ignorer les champs sans type (probablement des relations mal définies)
        if (!field.type) {
          return;
        }
        
        let fieldLine = `  ${field.name}`;
        
        // Convertir Text en String pour Prisma
        let fieldType = field.type;
        if (fieldType === 'Text') {
          fieldType = 'String';
        }
        
        fieldLine += ` ${fieldType}`;
        
        // Optionnel (sauf si primary ou required)
        if (!field.required && !field.isPrimary) {
          fieldLine += `?`;
        }
        
        // Attributs
        const attributes = [];
        if (field.isPrimary) attributes.push('@id');
        if (field.default) attributes.push(`@default(${field.default})`);
        if (field.unique) attributes.push('@unique');
        if (field.updatedAt) attributes.push('@updatedAt');
        
        if (attributes.length > 0) {
          fieldLine += ` ${attributes.join(' ')}`;
        }
        
        prismaCode += fieldLine + '\n';
      });
      
      // Relations sortantes (ce modèle pointe vers un autre)
      model.fields.forEach(field => {
        if (field.relation) {
          const relationField = field.relationField || `${field.relation.toLowerCase()}Id`;
          
          // Vérifier si le champ ID de la relation existe déjà
          const relationIdExists = model.fields.some(f => 
            !f.relation && f.name === relationField
          );
          
          // Générer le champ de relation
          prismaCode += `  ${field.name} ${field.relation}? @relation(fields: [${relationField}], references: [id])\n`;
          
          // Générer le champ ID de la relation SEULEMENT s'il n'existe pas déjà
          if (!relationIdExists) {
            prismaCode += `  ${relationField} String?\n`;
          }
        }
      });
      
      // Relations entrantes (d'autres modèles pointent vers celui-ci)
      const incomingRelations = relationMap.get(model.name) || [];
      incomingRelations.forEach(rel => {
        // Générer le champ inverse (tableau)
        const pluralName = `${rel.sourceModel.toLowerCase()}s`;
        prismaCode += `  ${pluralName} ${rel.sourceModel}[]\n`;
      });
      
      prismaCode += `}\n\n`;
    });

    return prismaCode;
  }, []);

  /**
   * Génère le client Prisma (équivalent à `prisma generate`)
   */
  const generateClient = useCallback(async (projectId, schema) => {
    setIsGenerating(true);
    setError(null);
    addLog('🔄 Début de la génération du client Prisma...', 'info');

    try {
      // Convertir le schéma JSON en format Prisma
      const prismaSchema = jsonToPrismaSchema(schema);
      addLog('✅ Schéma Prisma converti', 'success');
      console.log('📋 Schéma Prisma généré:\n', prismaSchema);

      // Envoyer au backend pour génération
      const response = await fetch(`${API_URL}/api/projects/${projectId}/prisma/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ schema: prismaSchema })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la génération');
      }

      const result = await response.json();
      addLog('✅ Client Prisma généré avec succès', 'success');
      addLog(result.message, 'info');

      return result;
    } catch (err) {
      const errorMsg = err.message || 'Erreur inconnue';
      addLog(`❌ Erreur: ${errorMsg}`, 'error');
      setError(errorMsg);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  }, [API_URL, jsonToPrismaSchema, addLog]);

  /**
   * Crée et applique une migration (équivalent à `prisma migrate dev`)
   */
  const createMigration = useCallback(async (projectId, schema, migrationName = 'auto_migration') => {
    setIsMigrating(true);
    setError(null);
    addLog('🔄 Début de la migration...', 'info');

    try {
      // Convertir le schéma JSON en format Prisma
      const prismaSchema = jsonToPrismaSchema(schema);
      addLog('✅ Schéma Prisma converti', 'success');

      // Envoyer au backend pour migration
      const response = await fetch(`${API_URL}/api/projects/${projectId}/prisma/migrate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ 
          schema: prismaSchema,
          name: migrationName
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la migration');
      }

      const result = await response.json();
      addLog('✅ Migration créée et appliquée avec succès', 'success');
      addLog(`Migration: ${result.migrationName}`, 'info');

      return result;
    } catch (err) {
      const errorMsg = err.message || 'Erreur inconnue';
      addLog(`❌ Erreur: ${errorMsg}`, 'error');
      setError(errorMsg);
      throw err;
    } finally {
      setIsMigrating(false);
    }
  }, [API_URL, jsonToPrismaSchema, addLog]);

  /**
   * Applique le schéma complet (validation uniquement)
   */
  const applySchema = useCallback(async (projectId, schema, migrationName) => {
    addLog('🚀 Validation du schéma...', 'info');
    
    try {
      // Valider le schéma uniquement (pas de génération ni migration)
      await generateClient(projectId, schema);
      
      addLog('🎉 Schéma validé avec succès !', 'success');
      return { success: true };
    } catch (err) {
      addLog('❌ Échec de la validation du schéma', 'error');
      throw err;
    }
  }, [generateClient, addLog]);

  /**
   * Valide le schéma avant application
   */
  const validateSchema = useCallback((schema) => {
    const errors = [];

    if (!schema || !schema.models) {
      errors.push('Le schéma doit contenir des modèles');
      return { valid: false, errors };
    }

    if (schema.models.length === 0) {
      errors.push('Le schéma doit contenir au moins un modèle');
      return { valid: false, errors };
    }

    schema.models.forEach((model, index) => {
      if (!model.name) {
        errors.push(`Le modèle ${index + 1} doit avoir un nom`);
      }

      if (!model.fields || model.fields.length === 0) {
        errors.push(`Le modèle "${model.name}" doit avoir au moins un champ`);
      }

      // Vérifier qu'il y a au moins un champ ID
      const hasId = model.fields.some(f => f.isPrimary);
      if (!hasId) {
        errors.push(`Le modèle "${model.name}" doit avoir un champ ID (@id)`);
      }

      // Vérifier les types valides (Text sera converti en String)
      const validTypes = ['String', 'Text', 'Int', 'Float', 'Boolean', 'DateTime', 'Json', 'Bytes'];
      model.fields.forEach(field => {
        // Ignorer les champs de relation
        if (field.relation) {
          return;
        }
        if (!validTypes.includes(field.type)) {
          errors.push(`Type invalide "${field.type}" pour le champ "${field.name}" du modèle "${model.name}"`);
        }
      });
    });

    return {
      valid: errors.length === 0,
      errors
    };
  }, []);

  /**
   * Réinitialise les logs
   */
  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  /**
   * Réinitialise l'erreur
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // États
    isGenerating,
    isMigrating,
    isLoading: isGenerating || isMigrating,
    error,
    logs,

    // Fonctions
    generateClient,
    createMigration,
    applySchema,
    validateSchema,
    jsonToPrismaSchema,
    clearLogs,
    clearError
  };
};

export default usePrismaGenerator;
