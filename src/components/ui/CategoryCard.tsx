import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, CupSoda } from 'lucide-react';
import { CategoryId, CategoryInfo } from '../../types/menu';

interface CategoryCardProps {
  category: CategoryInfo;
  itemCount?: number;
  cutoutSrc?: string;
  featured?: boolean;
  ribbon?: string;
  onSelect: () => void;
  className?: string;
}

/**
 * Short, deliberate card labels. The full category name is always used for the
 * accessible name, but the inset label stays on one line at every breakpoint.
 */
const CARD_LABELS: Partial<Record<CategoryId, string>> = {
  shawarma: 'الشاورما',
  meat_shawarma: 'شاورما لحم',
  western_sandwiches: 'الساندوتشات',
  crepe: 'الكريب',
  pizza: 'البيتزا',
  meals: 'الوجبات',
  boxes: 'البوكسات',
  maria: 'الماريا',
  fatteh: 'الفتات',
  nigrisko: 'النجرسكو',
  weights: 'الأوزان',
  appetizers: 'المقبلات',
  drinks: 'المشروبات',
};

/** Arabic-aware item count label shared by the cards and the screen. */
export function formatItemCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'لا أصناف';
  if (count === 1) return 'صنف واحد';
  if (count === 2) return 'صنفان';
  if (count <= 10) return `${count} أصناف`;
  return `${count} صنفاً`;
}

export function formatCategoryCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'لا أقسام';
  if (count === 1) return 'قسم واحد';
  if (count === 2) return 'قسمان';
  if (count <= 10) return `${count} أقسام`;
  return `${count} قسماً`;
}

/**
 * Brand illustration used for the drinks corner. There is no priced drinks
 * photograph in the printed menu, so the cup is deliberately a vector brand
 * object rather than a fake product shot.
 */
export const DrinksArtwork: React.FC = () => (
  <div aria-hidden="true" className="relative flex h-full w-full items-end justify-center pb-3">
    <div className="absolute left-1/2 top-[46%] h-[76%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#003F2D]/7" />
    <div className="absolute left-1/2 top-[45%] h-[64%] w-[64%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#D04200]/35" />

    <div className="relative h-[86%] w-[50%] -rotate-[7deg] drop-shadow-[0_16px_18px_rgba(0,45,32,0.30)]">
      {/* straw */}
      <div className="absolute -top-[12%] right-[27%] z-0 h-[40%] w-[9%] rotate-[13deg] rounded-full bg-gradient-to-b from-[#FF7A1A] to-[#D04200]">
        <div className="absolute inset-y-0 left-[32%] w-[28%] rounded-full bg-[#FFF4E5]/75" />
      </div>

      {/* lid */}
      <div className="absolute inset-x-0 top-[10%] z-20 h-[12%] rounded-full bg-[#003F2D] shadow-[0_3px_0_rgba(0,45,32,0.18)]" />
      <div className="absolute inset-x-[7%] top-[8%] z-10 h-[10%] rounded-full bg-[#0A5A40]" />

      {/* cup body */}
      <div
        className="absolute inset-x-0 bottom-0 top-[18%] overflow-hidden"
        style={{ clipPath: 'polygon(6% 0, 94% 0, 84% 100%, 16% 100%)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#D9BE9E] via-[#FFFDF9] to-[#D9BE9E]" />
        <div className="absolute inset-x-0 top-[34%] flex h-[25%] items-center justify-center bg-[#D04200]">
          <span className="font-hero text-[8px] font-extrabold leading-none text-white">
            WA7ED
          </span>
        </div>
        <div className="absolute left-[14%] top-[69%] h-[7%] w-[8%] rounded-full bg-white/75" />
        <div className="absolute right-[22%] top-[80%] h-[4%] w-[5%] rounded-full bg-white/65" />
        <div className="absolute inset-y-0 left-[18%] w-[6%] bg-white/30" />
      </div>
    </div>

    <span className="absolute left-[13%] top-[24%] h-1.5 w-1.5 rounded-full bg-[#FF7A1A]/50" />
    <span className="absolute right-[12%] top-[37%] h-2 w-2 rounded-full bg-[#D04200]/30" />
    <span className="absolute bottom-[18%] left-[7%] h-1 w-1 rounded-full bg-[#FF7A1A]/60" />
  </div>
);

const CHECKER_STYLE: React.CSSProperties = {
  backgroundImage:
    'conic-gradient(#FF5A00 25%, transparent 0 50%, #FF5A00 0 75%, transparent 0)',
  backgroundSize: '11px 11px',
};

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  itemCount,
  cutoutSrc,
  featured = false,
  ribbon,
  onSelect,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [cutoutFailed, setCutoutFailed] = useState(false);

  const isDrinks = category.visualType === 'drinks' || category.id === 'drinks';
  const visibleCutout = cutoutSrc && !cutoutFailed ? cutoutSrc : undefined;
  const count = itemCount ?? 0;
  const countLabel = isDrinks ? 'اسأل عن المتاح' : formatItemCount(count);
  const displayLabel = CARD_LABELS[category.id] ?? category.name;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      aria-label={`فتح ${category.name} — ${countLabel}`}
      className={`group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-[24px] bg-[#FFFDF9] text-right shadow-[0_16px_36px_rgba(0,20,13,0.34)] ring-1 ring-[#FFF4E5]/20 transition-shadow duration-300 hover:shadow-[0_26px_50px_rgba(0,20,13,0.46)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#004A36] ${className}`}
    >
      {featured && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-30 h-[3px] bg-gradient-to-l from-[#FF5A00] via-[#FF7A1A] to-[#D04200]"
        />
      )}

      <div
        className="relative h-[148px] w-full overflow-hidden sm:h-[170px] lg:h-[188px]"
        style={{
          background:
            'radial-gradient(125% 105% at 50% 4%, #FFFDF9 0%, #FFFAF3 50%, #F1E0C9 100%)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/80"
        />

        {/* soft brand checker, bottom-left */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-10 w-14 opacity-[0.15]"
          style={{
            ...CHECKER_STYLE,
            maskImage: 'linear-gradient(45deg, #000 18%, transparent 84%)',
            WebkitMaskImage: 'linear-gradient(45deg, #000 18%, transparent 84%)',
          }}
        />

        {/* warm studio glow + plate ring */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[45%] h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF7A1A]/7 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[47%] h-[63%] w-[63%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#003F2D]/8"
        />

        {/* contact shadow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[15%] bottom-2.5 h-4 rounded-[50%] bg-[#003F2D]/18 blur-[8px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[28%] bottom-3 h-1.5 rounded-[50%] bg-[#003F2D]/22 blur-[4px]"
        />

        <span
          className={`absolute right-2 top-2 z-20 inline-flex min-h-[26px] items-center gap-1 rounded-full px-2 py-1 text-[9.5px] font-bold leading-none shadow-[0_4px_10px_rgba(0,20,13,0.18)] ${
            isDrinks
              ? 'max-w-[82%] bg-[#D04200] text-white'
              : 'max-w-[43%] bg-[#003F2D] text-[#FFF4E5]'
          }`}
        >
          <span className="h-1 w-1 shrink-0 rounded-full bg-[#FF7A1A]" />
          <span className="truncate tabular-nums">{countLabel}</span>
        </span>

        {ribbon && (
          <span className="absolute left-2 top-2 z-20 inline-flex min-h-[26px] max-w-[47%] items-center rounded-full bg-[#FFF4E5]/94 px-2 py-1 text-[9px] font-extrabold leading-none text-[#B84100] shadow-[0_4px_12px_rgba(0,20,13,0.12)] ring-1 ring-[#D04200]/25 backdrop-blur-sm">
            <span className="truncate">{ribbon}</span>
          </span>
        )}

        {isDrinks ? (
          <DrinksArtwork />
        ) : visibleCutout ? (
          <img
            src={visibleCutout}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setCutoutFailed(true)}
            className="pointer-events-none absolute inset-0 z-10 m-auto max-h-[86%] max-w-[90%] object-contain drop-shadow-[0_16px_18px_rgba(0,45,32,0.26)] transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.08] group-hover:-rotate-[1.5deg] motion-reduce:transform-none"
          />
        ) : category.image ? (
          <div className="absolute inset-2.5 z-10 overflow-hidden rounded-[16px]">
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
        ) : (
          <span className="absolute inset-0 z-10 flex items-center justify-center text-[#003F2D]">
            <CupSoda className="h-10 w-10 opacity-50" strokeWidth={1.5} />
          </span>
        )}
      </div>

      {/* Inset label bar, like the reference cards */}
      <div
        className={`relative mx-2 mb-2 flex min-h-[52px] items-center justify-between gap-1.5 rounded-[14px] px-2.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.13)] sm:px-3 ${
          featured ? 'bg-[#D04200]' : 'bg-[#003F2D]'
        }`}
      >
        <span
          className={`min-w-0 flex-1 truncate font-hero text-[14px] font-extrabold leading-[1.15] sm:text-[15.5px] lg:text-[16px] ${
            featured ? 'text-white' : 'text-[#FFF4E5]'
          }`}
        >
          {displayLabel}
        </span>
        <ArrowLeft
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-1 ${
            featured
              ? 'text-white/80 group-hover:text-white'
              : 'text-[#FFF4E5]/75 group-hover:text-[#FFF4E5]'
          }`}
          strokeWidth={2.4}
        />
      </div>
    </motion.button>
  );
};
