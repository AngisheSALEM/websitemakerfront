// src/app/canvas/[projectId]/page.jsx
// Page du canvas pour un projet spécifique
import React from 'react';
import { useParams } from 'react-router-dom';
import CanvasWithHooks from '../../../components/Canevas/CanvasWithHooks';

const CanvasProjectPage = () => {
  const { projectId } = useParams();
  
  return (
    <div className="canvas-project-page">
      <CanvasWithHooks projectId={projectId} />
    </div>
  );
};

export default CanvasProjectPage;
