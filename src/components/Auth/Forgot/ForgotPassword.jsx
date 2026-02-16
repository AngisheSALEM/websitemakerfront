import React, { useState, useEffect, useRef } from 'react';
import './ForgotPassword.css';

const ForgotPassword = () => {
  // États pour les différentes étapes
  const [currentStep, setCurrentStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // États pour les erreurs et messages
  const [emailError, setEmailError] = useState('');
  const [emailNotFound, setEmailNotFound] = useState('');
  const [otpError, setOtpError] = useState('');
  const [passwordMatchError, setPasswordMatchError] = useState('');
  const [otpSentSuccess, setOtpSentSuccess] = useState(false);
  
  // États pour le timer et les tentatives
  const [minutes, setMinutes] = useState(15);
  const [seconds, setSeconds] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  
  // États pour la validation du mot de passe
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [hasLength, setHasLength] = useState(false);
  const [hasUppercase, setHasUppercase] = useState(false);
  
  // Références pour les inputs OTP
  const otpRefs = useRef([]);
  
  // Regex pour validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const uppercaseRegex = /[A-Z]/;
  
  // Effect pour le timer
  useEffect(() => {
    let interval = null;
    if (timerActive && (minutes > 0 || seconds > 0)) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            setTimerActive(false);
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else if (!timerActive) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive, minutes, seconds]);
  
  // Validation de l'email
  const validateEmail = () => {
    if (!emailRegex.test(email.trim())) {
      setEmailError('Veuillez saisir une adresse email valide');
      setEmailNotFound('');
      return false;
    } else {
      setEmailError('');
      return true;
    }
  };
  
  // Envoyer le code OTP
  const sendCode = () => {
    if (!validateEmail()) return;
    
    // Simulation de vérification d'email existant
    const emailExists = Math.random() > 0.1; // 90% de chance que l'email existe
    
    if (!emailExists) {
      setEmailNotFound('Aucun compte n\'est associé à cette adresse email');
      return;
    }
    
    // Générer un code OTP aléatoire
    let generatedOtp = '';
    for (let i = 0; i < 6; i++) {
      generatedOtp += Math.floor(Math.random() * 10);
    }
    setOtpCode(generatedOtp);
    
    console.log('Code OTP généré (pour test):', generatedOtp);
    
    // Afficher le succès et réinitialiser les états
    setOtpSentSuccess(true);
    setOtpError('');
    setAttempts(0);
    
    // Démarrer le timer
    setMinutes(14);
    setSeconds(59);
    setTimerActive(true);
    
    // Passer à l'étape suivante
    setCurrentStep(2);
  };
  
  // Gestion des inputs OTP
  const handleOtpChange = (index, value) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtpInputs = [...otpInputs];
      newOtpInputs[index] = value;
      setOtpInputs(newOtpInputs);
      
      // Focus sur le champ suivant
      if (value.length === 1 && index < 5) {
        otpRefs.current[index + 1]?.focus();
      }
    }
  };
  
  // Gestion du backspace pour les inputs OTP
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && otpInputs[index] === '' && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };
  
  // Vérifier le code OTP
  const verifyOtp = () => {
    const enteredOtp = otpInputs.join('');
    
    if (enteredOtp.length !== 6) {
      setOtpError('Veuillez entrer un code complet à 6 chiffres');
      return;
    }
    
    if (enteredOtp !== otpCode) {
      setAttempts(prev => prev + 1);
      if (attempts >= 2) {
        setOtpError('Trop de tentatives. Veuillez demander un nouveau code.');
        return;
      }
      setOtpError('Code incorrect. Veuillez réessayer ou vérifier votre email');
      return;
    }
    
    // Code correct - passer à l'étape 3
    setCurrentStep(3);
  };
  
  // Renvoyer le code OTP
  const resendOtp = () => {
    setOtpInputs(['', '', '', '', '', '']);
    sendCode();
  };
  
  // Validation du mot de passe
  const validatePassword = (password) => {
    const lengthValid = password.length >= 8;
    const uppercaseValid = uppercaseRegex.test(password);
    
    setHasLength(lengthValid);
    setHasUppercase(uppercaseValid);
    
    let strength = 0;
    if (lengthValid) strength += 50;
    if (uppercaseValid) strength += 50;
    
    setPasswordStrength(strength);
    
    return lengthValid && uppercaseValid;
  };
  
  // Vérifier la correspondance des mots de passe
  const checkPasswordMatch = () => {
    if (confirmPassword && newPassword !== confirmPassword) {
      setPasswordMatchError('Les mots de passe ne correspondent pas');
      return false;
    } else {
      setPasswordMatchError('');
      return true;
    }
  };
  
  // Réinitialiser le mot de passe
  const resetPassword = () => {
    if (!validatePassword(newPassword)) {
      alert('Veuillez respecter les exigences du mot de passe');
      return;
    }
    
    if (!checkPasswordMatch()) {
      return;
    }
    
    console.log('Nouveau mot de passe:', newPassword);
    
    // Passer à l'étape de succès
    setCurrentStep(4);
  };
  
  // Retour à la page de connexion
  const goToLogin = () => {
    // Ici vous pouvez utiliser React Router pour naviguer
    console.log('Redirection vers la page de connexion');
  };
  
  // Fonction pour obtenir la couleur de la barre de force du mot de passe
  const getPasswordStrengthColor = () => {
    if (passwordStrength < 50) return '#ff4d4f';
    if (passwordStrength < 100) return 'orange';
    return '#52c41a';
  };
  
  return (
    <div className="forgot-password-container">
      <div className="reset-container">
        <div className="reset-header">
          <div className="reset-icon">
            <i className="ri-lock-line"></i>
          </div>
          <h1>Réinitialisation du mot de passe</h1>
          <p>Entrez votre adresse email pour recevoir un code de vérification</p>
        </div>

        {/* Étape 1 : Email */}
        <div className={`form-step ${currentStep === 1 ? 'active' : ''}`}>
          <div className="form-group">
            <label htmlFor="email">Adresse email</label>
            <input
              type="email"
              id="email"
              className="form-control"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={validateEmail}
            />
            <div className={`error-message ${emailError ? 'show' : ''}`}>
              {emailError}
            </div>
            <div className={`error-message ${emailNotFound ? 'show' : ''}`}>
              {emailNotFound}
            </div>
          </div>
          <button className="btn" onClick={sendCode}>
            <i className="ri-mail-send-line"></i> Envoyer le code
          </button>
          <div className="back-link">
            <a href="#" onClick={goToLogin}>
              <i className="ri-arrow-left-line"></i> Retour à la connexion
            </a>
          </div>
        </div>

        {/* Étape 2 : Code OTP */}
        <div className={`form-step ${currentStep === 2 ? 'active' : ''}`}>
          <div className={`success-message ${otpSentSuccess ? 'show' : ''}`}>
            <i className="ri-checkbox-circle-fill"></i> Code envoyé à {email}
          </div>
          <p style={{ textAlign: 'center', marginBottom: '20px', fontSize: '14px' }}>
            Entrez le code à 6 chiffres que vous avez reçu par email
          </p>
          <div className="otp-inputs">
            {otpInputs.map((value, index) => (
              <input
                key={index}
                type="text"
                className="otp-input"
                maxLength="1"
                value={value}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                ref={(el) => (otpRefs.current[index] = el)}
              />
            ))}
          </div>
          <div className="timer">
            Code valable pendant: <span>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
          </div>
          <div className={`error-message ${otpError ? 'show' : ''}`} style={{ textAlign: 'center' }}>
            {otpError}
          </div>
          <button className="btn" onClick={verifyOtp}>
            <i className="ri-check-line"></i> Vérifier le code
          </button>
          <div className="resend-link">
            <a href="#" onClick={resendOtp}>Renvoyer le code</a>
          </div>
        </div>

        {/* Étape 3 : Nouveau mot de passe */}
        <div className={`form-step ${currentStep === 3 ? 'active' : ''}`}>
          <div className="form-group">
            <label htmlFor="new-password">Nouveau mot de passe</label>
            <input
              type="password"
              id="new-password"
              className="form-control"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                validatePassword(e.target.value);
              }}
            />
            <div className="password-strength">
              <div 
                className="password-strength-bar"
                style={{
                  width: `${passwordStrength}%`,
                  backgroundColor: getPasswordStrengthColor()
                }}
              ></div>
            </div>
            <div className="password-requirements">
              <ul>
                <li className={hasLength ? 'requirement-met' : ''}>
                  <i className={hasLength ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-fill'}></i>
                  8 caractères minimum
                </li>
                <li className={hasUppercase ? 'requirement-met' : ''}>
                  <i className={hasUppercase ? 'ri-checkbox-circle-fill' : 'ri-checkbox-blank-circle-fill'}></i>
                  Au moins 1 majuscule
                </li>
              </ul>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="confirm-password">Confirmer le mot de passe</label>
            <input
              type="password"
              id="confirm-password"
              className="form-control"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                checkPasswordMatch();
              }}
              onBlur={checkPasswordMatch}
            />
            <div className={`error-message ${passwordMatchError ? 'show' : ''}`}>
              {passwordMatchError}
            </div>
          </div>
          <button className="btn" onClick={resetPassword}>
            <i className="ri-lock-unlock-line"></i> Réinitialiser le mot de passe
          </button>
        </div>

        {/* Succès final */}
        <div className={`form-step ${currentStep === 4 ? 'active' : ''}`} style={{ textAlign: 'center' }}>
          <div className="reset-icon" style={{ backgroundColor: 'rgba(82, 196, 26, 0.1)', color: '#52c41a' }}>
            <i className="ri-check-line"></i>
          </div>
          <h1 style={{ marginBottom: '10px' }}>Mot de passe réinitialisé !</h1>
          <p style={{ marginBottom: '25px' }}>
            Votre mot de passe a été changé avec succès. Vous pouvez maintenant vous connecter avec votre nouveau
            mot de passe.
          </p>
          <button className="btn" onClick={goToLogin}>
            <i className="ri-login-box-line"></i> Aller à la page de connexion
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;