import React from 'react';
import { motion } from 'motion/react';
import { buttonInteractiveMotion } from '../../design/motion';

interface SecondaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'outline-light' | 'cream' | 'green';
  size?: 'md' | 'lg';
  shape?: 'rounded' | 'pill';
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<'outline-light' | 'cream' | 'green', string> = {
  'outline-light':
    'bg-[#002D20]/80 hover:bg-[#004531] text-[#FFF4E5] border border-[#FFF4E5]/45',
  cream:
    'bg-[#FFF4E5] hover:bg-[#ffe8cc] text-[#004531] border border-[#004531]/15',
  green:
    'bg-[#004531] hover:bg-[#005A40] text-[#FFF4E5] border border-transparent',
};

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  variant = 'cream',
  size = 'md',
  shape = 'rounded',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const sizeClasses =
    size === 'lg'
      ? 'min-h-[50px] px-6 py-3 text-base'
      : 'min-h-[44px] px-5 py-2.5 text-sm';

  const radiusClass = shape === 'pill' ? 'rounded-full' : 'rounded-xl';

  return (
    <motion.button
      type={type}
      {...buttonInteractiveMotion}
      className={`inline-flex items-center justify-center gap-2 ${radiusClass} font-display font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};
