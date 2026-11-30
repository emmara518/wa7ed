import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { MOTION_EASE } from '../../design/motion';

export interface SelectableOption {
  id: string;
  label: string;
  price?: number;
  pricePrefix?: string;
}

interface OptionSelectorProps {
  options: SelectableOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  columns?: 2 | 3;
  tone?: 'orange' | 'green';
  className?: string;
}

export const OptionSelector: React.FC<OptionSelectorProps> = ({
  options,
  selectedIds,
  onToggle,
  columns = 2,
  tone = 'orange',
  className = '',
}) => {
  const gridCols =
    options.length === 1
      ? 'grid-cols-1 max-w-[220px]'
      : columns === 3
      ? 'grid-cols-2 sm:grid-cols-3'
      : 'grid-cols-2';

  const activeStyle =
    tone === 'orange'
      ? 'bg-[#D04200] text-white border-[#D04200] shadow-[0_6px_16px_rgba(208,66,0,0.28)]'
      : 'bg-[#003F2D] text-[#FFF4E5] border-[#003F2D]';

  return (
    <div className={`grid gap-2.5 ${gridCols} ${className}`}>
      {options.map((opt) => {
        const isSelected = selectedIds.includes(opt.id);
        return (
          <motion.button
            key={opt.id}
            type="button"
            whileTap={{ scale: 0.975 }}
            transition={{ duration: 0.14, ease: MOTION_EASE }}
            onClick={() => onToggle(opt.id)}
            aria-pressed={isSelected}
            className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-right flex items-center justify-between gap-2 transition-colors tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${
              isSelected
                ? activeStyle
                : 'bg-[#FFFDF9] text-[#0A261B] border-[#003F2D]/14 hover:border-[#FF5A00]/60'
            }`}
          >
            <span className="flex items-center gap-1.5 text-xs sm:text-sm font-bold min-w-0">
              {isSelected && <Check className="w-4 h-4 shrink-0" strokeWidth={2.8} />}
              <span className="truncate">{opt.label}</span>
            </span>

            {typeof opt.price === 'number' && (
              <span
                className={`text-sm font-display font-extrabold shrink-0 ${
                  isSelected
                    ? tone === 'orange'
                      ? 'text-white'
                      : 'text-[#FF7A1A]'
                    : 'text-[#B84100]'
                }`}
              >
                {opt.pricePrefix ?? ''}
                {opt.price} ج
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};
