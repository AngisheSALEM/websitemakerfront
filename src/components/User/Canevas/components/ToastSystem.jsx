import React from 'react';

const ToastSystem = ({ toasts }) => {
  return (
    <div className="toasts">
      {toasts.map(toast => (
        <div key={toast.id} className="toast">
          <i className="ri-information-line"></i>
          {toast.message}
        </div>
      ))}
    </div>
  );
};

export default ToastSystem;
