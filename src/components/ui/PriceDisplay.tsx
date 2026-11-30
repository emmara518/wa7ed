import React from 'react';
import { PriceVariant } from '../../types/menu';

interface PriceDisplayProps {
  variants?: PriceVariant[];
  price?: number;
  oldPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'orange' | 'light' | 'dark';
  className?: string;
}

export const PriceDisplay: React.FC<PriceDisplayProps> = ({
  variants,
  price,
  oldPrice,
  size = 'md',
  tone = 'orange',
  className = '',
}) => {
  const sizeClass =
    size === 'lg'
      ? 'text-[22px] sm:text-[24px]'
      : size === 'sm'
      ? 'text-[16px]'
      : 'text-[18px] sm:text-[20px]';

  const colorClass =
    tone === 'light'
      ? 'text-[#FFF4E5]'
      : tone === 'dark'
      ? 'text-[#003F2D]'
      : 'text-[#B84100]';

  const labelTone = tone === 'light' ? 'text-[#FFF4E5]/70' : 'text-[#526A5F]';

  if (variants && variants.length > 0) {
    return (
      <div className={`flex flex-wrap items-baseline gap-x-3 gap-y-0.5 tabular-nums ${className}`}>
        {variants.map((variant) => (
          <div key={variant.id} className="inline-flex items-baseline gap-1">
            {variants.length > 1 && (
              <span className={`text-[11px] font-semibold ${labelTone}`}>
                {variant.label}
              </span>
            )}
            <span className={`type-price leading-none ${sizeClass} ${colorClass}`}>
              {variant.price}
              <span className="text-[0.72em] font-bold mr-0.5">ج</span>
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-baseline gap-2 tabular-nums ${className}`}>
      <span className={`type-price leading-none ${sizeClass} ${colorClass}`}>
        {price}
        <span className="text-[0.72em] font-bold mr-0.5">ج</span>
      </span>
      {typeof oldPrice === 'number' && oldPrice > (price ?? 0) && (
        <span className={`text-xs font-semibold line-through ${labelTone}`}>
          {oldPrice} ج
        </span>
      )}
    </div>
  );
};
