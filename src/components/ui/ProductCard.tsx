import React from 'react';
import { motion } from 'motion/react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { cardInteractiveMotion } from '../../design/motion';
import { MenuItem } from '../../types/menu';
import { Badge } from './Badge';
import { IconButton } from './IconButton';
import { PriceDisplay } from './PriceDisplay';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  item: MenuItem;
  badgeText?: string;
  hideSubCategory?: boolean;
  onOpenDetail: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  className?: string;
}

/**
 * Variant A: Image-led compact horizontal food card with restrained framing.
 */
export const ProductCard: React.FC<ProductCardProps> = ({
  item,
  badgeText,
  hideSubCategory = false,
  onOpenDetail,
  onQuickAdd,
  className = '',
}) => {
  const hasMultipleVariants = item.variants.length > 1;

  const handleAction = () => {
    if (!item.available) return;
    if (hasMultipleVariants) {
      onOpenDetail(item);
    } else {
      onQuickAdd(item);
    }
  };

  return (
    <motion.article
      {...cardInteractiveMotion}
      className={`group editorial-card-frame bg-[#FFFDF9] p-3 shadow-[0_3px_10px_rgba(0,40,28,0.05)] hover:shadow-[0_8px_20px_rgba(0,40,28,0.1)] transition-shadow flex items-stretch gap-3 min-h-[118px] ${
        !item.available ? 'opacity-70' : ''
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => onOpenDetail(item)}
        aria-label={`عرض تفاصيل ${item.name}`}
        className="shrink-0 w-24 sm:w-28 editorial-card-frame overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00]"
      >
        <ProductImage
          src={item.image}
          alt={item.name}
          visualType={item.visualType}
          className="w-full h-full min-h-[96px]"
        />
      </button>

      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="text-right cursor-pointer focus-visible:outline-none"
        >
          <div className="flex items-center gap-2 flex-wrap">
            {!hideSubCategory && (
              <span className="text-[11px] font-bold text-[#FF5A00] truncate">
                {item.subCategory}
              </span>
            )}
            {badgeText && <Badge variant="green">{badgeText}</Badge>}
            {!item.available && <Badge variant="muted">غير متاح</Badge>}
          </div>

          <h3 className="type-product-title text-[#0A261B] line-clamp-1 mt-0.5">
            {item.name}
          </h3>

          {item.description && (
            <p className="type-caption text-[#526A5F] font-normal line-clamp-1 mt-0.5">
              {item.description}
            </p>
          )}
          {!item.description && item.menuNote && (
            <p className="text-[11px] font-medium text-[#B84100] line-clamp-1 mt-0.5">
              {item.menuNote}
            </p>
          )}
        </button>

        <div className="mt-2 pt-2 border-t border-[#003F2D]/8 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <PriceDisplay variants={item.variants} size="sm" />
            {(hasMultipleVariants || item.allowAddons) && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#526A5F] mt-0.5">
                <SlidersHorizontal className="w-2.5 h-2.5 text-[#FF5A00]" />
                <span>{hasMultipleVariants ? 'أحجام متعددة' : 'قابل للتخصيص'}</span>
              </span>
            )}
          </div>

          <IconButton
            variant="orange"
            size="sm"
            onClick={handleAction}
            disabled={!item.available}
            aria-label={`إضافة ${item.name}`}
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
          </IconButton>
        </div>
      </div>
    </motion.article>
  );
};
