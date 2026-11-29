import React from 'react';
import { motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  min?: number;
  size?: 'sm' | 'md';
  className?: string;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  value,
  onDecrement,
  onIncrement,
  min = 1,
  size = 'md',
  className = '',
}) => {
  const btnSize = size === 'sm' ? 'min-w-[36px] min-h-[36px]' : 'min-w-[40px] min-h-[40px]';

  return (
    <div
      className={`inline-flex items-center gap-1 bg-[#FFF4E5] border border-[#003F2D]/12 rounded-xl p-1 ${className}`}
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={onDecrement}
        disabled={value <= min}
        aria-label="تقليل الكمية"
        className={`${btnSize} rounded-lg flex items-center justify-center text-[#003F2D] hover:bg-white disabled:opacity-40 transition-colors cursor-pointer`}
      >
        <Minus className="w-4 h-4" />
      </motion.button>

      <span className="w-7 text-center font-display text-sm sm:text-base font-bold text-[#0A261B] tabular-nums">
        {value}
      </span>

      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        onClick={onIncrement}
        aria-label="زيادة الكمية"
        className={`${btnSize} rounded-lg flex items-center justify-center text-[#003F2D] hover:bg-white transition-colors cursor-pointer`}
      >
        <Plus className="w-4 h-4" />
      </motion.button>
    </div>
  );
};
