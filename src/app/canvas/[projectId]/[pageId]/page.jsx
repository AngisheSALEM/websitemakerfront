// src/app/canvas/[projectId]/[pageId]/page.jsx
// Page du canvas pour un projet et une page spécifiques
import React from 'react';
import { useParams } from 'react-router-dom';
import CanvasWithHooks from '../../../../components/Canevas/CanvasWithHooks';

const CanvasProjectPagePage = () => {
  const { projectId, pageId } = useParams();
  
  return (
    <div className="canvas-project-page-page">
      <CanvasWithHooks projectId={projectId} pageId={pageId} />
    </div>
  );
};

export default CanvasProjectPagePage;
