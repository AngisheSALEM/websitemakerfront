import React from "react";

/**
 * Indicateur visuel du nombre de sections scrollables
 * Affiche une barre latérale avec des points pour chaque section
 */
const SectionsIndicator = ({ sectionsCount, currentSection = 0, onSectionClick }) => {
  // Ne pas afficher si une seule section
  if (sectionsCount <= 1) {
    return null;
  }

  const handleSectionClick = (sectionIndex) => {
    if (onSectionClick) {
      onSectionClick(sectionIndex);
    }
  };

  return (
    <div className="sections-indicator-sidebar">
      <div className="sections-indicator-title">
        <i className="ri-layout-row-line"></i>
        <span>Sections</span>
      </div>
      <div className="sections-dots">
        {Array.from({ length: sectionsCount }).map((_, index) => (
          <div
            key={index}
            className={`section-dot ${index === currentSection ? 'active' : ''}`}
            title={`Section ${index + 1} (${(index * 100)}vh - ${(index + 1) * 100}vh) - Cliquez pour y aller`}
            onClick={() => handleSectionClick(index)}
            style={{ cursor: 'pointer' }}
          >
            <span className="section-dot-number">{index + 1}</span>
          </div>
        ))}
      </div>
      <div className="sections-indicator-info">
        <span>{sectionsCount} sections</span>
        <span className="sections-total-height">{sectionsCount * 100}vh</span>
      </div>
    </div>
  );
};

export default SectionsIndicator;
