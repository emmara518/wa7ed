import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Flame } from 'lucide-react';
import { CategoryInfo } from '../../types/menu';
import { formatItemCount } from './CategoryCard';

interface FeaturedCategoryCardProps {
  category: CategoryInfo;
  itemCount: number;
  cutoutSrc?: string;
  eyebrow?: string;
  onSelect: () => void;
  className?: string;
}

/**
 * Wide editorial category card. On phones it keeps the same silhouette as the
 * standard cards; from `lg` it spans two grid columns and gains a copy panel.
 */
export const FeaturedCategoryCard: React.FC<FeaturedCategoryCardProps> = ({
  category,
  itemCount,
  cutoutSrc,
  eyebrow = 'الأكثر طلباً',
  onSelect,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [cutoutFailed, setCutoutFailed] = useState(false);
  const visibleCutout = cutoutSrc && !cutoutFailed ? cutoutSrc : undefined;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      aria-label={`فتح ${category.name} — ${formatItemCount(itemCount)}`}
      className={`group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[24px] bg-[#FFFDF9] text-right shadow-[0_18px_40px_rgba(0,20,13,0.34)] ring-1 ring-[#FFF4E5]/15 transition-shadow duration-300 hover:shadow-[0_28px_54px_rgba(0,20,13,0.46)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#002D20] lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:rounded-[28px] ${className}`}
    >
      <div
        className="relative h-[148px] w-full overflow-hidden sm:h-[176px] lg:col-start-1 lg:h-[226px]"
        style={{
          background:
            'radial-gradient(125% 115% at 48% 6%, #FFFDF9 0%, #FFFAF3 48%, #F1DFC8 100%)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-10 w-14 opacity-[0.18]"
          style={{
            backgroundImage:
              'conic-gradient(#FF5A00 25%, transparent 0 50%, #FF5A00 0 75%, transparent 0)',
            backgroundSize: '12px 12px',
            maskImage: 'linear-gradient(45deg, #000 15%, transparent 85%)',
            WebkitMaskImage: 'linear-gradient(45deg, #000 15%, transparent 85%)',
          }}
        />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[44%] h-[70%] w-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#003F2D]/8"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[16%] bottom-3.5 h-4 rounded-[50%] bg-[#003F2D]/20 blur-[8px]"
        />

        <span className="absolute right-3 top-3 z-20 inline-flex min-h-[26px] max-w-[44%] items-center rounded-full bg-[#003F2D] px-2.5 py-1 text-[10px] font-bold leading-none text-[#FFF4E5] shadow-[0_4px_10px_rgba(0,20,13,0.18)] tabular-nums lg:max-w-none">
          <span className="truncate">{formatItemCount(itemCount)}</span>
        </span>

        <span className="absolute left-3 top-3 z-20 inline-flex min-h-[26px] max-w-[46%] items-center gap-1 rounded-full bg-[#FFF4E5]/92 px-2.5 py-1 text-[9.5px] font-extrabold leading-none text-[#B84100] shadow-[0_4px_12px_rgba(0,20,13,0.12)] ring-1 ring-[#D04200]/20 backdrop-blur-sm lg:hidden">
          <Flame className="h-3 w-3 shrink-0" strokeWidth={2.5} />
          <span className="truncate">{eyebrow}</span>
        </span>

        {visibleCutout ? (
          <img
            src={visibleCutout}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setCutoutFailed(true)}
            className="pointer-events-none absolute inset-0 z-10 m-auto max-h-[86%] max-w-[84%] object-contain drop-shadow-[0_18px_20px_rgba(0,45,32,0.24)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05] group-hover:-rotate-1 motion-reduce:transform-none"
          />
        ) : category.image ? (
          <div className="absolute inset-3 z-10 overflow-hidden rounded-[18px]">
            <img
              src={category.image}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#002D20]/35 to-transparent" />
          </div>
        ) : null}
      </div>

      {/* Copy panel — appears only when the card spans two columns */}
      <div className="hidden flex-col justify-between px-5 py-5 lg:col-start-2 lg:flex lg:min-h-[226px] lg:border-r lg:border-[#003F2D]/10">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#B84100]">
            <Flame className="h-3.5 w-3.5" strokeWidth={2.5} />
            {eyebrow}
          </p>
          <p className="mt-3 font-display text-[15px] font-bold leading-relaxed text-[#0A261B]">
            {category.subtitle}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="inline-flex min-h-[28px] items-center rounded-full bg-[#003F2D] px-2.5 py-1 text-[10px] font-bold leading-none text-[#FFF4E5] tabular-nums">
            {formatItemCount(itemCount)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B84100]">
            افتح الركن
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
        </div>
      </div>

      {/* Inset label bar */}
      <div className="relative mx-2 mb-2 flex min-h-[48px] items-center justify-between gap-2 rounded-[14px] bg-[#D04200] px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] lg:col-span-2 lg:min-h-[54px] lg:px-4">
        <span className="min-w-0 flex-1 truncate font-hero text-[14px] font-extrabold leading-tight text-white sm:text-[16px] lg:text-[18px]">
          {category.name}
        </span>
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF4E5] text-[#003F2D] shadow-sm transition-colors duration-300 group-hover:bg-[#FF7A1A] lg:h-8 lg:w-8"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 lg:h-4 lg:w-4" strokeWidth={2.6} />
        </span>
      </div>
    </motion.button>
  );
};
