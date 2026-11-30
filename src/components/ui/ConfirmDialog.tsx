import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { MOTION_EASE } from '../../design/motion';
import { SecondaryButton } from './SecondaryButton';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Compact destructive-action confirmation. Cancel is the first focusable
 * element so keyboard users land on the safe choice.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'تأكيد',
  cancelLabel = 'إلغاء',
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useDialogA11y(open, onCancel);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={onCancel}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ y: 14, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 10, opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#FFF4E5] text-[#0A261B] p-5 shadow-2xl focus:outline-none"
          >
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-[#B3261E]/10 text-[#B3261E] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <h2
                  id="confirm-dialog-title"
                  className="type-product-title text-[#003F2D]"
                >
                  {title}
                </h2>
                <p
                  id="confirm-dialog-description"
                  className="type-caption text-[#526A5F] mt-1.5 leading-relaxed"
                >
                  {description}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <SecondaryButton
                variant="cream"
                onClick={onCancel}
                className="flex-1 min-h-[44px]"
              >
                {cancelLabel}
              </SecondaryButton>
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#B3261E] hover:bg-[#8F1D17] text-white text-sm font-display font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E] focus-visible:ring-offset-2"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
