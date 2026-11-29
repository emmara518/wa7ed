import React from 'react';
import { PrimaryButton } from './PrimaryButton';
import { SecondaryButton } from './SecondaryButton';

interface EmptyStateProps {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  eyebrow,
  title,
  description,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#FFFDF9] text-[#0A261B] p-6 sm:p-8 text-center max-w-md mx-auto shadow-[0_6px_20px_rgba(0,40,28,0.06)] ${className}`}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#FFF4E5] text-[#FF5A00] flex items-center justify-center mx-auto mb-4">
          {icon}
        </div>
      )}
      {eyebrow && (
        <p className="type-caption text-[#FF5A00] mb-1">{eyebrow}</p>
      )}
      <h3 className="type-h2 text-[#003F2D]">{title}</h3>
      <p className="type-body text-[#526A5F] mt-2">{description}</p>

      {(primaryActionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primaryActionLabel && onPrimaryAction && (
            <PrimaryButton onClick={onPrimaryAction}>
              {primaryActionLabel}
            </PrimaryButton>
          )}
          {secondaryActionLabel && onSecondaryAction && (
            <SecondaryButton variant="green" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </SecondaryButton>
          )}
        </div>
      )}
    </div>
  );
};
