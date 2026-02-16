import { useCallback } from 'react';
import JSZip from 'jszip';
import { generateExportHTML as buildExportHTML } from '../exportUtils';

/**
 * Hook personnalisé pour gérer l'export et les opérations de fichiers
 * Centralise la logique d'export HTML, copie et téléchargement
 */
export const useCanvasExport = ({ state, getElementInlineStyles, showToast }) => {

  // Génération du code HTML pour l'export
  const generateExportHTML = useCallback(() => {
    return buildExportHTML(state, getElementInlineStyles);
  }, [state, getElementInlineStyles]);

  // Copie du code export
  const copyExportCode = useCallback(async (exportCode) => {
    try {
      // Si c'est un export multi-pages, copier le premier fichier
      if (typeof exportCode === 'object' && exportCode.isMultiPage) {
        await navigator.clipboard.writeText(exportCode.files[0].content);
        showToast(`Code copié (${exportCode.files.length} pages disponibles)`);
      } else {
        await navigator.clipboard.writeText(exportCode);
        showToast("Code copié");
      }
    } catch {
      showToast("Erreur lors de la copie");
    }
  }, [showToast]);

  // Téléchargement du fichier export
  const downloadExportCode = useCallback(async (exportCode) => {
    try {
      // Si c'est un export multi-pages, créer un ZIP
      if (typeof exportCode === 'object' && exportCode.isMultiPage) {
        const zip = new JSZip();
        
        // Ajouter chaque fichier HTML au ZIP
        exportCode.files.forEach(file => {
          zip.file(file.fileName, file.content);
        });
        
        // Générer le ZIP
        const blob = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (state.projectName.replace(/\s+/g, '_') || 'export') + '.zip';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast(`ZIP téléchargé (${exportCode.files.length} pages)`);
      } else {
        // Export simple (une seule page)
        const blob = new Blob([exportCode], { type: 'text/html' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (state.projectName.replace(/\s+/g, '_') || 'export') + '.html';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast('Fichier téléchargé');
      }
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      showToast('Erreur lors du téléchargement');
    }
  }, [state.projectName, showToast]);

  return {
    generateExportHTML,
    copyExportCode,
    downloadExportCode,
  };
};