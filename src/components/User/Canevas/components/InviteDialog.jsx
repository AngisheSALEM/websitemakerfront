import React from "react";

const InviteDialog = ({ show, onClose, collaborators, onInvite }) => {
  if (!show) return null;

  const handleInvite = (name) => {
    onInvite(name);
  };

  return (
    <div className="dialog open">
      <div className="box">
        <header className="compact" style={{ justifyContent: "space-between" }}>
          <strong>Inviter un collaborateur</strong>
          <button className="icon-btn" onClick={onClose} title="Fermer">
            <i className="ri-close-line"></i>
          </button>
        </header>
        <div className="body compact">
          <div className="tool-group" style={{ width: "100%" }}>
            {collaborators && collaborators.length > 0 ? (
              collaborators.map((col, idx) => (
                <div
                  key={idx}
                  className="inline"
                  style={{ justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}
                >
                  <div className="pill" style={{ padding: "6px 10px" }}>
                    <i className="ri-user-3-line"></i>
                    <span>{col}</span>
                  </div>
                  <button
                    className="icon-btn"
                    title={`Inviter ${col}`}
                    onClick={() => handleInvite(col)}
                  >
                    <i className="ri-add-line"></i>
                  </button>
                </div>
              ))
            ) : (
              <p className="hint">Aucun collaborateur disponible</p>
            )}
          </div>
        </div>
        <div className="footer compact">
          <button className="btn secondary" onClick={onClose}>Fermer</button>
        </div>
      </div>
    </div>
  );
};

export default InviteDialog;
