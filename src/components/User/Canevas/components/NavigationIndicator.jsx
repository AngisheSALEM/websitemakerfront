import React from "react";

const NavigationIndicator = ({ isPanning, isScrolling }) => {
  if (!isPanning && !isScrolling) {
    return null;
  }

  return (
    <div className="pan-indicator">
      <i
        className={
          isPanning ? "ri-drag-move-2-line" : "ri-scroll-to-bottom-line"
        }
      ></i>
      {isPanning
        ? "Navigation active - Relâchez pour arrêter"
        : "Navigation par défilement"}
    </div>
  );
};

export default NavigationIndicator;
