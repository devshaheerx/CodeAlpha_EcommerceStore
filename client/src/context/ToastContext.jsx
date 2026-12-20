import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

// Small messages in the corner, such as "Pixel 8 added to cart".
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const toast = useCallback((message) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  return (
    <ToastContext value={toast}>
      {children}
      <div className="fixed right-5 bottom-5 z-50 grid gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="max-w-80 rounded-md bg-ink px-4 py-3 text-white shadow-[0_6px_20px_rgba(0,0,0,0.18)]">
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
