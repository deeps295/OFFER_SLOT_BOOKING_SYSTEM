import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getColorClass = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/20 bg-emerald-500/5 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300';
      case 'error':
        return 'border-red-500/20 bg-red-500/5 dark:bg-red-950/20 text-red-800 dark:text-red-300';
      case 'warning':
        return 'border-amber-500/20 bg-amber-500/5 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300';
      default:
        return 'border-blue-500/20 bg-blue-500/5 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 pointer-events-none flex flex-col gap-3 w-full max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={`pointer-events-auto flex items-start justify-between p-4 rounded-2xl border backdrop-blur-md shadow-xl ${getColorClass(
              toast.type
            )}`}
          >
            <div className="flex gap-3">
              <div className="shrink-0 mt-0.5">{getIcon(toast.type)}</div>
              <p className="text-xs font-bold leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-3 shrink-0 p-0.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
