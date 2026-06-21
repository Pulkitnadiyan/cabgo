import React, { createContext, useContext, useState } from 'react';
import { AlertCircle, CheckCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const removeToast = () => setToast(null);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[9999] transition-all duration-500 transform translate-y-0 opacity-100">
          <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl ${
            toast.type === 'error' 
              ? 'bg-red-950/90 border-red-500/30 text-red-200' 
              : 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
          }`}>
            {toast.type === 'error' ? (
              <AlertCircle size={20} className="text-red-400 shrink-0" />
            ) : (
              <CheckCircle size={20} className="text-emerald-400 shrink-0" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
            <button 
              onClick={removeToast} 
              className="p-1 hover:bg-slate-800/40 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
export default ToastContext;
