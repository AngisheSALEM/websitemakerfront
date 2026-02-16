import React, { useState, useEffect } from "react";

const RenameProjectDialog = ({ show, onClose, currentName, onSave }) => {
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (show) {
      setNewName("");
    }
  }, [show]);

  if (!show) return null;

  const trimmed = newName.trim();
  const isDisabled = trimmed.length === 0 || trimmed === currentName;

  const handleSave = () => {
    if (isDisabled) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <div className="dialog open export-compact">
      <div className="box compact">
        <header className="compact" style={{ justifyContent: "space-between" }}>
          <strong>Renommer le projet</strong>
          <button className="icon-btn" onClick={onClose} title="Fermer">
            <i className="ri-close-line"></i>
          </button>
        </header>
        <div className="body compact" style={{ width: "100%" }}>
          <div className="field" style={{ width: "100%" }}>
            <label>Nom actuel</label>
            <div className="pill" aria-live="polite">{currentName}</div>
          </div>
          <div className="field" style={{ width: "100%" }}>
            <label htmlFor="rename_input">Entrez le nouveau nom</label>
            <input
              id="rename_input"
              type="text"
              placeholder="Nouveau nom"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
        </div>
        <div className="footer compact">
          <button className="btn secondary" onClick={onClose}>Annuler</button>
          <button className="btn" disabled={isDisabled} onClick={handleSave}>Sauvegarder</button>
        </div>
      </div>
    </div>
  );
};

export default RenameProjectDialog;
