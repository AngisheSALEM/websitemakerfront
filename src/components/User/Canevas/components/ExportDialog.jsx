import React from "react";

const ExportDialog = ({
  showExportDialog,
  setShowExportDialog,
  exportCode,
  copyExportCode,
  downloadExportCode,
  // ✅ Nouvelles props pour JSX et CSS
  generateJSXCode,
  generateStyledComponentsCode,
  downloadJSXCode,
  downloadStyledComponentsCode,
}) => {
  const [activeTab, setActiveTab] = React.useState('html'); // 'html', 'jsx', 'css'
  
  if (!showExportDialog) return null;

  // Vérifier si c'est un export multi-pages
  const isMultiPage = typeof exportCode === 'object' && exportCode.isMultiPage;
  const displayCode = isMultiPage ? exportCode.files[0].content : exportCode;
  const fileCount = isMultiPage ? exportCode.files.length : 1;
  
  // Générer le code selon l'onglet actif
  let currentCode = displayCode;
  let currentTitle = 'Export HTML';
  let currentIcon = 'ri-code-s-slash-line';
  
  if (activeTab === 'jsx' && generateJSXCode) {
    currentCode = generateJSXCode();
    currentTitle = 'Export JSX React';
    currentIcon = 'ri-reactjs-line';
  } else if (activeTab === 'css' && generateStyledComponentsCode) {
    currentCode = generateStyledComponentsCode();
    currentTitle = 'Export Styled Components';
    currentIcon = 'ri-css3-line';
  }

  return (
    <div className="dialog open export-compact">
      <div className="box compact">
        <header className="compact">
          <strong>
            <i className={currentIcon}></i> {currentTitle}
            {isMultiPage && activeTab === 'html' && <span style={{ marginLeft: '8px', fontSize: '12px', opacity: 0.8 }}>
              ({fileCount} pages)
            </span>}
          </strong>
          <button
            className="icon-btn"
            onClick={() => setShowExportDialog(false)}
          >
            <i className="ri-close-line"></i>
          </button>
        </header>
        
        {/* ✅ Onglets pour choisir le format d'export */}
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          padding: '10px 20px', 
          borderBottom: '1px solid #e0e0e0',
          background: '#f9f9f9'
        }}>
          <button
            onClick={() => setActiveTab('html')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'html' ? 'var(--main)' : 'transparent',
              color: activeTab === 'html' ? 'white' : '#666',
              fontWeight: activeTab === 'html' ? '600' : 'normal',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className="ri-code-s-slash-line"></i>
            HTML
          </button>
          <button
            onClick={() => setActiveTab('jsx')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'jsx' ? 'var(--main)' : 'transparent',
              color: activeTab === 'jsx' ? 'white' : '#666',
              fontWeight: activeTab === 'jsx' ? '600' : 'normal',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className="ri-reactjs-line"></i>
            JSX
          </button>
          <button
            onClick={() => setActiveTab('css')}
            style={{
              padding: '8px 16px',
              border: 'none',
              borderRadius: '6px',
              background: activeTab === 'css' ? 'var(--main)' : 'transparent',
              color: activeTab === 'css' ? 'white' : '#666',
              fontWeight: activeTab === 'css' ? '600' : 'normal',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <i className="ri-css3-line"></i>
            CSS
          </button>
        </div>
        
        <div className="body compact">
          {activeTab === 'html' && isMultiPage ? (
            <>
              <p className="hint center">
                <i className="ri-folder-zip-line"></i> Projet multi-pages détecté ! 
                Un fichier ZIP contenant {fileCount} fichiers HTML sera téléchargé.
              </p>
              <div style={{ marginBottom: '10px', padding: '10px', background: '#f5f5f5', borderRadius: '4px' }}>
                <strong>Fichiers inclus :</strong>
                <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', fontSize: '13px' }}>
                  {exportCode.files.map((file, idx) => (
                    <li key={idx}>{file.fileName}</li>
                  ))}
                </ul>
              </div>
              <p className="hint center" style={{ fontSize: '12px' }}>
                Aperçu du premier fichier ({exportCode.files[0].fileName}) :
              </p>
            </>
          ) : (
            <p className="hint center">
              {activeTab === 'html' && 'Un fichier HTML autonome sera généré avec du CSS intégré.'}
              {activeTab === 'jsx' && 'Composant React JSX avec styles inline.'}
              {activeTab === 'css' && 'Styled Components pour React avec CSS-in-JS.'}
            </p>
          )}
          <textarea
            value={currentCode}
            readOnly
            rows="8"
            className="textarea-export-code-modal"
          />
        </div>
        <div className="footer compact">
          <button
            className="btn secondary"
            onClick={() => {
              if (activeTab === 'html') {
                copyExportCode(exportCode);
              } else if (activeTab === 'jsx') {
                navigator.clipboard.writeText(currentCode);
              } else if (activeTab === 'css') {
                navigator.clipboard.writeText(currentCode);
              }
            }}
          >
            <i className="ri-file-copy-line"></i> Copier
          </button>
          <button
            className="btn"
            onClick={() => {
              if (activeTab === 'html') {
                downloadExportCode(exportCode);
              } else if (activeTab === 'jsx' && downloadJSXCode) {
                downloadJSXCode(currentCode);
              } else if (activeTab === 'css' && downloadStyledComponentsCode) {
                downloadStyledComponentsCode(currentCode);
              }
            }}
          >
            <i className="ri-download-2-line"></i> Télécharger
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportDialog;
