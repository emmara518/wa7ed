import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'dark' | 'light';
  accentUnderline?: boolean;
  className?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  eyebrow,
  actionLabel,
  onAction,
  tone = 'light',
  accentUnderline = false,
  className = '',
}) => {
  const titleColor = tone === 'dark' ? 'text-[#FFF4E5]' : 'text-[#003F2D]';
  const eyebrowColor = tone === 'dark' ? 'text-[#FF7A1A]' : 'text-[#B84100]';

  return (
    <div className={`flex items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && (
          <p className={`type-caption mb-1 ${eyebrowColor}`}>{eyebrow}</p>
        )}
        <div className="inline-block relative">
          <h2 className={`type-section ${titleColor}`}>{title}</h2>
          {accentUnderline && (
            <svg
              aria-hidden="true"
              viewBox="0 0 200 16"
              className="w-40 h-3.5 mt-1 text-[#FF5A00]"
              fill="none"
            >
              <path
                d="M4 9.5C56 2.5 138 1.5 196 6.5"
                stroke="currentColor"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M28 13.5C78 9.5 142 9 182 11.5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1.5 min-h-[36px] text-xs sm:text-sm font-bold text-[#B84100] hover:text-[#8F3200] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{actionLabel}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
