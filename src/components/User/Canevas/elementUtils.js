// Utilitaires pour la création et gestion des éléments
export const uid = () => Math.random().toString(36).slice(2, 10);

// Styles par défaut pour chaque type d'élément
export const defaultStyles = {
  rect: {
    width: 160,
    height: 120,
    background: "#fff",
    color: "#000",
    border: "1px solid #3a4257",
    borderRadius: 0,
    boxShadow: "none",
    // Advanced shadow controls
    shadowEnabled: false,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    shadowBlur: 0,
    shadowSpread: 0,
    shadowColor: "rgba(0,0,0,0.2)",
    x: 60,
    y: 60,
    opacity: 1,
  },
  text: {
    text: "Modifier le texte",
    fontSize: 18,
    fontFamily: "Poppins, sans-serif",
    color: "#000",
    fontWeight: "normal",
    fontStyle: "normal",
    textDecoration: "none",
    textAlign: "left",
    // Advanced typography
    letterSpacing: 0,
    textShadowEnabled: false,
    textShadowOffsetX: 0,
    textShadowOffsetY: 0,
    textShadowBlur: 0,
    textShadowColor: "rgba(0,0,0,0.2)",
    opacity: 1,
    x: 80,
    y: 80,
  },
  button: {
    text: "Bouton",
    paddingV: 10,
    paddingH: 18,
    radius: 10,
    kind: "solid",
    bg: "#c2c2c2",
    color: "#0d1321",
    // Advanced sizing
    width: null, // number in px or string with %
    // Border controls
    borderEnabled: false,
    borderWidth: 0,
    borderColor: "#0d1321",
    borderStyle: "solid",
    // Shadow controls
    btnShadowEnabled: false,
    btnShadowOffsetX: 0,
    btnShadowOffsetY: 0,
    btnShadowBlur: 0,
    btnShadowSpread: 0,
    btnShadowColor: "rgba(0,0,0,0.2)",
    // Icon controls
    iconEnabled: false,
    iconHTML: "",
    x: 100,
    y: 100,
    opacity: 1,
  },
  image: {
    src: "https://picsum.photos/320/200",
    width: 320,
    height: 200,
    radius: 0,
    blur: 0,
    brightness: 100,
    objectFit: "cover",
    filter: "none",
    x: 120,
    y: 120,
    opacity: 1,
  },
  container: {
    width: 320,
    height: 220,
    background: "#f7f8fb",
    color: "#1f2638",
    border: "1px solid #313a50",
    radius: 0,
    x: 80,
    y: 60,
    opacity: 1,
  },
  divider: {
    width: 260,
    x: 80,
    y: 80,
    opacity: 1,
    color: "#3b4357",
    style: "solid",
    thickness: 1,
  },
  form: {
    inputs: 2,
    x: 120,
    y: 140,
    // Layout & spacing
    gap: 8,
    // Button config
    buttonText: "Envoyer",
    buttonColor: "var(--main)",
    // start | center | end | full
    buttonAlign: "start",
    // Per-input configs
    placeholders: [], // e.g., ["Nom", "Email"]
    labelsEnabled: false,
    labels: [], // e.g., ["Nom", "Email"]
    inputTypes: [], // e.g., ["text", "email"]
  },
  nav: { 
    x: 40, 
    y: 30, 
    bg: "#0c1017", 
    color: "#e8eef7",
    // Configuration des liens de navigation
    logo: "Logo",
    logoEnabled: true,
    links: [
      { label: "Accueil", page: "page-1", enabled: true },
      { label: "Produits", page: "page-2", enabled: true },
      { label: "Contact", page: "page-3", enabled: true }
    ],
    // Style de la navigation
    layout: "horizontal", // horizontal | vertical
    alignment: "space-between", // flex-start | center | space-between | space-around
    gap: 14,
    padding: 16,
    radius: 12,
    // Style des liens
    linkColor: "#e8eef7",
    linkHoverColor: "#ff9770",
    linkActiveColor: "#ff9770",
    linkFontSize: 16,
    linkFontWeight: "normal"
  },
  fancybtn: {
    x: 140,
    y: 140,
    bg: "#ff9770",
    color: "#0d1321",
    text: "Action",
    radius: 16,
  },
  footer: { x: 0, y: 0, bg: "#0c1017", color: "#e8eef7" },
  contact: { x: 120, y: 120, bg: "#141922", color: "#e8eef7" },
  icons: { x: 120, y: 120, color: "#000000" },
  card: { x: 120, y: 120, bg: "#1b2233", color: "#e8eef7" },
  icon: {
    x: 120,
    y: 120,
    iconClass: "ri-remixicon-line",
    size: 32,
    color: "#000000",
    weight: "normal",
    opacity: 1,
  },
  // Champ de formulaire (input)
  input: {
    x: 120,
    y: 120,
    inputType: "text",
    placeholder: "Saisir du texte",
    bg: "#ffffff",
    color: "#0d1321",
    paddingH: 12,
    paddingV: 10,
    borderEnabled: true,
    borderWidth: 1,
    borderColor: "#3a4257",
    labelEnabled: false,
    labelText: "Label",
    opacity: 1,
  },
  // Lien ancre (équivalent <a>)
  anchor: {
    x: 120,
    y: 120,
    href: "#",
    anchorType: "button", // 'text' | 'button' | 'icon'
    // Texte variant
    text: "Lien",
    fontSize: 18,
    fontFamily: "Poppins, sans-serif",
    color: "#0d1321",
    fontWeight: "normal",
    fontStyle: "normal",
    textDecoration: "none",
    textAlign: "left",
    letterSpacing: 0,
    textShadowEnabled: false,
    textShadowOffsetX: 0,
    textShadowOffsetY: 0,
    textShadowBlur: 0,
    textShadowColor: "rgba(0,0,0,0.2)",
    // Bouton variant
    paddingV: 10,
    paddingH: 18,
    radius: 10,
    kind: "solid",
    bg: "#c2c2c2",
    // Advanced sizing
    width: null, // number in px or string with %
    // Border controls
    borderEnabled: false,
    borderWidth: 0,
    borderColor: "#0d1321",
    borderStyle: "solid",
    // Shadow controls
    btnShadowEnabled: false,
    btnShadowOffsetX: 0,
    btnShadowOffsetY: 0,
    btnShadowBlur: 0,
    btnShadowSpread: 0,
    btnShadowColor: "rgba(0,0,0,0.2)",
    // Icon variant
    iconClass: "ri-link-m",
    size: 22,
    weight: "normal",
    // Common
    opacity: 1,
  },
};

// Fonction pour convertir RGB en HEX
export const rgb2hex = (rgb) => {
  if (!rgb) return null;
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.fillStyle = rgb;
  return ctx.fillStyle;
};

// Création du HTML pour chaque type d'élément
export const createElementHTML = (type, opts) => {
  switch (type) {
    case "rect":
    case "container":
      return "";

    case "text":
      return opts.text || "Double-cliquez pour éditer";

    case "button": {
      const icon = opts.iconEnabled && opts.iconHTML ? opts.iconHTML : "";
      const text = opts.text || "Bouton";
      // Place icon before text with small gap if both present
      if (icon && text)
        return `${icon}<span style="margin-left:8px">${text}</span>`;
      return icon || text;
    }

    case "image": {
      const fit = opts.objectFit || "cover";
      // Always apply blur/brightness in addition to any selected filter
      const baseFilter = opts.filter && opts.filter !== "none" ? opts.filter : "";
      const bb = `blur(${opts.blur || 0}px) brightness(${opts.brightness || 100}%)`;
      const filter = (baseFilter ? baseFilter + " " : "") + bb;
      // ✅ Ne pas définir width/height ici, le CSS s'en charge (100% du conteneur)
      return `<img alt="${opts.alt || ""}" draggable="false" src="${opts.src}" style="object-fit: ${fit}; border-radius: ${opts.radius}px; filter: ${filter};" />`;
    }

    case "divider":
      return "";

    case "icon":
      return `<i class="${opts.iconClass || "ri-remixicon-line"}" style="font-size:${opts.size || 32}px;color:${opts.color || "inherit"};font-weight:${opts.weight || "normal"}"></i>`;

    case "input": {
      const border = opts.borderEnabled
        ? `${opts.borderWidth || 1}px solid ${opts.borderColor || "#3a4257"}`
        : "none";
      const labelHTML = opts.labelEnabled
        ? `<label style="display:block;margin-bottom:6px;color:${opts.color}">${opts.labelText || ""}</label>`
        : "";
      const inputHTML = `<input type="${opts.inputType || "text"}" placeholder="${opts.placeholder || ""}" style="display:block;min-width:220px;padding:${opts.paddingV || 10}px ${opts.paddingH || 12}px;background:${opts.bg || "#fff"};color:${opts.color || "#0d1321"};border:${border};border-radius:10px;" />`;
      return `${labelHTML}${inputHTML}`;
    }

    case "form": {
      const gap = typeof opts.gap === "number" ? opts.gap : 8;
      const inputs = Math.max(0, parseInt(opts.inputs) || 0);
      const placeholders = Array.from({ length: inputs }, (_, i) =>
        opts.placeholders && typeof opts.placeholders[i] !== "undefined"
          ? opts.placeholders[i]
          : `Input ${i + 1}`
      );
      const labelsEnabled = !!opts.labelsEnabled;
      const labels = Array.from({ length: inputs }, (_, i) =>
        opts.labels && typeof opts.labels[i] !== "undefined"
          ? opts.labels[i]
          : `Label ${i + 1}`
      );
      const inputTypes = Array.from({ length: inputs }, (_, i) =>
        opts.inputTypes && opts.inputTypes[i] ? opts.inputTypes[i] : "text"
      );

      const alignMap = {
        start: "flex-start",
        center: "center",
        end: "flex-end",
        full: "stretch",
      };
      const alignSelf = alignMap[opts.buttonAlign] || "flex-start";
      const btnText = opts.buttonText || "Envoyer";
      const btnColor = opts.buttonColor || "var(--main)";

      let formHTML = `<form style="display:flex;flex-direction:column;gap:${gap}px;">`;
      for (let i = 0; i < inputs; i++) {
        const ph = placeholders[i] || `Input ${i + 1}`;
        const lbl = labels[i] || `Label ${i + 1}`;
        const tp = inputTypes[i] || "text";
        formHTML += `<div class="form-row" style="display:block;">
                      <label style="display:${labelsEnabled ? "block" : "none"};margin-bottom:6px;">${lbl}</label>
                      <input type="${tp}" placeholder="${ph}" style="display:block;padding:10px;border:1px solid #2c3650;border-radius:8px" />
                    </div>`;
      }
      const btnExtra = alignSelf === "stretch" ? "width:100%;" : "";
      formHTML += `<button type="submit" style="align-self:${alignSelf};${btnExtra}padding:10px 14px;border-radius:10px;border:none;background:${btnColor};color:#fff;font-weight:700">${btnText}</button>`;
      formHTML += "</form>";
      return formHTML;
    }

    case "anchor": {
      // Sur le canevas: afficher une balise <a> mais empêcher toute navigation.
      const at = opts.anchorType || "button";
      let inner = "";
      if (at === "icon") {
        const cls = opts.iconClass || "ri-link-m";
        const size = opts.size || 22;
        const color = opts.color || "#0d1321";
        const weight = opts.weight || "normal";
        inner = `<i class="${cls}" style="font-size:${size}px;color:${color};font-weight:${weight}"></i>`;
      } else if (at === "text") {
        inner = opts.text || "Lien";
      } else {
        const icon = opts.iconEnabled && opts.iconHTML ? opts.iconHTML : "";
        const text = opts.text || "Lien";
        inner =
          icon && text
            ? `${icon}<span style="margin-left:8px">${text}</span>`
            : icon || text;
      }
      const href = (opts.href && String(opts.href).trim()) || "#";
      // pointer-events: none pour laisser la div wrapper gérer la sélection/drag sans naviguer
      return `<a href="${href}" style="pointer-events:none;text-decoration:inherit;color:inherit;display:inherit">${inner}</a>`;
    }

    case "nav": {
      const logo = opts.logoEnabled ? `<strong>${opts.logo || 'Logo'}</strong>` : '';
      const links = (opts.links || [])
        .filter(link => link.enabled !== false)
        .map(link => `<a style="cursor:pointer;transition:color 0.2s">${link.label}</a>`)
        .join('');
      
      const gap = opts.gap || 14;
      const alignment = opts.alignment || 'space-between';
      const flexDirection = opts.layout === 'vertical' ? 'column' : 'row';
      
      return `<div style="display:flex;flex-direction:${flexDirection};align-items:center;justify-content:${alignment};gap:${gap}px;width:100%">${logo}${links}<span style="margin-left:auto" class="badge">Nav</span></div>`;
    }

    case "fancybtn":
      return "Action";

    case "footer":
      return "© Mon site — Footer";

    case "contact":
      return '<div style="font-weight:600;margin-bottom:6px">Contact</div><input placeholder="Email" style="display:block;width:260px;padding:10px;border:1px solid #2c3650;border-radius:8px;background:#141922;color:var(--text)"><textarea placeholder="Message" rows="3" style="display:block;width:260px;margin-top:8px;padding:10px;border:1px solid #2c3650;border-radius:8px;background:#141922;color:var(--text)"></textarea><button style="margin-top:8px;padding:10px 14px;border-radius:10px;border:none;background:var(--main);color:#0d1321;font-weight:700">Envoyer</button>';

    case "icons":
      return '<i class="ri-facebook-circle-fill"></i><i class="ri-instagram-line"></i><i class="ri-twitter-x-line"></i>';

    case "card":
      return '<div style="height:140px;border-radius:10px;background:#25304a;margin-bottom:10px"></div><strong>Titre de carte</strong><div style="color:var(--muted);font-size:.9rem">Petit texte descriptif.</div>';

    default:
      return "";
  }
};

// Application des styles CSS à un élément
export const applyElementStyles = (element, type, opts) => {
  element.style.setProperty("--x", opts.x + "px");
  element.style.setProperty("--y", opts.y + "px");

  switch (type) {
    case "rect":
    case "container":
      element.style.width = opts.width + "px";
      element.style.height = opts.height + "px";
      element.style.background = opts.background;
      element.style.border = opts.border;
      element.style.borderRadius = opts.borderRadius + "px";
      if (opts.shadowEnabled) {
        const ox = parseInt(opts.shadowOffsetX) || 0;
        const oy = parseInt(opts.shadowOffsetY) || 0;
        const bl = parseInt(opts.shadowBlur) || 0;
        const sp = parseInt(opts.shadowSpread) || 0;
        const col = opts.shadowColor || "rgba(0,0,0,0.2)";
        element.style.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
      } else {
        element.style.boxShadow = opts.boxShadow || "none";
      }
      element.style.opacity = opts.opacity;
      break;

    case "text":
      element.style.fontSize = opts.fontSize + "px";
      element.style.fontFamily = opts.fontFamily;
      element.style.color = opts.color;
      element.style.fontWeight = opts.fontWeight;
      element.style.fontStyle = opts.fontStyle;
      element.style.textDecoration = opts.textDecoration;
      element.style.textAlign = opts.textAlign;
      if (typeof opts.letterSpacing !== "undefined") {
        element.style.letterSpacing =
          typeof opts.letterSpacing === "number"
            ? opts.letterSpacing + "px"
            : opts.letterSpacing || 0;
      }
      if (opts.textShadowEnabled) {
        const tox = parseInt(opts.textShadowOffsetX) || 0;
        const toy = parseInt(opts.textShadowOffsetY) || 0;
        const tbl = parseInt(opts.textShadowBlur) || 0;
        const tcol = opts.textShadowColor || "rgba(0,0,0,0.2)";
        element.style.textShadow = `${tox}px ${toy}px ${tbl}px ${tcol}`;
      } else {
        element.style.textShadow = "none";
      }
      element.style.opacity = opts.opacity;
      break;

    case "button":
      element.style.padding = `${opts.paddingV || 10}px ${opts.paddingH || 12}px`;
      element.style.borderRadius = opts.radius + "px";
      element.style.background =
        opts.kind === "solid" ? opts.bg : "transparent";
      // Width (px or % or null)
      if (typeof opts.width === "string" && opts.width.endsWith("%")) {
        element.style.width = opts.width;
      } else if (typeof opts.width === "number") {
        element.style.width = opts.width + "px";
      } else {
        element.style.width = "auto";
      }
      // Border
      if (opts.borderEnabled) {
        const bw = parseInt(opts.borderWidth) || 0;
        const bc = opts.borderColor || "#0d1321";
        const bs = opts.borderStyle || "solid";
        element.style.border = `${bw}px ${bs} ${bc}`;
      } else {
        // fallback to kind outline
        element.style.border =
          opts.kind === "outline" ? "2px solid " + opts.bg : "none";
      }
      // Shadow
      if (opts.btnShadowEnabled) {
        const ox = parseInt(opts.btnShadowOffsetX) || 0;
        const oy = parseInt(opts.btnShadowOffsetY) || 0;
        const bl = parseInt(opts.btnShadowBlur) || 0;
        const sp = parseInt(opts.btnShadowSpread) || 0;
        const col = opts.btnShadowColor || "rgba(0,0,0,0.2)";
        element.style.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
      } else {
        element.style.boxShadow = "none";
      }
      element.style.color = opts.color;
      element.style.opacity = opts.opacity;
      break;

    case "image": {
      element.style.opacity = opts.opacity;
      const img = element.querySelector("img");
      if (img) {
        // Ensure dimensions and radius are synced with opts
        if (typeof opts.width === "number") {
          img.style.width = opts.width + "px";
        }
        if (typeof opts.height === "number") {
          img.style.height = opts.height + "px";
        }
        if (typeof opts.radius !== "undefined") {
          img.style.borderRadius = (parseInt(opts.radius) || 0) + "px";
        }
        img.style.objectFit = opts.objectFit || "cover";
        // Compose filter: predefined filter (if any) + blur + brightness
        const baseFilter = opts.filter && opts.filter !== "none" ? opts.filter : "";
        const bb = `blur(${opts.blur || 0}px) brightness(${opts.brightness || 100}%)`;
        img.style.filter = (baseFilter ? baseFilter + " " : "") + bb;
      }
      break;
    }

    case "divider": {
      element.style.width = (opts.width || 240) + "px";
      // Prefer border-bottom to support styles
      const thick = parseInt(opts.thickness || 1) || 1;
      const style = opts.style || "solid";
      const color = opts.color || "#3b4357";
      element.style.height = "0";
      element.style.background = "transparent";
      element.style.borderBottom = `${thick}px ${style} ${color}`;
      element.style.opacity = opts.opacity;
      break;
    }

    case "form": {
      element.style.background = "#0c1017";
      element.style.border = "1px solid #283046";
      element.style.borderRadius = "12px";
      element.style.padding = "16px";
      // Layout
      const formEl = element.querySelector("form");
      if (formEl) {
        formEl.style.display = "flex";
        formEl.style.flexDirection = "column";
        formEl.style.gap = (opts.gap ?? 8) + "px";
        // Sync inputs/labels/types/placeholders
        const inputs = formEl.querySelectorAll("input");
        const rows = formEl.querySelectorAll(".form-row");
        const labelsEnabled = !!opts.labelsEnabled;
        const placeholders = opts.placeholders || [];
        const inputTypes = opts.inputTypes || [];
        const labels = opts.labels || [];
        inputs.forEach((inp, i) => {
          // ensure wrapper and label exist
          const row = rows[i] || inp.closest(".form-row") || inp.parentElement;
          let lbl = row ? row.querySelector("label") : null;
          if (!lbl && row && labelsEnabled) {
            lbl = document.createElement("label");
            lbl.style.marginBottom = "6px";
            row.insertBefore(lbl, inp);
          }
          if (lbl) {
            lbl.style.display = labelsEnabled ? "block" : "none";
            lbl.textContent = labels[i] || `Label ${i + 1}`;
          }
          inp.placeholder =
            typeof placeholders[i] !== "undefined"
              ? placeholders[i]
              : `Input ${i + 1}`;
          inp.type = inputTypes[i] || "text";
          inp.style.display = "block";
          inp.style.padding = "10px 14px";
          inp.style.border = "1px solid #2c3650";
          inp.style.borderRadius = "8px";
        });
        // Button settings
        const btn = formEl.querySelector('button[type="submit"]');
        if (btn) {
          const alignMap = {
            start: "flex-start",
            center: "center",
            end: "flex-end",
            full: "stretch",
          };
          const alignSelf = alignMap[opts.buttonAlign] || "flex-start";
          btn.style.alignSelf = alignSelf;
          btn.style.width = alignSelf === "stretch" ? "100%" : "auto";
          btn.style.background = opts.buttonColor || "var(--main)";
          btn.textContent = opts.buttonText || "Envoyer";
        }
      }
      break;
    }

    case "nav":
      element.style.background = opts.bg;
      element.style.color = opts.color;
      element.style.borderRadius = "12px";
      element.style.padding = "10px 14px";
      element.style.border = "1px solid var(--border)";
      break;

    case "fancybtn":
      element.style.padding = "12px 18px";
      element.style.borderRadius = opts.radius + "px";
      element.style.background =
        "linear-gradient(135deg, var(--main), #ffd4c6)";
      element.style.color = "#0d1321";
      element.style.fontWeight = "700";
      break;

    case "footer":
      element.style.width = "90%";
      element.style.height = "80px";
      element.style.left = "5%";
      element.style.right = "5%";
      element.style.background = opts.bg;
      element.style.color = opts.color;
      element.style.borderRadius = "12px";
      element.style.display = "flex";
      element.style.alignItems = "center";
      element.style.justifyContent = "center";
      break;

    case "contact":
      element.style.background = opts.bg;
      element.style.color = opts.color;
      element.style.borderRadius = "14px";
      element.style.padding = "18px";
      break;

    case "icons":
      element.style.display = "flex";
      // Apply configurable group settings
      element.style.fontSize = ((opts.size ?? 22)) + "px";
      element.style.gap = ((opts.gap ?? 10)) + "px";
      if (opts.color) {
        element.style.color = opts.color;
      }
      break;

    case "icon":
      element.style.fontSize = (opts.size || 32) + "px";
      element.style.color = opts.color || "inherit";
      element.style.fontWeight = opts.weight || "normal";
      element.style.opacity = opts.opacity;
      element.style.display = "inline-flex";
      element.style.alignItems = "center";
      element.style.justifyContent = "center";
      break;

    case "input": {
      // wrapper styles
      element.style.opacity = opts.opacity;
      // try to target the actual input inside
      const inp = element.querySelector("input");
      if (inp) {
        const border = opts.borderEnabled
          ? `${opts.borderWidth || 1}px solid ${opts.borderColor || "#3a4257"}`
          : "none";
        inp.style.padding = `${opts.paddingV || 10}px ${opts.paddingH || 12}px`;
        inp.style.background = opts.bg || "#ffffff";
        inp.style.color = opts.color || "#0d1321";
        inp.style.border = border;
        inp.style.borderRadius = "10px";
        inp.placeholder = opts.placeholder || "";
        inp.type = opts.inputType || "text";
      }
      const lbl = element.querySelector("label");
      if (lbl) {
        lbl.style.display = opts.labelEnabled ? "block" : "none";
        lbl.textContent = opts.labelText || "";
        lbl.style.marginBottom = "6px";
        lbl.style.color = opts.color || "#0d1321";
      }
      break;
    }

    case "card":
      element.style.background = opts.bg;
      element.style.color = opts.color;
      element.style.borderRadius = "14px";
      element.style.width = "280px";
      element.style.padding = "14px";
      break;

    case "anchor": {
      // Applique les styles sur le wrapper selon la variante
      const at = opts.anchorType || "button";
      if (at === "text") {
        element.style.fontSize = (opts.fontSize || 18) + "px";
        element.style.fontFamily = opts.fontFamily || "Poppins, sans-serif";
        element.style.color = opts.color || "#0d1321";
        element.style.fontWeight = opts.fontWeight || "normal";
        element.style.fontStyle = opts.fontStyle || "normal";
        element.style.textDecoration = opts.textDecoration || "none";
        element.style.textAlign = opts.textAlign || "left";
        if (typeof opts.letterSpacing !== "undefined") {
          element.style.letterSpacing =
            typeof opts.letterSpacing === "number"
              ? opts.letterSpacing + "px"
              : opts.letterSpacing || 0;
        }
        if (opts.textShadowEnabled) {
          const tox = parseInt(opts.textShadowOffsetX) || 0;
          const toy = parseInt(opts.textShadowOffsetY) || 0;
          const tbl = parseInt(opts.textShadowBlur) || 0;
          const tcol = opts.textShadowColor || "rgba(0,0,0,0.2)";
          element.style.textShadow = `${tox}px ${toy}px ${tbl}px ${tcol}`;
        } else {
          element.style.textShadow = "none";
        }
        element.style.opacity = opts.opacity ?? 1;
      } else if (at === "icon") {
        element.style.display = "inline-flex";
        element.style.alignItems = "center";
        element.style.justifyContent = "center";
        element.style.fontSize = (opts.size || 22) + "px";
        element.style.color = opts.color || "#0d1321";
        element.style.fontWeight = opts.weight || "normal";
        element.style.opacity = opts.opacity ?? 1;
      } else {
        // button-like
        element.style.padding = `${opts.paddingV || 10}px ${opts.paddingH || 18}px`;
        element.style.borderRadius = (opts.radius || 10) + "px";
        element.style.background =
          opts.kind === "solid" ? opts.bg || "#c2c2c2" : "transparent";
        if (typeof opts.width === "string" && opts.width.endsWith("%")) {
          element.style.width = opts.width;
        } else if (typeof opts.width === "number") {
          element.style.width = opts.width + "px";
        } else {
          element.style.width = "auto";
        }
        if (opts.borderEnabled) {
          const bw = parseInt(opts.borderWidth) || 0;
          const bc = opts.borderColor || "#0d1321";
          const bs = opts.borderStyle || "solid";
          element.style.border = `${bw}px ${bs} ${bc}`;
        } else {
          element.style.border =
            opts.kind === "outline"
              ? "2px solid " + (opts.bg || "#c2c2c2")
              : "none";
        }
        if (opts.btnShadowEnabled) {
          const ox = parseInt(opts.btnShadowOffsetX) || 0;
          const oy = parseInt(opts.btnShadowOffsetY) || 0;
          const bl = parseInt(opts.btnShadowBlur) || 0;
          const sp = parseInt(opts.btnShadowSpread) || 0;
          const col = opts.btnShadowColor || "rgba(0,0,0,0.2)";
          element.style.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
        } else {
          element.style.boxShadow = "none";
        }
        element.style.color = opts.color || "#0d1321";
        element.style.opacity = opts.opacity ?? 1;
        element.style.display = "inline-flex";
        element.style.alignItems = "center";
        element.style.justifyContent = "center";
        element.style.fontWeight = "700";
        if (opts.fontSize) element.style.fontSize = opts.fontSize + "px";
      }
      break;
    }
  }
};

// Génération des champs de propriétés pour chaque type d'élément
export const generatePropertyFields = (type, element, locked = false) => {
  const fields = [];

  const addField = (id, label, input) => {
    fields.push({ id, label, input });
  };

  if (type === "rect" || type === "container") {
    addField("w", "Largeur", `number:${parseInt(element.style.width) || 160}`);
    addField("h", "Hauteur", `number:${parseInt(element.style.height) || 120}`);
    addField(
      "bg",
      "Arrière-plan",
      `color:${rgb2hex(element.style.background) || "#2b3347"}`
    );
    addField(
      "br",
      "Border radius",
      `number:${parseInt(element.style.borderRadius) || 0}`
    );
    addField(
      "bd",
      "Bordure",
      `text:${element.style.border || "1px solid #3a4257"}`
    );
    // Ombre avancée
    const bs = (element.style.boxShadow || "none").trim();
    const shadowEnabled = bs && bs !== "none";
    addField("rshadow", "Ombrage", `select:${shadowEnabled ? "yes" : "no"}`);
    // Essayer d'extraire les valeurs de l'ombre
    let ox = 0,
      oy = 0,
      bl = 0,
      sp = 0,
      col = "rgba(0,0,0,0.2)";
    if (shadowEnabled) {
      // Format attendu: "<ox>px <oy>px <blur>px <spread>px <color>"
      const parts = bs.split(/\s+/);
      const toNum = (s) => parseInt((s || "").replace("px", "")) || 0;
      if (parts.length >= 2) {
        ox = toNum(parts[0]);
        oy = toNum(parts[1]);
      }
      if (parts.length >= 3) bl = toNum(parts[2]);
      if (parts.length >= 4 && parts[3].includes("px")) {
        sp = toNum(parts[3]);
        col = parts.slice(4).join(" ") || col;
      } else {
        col = parts.slice(3).join(" ") || col;
      }
    }
    addField("rshx", "Décalage X", `number:${ox}`);
    addField("rshy", "Décalage Y", `number:${oy}`);
    addField("rshb", "Flou", `number:${bl}`);
    addField("rshs", "Étalement", `number:${sp}`);
    addField("rshc", "Couleur ombre", `color:${rgb2hex(col) || col}`);
    addField(
      "op",
      "Opacité",
      `range:${parseFloat(element.style.opacity || 1)}`
    );
  }

  if (type === "text") {
    addField("txt", "Contenu", `textarea:${element.textContent}`);
    addField(
      "fs",
      "Taille",
      `number:${parseInt(element.style.fontSize) || 18}`
    );
    addField("fw", "Poids", `select:${element.style.fontWeight || "normal"}`);
    addField("fst", "Style", `select:${element.style.fontStyle || "normal"}`);
    addField(
      "td",
      "Décoration",
      `select:${element.style.textDecoration || "none"}`
    );
    addField(
      "ff",
      "Police",
      `select:${element.style.fontFamily || "Poppins, sans-serif"}`
    );
    addField(
      "cl",
      "Couleur",
      `color:${rgb2hex(element.style.color) || "#e8eef7"}`
    );
    // Espacement des lettres
    addField(
      "ls",
      "Espacement lettres",
      `number:${parseInt(element.style.letterSpacing) || 0}`
    );
    // Ombrage de texte
    const ts = (element.style.textShadow || "none").trim();
    const tEnabled = ts && ts !== "none";
    addField("tshadow", "Ombrage texte", `select:${tEnabled ? "yes" : "no"}`);
    let tox = 0,
      toy = 0,
      tbl = 0,
      tcol = "rgba(0,0,0,0.2)";
    if (tEnabled) {
      const parts = ts.split(/\s+/);
      const toNum = (s) => parseInt((s || "").replace("px", "")) || 0;
      if (parts.length >= 2) {
        tox = toNum(parts[0]);
        toy = toNum(parts[1]);
      }
      if (parts.length >= 3) tbl = toNum(parts[2]);
      tcol = parts.slice(3).join(" ") || tcol;
    }
    addField("tshx", "Décalage X", `number:${tox}`);
    addField("tshy", "Décalage Y", `number:${toy}`);
    addField("tshb", "Flou", `number:${tbl}`);
    addField("tshc", "Couleur", `color:${rgb2hex(tcol) || tcol}`);
    addField(
      "op",
      "Opacité",
      `range:${parseFloat(element.style.opacity || 1)}`
    );
  }

  if (type === "button") {
    addField("txt", "Texte", `text:${element.textContent}`);
    addField(
      "rad",
      "Radius",
      `number:${parseInt(element.style.borderRadius) || 10}`
    );
    addField(
      "bg",
      "Fond",
      `color:${rgb2hex(element.style.background !== "transparent" ? element.style.background : element.style.borderColor) || "#ff9770"}`
    );
    addField(
      "tc",
      "Texte",
      `color:${rgb2hex(element.style.color) || "#0d1321"}`
    );
    addField(
      "op",
      "Opacité",
      `range:${parseFloat(element.style.opacity || 1)}`
    );
    // Largeur
    const widthVal = element.style.width || "auto";
    addField("bwidth", "Largeur", `text:${widthVal}`);
    // Bordure bouton
    const hasBorder = element.style.border && element.style.border !== "none";
    addField("bborder", "Bordure", `select:${hasBorder ? "yes" : "no"}`);
    // Extraire paramètres border
    let bbw = 0,
      bbc = rgb2hex("#0d1321") || "#0d1321",
      bbs = "solid";
    if (hasBorder) {
      const parts = element.style.border.split(/\s+/);
      if (parts.length >= 3) {
        bbw = parseInt(parts[0]) || 0;
        bbs = parts[1] || "solid";
        bbc = parts.slice(2).join(" ");
      }
    }
    addField("bbw", "Épaisseur", `number:${bbw}`);
    addField("bbc", "Couleur", `color:${rgb2hex(bbc) || "#0d1321"}`);
    addField("bbs", "Style", `select:${bbs}`);
    // Ombre bouton
    const bsBtn = (element.style.boxShadow || "none").trim();
    const bshadowEnabled = bsBtn && bsBtn !== "none";
    addField("bshadow", "Ombrage", `select:${bshadowEnabled ? "yes" : "no"}`);
    let box = 0,
      boy = 0,
      bbl = 0,
      bsp = 0,
      bcol = "rgba(0,0,0,0.2)";
    if (bshadowEnabled) {
      const p = bsBtn.split(/\s+/);
      const toNum = (s) => parseInt((s || "").replace("px", "")) || 0;
      if (p.length >= 2) {
        box = toNum(p[0]);
        boy = toNum(p[1]);
      }
      if (p.length >= 3) bbl = toNum(p[2]);
      if (p.length >= 4 && p[3].includes("px")) {
        bsp = toNum(p[3]);
        bcol = p.slice(4).join(" ") || bcol;
      } else {
        bcol = p.slice(3).join(" ") || bcol;
      }
    }
    addField("bshx", "Décalage X", `number:${box}`);
    addField("bshy", "Décalage Y", `number:${boy}`);
    addField("bshb", "Flou", `number:${bbl}`);
    addField("bshs", "Étalement", `number:${bsp}`);
    addField("bshc", "Couleur ombre", `color:${rgb2hex(bcol) || bcol}`);
    // Icône
    addField(
      "bicon",
      "Ajouter une icône",
      `select:${(element.textContent || "").includes("<i ") ? "yes" : /* fallback to opts */ "no"}`
    );
    addField("biconhtml", "HTML icône", `text:`);
  }

  if (type === "image") {
    const img = element.querySelector("img");
    if (img) {
      addField("src", "Source (URL)", `text:${img.src}`);
      addField("w", "Largeur", `number:${parseInt(img.style.width)}`);
      addField("h", "Hauteur", `number:${parseInt(img.style.height)}`);
      addField(
        "rad",
        "Radius",
        `number:${parseInt(img.style.borderRadius) || 12}`
      );
      addField(
        "op",
        "Opacité",
        `range:${parseFloat(element.style.opacity || 1)}`
      );
      addField(
        "iofit",
        "Object-fit",
        `select:${img.style.objectFit || "cover"}`
      );
      addField("ifilter", "Filtre", `select:${img.style.filter || "none"}`);
    }
  }

  if (type === "icon") {
    const iEl = element.querySelector("i");
    const currentClass = iEl?.className || "ri-remixicon-line";
    addField("iclass", "Icône (liste)", `select:${currentClass}`);
    addField(
      "ihtml",
      "Choix manuel",
      "text:" + '<i class="' + currentClass + '"></i>'
    );
    addField(
      "isize",
      "Taille (px)",
      `number:${parseInt(element.style.fontSize) || 32}`
    );
    addField(
      "iweight",
      "Poids",
      `select:${element.style.fontWeight || "normal"}`
    );
    addField(
      "icolor",
      "Couleur",
      `color:${rgb2hex(element.style.color) || "#e8eef7"}`
    );
    addField(
      "op",
      "Opacité",
      `range:${parseFloat(element.style.opacity || 1)}`
    );
  }

  if (type === "divider") {
    addField("w", "Largeur", `number:${parseInt(element.style.width) || 240}`);
    // Parse border-bottom
    const bb = element.style.borderBottom || `${1}px solid #3b4357`;
    const parts = bb.split(/\s+/);
    const thick = parseInt(parts[0]) || 1;
    const style = parts[1] || "solid";
    const color = parts.slice(2).join(" ") || "#3b4357";
    addField("dthick", "Épaisseur", `number:${thick}`);
    addField("dstyle", "Style", `select:${style}`);
    addField("dcolor", "Couleur", `color:${rgb2hex(color) || color}`);
    addField(
      "op",
      "Opacité",
      `range:${parseFloat(element.style.opacity || 1)}`
    );
  }

  // Composants spéciaux (verrouillés) : uniquement couleurs
  if (
    ["nav", "fancybtn", "footer", "contact", "icons", "card", "form"].includes(
      type
    )
  ) {
    addField(
      "bg",
      "Couleur fond",
      `color:${rgb2hex(element.style.background) || "#141922"}`
    );
    addField(
      "tc",
      "Couleur texte",
      `color:${rgb2hex(element.style.color) || "#e8eef7"}`
    );
  }

  // Anchor (<a>)
  if (type === "anchor") {
    // Champs communs
    addField(
      "ahref",
      "Lien (href)",
      `text:${element.getAttribute("data-href") || "#"}`
    );
    const at = element.getAttribute("data-anchor-type") || "button";
    addField("atype", "Type d'ancre", `select:${at}`);

    // Déterminer via styles actuels
    if (at === "text") {
      addField("txt", "Contenu", `textarea:${element.textContent}`);
      addField(
        "fs",
        "Taille",
        `number:${parseInt(element.style.fontSize) || 18}`
      );
      addField("fw", "Poids", `select:${element.style.fontWeight || "normal"}`);
      addField("fst", "Style", `select:${element.style.fontStyle || "normal"}`);
      addField(
        "td",
        "Décoration",
        `select:${element.style.textDecoration || "none"}`
      );
      addField(
        "ff",
        "Police",
        `select:${element.style.fontFamily || "Poppins, sans-serif"}`
      );
      addField(
        "cl",
        "Couleur",
        `color:${rgb2hex(element.style.color) || "#0d1321"}`
      );
      addField(
        "ls",
        "Espacement lettres",
        `number:${parseInt(element.style.letterSpacing) || 0}`
      );
      const ts = (element.style.textShadow || "none").trim();
      const tEnabled = ts && ts !== "none";
      addField("tshadow", "Ombrage texte", `select:${tEnabled ? "yes" : "no"}`);
      let tox = 0,
        toy = 0,
        tbl = 0,
        tcol = "rgba(0,0,0,0.2)";
      if (tEnabled) {
        const parts = ts.split(/\s+/);
        const toNum = (s) => parseInt((s || "").replace("px", "")) || 0;
        if (parts.length >= 2) {
          tox = toNum(parts[0]);
          toy = toNum(parts[1]);
        }
        if (parts.length >= 3) tbl = toNum(parts[2]);
        tcol = parts.slice(3).join(" ") || tcol;
      }
      addField("tshx", "Décalage X", `number:${tox}`);
      addField("tshy", "Décalage Y", `number:${toy}`);
      addField("tshb", "Flou", `number:${tbl}`);
      addField("tshc", "Couleur", `color:${rgb2hex(tcol) || tcol}`);
      addField(
        "op",
        "Opacité",
        `range:${parseFloat(element.style.opacity || 1)}`
      );
    } else if (at === "icon") {
      const iEl = element.querySelector("i");
      const currentClass = iEl?.className || "ri-link-m";
      addField("iclass", "Icône (liste)", `select:${currentClass}`);
      addField(
        "ihtml",
        "Choix manuel",
        "text:" + '<i class="' + currentClass + '"></i>'
      );
      addField(
        "isize",
        "Taille (px)",
        `number:${parseInt(element.style.fontSize) || 22}`
      );
      addField(
        "iweight",
        "Poids",
        `select:${element.style.fontWeight || "normal"}`
      );
      addField(
        "icolor",
        "Couleur",
        `color:${rgb2hex(element.style.color) || "#0d1321"}`
      );
      addField(
        "op",
        "Opacité",
        `range:${parseFloat(element.style.opacity || 1)}`
      );
    } else {
      // button-like
      addField("txt", "Texte", `text:${element.textContent}`);
      addField(
        "rad",
        "Radius",
        `number:${parseInt(element.style.borderRadius) || 10}`
      );
      const bgColor =
        element.style.background !== "transparent"
          ? element.style.background
          : element.style.borderColor;
      addField("bg", "Fond", `color:${rgb2hex(bgColor) || "#c2c2c2"}`);
      addField(
        "tc",
        "Texte",
        `color:${rgb2hex(element.style.color) || "#0d1321"}`
      );
      addField(
        "op",
        "Opacité",
        `range:${parseFloat(element.style.opacity || 1)}`
      );
      const widthVal = element.style.width || "auto";
      addField("bwidth", "Largeur", `text:${widthVal}`);
      const hasBorder = element.style.border && element.style.border !== "none";
      addField("bborder", "Bordure", `select:${hasBorder ? "yes" : "no"}`);
      let bbw = 0,
        bbc = rgb2hex("#0d1321") || "#0d1321",
        bbs = "solid";
      if (hasBorder) {
        const parts = element.style.border.split(/\s+/);
        if (parts.length >= 3) {
          bbw = parseInt(parts[0]) || 0;
          bbs = parts[1] || "solid";
          bbc = parts.slice(2).join(" ");
        }
      }
      addField("bbw", "Épaisseur", `number:${bbw}`);
      addField("bbc", "Couleur", `color:${rgb2hex(bbc) || "#0d1321"}`);
      addField("bbs", "Style", `select:${bbs}`);
      const bsBtn = (element.style.boxShadow || "none").trim();
      const bshadowEnabled = bsBtn && bsBtn !== "none";
      addField("bshadow", "Ombrage", `select:${bshadowEnabled ? "yes" : "no"}`);
      let box = 0,
        boy = 0,
        bbl = 0,
        bsp = 0,
        bcol = "rgba(0,0,0,0.2)";
      if (bshadowEnabled) {
        const p = bsBtn.split(/\s+/);
        const toNum = (s) => parseInt((s || "").replace("px", "")) || 0;
        if (p.length >= 2) {
          box = toNum(p[0]);
          boy = toNum(p[1]);
        }
        if (p.length >= 3) bbl = toNum(p[2]);
        if (p.length >= 4 && p[3].includes("px")) {
          bsp = toNum(p[3]);
          bcol = p.slice(4).join(" ") || bcol;
        } else {
          bcol = p.slice(3).join(" ") || bcol;
        }
      }
      addField("bshx", "Décalage X", `number:${box}`);
      addField("bshy", "Décalage Y", `number:${boy}`);
      addField("bshb", "Flou", `number:${bbl}`);
      addField("bshs", "Étalement", `number:${bsp}`);
      addField("bshc", "Couleur ombre", `color:${rgb2hex(bcol) || bcol}`);
      addField(
        "bicon",
        "Ajouter une icône",
        `select:${(element.textContent || "").includes("<i ") ? "yes" : "no"}`
      );
      addField("biconhtml", "HTML icône", `text:`);
    }
  }

  // Utiliser locked pour des fonctionnalités futures
  console.log("Element locked:", locked);

  return fields;
};
