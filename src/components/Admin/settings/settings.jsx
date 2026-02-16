// SettingsPage.jsx
// Usage:
// 1) Save this file as `SettingsPage.jsx` in your components folder.
// 2) Save the CSS part (below) into `settings.css` in the same folder and import it (already referenced).
// 3) Make sure your index.html includes Poppins and Remixicon:
//    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap" rel="stylesheet">
//    <link href="https://cdn.jsdelivr.net/npm/remixicon/fonts/remixicon.css" rel="stylesheet">
// 4) Import and use:
//    <SettingsPage
//       user={{ firstName: 'John', lastName: 'Doe', email: 'john@example.com', status: 'Utilisateur', createdAt: '2024-01-12', collaborators: 3 }}
//       onBack={() => router.back()}
//    />

import React, { useState, useEffect } from "react";
import "./settings.css";
import { useAdminSettings } from "../../../hooks/admin";

export default function AdminSettingsPage({ onBack = () => {} }) {
  const {
    adminData,
    loading,
    error,
    updateAdminProfile,
    updateAdminPreferences,
    sendAdminFeedback,
    getInitials,
    displayName,
    formattedCreatedAt
  } = useAdminSettings();

  // États locaux pour l'édition
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFirst, setEditFirst] = useState("");
  const [editLast, setEditLast] = useState("");
  const [editPass, setEditPass] = useState("");
  const [feedback, setFeedback] = useState("");

  // character limit
  const MAX_FB = 120;

  // Synchroniser les thèmes et langues
  useEffect(() => {
    if (adminData.theme) {
      localStorage.setItem("app-theme", adminData.theme);
      // Apply theme to document root
      if (adminData.theme === "dark")
        document.documentElement.setAttribute("data-theme", "dark");
      else if (adminData.theme === "light")
        document.documentElement.setAttribute("data-theme", "light");
      else document.documentElement.removeAttribute("data-theme");
    }
  }, [adminData.theme]);

  useEffect(() => {
    if (adminData.language) {
      localStorage.setItem("app-lang", adminData.language);
    }
  }, [adminData.language]);

  function openEdit() {
    setEditFirst(adminData.firstName);
    setEditLast(adminData.lastName);
    setEditPass("");
    setIsEditOpen(true);
  }

  async function saveEdit() {
    // minimal validation
    if (!editFirst.trim() || !editLast.trim()) {
      alert("Le prénom et le nom sont requis.");
      return;
    }

    const result = await updateAdminProfile({
      firstName: editFirst.trim(),
      lastName: editLast.trim(),
      password: editPass.trim() || undefined
    });

    if (result.success) {
      alert("Profil mis à jour avec succès !");
      setIsEditOpen(false);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  }

  async function handleSendFeedback() {
    if (!feedback.trim()) return alert("Entrez votre message.");
    
    const result = await sendAdminFeedback(feedback.trim());
    
    if (result.success) {
      alert("Merci — votre message a été envoyé aux administrateurs.");
      setFeedback("");
    } else {
      alert(`Erreur: ${result.error}`);
    }
  }

  async function handleThemeChange(newTheme) {
    const result = await updateAdminPreferences({ theme: newTheme });
    if (!result.success) {
      console.error("Erreur mise à jour thème:", result.error);
    }
  }

  async function handleLanguageChange(newLanguage) {
    const result = await updateAdminPreferences({ language: newLanguage });
    if (!result.success) {
      console.error("Erreur mise à jour langue:", result.error);
    }
  }

  // progress circle math
  const pct = Math.min(1, Math.max(0, feedback.length / MAX_FB));

  // Affichage de chargement initial
  if (loading && !adminData.email) {
    return (
      <div className="settings-root">
        <div className="settings-card">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>Chargement des paramètres...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-root">
      <div className="settings-card">
        <header className="settings-header">
          <button className="btn-ghost" onClick={onBack} aria-label="Retour">
            <i className="ri-arrow-left-line" />
          </button>
        </header>

        {error && (
          <div style={{ 
            background: '#fee2e2', 
            border: '1px solid #fecaca', 
            padding: '0.75rem', 
            borderRadius: '0.375rem',
            margin: '1rem 0',
            color: '#dc2626'
          }}>
            <strong>Erreur:</strong> {error}
          </div>
        )}

        <section className="profile-row">
          <div className="avatar">{getInitials()}</div>
          <div className="profile-info">
            <div className="name">
              {displayName || "Admin"}
            </div>
            <div className="status-badge">Administrateur</div>
          </div>
          <div className="profile-actions">
            <button className="btn" onClick={openEdit} disabled={loading}>
              {loading ? "Chargement..." : "Modifier"}
            </button>
          </div>
        </section>

        <hr />

        <section className="section">
          <h3>Apparence</h3>
          <div className="row options">
            <label className="radio">
              <input
                type="radio"
                name="theme"
                value="light"
                checked={adminData.theme === "light"}
                onChange={() => handleThemeChange("light")}
                disabled={loading}
              />
              <span className="label">Claire</span>
            </label>
            <label className="radio">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={adminData.theme === "dark"}
                onChange={() => handleThemeChange("dark")}
                disabled={loading}
              />
              <span className="label">Sombre</span>
            </label>
            <label className="radio">
              <input
                type="radio"
                name="theme"
                value="system"
                checked={adminData.theme === "system"}
                onChange={() => handleThemeChange("system")}
                disabled={loading}
              />
              <span className="label">Système</span>
            </label>
          </div>
        </section>

        <section className="section">
          <h3>Langue</h3>
          <div className="row options">
            <select
              value={adminData.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="select"
              disabled={loading}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
        </section>

        <section className="section info-grid">
          <h3>Informations du compte</h3>
          <div className="info-item">
            <span className="muted">Nom</span>
            <strong>
              {displayName || "—"}
            </strong>
          </div>
          <div className="info-item">
            <span className="muted">Mail</span>
            <strong>{adminData.email || "—"}</strong>
          </div>
          <div className="info-item">
            <span className="muted">Créé le</span>
            <strong>{formattedCreatedAt}</strong>
          </div>
          <div className="info-item">
            <span className="muted">Collaborateurs</span>
            <strong>{adminData.collaborators}</strong>
          </div>
        </section>

        <section className="section">
          <h3>Feedback</h3>
          <div className="feedback-row">
            <textarea
              maxLength={MAX_FB}
              placeholder="Envoyer un retour aux administrateurs..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <div className="fb-controls">
              <button className="btn-outline" onClick={() => setFeedback("")}>
                Effacer
              </button>
              <div className="progress-area">
                <ProgressCircle
                  value={pct}
                  max={MAX_FB}
                  current={feedback.length}
                />
                <button
                  className="btn"
                  onClick={handleSendFeedback}
                  disabled={!feedback.trim() || loading}
                >
                  {loading ? "Envoi..." : "Envoyer"}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {isEditOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <h3>Modifier les informations</h3>
            <label>
              Prénom
              <input
                value={editFirst}
                onChange={(e) => setEditFirst(e.target.value)}
              />
            </label>
            <label>
              Nom
              <input
                value={editLast}
                onChange={(e) => setEditLast(e.target.value)}
              />
            </label>
            <label>
              Mot de passe (laisser vide pour ne pas changer)
              <input
                type="password"
                value={editPass}
                onChange={(e) => setEditPass(e.target.value)}
              />
            </label>
            <div className="modal-actions">
              <button
                className="btn-outline"
                onClick={() => setIsEditOpen(false)}
              >
                Annuler
              </button>
              <button 
                className="save-setting-btn" 
                onClick={saveEdit}
                disabled={loading}
              >
                {loading ? "Sauvegarde..." : "Sauvegarder"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProgressCircle({ value = 0, max = 120, current = 0 }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const dash = Math.max(0, Math.min(1, value)) * c;
  const remaining = c - dash;
  const pct = Math.round((current / max) * 100);
  return (
    <div className="progress-circle" title={`${current}/${max}`}>
      <svg width="48" height="48" viewBox="0 0 48 48">
        <g transform="translate(24,24)">
          <circle
            r={r}
            strokeWidth="4"
            className="pc-bg"
            fill="none"
            cx="0"
            cy="0"
          />
          <circle
            r={r}
            strokeWidth="4"
            className="pc-fg"
            fill="none"
            cx="0"
            cy="0"
            strokeDasharray={`${dash} ${remaining}`}
            strokeDashoffset={0}
            strokeLinecap="round"
          />
        </g>
      </svg>
      <div className="pc-text">{current}</div>
    </div>
  );
}

/* --------------------------- settings.css --------------------------- */
/* Save the following CSS into settings.css (same folder) */
