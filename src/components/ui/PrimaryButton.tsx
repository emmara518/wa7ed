import React from 'react';
import { motion } from 'motion/react';
import { buttonInteractiveMotion } from '../../design/motion';

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: 'md' | 'lg';
  shape?: 'rounded' | 'pill';
  fullWidth?: boolean;
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  size = 'md',
  shape = 'rounded',
  fullWidth = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const sizeClasses =
    size === 'lg'
      ? 'min-h-[50px] px-4 sm:px-6 py-3 text-base'
      : 'min-h-[44px] px-5 py-2.5 text-sm';

  const radiusClass = shape === 'pill' ? 'rounded-full' : 'rounded-xl';

  return (
    <motion.button
      type={type}
      {...buttonInteractiveMotion}
      className={`inline-flex items-center justify-center gap-2 ${radiusClass} bg-[#D04200] hover:bg-[#B83A00] text-white font-display font-bold shadow-[0_8px_20px_rgba(208,66,0,0.3)] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF4E5] disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};
