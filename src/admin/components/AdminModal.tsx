import React, { useId } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { IconButton } from '../../components/ui';
import { MOTION_EASE } from '../../design/motion';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'md' | 'lg' | 'xl';
  /** Editors disable this while a nested confirm dialog is open. */
  a11yActive?: boolean;
}

const MAX_WIDTH_CLASSES = {
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-3xl',
};

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  onClose,
  title,
  eyebrow,
  description,
  icon,
  children,
  footer,
  maxWidth = 'lg',
  a11yActive = true,
}) => {
  const dialogRef = useDialogA11y(open && a11yActive, onClose);
  const titleId = useId();
  const descriptionId = useId();
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#001B13]/65 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            initial={
              prefersReducedMotion ? false : { y: 30, opacity: 0, scale: 0.99 }
            }
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { y: 18, opacity: 0, scale: 0.99 }
            }
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            onClick={(event) => event.stopPropagation()}
            className={`flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[#FFF4E5]/40 bg-[#FFFDF9] text-[#0A261B] shadow-2xl focus:outline-none sm:max-h-[90vh] sm:rounded-3xl ${MAX_WIDTH_CLASSES[maxWidth]}`}
          >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#003F2D]/10 bg-[#FFF4E5] px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex min-w-0 items-start gap-3">
                {icon && (
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D04200]/10 text-[#B84100]"
                  >
                    {icon}
                  </span>
                )}
                <div className="min-w-0">
                  {eyebrow && (
                    <p className="type-caption mb-0.5 text-[#B84100]">{eyebrow}</p>
                  )}
                  <h2
                    id={titleId}
                    className="type-section text-[#003F2D]"
                  >
                    {title}
                  </h2>
                  {description && (
                    <p
                      id={descriptionId}
                      className="mt-1 text-[11px] font-semibold leading-relaxed text-[#526A5F]"
                    >
                      {description}
                    </p>
                  )}
                </div>
              </div>

              <IconButton
                variant="light"
                onClick={onClose}
                aria-label="إغلاق النافذة"
                className="shrink-0"
              >
                <X className="h-5 w-5" />
              </IconButton>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              {children}
            </div>

            {footer && (
              <footer className="shrink-0 border-t border-[#003F2D]/10 bg-[#FFFDF9] px-4 py-3 pb-safe sm:px-6 sm:py-4">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
