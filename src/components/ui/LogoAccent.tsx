import React from 'react';
import { useMenuData } from '../../menu/MenuDataContext';

interface LogoAccentProps {
  className?: string;
}

/**
 * Small brand mark used in page headers and cards instead of the repeated
 * decorative checker tape. It follows the logo configured in the dashboard.
 */
export const LogoAccent: React.FC<LogoAccentProps> = ({
  className = 'h-6 w-auto',
}) => {
  const { brand } = useMenuData();

  return (
    <img
      src={brand.logoUrl}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={`object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.25)] ${className}`}
    />
  );
};
