import React from 'react';
import './ValidationErrors.css';

const ValidationErrors = ({ validation }) => {
  if (!validation || (validation.errors.length === 0 && validation.warnings.length === 0)) {
    return null;
  }

  return (
    <div className="validation-results">
      {/* Erreurs */}
      {validation.errors.length > 0 && (
        <div className="validation-section validation-errors">
          <div className="validation-header">
            <i className="ri-error-warning-line"></i>
            <h4>Erreurs ({validation.errors.length})</h4>
          </div>
          <div className="validation-list">
            {validation.errors.map((error, index) => (
              <div key={index} className="validation-item error-item">
                <div className="validation-item-header">
                  <span className="validation-number">{index + 1}</span>
                  {error.model && (
                    <span className="validation-location">
                      {error.model}
                      {error.field && <span className="field-name">.{error.field}</span>}
                    </span>
                  )}
                </div>
                <p className="validation-message">{error.message}</p>
                {error.suggestion && (
                  <div className="validation-suggestion">
                    <i className="ri-lightbulb-line"></i>
                    <span>{error.suggestion}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Avertissements */}
      {validation.warnings.length > 0 && (
        <div className="validation-section validation-warnings">
          <div className="validation-header">
            <i className="ri-alert-line"></i>
            <h4>Avertissements ({validation.warnings.length})</h4>
          </div>
          <div className="validation-list">
            {validation.warnings.map((warning, index) => (
              <div key={index} className="validation-item warning-item">
                <div className="validation-item-header">
                  <span className="validation-number">{index + 1}</span>
                  {warning.model && (
                    <span className="validation-location">
                      {warning.model}
                      {warning.field && <span className="field-name">.{warning.field}</span>}
                    </span>
                  )}
                </div>
                <p className="validation-message">{warning.message}</p>
                {warning.suggestion && (
                  <div className="validation-suggestion">
                    <i className="ri-lightbulb-line"></i>
                    <span>{warning.suggestion}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationErrors;
