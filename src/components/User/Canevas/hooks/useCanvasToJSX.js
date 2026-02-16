import { useCallback } from 'react';
import JSZip from 'jszip';
import { generateExportHTML, generateJSXFromHTML } from '../exportUtils';

/**
 * Hook personnalisé pour convertir HTML/CSS en JSX React
 * Réutilise la logique de generateExportHTML et la transforme en JSX
 */
export const useCanvasToJSX = ({ state, getElementInlineStyles, showToast, saveCanvasExport }) => {

  /**
   * Convertit les attributs HTML en format JSX
   */
  const convertAttributesToJSX = useCallback((htmlString) => {
    return htmlString
      .replace(/\sclass=/g, ' className=')
      .replace(/\sfor=/g, ' htmlFor=')
      .replace(/<!--(.*?)-->/g, '{/* $1 */}')
      .replace(/\s(checked|disabled|required|readonly)="true"/g, ' $1')
      .replace(/\s(checked|disabled|required|readonly)="false"/g, '');
  }, []);

  /**
   * Convertit les styles inline en objets JavaScript
   */
  const convertInlineStyleToJSX = useCallback((styleString) => {
    if (!styleString) return '{}';

    const styles = styleString.split(';')
      .filter(s => s.trim())
      .map(s => {
        const [property, value] = s.split(':').map(p => p.trim());
        const camelProperty = property.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
        const formattedValue = isNaN(value) ? `'${value}'` : value;
        return `  ${camelProperty}: ${formattedValue}`;
      })
      .join(',\n');

    return `{\n${styles}\n}`;
  }, []);

  /**
   * Extrait les styles CSS et les convertit en objet JavaScript
   */
  const extractAndConvertStyles = useCallback((cssString) => {
    const styleObjects = {};
    const cssRules = cssString.match(/\.[\w-]+\s*{[^}]*}/g) || [];

    cssRules.forEach(rule => {
      const match = rule.match(/\.([\w-]+)\s*{([^}]*)}/);
      if (match) {
        const className = match[1];
        const styles = match[2];
        styleObjects[className] = convertInlineStyleToJSX(styles.replace(/\n/g, ';'));
      }
    });
    return styleObjects;
  }, [convertInlineStyleToJSX]);

  /**
   * Génère le code JSX complet à partir de l'état du canvas
   * ✅ Utilise directement generateJSXFromHTML
   */
  const generateJSXCode = useCallback(() => {
    // Générer directement le JSX avec la fonction dédiée
    const jsxCode = generateJSXFromHTML(state, getElementInlineStyles);
    
    console.log('✅ Code JSX généré:', jsxCode);
    console.log('📊 Longueur du code:', jsxCode.length, 'caractères');

    return jsxCode;
  }, [state, getElementInlineStyles]);

  /**
   * Génère un composant React avec styled-components
   * ✅ Réutilise generateExportHTML et le transforme en styled-components
   */
  const generateStyledComponentsCode = useCallback(() => {
    // 1. Générer le HTML complet
    const htmlCode = generateExportHTML(state, getElementInlineStyles);
    
    // 2. Extraire le body et le CSS
    const bodyMatch = htmlCode.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    const styleMatch = htmlCode.match(/<style[^>]*>([\s\S]*)<\/style>/i);
    
    const bodyHTML = bodyMatch ? bodyMatch[1].trim() : '';
    const cssContent = styleMatch ? styleMatch[1].trim() : '';
    
    console.log('🎨 Génération Styled Components');
    console.log('📦 CSS extrait:', cssContent);
    
    // 3. Extraire les classes CSS
    const cssRules = cssContent.match(/\.[\w-]+\s*{[^}]*}/g) || [];
    
    let code = `import React from 'react';\n`;
    code += `import styled from 'styled-components';\n\n`;
    
    const styledComponentsMap = new Map();
    
    // 4. Créer les styled-components à partir des règles CSS
    cssRules.forEach((rule, index) => {
      const match = rule.match(/\.([\w-]+)\s*{([^}]*)}/);
      if (match) {
        const className = match[1];
        const styles = match[2].trim();
        
        // Déterminer le tag HTML de base
        const tagMatch = bodyHTML.match(new RegExp(`<(\\w+)[^>]*className="${className}"`));
        const baseTag = tagMatch ? tagMatch[1] : 'div';
        
        const componentName = `Styled${className.replace(/-/g, '_').replace(/^\w/, c => c.toUpperCase())}`;
        
        code += `const ${componentName} = styled.${baseTag}\`\n`;
        code += `  ${styles.replace(/;/g, ';\n  ')}\n`;
        code += `\`;\n\n`;
        
        styledComponentsMap.set(className, componentName);
      }
    });
    
    // 5. Convertir le HTML en JSX avec les styled-components
    let jsxBody = convertAttributesToJSX(bodyHTML);
    
    // Remplacer les className par les composants stylés
    styledComponentsMap.forEach((componentName, className) => {
      // Remplacer <tag className="xxx"> par <StyledXxx>
      const regex = new RegExp(`<(\\w+)([^>]*)className="${className}"([^>]*)>`, 'g');
      jsxBody = jsxBody.replace(regex, `<${componentName}$2$3>`);
      
      // Remplacer les balises fermantes
      jsxBody = jsxBody.replace(new RegExp(`</(\\w+)>`, 'g'), (match, tag) => {
        // Vérifier si c'est un tag qui a été remplacé
        const openTagRegex = new RegExp(`<${componentName}[^>]*>`);
        if (openTagRegex.test(jsxBody)) {
          return `</${componentName}>`;
        }
        return match;
      });
    });
    
    // 6. Construire le composant final
    code += `const ${state.projectName.replace(/\s+/g, '')}Component = () => {\n`;
    code += `  return (\n`;
    code += `    <div className="canvas-container">\n`;
    code += `      ${jsxBody}\n`;
    code += `    </div>\n`;
    code += `  );\n`;
    code += `};\n\n`;
    code += `export default ${state.projectName.replace(/\s+/g, '')}Component;\n`;

    console.log('✅ Styled Components généré:', code);

    return code;
  }, [state, getElementInlineStyles]);

  /**
   * Copie le code JSX dans le presse-papier
   */
  const copyJSXCode = useCallback(async (jsxCode) => {
    try {
      // Si c'est un export multi-pages, copier le premier fichier
      if (typeof jsxCode === 'object' && jsxCode.isMultiPage) {
        await navigator.clipboard.writeText(jsxCode.files[0].content);
        showToast(`Code JSX copié (${jsxCode.files.length} fichiers disponibles)`);
      } else {
        await navigator.clipboard.writeText(jsxCode);
        showToast("Code JSX copié");
      }
    } catch {
      showToast("Erreur lors de la copie");
    }
  }, [showToast]);

  /**
   * Télécharge le code JSX dans un fichier et sauvegarde en DB
   */
  const downloadJSXCode = useCallback(async (jsxCode, filename) => {
    try {
      // Si c'est un export multi-pages, créer un ZIP
      if (typeof jsxCode === 'object' && jsxCode.isMultiPage) {
        const zip = new JSZip();
        
        // Ajouter chaque fichier JSX au ZIP
        jsxCode.files.forEach(file => {
          zip.file(file.fileName, file.content);
        });
        
        // Générer le ZIP
        const blob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (state.projectName.replace(/\s+/g, '_') || 'export') + '_jsx.zip';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(`ZIP JSX téléchargé (${jsxCode.files.length} fichiers)`);
      } else {
        // Export simple (une seule page)
        const blob = new Blob([jsxCode], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || `${state.projectName.replace(/\s+/g, '')}.jsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("Fichier JSX téléchargé");
      }

      // Sauvegarder en base de données si la fonction est disponible
      if (saveCanvasExport && state?.pages && state.pages[state.currentPage]) {
        const currentPage = state.pages[state.currentPage];
        
        if (currentPage && currentPage.elements) {
          const generatedHTML = generateExportHTML(state, getElementInlineStyles);
          const jsxString = typeof jsxCode === 'object' && jsxCode.isMultiPage 
            ? jsxCode.files[0].content 
            : jsxCode;
          
          await saveCanvasExport(
            state.currentPage,
            currentPage.elements,
            generatedHTML,
            jsxString
          );
        }
      }
    } catch (error) {
      console.error('Erreur téléchargement JSX:', error);
      showToast('Erreur lors du téléchargement');
    }
  }, [state, showToast, saveCanvasExport, getElementInlineStyles]);

  /**
   * Télécharge le code styled-components en fichier .jsx
   */
  const downloadStyledComponentsCode = useCallback((code) => {
    const blob = new Blob([code], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${state.projectName.replace(/\s+/g, '')}.styled.jsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (state.projectName.replace(/\s+/g, "") || "Component") + ".styled.jsx";
    a.click();
    URL.revokeObjectURL(a.href);
    showToast("Fichier styled-components téléchargé");
  }, [state.projectName, showToast]);

  return {
    generateJSXCode,
    generateStyledComponentsCode,
    copyJSXCode,
    downloadJSXCode,
    downloadStyledComponentsCode,
    convertAttributesToJSX,
    convertInlineStyleToJSX,
    extractAndConvertStyles,
  };
};
