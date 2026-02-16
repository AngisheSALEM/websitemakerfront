import React, { useState, useRef } from "react";
import { useAuth } from "../../../hooks";
import "./AuthForm.css";

export default function AuthForm() {
  const { signup, login, loginWithGoogle, sendOTP, verifyOTP, loading, error } = useAuth();
  const [currentForm, setCurrentForm] = useState("signup");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupOtp, setSignupOtp] = useState(["", "", "", "", "", ""]);
  const [signupOtpCode, setSignupOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] =
    useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [canResendOtp, setCanResendOtp] = useState(true);
  const otpRefs = useRef([]);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const uppercaseRegex = /[A-Z]/;

  // Gérer la bascule signup/login
  const toggleForms = (form) => {
    if (form === currentForm) return;
    setCurrentForm(form);
    setErrors({});
    // Réinitialiser les états du signup
    if (form === "login") {
      setSignupEmail("");
      setSignupOtp(["", "", "", "", "", ""]);
      setSignupOtpCode("");
      setOtpVerified(false);
      setSignupPassword("");
      setSignupConfirmPassword("");
    }
  };

  // Validation email signup
  const validateSignupEmail = () => {
    if (!emailRegex.test(signupEmail)) {
      setErrors((e) => ({
        ...e,
        signupEmail: "Veuillez saisir une adresse email valide",
      }));
      return false;
    }
    setErrors((e) => ({ ...e, signupEmail: null }));
    return true;
  };

  // Vérification mot de passe
  const validateSignupPassword = () => {
    const hasLength = signupPassword.length >= 8;
    const hasUppercase = uppercaseRegex.test(signupPassword);
    return hasLength && hasUppercase;
  };

  // Vérification correspondance password
  const checkSignupPasswordMatch = () => {
    if (
      signupPassword &&
      signupConfirmPassword &&
      signupPassword !== signupConfirmPassword
    ) {
      setErrors((e) => ({
        ...e,
        signupConfirm: "Les mots de passe ne correspondent pas",
      }));
      return false;
    }
    setErrors((e) => ({ ...e, signupConfirm: null }));
    return true;
  };

  // Étapes signup
  const handleSignup = async () => {
    setErrors({}); // Nettoyer les erreurs précédentes
    
    try {
      // Étape 3: Finaliser l'inscription avec mot de passe
      if (otpVerified && signupPassword && signupConfirmPassword) {
        if (!validateSignupPassword() || !checkSignupPasswordMatch()) return;
        
        const userData = {
          email: signupEmail,
          password: signupPassword
        };
        
        await signup(userData);
        
        // Réinitialiser tous les états après succès
        setSignupEmail("");
        setSignupOtp(["", "", "", "", "", ""]);
        setSignupOtpCode("");
        setOtpVerified(false);
        setSignupPassword("");
        setSignupConfirmPassword("");
        
        // Redirection automatique gérée par le hook useAuth
        return;
      }

      // Étape 2: Vérifier le code OTP
      if (signupOtpCode && !otpVerified) {
        const enteredOtp = signupOtp.join("");
        const isValid = await verifyOTP(signupEmail, enteredOtp);
        
        if (!isValid) {
          setErrors((e) => ({
            ...e,
            signupOtp: "Code incorrect. Veuillez réessayer.",
          }));
          return;
        }
        
        setErrors((e) => ({ ...e, signupOtp: null }));
        setOtpVerified(true);
        return;
      }

      // Étape 1: Valider l'email et envoyer OTP
      if (!signupOtpCode) {
        if (!validateSignupEmail()) return;
        
        if (!canResendOtp) {
          setErrors((e) => ({
            ...e,
            signupEmail: `Veuillez attendre ${otpCooldown} secondes avant de renvoyer un code`,
          }));
          return;
        }
        
        const result = await sendOTP(signupEmail);
        
        if (!result.success) {
          setErrors((e) => ({
            ...e,
            signupEmail: result.error || "Erreur lors de l'envoi du code",
          }));
          
          // Si cooldown du backend, démarrer le compteur avec le temps restant
          if (result.cooldown) {
            setCanResendOtp(false);
            setOtpCooldown(result.cooldown);
            
            const interval = setInterval(() => {
              setOtpCooldown((prev) => {
                if (prev <= 1) {
                  clearInterval(interval);
                  setCanResendOtp(true);
                  return 0;
                }
                return prev - 1;
              });
            }, 1000);
          }
          
          return;
        }
        
        setSignupOtpCode("sent"); // Marquer que l'OTP a été envoyé
        
        // Démarrer le compteur de 3 minutes (180 secondes)
        setCanResendOtp(false);
        setOtpCooldown(180);
        
        const interval = setInterval(() => {
          setOtpCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(interval);
              setCanResendOtp(true);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        
        return;
      }
    } catch (err) {
      // Gestion des erreurs du hook
      if (err.message.includes("already exists") || err.message.includes("déjà utilisé") || err.message.includes("déjà")) {
        setErrors((e) => ({
          ...e,
          signupEmail: "Un compte existe déjà avec cette adresse email. Veuillez vous connecter.",
        }));
        // Réinitialiser le formulaire pour permettre la connexion
        setSignupOtpCode("");
        setOtpVerified(false);
      } else {
        setErrors((e) => ({
          ...e,
          general: err.message || "Une erreur est survenue",
        }));
      }
    }
  };

  // Login
  const validateLoginEmail = () => {
    if (!emailRegex.test(loginEmail)) {
      setErrors((e) => ({
        ...e,
        loginEmail: "Veuillez saisir une adresse email valide",
      }));
      return false;
    }
    setErrors((e) => ({ ...e, loginEmail: null }));
    return true;
  };

  const handleLogin = async () => {
    setErrors({}); // Nettoyer les erreurs précédentes
    
    if (!validateLoginEmail()) return;
    if (!loginPassword) {
      setErrors((e) => ({
        ...e,
        loginPassword: "Veuillez entrer votre mot de passe",
      }));
      return;
    }

    try {
      await login(loginEmail, loginPassword);
      // Redirection automatique gérée par le hook useAuth
    } catch (err) {
      // Gestion des erreurs du hook
      if (err.message.includes("Invalid credentials") || err.message.includes("incorrect")) {
        setErrors((e) => ({
          ...e,
          loginPassword: "Email ou mot de passe incorrect",
        }));
      } else {
        setErrors((e) => ({
          ...e,
          general: err.message || "Une erreur de connexion est survenue",
        }));
      }
    }
  };

  // Authentification Google avec NextAuth
  const handleGoogleAuth = async () => {
    try {
      console.log('🔄 Redirection vers Google OAuth NextAuth...');
      await loginWithGoogle();
    } catch (err) {
      console.error('❌ Erreur Google Auth:', err);
      setErrors((e) => ({
        ...e,
        general: err.message || "Erreur lors de la connexion Google",
      }));
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
      <div className="auth-header">
        <div className="auth-icon">
          <i className="ri-user-line"></i>
        </div>
        <h1>
          {currentForm === "signup" ? "Créer un compte" : "Connectez-vous"}
        </h1>
        <p>
          {currentForm === "signup"
            ? "Rejoignez notre communauté dès maintenant"
            : "Content de vous revoir !"}
        </p>
      </div>

      <div className="form-container">
        {/* Formulaire signup */}
        <form
          className={`auth-form signup ${
            currentForm === "signup" ? "" : "hidden"
          }`}
        >
          {/* Étape 1: Email (affiché seulement si OTP pas encore vérifié) */}
          {!otpVerified && (
            <div className="form-group">
              <label>Adresse email</label>
              <input
                type="email"
                className="form-control"
                placeholder="votre@email.com"
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                onBlur={validateSignupEmail}
                disabled={signupOtpCode ? true : false}
              />
              {errors.signupEmail && (
                <div className="error-message" style={{ display: "block" }}>
                  {errors.signupEmail}
                </div>
              )}
            </div>
          )}
          {/* Étape 2: Code OTP (affiché seulement après génération OTP et avant vérification) */}
          {signupOtpCode && signupOtpCode !== "" && !otpVerified && (
            <div className="form-group">
              <label>Code de vérification</label>
              <small>
                Nous vous avons envoyé un code à l'adresse email que vous avez
                saisie, veuillez le rentrer ci-dessous
              </small>
              <div className="otp-inputs">
                {signupOtp.map((val, i) => (
                  <input
                    key={i}
                    type="text"
                    className="otp-input"
                    maxLength={1}
                    ref={(el) => (otpRefs.current[i] = el)}
                    value={val}
                    onChange={(e) => {
                      const newOtp = [...signupOtp];
                      newOtp[i] = e.target.value;
                      setSignupOtp(newOtp);
                      if (e.target.value && i < 5)
                        otpRefs.current[i + 1].focus();
                    }}
                  />
                ))}
              </div>
              {errors.signupOtp && (
                <div className="error-message" style={{ display: "block" }}>
                  {errors.signupOtp}
                </div>
              )}
              {!canResendOtp && (
                <div className="info-message" style={{ display: "block", marginTop: "0.5rem", color: "var(--main)", fontSize: "0.875rem" }}>
                  <i className="ri-time-line"></i> Vous pourrez renvoyer un code dans {Math.floor(otpCooldown / 60)}:{String(otpCooldown % 60).padStart(2, '0')}
                </div>
              )}
              {canResendOtp && signupOtpCode && (
                <button 
                  type="button" 
                  className="btn-resend-otp" 
                  onClick={async () => {
                    setErrors({});
                    const result = await sendOTP(signupEmail);
                    if (result.success) {
                      // Redémarrer le compteur
                      setCanResendOtp(false);
                      setOtpCooldown(180);
                      const interval = setInterval(() => {
                        setOtpCooldown((prev) => {
                          if (prev <= 1) {
                            clearInterval(interval);
                            setCanResendOtp(true);
                            return 0;
                          }
                          return prev - 1;
                        });
                      }, 1000);
                    } else {
                      setErrors((e) => ({
                        ...e,
                        signupOtp: result.error || "Erreur lors du renvoi du code",
                      }));
                    }
                  }}
                  disabled={loading || !canResendOtp}
                  style={{ 
                    marginTop: "0.75rem", 
                    padding: "0.5rem 1rem", 
                    fontSize: "0.875rem",
                    background: "transparent",
                    border: "1px solid var(--main)",
                    color: "var(--main)",
                    borderRadius: "8px",
                    cursor: "pointer",
                    transition: "all 0.3s ease"
                  }}
                >
                  <i className="ri-mail-send-line"></i> Renvoyer le code
                </button>
              )}
            </div>
          )}

          {/* Étape 3: Mots de passe (affiché seulement après vérification OTP) */}
          {otpVerified && (
            <>
              <div className="form-group">
                <label>Mot de passe</label>
                <div className="password-wrapper">
                  <input
                    type={showSignupPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                  />
                  <i
                    className={`${
                      showSignupPassword ? "ri-eye-off-line" : "ri-eye-line"
                    } toggle-password`}
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                  ></i>
                </div>
                <div className="password-strength">
                  <div
                    className="password-strength-bar"
                    style={{
                      width: validateSignupPassword()
                        ? "100%"
                        : signupPassword.length >= 8
                        ? "50%"
                        : signupPassword.length > 0
                        ? "25%"
                        : "0%",
                      backgroundColor: validateSignupPassword()
                        ? "var(--success-color)"
                        : signupPassword.length >= 8
                        ? "#ffa940"
                        : "var(--error-color)",
                    }}
                  ></div>
                </div>
                <div className="password-requirements">
                  <ul>
                    <li
                      className={
                        signupPassword.length >= 8 ? "requirement-met" : ""
                      }
                    >
                      <i
                        className={
                          signupPassword.length >= 8
                            ? "ri-checkbox-circle-fill"
                            : "ri-checkbox-blank-circle-fill"
                        }
                      ></i>
                      8 caractères minimum
                    </li>
                    <li
                      className={
                        uppercaseRegex.test(signupPassword)
                          ? "requirement-met"
                          : ""
                      }
                    >
                      <i
                        className={
                          uppercaseRegex.test(signupPassword)
                            ? "ri-checkbox-circle-fill"
                            : "ri-checkbox-blank-circle-fill"
                        }
                      ></i>
                      Au moins 1 majuscule
                    </li>
                  </ul>
                </div>
              </div>

              <div className="form-group">
                <label>Confirmer le mot de passe</label>
                <div className="password-wrapper">
                  <input
                    type={showSignupConfirmPassword ? "text" : "password"}
                    className="form-control"
                    placeholder="••••••••"
                    value={signupConfirmPassword}
                    onChange={(e) => setSignupConfirmPassword(e.target.value)}
                    onBlur={checkSignupPasswordMatch}
                  />
                  <i
                    className={`${
                      showSignupConfirmPassword
                        ? "ri-eye-off-line"
                        : "ri-eye-line"
                    } toggle-password`}
                    onClick={() =>
                      setShowSignupConfirmPassword(!showSignupConfirmPassword)
                    }
                  ></i>
                </div>
                {errors.signupConfirm && (
                  <div className="error-message" style={{ display: "block" }}>
                    {errors.signupConfirm}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Message d'erreur général pour signup */}
          {errors.general && (
            <div className="error-message" style={{ display: "block", marginBottom: "1rem" }}>
              {errors.general}
            </div>
          )}

          <button type="button" className="btn" onClick={handleSignup} disabled={loading}>
            {loading ? (
              <i className="ri-loader-4-line" style={{ animation: "spin 1s linear infinite" }}></i>
            ) : (
              <i className="ri-user-add-line"></i>
            )}
            {loading
              ? "Chargement..."
              : otpVerified
              ? "Finaliser l'inscription"
              : signupOtpCode
              ? "Vérifier le code"
              : "S'inscrire"}
          </button>

          {/* Séparateur */}
          <div className="auth-divider">
            <span>ou</span>
          </div>

          {/* Bouton Google NextAuth */}
          <button 
            type="button" 
            className="btn btn-google"
            onClick={handleGoogleAuth}
            disabled={loading}
          >
            <i className="ri-google-fill"></i> S'inscrire avec Google
          </button>

          <div className="toggle-form">
            Vous avez déjà un compte ?{" "}
            <a onClick={() => toggleForms("login")}>Se connecter</a>
          </div>
        </form>

        {/* Formulaire login */}
        <form
          className={`auth-form login-form ${currentForm === "login" ? "" : "hidden"}`}
        >
          <div className="form-group">
            <label>Adresse email</label>
            <input
              type="email"
              className="form-control"
              placeholder="votre@email.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              onBlur={validateLoginEmail}
            />
            {errors.loginEmail && (
              <div className="error-message" style={{ display: "block" }}>
                {errors.loginEmail}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <div className="password-wrapper">
              <input
                type={showLoginPassword ? "text" : "password"}
                className="form-control"
                placeholder="•••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
              <i
                className={`${
                  showLoginPassword ? "ri-eye-off-line" : "ri-eye-line"
                } toggle-password`}
                onClick={() => setShowLoginPassword(!showLoginPassword)}
              ></i>
            </div>
            {errors.loginPassword && (
              <div className="error-message" style={{ display: "block" }}>
                {errors.loginPassword}
              </div>
            )}
          </div>

          {/* Message d'erreur général pour login */}
          {errors.general && (
            <div className="error-message" style={{ display: "block", marginBottom: "1rem" }}>
              {errors.general}
            </div>
          )}

          <button type="button" className="btn" onClick={handleLogin} disabled={loading}>
            {loading ? (
              <i className="ri-loader-4-line" style={{ animation: "spin 1s linear infinite" }}></i>
            ) : (
              <i className="ri-login-box-line"></i>
            )}
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {/* Séparateur */}
          <div className="auth-divider">
            <span>ou</span>
          </div>

          {/* Bouton Google NextAuth */}
          <button 
            type="button" 
            className="btn btn-google"
            onClick={handleGoogleAuth}
            disabled={loading}
          >
            <i className="ri-google-fill"></i> Se connecter avec Google
          </button>

          <div className="toggle-form">
            Vous n'avez pas de compte ?{" "}
            <a onClick={() => toggleForms("signup")}>S'inscrire</a>
          </div>
          <div className="toggle-form">
            <a href="#">Mot de passe oublié ?</a>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}