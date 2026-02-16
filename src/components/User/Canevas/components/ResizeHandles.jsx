import React from 'react';

/**
 * Composant pour afficher les poignées de redimensionnement
 * sur un élément sélectionné
 */
const ResizeHandles = ({ elementId, onResizeStart }) => {
  const handles = [
    { position: 'nw', cursor: 'nw-resize', top: -4, left: -4 },
    { position: 'n', cursor: 'n-resize', top: -4, left: '50%', transform: 'translateX(-50%)' },
    { position: 'ne', cursor: 'ne-resize', top: -4, right: -4 },
    { position: 'e', cursor: 'e-resize', top: '50%', right: -4, transform: 'translateY(-50%)' },
    { position: 'se', cursor: 'se-resize', bottom: -4, right: -4 },
    { position: 's', cursor: 's-resize', bottom: -4, left: '50%', transform: 'translateX(-50%)' },
    { position: 'sw', cursor: 'sw-resize', bottom: -4, left: -4 },
    { position: 'w', cursor: 'w-resize', top: '50%', left: -4, transform: 'translateY(-50%)' },
  ];

  return (
    <>
      {handles.map((handle) => (
        <div
          key={handle.position}
          className={`resize-handle resize-handle-${handle.position}`}
          style={{
            position: 'absolute',
            width: '8px',
            height: '8px',
            background: '#10b3ff',
            border: '1px solid white',
            borderRadius: '50%',
            cursor: handle.cursor,
            zIndex: 1000,
            top: handle.top,
            left: handle.left,
            right: handle.right,
            bottom: handle.bottom,
            transform: handle.transform,
          }}
          onMouseDown={(e) => onResizeStart(e, handle.position, elementId)}
        />
      ))}
    </>
  );
};

export default ResizeHandles;
