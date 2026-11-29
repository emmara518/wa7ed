import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { cardInteractiveMotion } from '../../design/motion';
import { CategoryInfo } from '../../types/menu';
import { ProductImage } from './ProductImage';

interface CategoryCardProps {
  category: CategoryInfo;
  itemCount?: number;
  variant?: 'standard' | 'wide' | 'horizontal' | 'compact';
  onSelect: () => void;
  className?: string;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  itemCount,
  variant = 'standard',
  onSelect,
  className = '',
}) => {
  if (variant === 'compact') {
    return (
      <motion.button
        type="button"
        onClick={onSelect}
        {...cardInteractiveMotion}
        className={`group shrink-0 w-28 sm:w-32 flex flex-col items-center text-center cursor-pointer focus-visible:outline-none ${className}`}
      >
        <div className="w-28 h-28 sm:w-32 sm:h-32 editorial-petal overflow-hidden shadow-[0_6px_16px_rgba(0,40,28,0.12)]">
          <ProductImage
            src={category.image}
            alt={category.name}
            visualType={category.visualType}
            className="w-full h-full"
          />
        </div>
        <span className="mt-2 text-xs sm:text-[13px] font-display font-bold text-[#0A261B] group-hover:text-[#FF5A00] transition-colors line-clamp-1">
          {category.name}
        </span>
      </motion.button>
    );
  }

  if (variant === 'horizontal') {
    return (
      <motion.button
        type="button"
        onClick={onSelect}
        {...cardInteractiveMotion}
        className={`group w-full editorial-card-frame bg-[#00281C] hover:bg-[#004D37] p-3 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${className}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <ProductImage
            src={category.image}
            alt={category.name}
            visualType={category.visualType}
            className="w-16 h-16 editorial-card-frame shrink-0"
          />
          <div className="min-w-0">
            <h3 className="type-product-title text-[#FFF4E5] truncate">
              {category.name}
            </h3>
            <p className="type-caption text-[#FFF4E5]/70 line-clamp-1 mt-0.5">
              {category.subtitle}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF7A1A] whitespace-nowrap shrink-0">
          <span>تصفح</span>
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </motion.button>
    );
  }

  if (variant === 'wide') {
    return (
      <motion.button
        type="button"
        onClick={onSelect}
        {...cardInteractiveMotion}
        className={`group relative overflow-hidden editorial-petal bg-[#00281C] text-right h-40 sm:h-48 w-full flex flex-col justify-end shadow-[0_8px_20px_rgba(0,0,0,0.2)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${className}`}
      >
        <ProductImage
          src={category.image}
          alt={category.name}
          visualType={category.visualType}
          scrim="bottom"
          className="absolute inset-0 w-full h-full"
        />

        <div className="relative z-10 p-4 flex items-end justify-between gap-3 w-full">
          <div>
            {typeof itemCount === 'number' && (
              <p className="text-[11px] font-bold text-[#FF7A1A] tabular-nums mb-0.5">
                {itemCount} {itemCount === 1 ? 'صنف' : itemCount <= 10 ? 'أصناف' : 'صنف'}
              </p>
            )}
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-white leading-snug">
              {category.name}
            </h3>
            <p className="text-xs text-[#FFF4E5]/75 line-clamp-1 mt-0.5">
              {category.subtitle}
            </p>
          </div>

          <span className="w-9 h-9 rounded-full bg-[#FF5A00] text-white flex items-center justify-center shrink-0 transition-transform group-hover:-translate-x-1">
            <ArrowLeft className="w-4 h-4" />
          </span>
        </div>
      </motion.button>
    );
  }

  // Standard editorial food-dominant card
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      {...cardInteractiveMotion}
      className={`group relative overflow-hidden editorial-petal bg-[#00281C] text-right aspect-[4/4.4] w-full flex flex-col justify-end shadow-[0_8px_20px_rgba(0,0,0,0.18)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${className}`}
    >
      <ProductImage
        src={category.image}
        alt={category.name}
        visualType={category.visualType}
        scrim="bottom"
        className="absolute inset-0 w-full h-full"
      />

      <div className="relative z-10 p-3.5 sm:p-4 w-full">
        {typeof itemCount === 'number' && (
          <p className="text-[11px] font-bold text-[#FF7A1A] tabular-nums mb-0.5">
            {itemCount} {itemCount === 1 ? 'صنف' : itemCount <= 10 ? 'أصناف' : 'صنف'}
          </p>
        )}
        <h3 className="font-display text-base sm:text-lg font-extrabold text-white leading-snug line-clamp-1">
          {category.name}
        </h3>
      </div>
    </motion.button>
  );
};
