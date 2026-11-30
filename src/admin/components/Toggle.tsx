import React from 'react';

interface ToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  ariaLabel: string;
  disabled?: boolean;
  tone?: 'green' | 'orange';
  className?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  label,
  ariaLabel,
  disabled = false,
  tone = 'green',
  className = '',
}) => {
  const trackOn = tone === 'orange' ? 'bg-[#D04200]' : 'bg-[#003F2D]';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-1.5 py-1 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${className}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors duration-200 ${
          checked ? trackOn : 'bg-[#003F2D]/20'
        } ${checked ? 'justify-end' : 'justify-start'}`}
      >
        <span className="h-5 w-5 rounded-full bg-[#FFFDF9] shadow-[0_1px_4px_rgba(0,40,28,0.28)] transition-transform" />
      </span>
      {label && (
        <span className="whitespace-nowrap text-[11px] font-bold text-[#003F2D]">
          {label}
        </span>
      )}
    </button>
  );
};
