import React, { useState } from "react";

const SaveDialog = ({ show, onClose, onSave }) => {
  const [commit, setCommit] = useState("");
  if (!show) return null;

  const handleSave = () => {
    if (!commit.trim()) {
      alert('Veuillez entrer un message de commit');
      return;
    }
    onSave(commit.trim());
    setCommit(""); // Réinitialiser après sauvegarde
  };

  return (
    <div className="dialog open export-compact">
      <div className="box compact">
        <header className="compact" style={{ justifyContent: "flex-start", gap: 8 }}>
          <button className="icon-btn" onClick={onClose} title="Fermer">
            <i className="ri-close-line"></i>
          </button>
          <strong style={{ marginLeft: 6 }}>Sauvegarde</strong>
        </header>
        <div className="body compact">
          <div className="field" style={{ width: "100%" }}>
            <label htmlFor="save_commit">Commit de sauvegarde</label>
            <input
              id="save_commit"
              type="text"
              placeholder="Message de commit"
              value={commit}
              onChange={(e) => setCommit(e.target.value)}
            />
          </div>
        </div>
        <div className="footer compact">
          <button className="btn secondary" onClick={onClose}>Annuler</button>
          <button className="btn" onClick={handleSave}>Sauvegarder</button>
        </div>
      </div>
    </div>
  );
};

export default SaveDialog;
