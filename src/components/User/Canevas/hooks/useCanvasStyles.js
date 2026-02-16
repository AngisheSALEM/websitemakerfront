import { useCallback } from 'react';

/**
 * Hook personnalisé pour gérer les styles et propriétés des éléments
 * Centralise la logique de génération des styles inline et de mise à jour des propriétés
 */
export const useCanvasStyles = ({ setState, selected, saveToLocalStorage }) => {

  // Styles inline pour chaque type d'élément
  const getElementInlineStyles = useCallback((type, opts) => {
    const styles = {};

    switch (type) {
      case "rect":
      case "container":
        styles.width = opts.width + "px";
        styles.height = opts.height + "px";
        styles.background = opts.background;
        styles.border = opts.border;
        styles.borderRadius = opts.borderRadius + "px";
        if (opts.shadowEnabled) {
          const ox = parseInt(opts.shadowOffsetX) || 0;
          const oy = parseInt(opts.shadowOffsetY) || 0;
          const bl = parseInt(opts.shadowBlur) || 0;
          const sp = parseInt(opts.shadowSpread) || 0;
          const col = opts.shadowColor || "rgba(0,0,0,0.2)";
          styles.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
        } else {
          styles.boxShadow = opts.boxShadow;
        }
        styles.opacity = opts.opacity;
        break;

      case "text":
        styles.fontSize = opts.fontSize + "px";
        styles.fontFamily = opts.fontFamily;
        styles.color = opts.color;
        styles.fontWeight = opts.fontWeight;
        styles.fontStyle = opts.fontStyle;
        styles.textDecoration = opts.textDecoration;
        styles.textAlign = opts.textAlign;
        if (typeof opts.letterSpacing !== 'undefined') {
          styles.letterSpacing =
            typeof opts.letterSpacing === 'number'
              ? opts.letterSpacing + 'px'
              : (opts.letterSpacing || 0);
        }
        if (opts.textShadowEnabled) {
          const tox = parseInt(opts.textShadowOffsetX) || 0;
          const toy = parseInt(opts.textShadowOffsetY) || 0;
          const tbl = parseInt(opts.textShadowBlur) || 0;
          const tcol = opts.textShadowColor || "rgba(0,0,0,0.2)";
          styles.textShadow = `${tox}px ${toy}px ${tbl}px ${tcol}`;
        } else {
          styles.textShadow = "none";
        }
        styles.opacity = opts.opacity;
        break;

      case "button":
        styles.padding = opts.paddingV + "px " + opts.paddingH + "px";
        styles.borderRadius = opts.radius + "px";
        styles.background = opts.kind === "solid" ? opts.bg : "transparent";
        // Width (px or %)
        if (typeof opts.width === 'string' && opts.width.endsWith('%')) {
          styles.width = opts.width;
        } else if (typeof opts.width === 'number') {
          styles.width = opts.width + 'px';
        }
        // Border
        if (opts.borderEnabled) {
          const bw = parseInt(opts.borderWidth) || 0;
          const bc = opts.borderColor || '#0d1321';
          const bs = opts.borderStyle || 'solid';
          styles.border = `${bw}px ${bs} ${bc}`;
        } else {
          styles.border = opts.kind === "outline" ? "2px solid " + opts.bg : "none";
        }
        // Shadow
        if (opts.btnShadowEnabled) {
          const ox = parseInt(opts.btnShadowOffsetX) || 0;
          const oy = parseInt(opts.btnShadowOffsetY) || 0;
          const bl = parseInt(opts.btnShadowBlur) || 0;
          const sp = parseInt(opts.btnShadowSpread) || 0;
          const col = opts.btnShadowColor || 'rgba(0,0,0,0.2)';
          styles.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
        } else {
          styles.boxShadow = 'none';
        }
        styles.color = opts.color;
        styles.opacity = opts.opacity;
        styles.display = "inline-flex";
        styles.alignItems = "center";
        styles.justifyContent = "center";
        styles.fontWeight = "700";
        if (opts.fontSize) {
          styles.fontSize = opts.fontSize + "px";
        }
        break;

      case "image":
        // ✅ Définir la largeur et hauteur du conteneur pour correspondre à l'image
        styles.width = (opts.width || 320) + "px";
        styles.height = (opts.height || 200) + "px";
        styles.display = "inline-block";
        styles.opacity = opts.opacity !== undefined ? opts.opacity : 1;
        break;

      case "icon":
        styles.display = "inline-flex";
        styles.alignItems = "center";
        styles.justifyContent = "center";
        if (opts.size) styles.fontSize = opts.size + "px";
        if (opts.color) styles.color = opts.color;
        if (opts.weight) styles.fontWeight = opts.weight;
        styles.opacity = opts.opacity;
        break;

      case "input":
        styles.opacity = opts.opacity;
        styles.display = "block";
        break;

      case "divider":
        styles.width = opts.width + "px";
        styles.height = "0";
        styles.background = "transparent";
        {
          const thick = parseInt(opts.thickness || 1) || 1;
          const style = opts.style || 'solid';
          const color = opts.color || '#3b4357';
          styles.borderBottom = `${thick}px ${style} ${color}`;
        }
        styles.opacity = opts.opacity;
        break;

      case 'anchor': {
        const at = opts.anchorType || 'button';
        if (at === 'text') {
          styles.fontSize = (opts.fontSize || 18) + 'px';
          styles.fontFamily = opts.fontFamily;
          styles.color = opts.color;
          styles.fontWeight = opts.fontWeight;
          styles.fontStyle = opts.fontStyle;
          styles.textDecoration = opts.textDecoration || 'none';
          styles.textAlign = opts.textAlign || 'left';
          if (typeof opts.letterSpacing !== 'undefined') {
            styles.letterSpacing = typeof opts.letterSpacing === 'number' ? (opts.letterSpacing + 'px') : (opts.letterSpacing || 0);
          }
          if (opts.textShadowEnabled) {
            const tox = parseInt(opts.textShadowOffsetX) || 0;
            const toy = parseInt(opts.textShadowOffsetY) || 0;
            const tbl = parseInt(opts.textShadowBlur) || 0;
            const tcol = opts.textShadowColor || 'rgba(0,0,0,0.2)';
            styles.textShadow = `${tox}px ${toy}px ${tbl}px ${tcol}`;
          } else {
            styles.textShadow = 'none';
          }
          styles.opacity = opts.opacity;
        } else if (at === 'icon') {
          styles.display = 'inline-flex';
          styles.alignItems = 'center';
          styles.justifyContent = 'center';
          if (opts.size) styles.fontSize = opts.size + 'px';
          if (opts.color) styles.color = opts.color;
          if (opts.weight) styles.fontWeight = opts.weight;
          styles.opacity = opts.opacity;
        } else {
          // button-like
          styles.padding = (opts.paddingV || 10) + 'px ' + (opts.paddingH || 18) + 'px';
          styles.borderRadius = (opts.radius || 10) + 'px';
          styles.background = (opts.kind === 'solid') ? (opts.bg || '#c2c2c2') : 'transparent';
          if (typeof opts.width === 'string' && opts.width.endsWith('%')) {
            styles.width = opts.width;
          } else if (typeof opts.width === 'number') {
            styles.width = opts.width + 'px';
          }
          if (opts.borderEnabled) {
            const bw = parseInt(opts.borderWidth) || 0;
            const bc = opts.borderColor || '#0d1321';
            const bs = opts.borderStyle || 'solid';
            styles.border = `${bw}px ${bs} ${bc}`;
          } else {
            styles.border = (opts.kind === 'outline') ? ('2px solid ' + (opts.bg || '#c2c2c2')) : 'none';
          }
          if (opts.btnShadowEnabled) {
            const ox = parseInt(opts.btnShadowOffsetX) || 0;
            const oy = parseInt(opts.btnShadowOffsetY) || 0;
            const bl = parseInt(opts.btnShadowBlur) || 0;
            const sp = parseInt(opts.btnShadowSpread) || 0;
            const col = opts.btnShadowColor || 'rgba(0,0,0,0.2)';
            styles.boxShadow = `${ox}px ${oy}px ${bl}px ${sp}px ${col}`;
          } else {
            styles.boxShadow = 'none';
          }
          styles.color = opts.color;
          styles.opacity = opts.opacity;
          styles.display = 'inline-flex';
          styles.alignItems = 'center';
          styles.justifyContent = 'center';
          styles.fontWeight = '700';
          if (opts.fontSize) styles.fontSize = opts.fontSize + 'px';
        }
        break;
      }
    }

    return styles;
  }, []);

  // Gestion des changements de propriétés
  const handlePropertyChange = useCallback((fieldId, value) => {
    if (!selected) return;
    setState((prev) => {
      const newState = { ...prev };
      const el = newState.pages[newState.currentPage].elements.find(
        (e) => e.id === selected
      );
      if (!el) return prev;

      // Adapter selon le champ
      switch (fieldId) {
        case "w":
          el.opts.width = parseInt(value) || 0;
          break;
        case "h":
          el.opts.height = parseInt(value) || 0;
          break;
        case "bg":
          // Pour les boutons et composants spéciaux, c'est "bg", sinon "background"
          if (
            el.type === "button" ||
            [
              "nav",
              "fancybtn",
              "footer",
              "contact",
              "icons",
              "card",
              "form",
            ].includes(el.type)
          ) {
            el.opts.bg = value;
          } else {
            el.opts.background = value;
          }
          break;
        case "br":
        case "rad":
          el.opts.borderRadius = parseInt(value) || 0;
          el.opts.radius = parseInt(value) || 0;
          break;
        case "bd":
          el.opts.border = value;
          break;
        case "sh":
          el.opts.boxShadow = value;
          break;
        // Rect/Container advanced shadow controls
        case "rshadow": {
          const v = typeof value === "string" ? value : value ? "yes" : "no";
          el.opts.shadowEnabled = v === "yes";
          break;
        }
        case "rshx":
          el.opts.shadowOffsetX = parseInt(value) || 0;
          break;
        case "rshy":
          el.opts.shadowOffsetY = parseInt(value) || 0;
          break;
        case "rshb":
          el.opts.shadowBlur = parseInt(value) || 0;
          break;
        case "rshs":
          el.opts.shadowSpread = parseInt(value) || 0;
          break;
        case "rshc":
          el.opts.shadowColor = value;
          break;
        case "op":
          el.opts.opacity = parseFloat(value);
          break;
        case "txt":
          el.opts.text = value;
          break;
        case "fs":
          el.opts.fontSize = parseInt(value) || 18;
          break;
        case "ls":
          // number in px (can be extended to accept string like '0.1em')
          if (typeof value === 'string' && value.endsWith('em')) {
            el.opts.letterSpacing = value; // allow em string
          } else {
            el.opts.letterSpacing = parseFloat(value) || 0;
          }
          break;
        case "fw":
          el.opts.fontWeight = value;
          break;
        case "fst":
          el.opts.fontStyle = value;
          break;
        case "td":
          el.opts.textDecoration = value;
          break;
        case "ta":
          el.opts.textAlign = value;
          break;
        case "ff":
          el.opts.fontFamily = value;
          break;
        case "cl":
        case "tc":
          el.opts.color = value;
          break;
        // Text shadow advanced controls
        case "tshadow": {
          const v = typeof value === "string" ? value : value ? "yes" : "no";
          el.opts.textShadowEnabled = v === "yes";
          break;
        }
        case "tshx":
          el.opts.textShadowOffsetX = parseInt(value) || 0;
          break;
        case "tshy":
          el.opts.textShadowOffsetY = parseInt(value) || 0;
          break;
        case "tshb":
          el.opts.textShadowBlur = parseInt(value) || 0;
          break;
        case "tshc":
          el.opts.textShadowColor = value;
          break;
        case "src":
          el.opts.src = value;
          break;
        // Image advanced
        case 'iofit':
          el.opts.objectFit = value || 'cover';
          break;
        case 'ifilter':
          el.opts.filter = value || 'none';
          break;
        case "ialt":
          el.opts.alt = value;
          break;
        // ✅ Image dimensions
        case "iw":
          el.opts.width = parseInt(value) || 320;
          break;
        case "ih":
          el.opts.height = parseInt(value) || 200;
          break;
        // ✅ Image effects
        case "iblur":
          el.opts.blur = parseInt(value) || 0;
          break;
        case "ibr":
          el.opts.brightness = parseInt(value) || 100;
          break;
        case "padx":
          el.opts.paddingH = parseInt(value) || 0;
          break;
        case "pady":
          el.opts.paddingV = parseInt(value) || 0;
          break;
        case "bfs":
          el.opts.fontSize = parseInt(value) || 16;
          break;
        // Button advanced
        case 'bwidth': {
          // Accept number (px) or string ending with %
          if (typeof value === 'string' && value.trim().endsWith('%')) {
            el.opts.width = value.trim();
          } else {
            const num = parseFloat(value);
            el.opts.width = Number.isFinite(num) ? num : null;
          }
          break;
        }
        case 'bborder': {
          const v = typeof value === 'string' ? value : value ? 'yes' : 'no';
          el.opts.borderEnabled = v === 'yes';
          break;
        }
        case 'bbw':
          el.opts.borderWidth = parseInt(value) || 0;
          break;
        case 'bbc':
          el.opts.borderColor = value;
          break;
        case 'bbs':
          el.opts.borderStyle = value || 'solid';
          break;
        case 'bshadow': {
          const v = typeof value === 'string' ? value : value ? 'yes' : 'no';
          el.opts.btnShadowEnabled = v === 'yes';
          break;
        }
        case 'bshx':
          el.opts.btnShadowOffsetX = parseInt(value) || 0;
          break;
        case 'bshy':
          el.opts.btnShadowOffsetY = parseInt(value) || 0;
          break;
        case 'bshb':
          el.opts.btnShadowBlur = parseInt(value) || 0;
          break;
        case 'bshs':
          el.opts.btnShadowSpread = parseInt(value) || 0;
          break;
        case 'bshc':
          el.opts.btnShadowColor = value;
          break;
        case 'bicon': {
          const v = typeof value === 'string' ? value : value ? 'yes' : 'no';
          el.opts.iconEnabled = v === 'yes';
          break;
        }
        case 'biconhtml':
          el.opts.iconHTML = value || '';
          break;
        // Divider advanced
        case 'dthick':
          el.opts.thickness = parseInt(value) || 1;
          break;
        case 'dstyle':
          el.opts.style = value || 'solid';
          break;
        case 'dcolor':
          el.opts.color = value;
          break;
        // Icône: classe, HTML manuel, taille, poids, couleur
        case "iclass":
          el.opts.iconClass = value;
          break;
        case "ihtml": {
          // extraire class="..." du snippet HTML fourni
          const match = /class=["']([^"']+)["']/.exec(value || "");
          if (match && match[1]) {
            el.opts.iconClass = match[1];
          }
          break;
        }
        case "isize":
          el.opts.size = parseInt(value) || 32;
          break;
        case "iweight":
          el.opts.weight = value;
          break;
        case "icolor":
          el.opts.color = value;
          break;
        // Input (Champ)
        case "inptype":
          el.opts.inputType = value || "text";
          break;
        case "inph":
          el.opts.placeholder = value || "";
          break;
        case "ibg":
          el.opts.bg = value;
          break;
        case "itc":
          el.opts.color = value;
          break;
        case "ipadx":
          el.opts.paddingH = parseInt(value) || 0;
          break;
        case "ipady":
          el.opts.paddingV = parseInt(value) || 0;
          break;
        case "iborder": {
          const v = typeof value === "string" ? value : value ? "yes" : "no";
          el.opts.borderEnabled = v === "yes";
          break;
        }
        case "ibw":
          el.opts.borderWidth = parseInt(value) || 0;
          break;
        case "ibc":
          el.opts.borderColor = value;
          break;
        case "ilabel": {
          const v = typeof value === "string" ? value : value ? "yes" : "no";
          el.opts.labelEnabled = v === "yes";
          break;
        }
        case "ilabeltext":
          el.opts.labelText = value || "";
          break;
        // Anchor controls
        case 'ahref':
          el.opts.href = value && value.trim() ? value.trim() : '#';
          break;
        case 'atype':
          el.opts.anchorType = value || 'button';
          break;
        // Form (form) advanced controls
        case "form_gap":
          el.opts.gap = parseInt(value) || 0;
          break;
        case "form_btn_text":
          el.opts.buttonText = value || "";
          break;
        case "form_btn_color":
          el.opts.buttonColor = value;
          break;
        case "form_btn_align":
          el.opts.buttonAlign = value; // start | center | end | full
          break;
        case "form_labels_enabled": {
          const v = typeof value === "string" ? value : value ? "yes" : "no";
          el.opts.labelsEnabled = v === "yes";
          break;
        }
        default: {
          // Dynamic indexed updates for form placeholders, labels and types
          if (typeof fieldId === 'string') {
            if (fieldId.startsWith('form_ph_')) {
              const idx = parseInt(fieldId.replace('form_ph_', ''));
              if (!Number.isNaN(idx)) {
                el.opts.placeholders = Array.isArray(el.opts.placeholders) ? el.opts.placeholders : [];
                el.opts.placeholders[idx] = value || '';
              }
            } else if (fieldId.startsWith('form_label_')) {
              const idx = parseInt(fieldId.replace('form_label_', ''));
              if (!Number.isNaN(idx)) {
                el.opts.labels = Array.isArray(el.opts.labels) ? el.opts.labels : [];
                el.opts.labels[idx] = value || '';
              }
            } else if (fieldId.startsWith('form_type_')) {
              const idx = parseInt(fieldId.replace('form_type_', ''));
              if (!Number.isNaN(idx)) {
                el.opts.inputTypes = Array.isArray(el.opts.inputTypes) ? el.opts.inputTypes : [];
                el.opts.inputTypes[idx] = value || 'text';
              }
            }
          }
          break;
        }
      }
      
      // Sauvegarde dans localStorage
      saveToLocalStorage(newState);
      return newState;
    });
  }, [selected, setState, saveToLocalStorage]);

  return {
    getElementInlineStyles,
    handlePropertyChange,
  };
};
