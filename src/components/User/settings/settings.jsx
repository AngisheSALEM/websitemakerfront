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
import axios from "axios";
import "./settings.css";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SettingsPage({ user = {}, onBack = () => {} }) {
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [email] = useState(user.email || "");
  const [status] = useState(user.status || "Utilisateur");
  const [createdAt] = useState(user.createdAt || "—");
  const [collaborators, setCollaborators] = useState(user.collaborators ?? 0);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("app-theme") || "system"
  );
  const [lang, setLang] = useState(
    () => localStorage.getItem("app-lang") || "fr"
  );

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFirst, setEditFirst] = useState(firstName);
  const [editLast, setEditLast] = useState(lastName);
  const [editPass, setEditPass] = useState("");
  const [feedback, setFeedback] = useState("");

  // character limit
  const MAX_FB = 120;

  useEffect(() => {
    localStorage.setItem("app-theme", theme);
    // Apply theme to document root for demonstration
    if (theme === "dark")
      document.documentElement.setAttribute("data-theme", "dark");
    else if (theme === "light")
      document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("app-lang", lang);
  }, [lang]);

  function initials() {
    const a = (firstName || "").trim();
    const b = (lastName || "").trim();
    return (
      ((a[0] || "") + (b[0] || "")).toUpperCase() ||
      (email[0] || "?").toUpperCase()
    );
  }

  function openEdit() {
    setEditFirst(firstName);
    setEditLast(lastName);
    setEditPass("");
    setIsEditOpen(true);
  }

  async function saveEdit() {
    // minimal validation
    if (!editFirst.trim() || !editLast.trim()) {
      alert("Le prénom et le nom sont requis.");
      return;
    }

    try {
      const updateData = {
        firstName: editFirst.trim(),
        lastName: editLast.trim()
      };

      // Ajouter le mot de passe seulement s'il est fourni
      if (editPass.trim()) {
        updateData.password = editPass.trim();
      }

      const response = await axios.put(
        `${API_URL}/auth/profile`,
        updateData,
        { withCredentials: true }
      );

      if (response.data?.success) {
        setFirstName(editFirst.trim());
        setLastName(editLast.trim());
        alert("Profil mis à jour avec succès !");
        setIsEditOpen(false);
        // Recharger la page pour mettre à jour la session
        window.location.reload();
      }
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour du profil:', error);
      alert(error.response?.data?.message || "Erreur lors de la mise à jour du profil.");
    }
  }

  async function sendFeedback() {
    if (!feedback.trim()) return alert("Entrez votre message.");
    
    try {
      const response = await axios.post(
        `${API_URL}/api/feedback`,
        { message: feedback.trim() },
        { withCredentials: true }
      );

      if (response.data?.success) {
        alert("Merci — votre message a été envoyé aux administrateurs.");
        setFeedback("");
      }
    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi du feedback:', error);
      alert(error.response?.data?.message || "Erreur lors de l'envoi du feedback.");
    }
  }

  // progress circle math
  const pct = Math.min(1, Math.max(0, feedback.length / MAX_FB));

  return (
    <div className="settings-root">
      <div className="settings-card">
        <header className="settings-header">
          <button className="btn-ghost" onClick={onBack} aria-label="Retour">
            <i className="ri-arrow-left-line" />
          </button>
        </header>

        <section className="profile-row">
          <div className="avatar">{initials()}</div>
          <div className="profile-info">
            <div className="name">
              {firstName} {lastName}
            </div>
            <div className="status-badge">{status}</div>
          </div>
          <div className="profile-actions">
            <button className="btn" onClick={openEdit}>
              Modifier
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
                checked={theme === "light"}
                onChange={() => setTheme("light")}
              />
              <span className="label">Claire</span>
            </label>
            <label className="radio">
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === "dark"}
                onChange={() => setTheme("dark")}
              />
              <span className="label">Sombre</span>
            </label>
            <label className="radio">
              <input
                type="radio"
                name="theme"
                value="system"
                checked={theme === "system"}
                onChange={() => setTheme("system")}
              />
              <span className="label">Système</span>
            </label>
          </div>
        </section>

        <section className="section">
          <h3>Langue</h3>
          <div className="row options">
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="select"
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
              {firstName} {lastName}
            </strong>
          </div>
          <div className="info-item">
            <span className="muted">Mail</span>
            <strong>{email || "—"}</strong>
          </div>
          <div className="info-item">
            <span className="muted">Créé le</span>
            <strong>{createdAt}</strong>
          </div>
          <div className="info-item">
            <span className="muted">Collaborateurs</span>
            <strong>{collaborators}</strong>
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
                  onClick={sendFeedback}
                  disabled={!feedback.trim()}
                >
                  Envoyer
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
              <button className="save-setting-btn" onClick={saveEdit}>
                Sauvegarder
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
