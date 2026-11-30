import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

type ToastTone = 'success' | 'error' | 'info';

interface AdminToast {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const TOAST_STYLES: Record<ToastTone, { card: string; icon: string }> = {
  success: {
    card: 'border-[#003F2D]/15 bg-[#FFFDF9] text-[#0A261B]',
    icon: 'text-[#0F7B4F]',
  },
  error: {
    card: 'border-[#B3261E]/30 bg-[#FFF7F5] text-[#0A261B]',
    icon: 'text-[#B3261E]',
  },
  info: {
    card: 'border-[#D04200]/25 bg-[#FFFDF9] text-[#0A261B]',
    icon: 'text-[#B84100]',
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<AdminToast[]>([]);
  const counter = useRef(0);
  const timers = useRef<Map<number, number>>(new Map());
  const prefersReducedMotion = useReducedMotion();

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      counter.current += 1;
      const id = counter.current;
      setToasts((previous) => [
        ...previous.slice(-2),
        { id, message, tone },
      ]);

      const timer = window.setTimeout(() => dismiss(id), 2800);
      timers.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(() => {
    const timerMap = timers.current;
    return () => {
      timerMap.forEach((timer) => window.clearTimeout(timer));
      timerMap.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        role="region"
        aria-label="تنبيهات لوحة التحكم"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const Icon = TOAST_ICONS[toast.tone];
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }
                }
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 shadow-[0_10px_30px_rgba(0,40,28,0.18)] ${TOAST_STYLES[toast.tone].card}`}
              >
                <Icon
                  aria-hidden="true"
                  className={`mt-0.5 h-4 w-4 shrink-0 ${TOAST_STYLES[toast.tone].icon}`}
                  strokeWidth={2.2}
                />
                <p className="text-xs font-bold leading-relaxed">{toast.message}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return context;
}
