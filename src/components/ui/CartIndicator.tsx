import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCart } from 'lucide-react';
import { MOTION_EASE } from '../../design/motion';

interface CartIndicatorProps {
  count: number;
  onClick: () => void;
  variant?: 'header' | 'inline';
  className?: string;
}

export const CartIndicator: React.FC<CartIndicatorProps> = ({
  count,
  onClick,
  variant = 'header',
  className = '',
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      aria-label="عرض سلة الطلب"
      className={`relative min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] transition-colors ${
        variant === 'header'
          ? 'w-11 h-11 rounded-full bg-[#00281C]/80 border border-[#FFF4E5]/25 text-[#FFF4E5] hover:border-[#FF5A00]'
          : 'px-3 rounded-xl bg-[#D04200] hover:bg-[#B83A00] text-white gap-2'
      } ${className}`}
    >
      <ShoppingCart className="w-5 h-5" strokeWidth={2.1} />
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0.72 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.22, ease: MOTION_EASE }}
          className="absolute -top-1 -left-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#D04200] text-white text-[11px] font-display font-bold flex items-center justify-center tabular-nums shadow-md ring-2 ring-[#003F2D]"
        >
          {count}
        </motion.span>
      )}
    </motion.button>
  );
};
