import React from 'react';
import { motion } from 'motion/react';
import { buttonInteractiveMotion } from '../../design/motion';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'dark' | 'orange' | 'light' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
}

const VARIANT_CLASSES = {
  dark: 'bg-[#00281C]/75 hover:bg-[#004D37] text-[#FFF4E5]',
  orange: 'bg-[#D04200] hover:bg-[#B83A00] text-white shadow-sm',
  light: 'bg-[#FFFDF9] hover:bg-[#FFF4E5] text-[#003F2D] border border-[#003F2D]/12',
  ghost: 'bg-transparent hover:bg-[#003F2D]/8 text-[#526A5F] hover:text-[#0A261B]',
};

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  variant = 'dark',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) => {
  const sizeClass = size === 'sm' ? 'min-w-[36px] min-h-[36px]' : 'min-w-[44px] min-h-[44px]';

  return (
    <motion.button
      type={type}
      {...buttonInteractiveMotion}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] shrink-0 ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};
