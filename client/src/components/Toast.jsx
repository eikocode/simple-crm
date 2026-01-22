import { useState, useEffect, createContext, useContext } from 'react';

const ToastContext = createContext(null);

let toastHandler = null;

export function showToast(message, type = 'success') {
  if (toastHandler) {
    toastHandler(message, type);
  }
}

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    toastHandler = (message, type) => {
      setToast({ message, type });
    };

    return () => {
      toastHandler = null;
    };
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50">
          <div
            className={`px-4 py-3 rounded-lg shadow-lg ${
              toast.type === 'error'
                ? 'bg-red-500 text-white'
                : toast.type === 'warning'
                ? 'bg-yellow-500 text-white'
                : 'bg-green-500 text-white'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

function Toast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    toastHandler = (message, type) => {
      setToast({ message, type });
    };

    return () => {
      toastHandler = null;
    };
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div
        className={`px-4 py-3 rounded-lg shadow-lg ${
          toast.type === 'error'
            ? 'bg-red-500 text-white'
            : toast.type === 'warning'
            ? 'bg-yellow-500 text-white'
            : 'bg-green-500 text-white'
        }`}
      >
        {toast.message}
      </div>
    </div>
  );
}

export default Toast;
