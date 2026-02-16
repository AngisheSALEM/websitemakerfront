import React from "react";
import { createElementHTML } from "../elementUtils";
import ResizeHandles from "./ResizeHandles";

const CanvasElement = ({ 
  element, 
  isSelected, 
  onMouseDown, 
  onSelect, 
  getElementInlineStyles,
  onResizeStart // ✅ Nouveau prop pour le redimensionnement
}) => {
  const { id, type, opts, locked } = element;

  // Types d'éléments qui peuvent être redimensionnés
  const resizableTypes = ['image', 'rect', 'container', 'div'];
  const canResize = resizableTypes.includes(type) && !locked;

  return (
    <div
      key={id}
      className={`el ${isSelected ? "selected" : ""}`}
      data-id={id}
      data-type={type}
      data-locked={locked}
      {...(type === "anchor"
        ? {
            "data-href": opts.href || "#",
            "data-anchor-type": opts.anchorType || "button",
          }
        : {})}
      style={{
        "--x": opts.x + "px",
        "--y": opts.y + "px",
        ...getElementInlineStyles(type, opts),
        opacity: opts.opacity !== undefined ? opts.opacity : 1,
        // ✅ Position relative uniquement pour contenir les poignées, sans wrapper
        position: 'absolute',
      }}
      onMouseDown={(e) => {
        // Empêcher le pan si on clique sur un élément
        if (e.button === 1) {
          e.stopPropagation();
        }
        onMouseDown(e, id);
      }}
      onClick={() => onSelect(id)}
    >
      {/* Contenu de l'élément - directement sans wrapper div */}
      <div 
        dangerouslySetInnerHTML={{ __html: createElementHTML(type, opts) }}
        style={{ 
          width: '100%', 
          height: '100%',
          pointerEvents: 'auto' // ✅ Permettre les interactions avec le contenu
        }}
      />
      
      {/* ✅ Poignées de redimensionnement pour les éléments sélectionnés */}
      {isSelected && canResize && onResizeStart && (
        <ResizeHandles elementId={id} onResizeStart={onResizeStart} />
      )}
    </div>
  );
};

export default React.memo(CanvasElement);
