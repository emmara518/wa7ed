import React from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { cardInteractiveMotion } from '../../design/motion';
import { MenuItem } from '../../types/menu';
import { Badge } from './Badge';
import { PriceDisplay } from './PriceDisplay';
import { ProductImage } from './ProductImage';

interface FeaturedProductCardProps {
  item: MenuItem;
  badgeText?: string;
  surface?: 'cream' | 'green';
  onOpenDetail: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  className?: string;
}

/**
 * Variant B: Image-led Featured Product Card for highlighted dishes.
 */
export const FeaturedProductCard: React.FC<FeaturedProductCardProps> = ({
  item,
  badgeText,
  surface = 'cream',
  onOpenDetail,
  onQuickAdd,
  className = '',
}) => {
  const isDark = surface === 'green';

  const handleAction = () => {
    if (!item.available) return;
    if (item.variants.length > 1) {
      onOpenDetail(item);
    } else {
      onQuickAdd(item);
    }
  };

  return (
    <motion.article
      {...cardInteractiveMotion}
      className={`group editorial-petal overflow-hidden flex flex-col justify-between transition-shadow ${
        isDark
          ? 'bg-[#003F2D] text-[#FFF4E5] shadow-[0_8px_20px_rgba(0,40,28,0.18)]'
          : 'bg-[#FFFDF9] text-[#0A261B] shadow-[0_6px_16px_rgba(0,40,28,0.08)]'
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => onOpenDetail(item)}
        className="text-right cursor-pointer focus-visible:outline-none"
      >
        <div className="relative h-36 sm:h-40 w-full overflow-hidden">
          <ProductImage
            src={item.image}
            alt={item.name}
            visualType={item.visualType}
            scrim="subtle"
            className="w-full h-full"
          />
          {badgeText && (
            <div className="absolute top-2.5 right-2.5 z-10">
              <Badge variant="orange">{badgeText}</Badge>
            </div>
          )}
        </div>

        <div className="px-3.5 pt-3">
          <span
            className={`text-[11px] font-bold block ${
              isDark ? 'text-[#FF7A1A]' : 'text-[#FF5A00]'
            }`}
          >
            {item.subCategory}
          </span>
          <h3
            className={`type-product-title line-clamp-1 mt-0.5 ${
              isDark ? 'text-white' : 'text-[#0A261B]'
            }`}
          >
            {item.name}
          </h3>
          <p
            className={`type-caption font-normal line-clamp-1 mt-0.5 min-h-[18px] ${
              isDark ? 'text-[#FFF4E5]/70' : 'text-[#526A5F]'
            }`}
          >
            {item.description ?? item.variants.map((v) => v.label).join(' · ')}
          </p>
        </div>
      </button>

      <div
        className={`mt-3 mx-3.5 mb-3.5 pt-2.5 border-t flex items-center justify-between gap-2 ${
          isDark ? 'border-[#FFF4E5]/14' : 'border-[#003F2D]/10'
        }`}
      >
        <PriceDisplay
          variants={item.variants.slice(0, 2)}
          size="sm"
          tone={isDark ? 'light' : 'orange'}
        />

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handleAction}
          disabled={!item.available}
          aria-label={`إضافة ${item.name}`}
          className={`min-h-[36px] px-3 rounded-xl text-xs font-display font-bold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
            isDark
              ? 'bg-[#FF5A00] hover:bg-[#FF7A1A] text-white'
              : 'bg-[#003F2D] hover:bg-[#FF5A00] text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>{item.variants.length > 1 ? 'اختر' : 'أضف'}</span>
        </motion.button>
      </div>
    </motion.article>
  );
};
