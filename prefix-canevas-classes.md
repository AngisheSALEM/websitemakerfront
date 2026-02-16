# 🎯 Liste des classes Canevas à préfixer

## Classes déjà préfixées ✅
- `.canevas-container` (déjà OK)

## Classes à préfixer avec `canevas-`

### Classes principales
- `.app` → `.canevas-app`
- `.body` → `.canevas-body`
- `.btn` → `.canevas-btn`
- `.loader` → `.canevas-loader`
- `.topbar` → `.canevas-topbar`

### Classes du loader
- `.line-wobble` → `.canevas-line-wobble`
- `.loader-text` → `.canevas-loader-text`
- `.anti-responsive` → `.canevas-anti-responsive`

### Classes topbar
- `.tb-left` → `.canevas-tb-left`
- `.tb-center` → `.canevas-tb-center`
- `.tb-right` → `.canevas-tb-right`
- `.brand` → `.canevas-brand`
- `.status` → `.canevas-status`
- `.name-edit` → `.canevas-name-edit`
- `.collab` → `.canevas-collab`
- `.pill` → `.canevas-pill`
- `.avatar` → `.canevas-avatar`

### Classes boutons
- `.icon-btn` → `.canevas-icon-btn`
- `.tabs` → `.canevas-tabs`
- `.tab` → `.canevas-tab`

### Classes layout
- `.tools` → `.canevas-tools`
- `.props` → `.canevas-props`
- `.elements` → `.canevas-elements`

### Classes sections
- `.section-header-with-help` → `.canevas-section-header-with-help`
- `.help-tooltip` → `.canevas-help-tooltip`
- `.tooltip-content` → `.canevas-tooltip-content`
- `.panels-show-toggler` → `.canevas-panels-show-toggler`
- `.toggler-panel` → `.canevas-toggler-panel`
- `.tool-group` → `.canevas-tool-group`
- `.tool-row` → `.canevas-tool-row`
- `.category-comp` → `.canevas-category-comp`
- `.category-title` → `.canevas-category-title`
- `.tbtn` → `.canevas-tbtn`

### Classes sections améliorées
- `.sections-control-enhanced` → `.canevas-sections-control-enhanced`
- `.sections-buttons-row` → `.canevas-sections-buttons-row`
- `.sections-buttons-column` → `.canevas-sections-buttons-column`
- `.section-btn-add` → `.canevas-section-btn-add`
- `.section-btn-remove` → `.canevas-section-btn-remove`
- `.sections-display-enhanced` → `.canevas-sections-display-enhanced`
- `.sections-count` → `.canevas-sections-count`
- `.count-number` → `.canevas-count-number`
- `.count-label` → `.canevas-count-label`
- `.sections-height` → `.canevas-sections-height`
- `.sections-preview` → `.canevas-sections-preview`
- `.section-block` → `.canevas-section-block`
- `.section-number` → `.canevas-section-number`
- `.sections-info` → `.canevas-sections-info`
- `.sections-instructions` → `.canevas-sections-instructions`

### Classes navigation
- `.btn-add-link` → `.canevas-btn-add-link`
- `.nav-links-list` → `.canevas-nav-links-list`
- `.nav-link-item` → `.canevas-nav-link-item`
- `.nav-link-header` → `.canevas-nav-link-header`
- `.nav-link-number` → `.canevas-nav-link-number`
- `.nav-link-actions` → `.canevas-nav-link-actions`
- `.btn-icon` → `.canevas-btn-icon`
- `.nav-link-content` → `.canevas-nav-link-content`
- `.property-field` → `.canevas-property-field`

## TOTAL : ~60+ classes à préfixer

## ⚠️ ATTENTION
Cette opération nécessite de modifier :
1. **Canevas.css** - Toutes les classes
2. **Canevas.jsx** - Les 8 className
3. **Tous les sous-composants** - TopBar, ToolsPanel, PropertiesPanel, etc.

## 🤔 QUESTION
Voulez-vous vraiment préfixer TOUTES ces classes ?

**Alternative** : Garder le conteneur `.canevas-container` et imbriquer toutes les classes dedans (comme Dashboard fait avec `. app`)
