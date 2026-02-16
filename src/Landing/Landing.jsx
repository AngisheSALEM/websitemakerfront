import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    // Gestion du bouton "Retour en haut"
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll);

    // Initialisation de ScrollReveal
    const ScrollReveal = window.ScrollReveal;
    if (ScrollReveal) {
      ScrollReveal().reveal('.reveal', {
        distance: '60px',
        duration: 1000,
        easing: 'cubic-bezier(0.5, 0, 0, 1)',
        origin: 'bottom',
        interval: 150,
        reset: false
      });

      ScrollReveal().reveal('.reveal-left', {
        distance: '80px',
        duration: 1000,
        origin: 'left',
        reset: false
      });

      ScrollReveal().reveal('.reveal-right', {
        distance: '80px',
        duration: 1000,
        origin: 'right',
        reset: false
      });

      ScrollReveal().reveal('.reveal-scale', {
        scale: 0.85,
        duration: 1000,
        reset: false
      });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav reveal">
        <div className="nav-container">
          <div className="nav-logo">
            <i className="ri-code-line"></i>
            <span>WebsiteMaker</span>
          </div>
          <ul className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
            <li><a onClick={() => scrollToSection('features')}>Fonctionnalités</a></li>
            <li><a onClick={() => scrollToSection('how-it-works')}>Comment ça marche</a></li>
            <li><a onClick={() => scrollToSection('pricing')}>Tarifs</a></li>
            <li><a onClick={() => scrollToSection('testimonials')}>Témoignages</a></li>
          </ul>
          <div className="nav-actions">
            <Link to="/auth" className="btn-secondary">Connexion</Link>
            <Link to="/auth" className="btn-primary">Commencer</Link>
          </div>
          <button className="mobile-menu-toggle" onClick={toggleMobileMenu} aria-label="Menu">
            <i className={mobileMenuOpen ? 'ri-close-line' : 'ri-menu-line'}></i>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content reveal">
            <h1 className="hero-title">
              Créez des sites web <span className="gradient-text">professionnels</span> en quelques minutes
            </h1>
            <p className="hero-description">
              WebsiteMaker est la plateforme intuitive qui transforme vos idées en sites web magnifiques. 
              Aucune compétence en programmation requise.
            </p>
            <div className="hero-buttons">
              <button className="btn-hero-primary" onClick={() => scrollToSection('pricing')}>
                <span>Créer mon site gratuitement</span>
                <i className="ri-arrow-right-line"></i>
              </button>
              <button className="btn-hero-secondary" onClick={() => scrollToSection('features')}>
                <i className="ri-play-circle-line"></i>
                <span>Voir la démo</span>
              </button>
            </div>
          </div>
          <div className="hero-visual reveal-scale">
            <div className="visual-card">
              <div className="visual-header">
                <div className="visual-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <div className="visual-content">
                <div className="visual-element visual-rect"></div>
                <div className="visual-element visual-text"></div>
                <div className="visual-element visual-text short"></div>
                <div className="visual-element visual-button"></div>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-gradient"></div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header reveal">
            <h2 className="section-title">Tout ce dont vous avez besoin pour réussir</h2>
            <span className="section-badge">Fonctionnalités</span>
            <p className="section-description">
              Des outils puissants et intuitifs pour créer, gérer et faire évoluer votre présence en ligne
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card reveal">
              <div className="feature-icon">
                <i className="ri-drag-drop-line"></i>
              </div>
              <h3 className="feature-title">Éditeur Drag & Drop</h3>
              <p className="feature-description">
                Créez votre site en glissant-déposant des éléments. Interface intuitive inspirée de Figma.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <i className="ri-palette-line"></i>
              </div>
              <h3 className="feature-title">Personnalisation Totale</h3>
              <p className="feature-description">
                Contrôlez chaque détail : couleurs, polices, espacements, ombres et bien plus.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <i className="ri-team-line"></i>
              </div>
              <h3 className="feature-title">Collaboration</h3>
              <p className="feature-description">
                Travaillez en équipe sur vos projets avec un système de gestion des collaborateurs.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <i className="ri-rocket-line"></i>
              </div>
              <h3 className="feature-title">Hébergement Rapide</h3>
              <p className="feature-description">
                Déployez votre site en un clic avec notre hébergement ultra-rapide et sécurisé.
              </p>
            </div>
            <div className="feature-card reveal">
              <div className="feature-icon">
                <i className="ri-code-s-slash-line"></i>
              </div>
              <h3 className="feature-title">Export HTML/CSS</h3>
              <p className="feature-description">
                Exportez votre code propre et optimisé pour l'héberger où vous voulez.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works-section">
        <div className="section-container">
          <div className="section-header reveal">
            <h2 className="section-title">Créez votre site en 3 étapes simples</h2>
            <span className="section-badge">Comment ça marche</span>
          </div>
          <div className="steps-container">
            <div className="step-item reveal-left">
              <div className="step-number">01</div>
              <div className="step-content">
                <h3 className="step-title">Créez un projet</h3>
                <p className="step-description">
                  Commencez avec un modèle professionnel ou partez d'une page vierge. 
                  Des dizaines de templates pour tous les secteurs.
                </p>
              </div>
              <div className="step-visual">
                <i className="ri-layout-grid-line"></i>
              </div>
            </div>
            <div className="step-item reveal-right">
              <div className="step-number">02</div>
              <div className="step-content">
                <h3 className="step-title">Personnalisez votre design</h3>
                <p className="step-description">
                  Utilisez notre éditeur visuel pour ajouter du texte, des images, des boutons et plus encore. 
                  Tout est modifiable en temps réel.
                </p>
              </div>
              <div className="step-visual">
                <i className="ri-edit-box-line"></i>
              </div>
            </div>
            <div className="step-item reveal-left">
              <div className="step-number">03</div>
              <div className="step-content">
                <h3 className="step-title">Publiez en un clic</h3>
                <p className="step-description">
                  Votre site est prêt ? Publiez-le instantanément sur notre hébergement sécurisé 
                  ou exportez le code pour l'héberger ailleurs.
                </p>
              </div>
              <div className="step-visual">
                <i className="ri-rocket-2-line"></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing-section">
        <div className="section-container">
          <div className="section-header reveal">
            <h2 className="section-title">Des plans adaptés à vos besoins</h2>
            <span className="section-badge">Tarifs</span>
            <p className="section-description">
              Commencez gratuitement, évoluez à votre rythme
            </p>
          </div>
          <div className="pricing-grid">
            <div className="pricing-card reveal">
              <div className="pricing-header">
                <h3 className="pricing-name">Gratuit</h3>
                <div className="pricing-price">
                  <span className="price-amount">0€</span>
                  <span className="price-period">/mois</span>
                </div>
                <p className="pricing-description">Parfait pour découvrir</p>
              </div>
              <ul className="pricing-features">
                <li><i className="ri-check-line"></i> 3 projets</li>
                <li><i className="ri-check-line"></i> Éditeur complet</li>
                <li><i className="ri-check-line"></i> Export HTML/CSS</li>
                <li><i className="ri-check-line"></i> Support communautaire</li>
                <li className="disabled"><i className="ri-close-line"></i> Domaine personnalisé</li>
                <li className="disabled"><i className="ri-close-line"></i> Collaboration</li>
              </ul>
              <Link to="/auth" className="pricing-button">Commencer gratuitement</Link>
            </div>
            <div className="pricing-card featured reveal">
              <div className="featured-badge">Populaire</div>
              <div className="pricing-header">
                <h3 className="pricing-name">Pro</h3>
                <div className="pricing-price">
                  <span className="price-amount">19€</span>
                  <span className="price-period">/mois</span>
                </div>
                <p className="pricing-description">Pour les professionnels</p>
              </div>
              <ul className="pricing-features">
                <li><i className="ri-check-line"></i> Projets illimités</li>
                <li><i className="ri-check-line"></i> Éditeur avancé</li>
                <li><i className="ri-check-line"></i> Export illimité</li>
                <li><i className="ri-check-line"></i> Support prioritaire</li>
                <li><i className="ri-check-line"></i> Domaine personnalisé</li>
                <li><i className="ri-check-line"></i> 5 collaborateurs</li>
              </ul>
              <Link to="/auth" className="pricing-button primary">Essayer Pro</Link>
            </div>
            <div className="pricing-card reveal">
              <div className="pricing-header">
                <h3 className="pricing-name">Entreprise</h3>
                <div className="pricing-price">
                  <span className="price-amount">Sur mesure</span>
                </div>
                <p className="pricing-description">Pour les équipes</p>
              </div>
              <ul className="pricing-features">
                <li><i className="ri-check-line"></i> Tout du plan Pro</li>
                <li><i className="ri-check-line"></i> Collaborateurs illimités</li>
                <li><i className="ri-check-line"></i> Support dédié 24/7</li>
                <li><i className="ri-check-line"></i> Formation personnalisée</li>
                <li><i className="ri-check-line"></i> API personnalisée</li>
                <li><i className="ri-check-line"></i> SLA garanti</li>
              </ul>
              <button className="pricing-button">Nous contacter</button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="section-container">
          <div className="section-header reveal">
            <h2 className="section-title">Ils nous font confiance</h2>
            <span className="section-badge">Témoignages</span>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card reveal">
              <p className="testimonial-text">
                "WebsiteMaker a révolutionné ma façon de créer des sites. L'interface est intuitive 
                et les résultats sont professionnels. Je recommande à 100% !"
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">SM</div>
                <div className="author-info">
                  <div className="author-name">Sophie Martin</div>
                  <div className="author-role">Designer Freelance</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card reveal">
              <p className="testimonial-text">
                "Enfin un outil qui permet de créer rapidement sans sacrifier la qualité. 
                Le système de collaboration est un vrai plus pour notre agence."
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">JD</div>
                <div className="author-info">
                  <div className="author-name">Jean Dupont</div>
                  <div className="author-role">CEO, Digital Agency</div>
                </div>
              </div>
            </div>
            <div className="testimonial-card reveal">
              <p className="testimonial-text">
                "J'ai créé mon site e-commerce en moins d'une journée. L'export HTML est propre 
                et le support client est réactif. Excellent rapport qualité-prix !"
              </p>
              <div className="testimonial-author">
                <div className="author-avatar">ML</div>
                <div className="author-info">
                  <div className="author-name">Marie Laurent</div>
                  <div className="author-role">Entrepreneur</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-container reveal-scale">
          <div className="cta-content">
            <h2 className="cta-title">Prêt à créer votre site web ?</h2>
            <p className="cta-description">
              Rejoignez des milliers de créateurs qui font confiance à WebsiteMaker. 
              Commencez gratuitement, aucune carte bancaire requise.
            </p>
            <div className="cta-buttons">
              <Link to="/auth" className="btn-cta-primary">
                <span>Créer mon site maintenant</span>
                <i className="ri-arrow-right-line"></i>
              </Link>
            </div>
          </div>
          <div className="cta-visual">
            <div className="cta-circle cta-circle-1"></div>
            <div className="cta-circle cta-circle-2"></div>
            <div className="cta-circle cta-circle-3"></div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-column">
              <div className="footer-logo">
                <i className="ri-code-box-line"></i>
                <span>WebsiteMaker</span>
              </div>
              <p className="footer-description">
                La plateforme intuitive pour créer des sites web professionnels sans coder.
              </p>
              <div className="footer-social">
                <a href="#" className="social-link"><i className="ri-facebook-fill"></i></a>
                <a href="#" className="social-link"><i className="ri-twitter-fill"></i></a>
                <a href="#" className="social-link"><i className="ri-linkedin-fill"></i></a>
                <a href="#" className="social-link"><i className="ri-instagram-line"></i></a>
              </div>
            </div>
            <div className="footer-column">
              <h4 className="footer-title">Produit</h4>
              <ul className="footer-links">
                <li><a href="#">Fonctionnalités</a></li>
                <li><a href="#">Tarifs</a></li>
                <li><a href="#">Templates</a></li>
                <li><a href="#">Mises à jour</a></li>
              </ul>
            </div>
            <div className="footer-column">
              <h4 className="footer-title">Ressources</h4>
              <ul className="footer-links">
                <li><a href="#">Documentation</a></li>
                <li><a href="#">Tutoriels</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Support</a></li>
              </ul>
            </div>
            <div className="footer-column">
              <h4 className="footer-title">Entreprise</h4>
              <ul className="footer-links">
                <li><a href="#">À propos</a></li>
                <li><a href="#">Carrières</a></li>
                <li><a href="#">Contact</a></li>
                <li><a href="#">Partenaires</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p className="footer-copyright">
              © 2025 WebsiteMaker. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>

      {/* Bouton Retour en haut */}
      {showBackToTop && (
        <button className="back-to-top" onClick={scrollToTop} aria-label="Retour en haut">
          <i className="ri-arrow-up-line"></i>
        </button>
      )}
    </div>
  );
};

export default Landing;