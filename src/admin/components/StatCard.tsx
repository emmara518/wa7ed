import React from 'react';

type StatTone = 'green' | 'orange' | 'red' | 'muted';

const TONE_STYLES: Record<StatTone, string> = {
  green: 'bg-[#003F2D]/8 text-[#003F2D]',
  orange: 'bg-[#D04200]/10 text-[#B84100]',
  red: 'bg-[#B3261E]/10 text-[#B3261E]',
  muted: 'bg-[#526A5F]/10 text-[#526A5F]',
};

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon: React.ReactNode;
  tone?: StatTone;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  hint,
  icon,
  tone = 'green',
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.05)] ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-bold leading-snug text-[#526A5F]">{label}</p>
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[tone]}`}
        >
          {icon}
        </span>
      </div>
      <p className="mt-2 font-display text-[26px] font-extrabold leading-none tabular-nums text-[#003F2D]">
        {value}
      </p>
      {hint && (
        <p className="mt-1.5 text-[10px] font-semibold leading-relaxed text-[#526A5F]">
          {hint}
        </p>
      )}
    </div>
  );
};
