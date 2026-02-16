import React from "react";

const NavigationHelp = () => {
  return (
    <div className="navigation-help">
      <div className="help-item">
        <i className="ri-mouse-line"></i>
        <span>Clic molette + glisser pour naviguer</span>
      </div>
      <div className="help-item">
        <i className="ri-hand-finger-line"></i>
        <span>Trackpad : glisser à deux doigts</span>
      </div>
      <div className="help-item">
        <i className="ri-scroll-to-bottom-line"></i>
        <span>Défilement pour naviguer</span>
      </div>
      <div className="help-item">
        <i className="ri-command-line"></i>
        <span>Ctrl + molette pour zoomer</span>
      </div>
      <div className="help-item">
        <i className="ri-add-line"></i>
        <span>Ctrl + clic gauche (alternative)</span>
      </div>
    </div>
  );
};

export default NavigationHelp;
