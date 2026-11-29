import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { cardInteractiveMotion } from '../../design/motion';
import { CategoryInfo } from '../../types/menu';
import { Badge } from './Badge';
import { ProductImage } from './ProductImage';

interface FeaturedCategoryCardProps {
  category: CategoryInfo;
  itemCount: number;
  badgeLabel?: string;
  cutoutSrc?: string;
  onSelect: () => void;
  className?: string;
}

export const FeaturedCategoryCard: React.FC<FeaturedCategoryCardProps> = ({
  category,
  itemCount,
  badgeLabel,
  cutoutSrc,
  onSelect,
  className = '',
}) => {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      {...cardInteractiveMotion}
      className={`group relative overflow-visible editorial-petal bg-[#FFFDF9] text-[#0A261B] grid grid-cols-12 items-stretch text-right shadow-[0_10px_24px_rgba(0,28,19,0.16)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] min-h-[168px] sm:min-h-[192px] ${className}`}
    >
      <div className="col-span-7 p-4 sm:p-6 flex flex-col justify-between">
        <div>
          <Badge variant="green" className="tabular-nums">
            {badgeLabel ?? `${itemCount} أصناف`}
          </Badge>
          <h3 className="type-h2 text-[#003F2D] mt-3 leading-snug">
            {category.name}
          </h3>
          <p className="type-caption text-[#526A5F] mt-1 line-clamp-2">
            {category.subtitle}
          </p>
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-bold text-[#FF5A00]">
          <span>افتح القسم</span>
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </div>

      {cutoutSrc ? (
        <div className="col-span-5 relative bg-[#003F2D] editorial-petal overflow-visible flex items-center justify-center">
          <img
            src={cutoutSrc}
            alt={category.name}
            className="w-36 sm:w-44 h-auto -mt-5 -mb-3 object-contain drop-shadow-[0_16px_24px_rgba(0,0,0,0.48)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2 pointer-events-none"
          />
        </div>
      ) : (
        <div className="col-span-5 relative overflow-hidden editorial-petal">
          <ProductImage
            src={category.image}
            alt={category.name}
            visualType={category.visualType}
            scrim="subtle"
            className="w-full h-full min-h-[168px]"
          />
        </div>
      )}
    </motion.button>
  );
};
