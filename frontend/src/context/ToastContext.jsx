import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 3000) => {
        const id = Date.now().toString() + Math.random().toString();
        setToasts(prev => [...prev, { id, message, type, duration }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const value = {
        toast: {
            success: (msg, duration) => addToast(msg, 'success', duration),
            error: (msg, duration) => addToast(msg, 'error', duration),
            info: (msg, duration) => addToast(msg, 'info', duration),
            custom: (msg, type, duration) => addToast(msg, type, duration),
        }
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`
                            pointer-events-auto min-w-[300px] max-w-sm p-4 rounded-xl shadow-2xl backdrop-blur-xl border flex items-start gap-3 transform transition-all duration-300 animate-in slide-in-from-bottom-5 fade-in
                            ${toast.type === 'success' ? 'bg-[#1c1c1e]/90 border-green-500/20 text-green-100' :
                                toast.type === 'error' ? 'bg-[#1c1c1e]/90 border-red-500/20 text-red-100' :
                                    'bg-[#1c1c1e]/90 border-white/10 text-white'}
                        `}
                    >
                        <div className={`mt-0.5 shrink-0
                            ${toast.type === 'success' ? 'text-green-400' :
                                toast.type === 'error' ? 'text-red-400' :
                                    'text-blue-400'}
                        `}>
                            {toast.type === 'success' && <CheckCircle size={18} />}
                            {toast.type === 'error' && <AlertCircle size={18} />}
                            {toast.type === 'info' && <Info size={18} />}
                        </div>
                        <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="shrink-0 text-white/40 hover:text-white transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
}
