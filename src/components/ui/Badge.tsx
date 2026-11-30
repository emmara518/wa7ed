import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'orange' | 'green' | 'cream' | 'muted';
  className?: string;
}

const BADGE_STYLES = {
  orange: 'bg-[#D04200] text-white',
  green: 'bg-[#003F2D] text-[#FFF4E5]',
  cream: 'bg-[#FFF4E5] text-[#003F2D]',
  muted: 'bg-[#003F2D]/8 text-[#526A5F]',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'orange',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold leading-none tracking-normal whitespace-nowrap ${BADGE_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
