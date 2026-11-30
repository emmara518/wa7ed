import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { MOTION_EASE } from '../design/motion';
import { CATEGORY_CUTOUTS } from '../data/categoryCutouts';
import { CategoryId, MenuItem } from '../types/menu';
import { matchesArabicQuery } from '../utils/search';
import {
  CategoryCard,
  EmptyState,
  LogoAccent,
  PaintStroke,
  ProductCard,
} from './ui';
import { formatCategoryCount, formatItemCount } from './ui/CategoryCard';

interface CategoriesScreenProps {
  onSelectCategory: (categoryId: CategoryId) => void;
  onSelectProduct: (item: MenuItem) => void;
  onQuickAdd?: (item: MenuItem) => void;
  onBackHome: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const FEATURED_IDS = new Set<CategoryId>(['shawarma', 'boxes']);

const DESKTOP_QUERY = '(min-width: 1024px)';

const CATEGORY_RIBBONS: Partial<Record<CategoryId, string>> = {
  shawarma: 'مميز',
  boxes: 'للعزومات',
};

const CHECKER_BACKGROUND =
  'conic-gradient(#FF5A00 25%, transparent 0 50%, #FF5A00 0 75%, transparent 0)';

const CheckerAccent: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 18,
}) => (
  <span
    aria-hidden="true"
    className={`pointer-events-none absolute ${className}`}
    style={{
      backgroundImage: CHECKER_BACKGROUND,
      backgroundSize: `${size}px ${size}px`,
      maskImage: 'linear-gradient(135deg, #000 0%, #000 32%, transparent 82%)',
      WebkitMaskImage:
        'linear-gradient(135deg, #000 0%, #000 32%, transparent 82%)',
    }}
  />
);

function formatResultCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return 'لا نتائج';
  if (count === 1) return 'نتيجة واحدة';
  if (count === 2) return 'نتيجتان';
  if (count <= 10) return `${count} نتائج`;
  return `${count} نتيجة`;
}

interface DragState {
  pointerId: number;
  startX: number;
  startScroll: number;
  lastX: number;
  lastTime: number;
  velocity: number;
  moved: boolean;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onBackHome,
  searchQuery,
  onSearchChange,
}) => {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const momentumRef = useRef<number | null>(null);
  const suppressClickUntilRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const { categories, items, brand } = useMenuData();

  const itemCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of items) {
      map[item.categoryId] = (map[item.categoryId] || 0) + 1;
    }
    return map;
  }, [items]);

  const query = searchQuery.trim();
  const isSearching = query.length > 0;

  const searchResults = useMemo(() => {
    if (!query) return [];
    const categoryNames = new Map(
      categories.map((category) => [category.id, category.name])
    );
    return items.filter((item) =>
      matchesArabicQuery(
        [
          item.name,
          item.subCategory,
          item.description ?? '',
          item.menuNote ?? '',
          categoryNames.get(item.categoryId) ?? '',
        ].join(' '),
        query
      )
    );
  }, [query, items, categories]);

  const categoryTotalLabel = formatCategoryCount(categories.length);
  const itemTotalLabel = formatItemCount(items.length);

  const syncProgress = useCallback(() => {
    const rail = railRef.current;
    const bar = progressRef.current;
    if (!rail || !bar) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const ratio =
      max > 0 ? Math.min(1, Math.abs(rail.scrollLeft) / max) : 1;
    bar.style.width = `${Math.max(6, ratio * 100)}%`;
    const atEnd = ratio > 0.985;
    setIsAtEnd((previous) => (previous === atEnd ? previous : atEnd));
  }, []);

  useEffect(() => {
    if (isSearching) return;
    const rail = railRef.current;
    if (!rail) return;
    syncProgress();
    const observer = new ResizeObserver(syncProgress);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [isSearching, syncProgress]);

  useEffect(
    () => () => {
      if (momentumRef.current !== null) {
        cancelAnimationFrame(momentumRef.current);
      }
    },
    []
  );

  const cancelMomentum = () => {
    if (momentumRef.current !== null) {
      cancelAnimationFrame(momentumRef.current);
      momentumRef.current = null;
    }
  };

  const startMomentum = (rail: HTMLDivElement, initialVelocity: number) => {
    if (prefersReducedMotion) return;
    const isRtl = getComputedStyle(rail).direction === 'rtl';
    let velocity = Math.max(-4, Math.min(4, initialVelocity));
    if (Math.abs(velocity) < 0.08) return;

    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      const before = rail.scrollLeft;
      rail.scrollLeft += velocity * dt * (isRtl ? 1 : -1);
      const didMove = rail.scrollLeft !== before;
      velocity *= Math.pow(0.94, dt / 16.7);
      syncProgress();

      if (!didMove || Math.abs(velocity) < 0.02) {
        momentumRef.current = null;
        return;
      }
      momentumRef.current = requestAnimationFrame(step);
    };

    momentumRef.current = requestAnimationFrame(step);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (window.matchMedia(DESKTOP_QUERY).matches) return;
    const rail = railRef.current;
    if (!rail) return;

    cancelMomentum();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: rail.scrollLeft,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (event.pointerType === 'mouse' && event.buttons === 0) {
      dragRef.current = null;
      setIsDragging(false);
      return;
    }

    const dx = event.clientX - state.startX;
    if (!state.moved) {
      if (Math.abs(dx) < 6) return;
      state.moved = true;
      setIsDragging(true);
      try {
        railRef.current?.setPointerCapture(event.pointerId);
      } catch {
        /* pointer may already be gone */
      }
    }

    const rail = railRef.current;
    if (!rail) return;

    const isRtl = getComputedStyle(rail).direction === 'rtl';
    rail.scrollLeft = state.startScroll + (isRtl ? dx : -dx);

    const now = performance.now();
    const dt = now - state.lastTime;
    if (dt > 0 && dt < 120) {
      state.velocity = (event.clientX - state.lastX) / dt;
    } else {
      state.velocity = 0;
    }
    state.lastX = event.clientX;
    state.lastTime = now;
    syncProgress();

    if (event.cancelable) event.preventDefault();
  };

  const finishDrag = (
    event: React.PointerEvent<HTMLDivElement>,
    cancelled: boolean
  ) => {
    const state = dragRef.current;
    if (!state || state.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);

    const rail = railRef.current;
    if (rail?.hasPointerCapture(event.pointerId)) {
      rail.releasePointerCapture(event.pointerId);
    }

    if (!state.moved) return;

    suppressClickUntilRef.current = performance.now() + 300;

    if (cancelled || !rail) return;
    if (performance.now() - state.lastTime > 100) return;
    startMomentum(rail, state.velocity);
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (performance.now() < suppressClickUntilRef.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const handleRailKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (window.matchMedia(DESKTOP_QUERY).matches) return;
    const rail = railRef.current;
    if (!rail) return;
    event.preventDefault();
    const step = Math.max(220, Math.round(rail.clientWidth * 0.55));
    rail.scrollBy({
      left: event.key === 'ArrowLeft' ? -step : step,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const clearSearch = () => {
    onSearchChange('');
    searchInputRef.current?.focus();
  };

  return (
    <div
      dir="rtl"
      className="relative min-h-screen overflow-x-clip bg-[#003326] pb-28 text-[#FFF4E5]"
      style={{
        backgroundImage:
          'radial-gradient(900px 560px at 10% -8%, rgba(255, 90, 0, 0.12) 0%, rgba(255, 90, 0, 0) 62%), radial-gradient(820px 620px at 96% 10%, rgba(0, 84, 59, 0.48) 0%, rgba(0, 51, 38, 0) 68%), radial-gradient(760px 540px at 50% 102%, rgba(0, 84, 59, 0.26) 0%, rgba(0, 51, 38, 0) 72%)',
      }}
    >
      <header
        className={`relative overflow-hidden border-b border-[#FFF4E5]/8 bg-[#002D20] shadow-[0_18px_40px_rgba(0,15,10,0.24)] ${
          isSearching ? 'pb-1' : 'pb-6 sm:pb-7'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(760px 360px at 50% -20%, rgba(0, 84, 59, 0.55) 0%, rgba(0, 45, 32, 0) 70%)',
        }}
      >
        {!isSearching && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[-8%] top-12 h-56 w-56 rounded-full bg-[#FF5A00]/10 blur-3xl"
            />
            <CheckerAccent className="-left-10 top-28 h-40 w-24 rotate-6 opacity-30 sm:top-24 sm:h-52 sm:w-32" />
            <CheckerAccent
              className="-right-8 top-52 h-24 w-20 -rotate-12 opacity-20 sm:top-60 sm:h-32 sm:w-24"
              size={22}
            />
          </>
        )}

        <div className="relative z-10 mx-auto max-w-6xl px-4">
          <div className="relative flex items-center justify-between gap-2 pt-4 sm:pt-5">
            <button
              type="button"
              onClick={onBackHome}
              aria-label="العودة إلى الصفحة الرئيسية"
              className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#FFF4E5]/20 bg-[#FFF4E5]/8 pl-3 pr-1.5 text-[#FFF4E5] transition-colors duration-200 hover:bg-[#FFF4E5]/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#002D20]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF4E5]/12 transition-colors duration-200 group-hover:bg-[#D04200]">
                <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="text-[11px] font-extrabold sm:text-xs">
                الرئيسية
              </span>
            </button>

            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <LogoAccent className="h-9 w-auto sm:h-11" />
            </div>

            <span className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#FF7A1A]/25 bg-[#FF5A00]/10 px-2.5 text-[10px] font-extrabold text-[#FFB27A] tabular-nums sm:px-3 sm:text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF7A1A]" />
              {categoryTotalLabel}
            </span>
          </div>

          {isSearching ? (
            <h1 className="sr-only">نتائج البحث في أقسام المنيو</h1>
          ) : (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: MOTION_EASE }}
              className="relative mx-auto mt-7 flex max-w-3xl flex-col items-center text-center sm:mt-8"
            >
              <p className="text-[10px] font-extrabold text-[#FFB27A] sm:text-[11px]">
                منيو واحد شاورما
              </p>

              <div className="relative mt-3 inline-flex items-center justify-center px-6 py-2 sm:px-11 sm:py-2.5">
                <PaintStroke
                  fill="#FF5A00"
                  className="absolute inset-0 h-full w-full -rotate-[1.6deg] scale-x-[1.04] opacity-95"
                />
                <PaintStroke
                  fill="#D04200"
                  className="absolute inset-0 h-full w-full rotate-[0.7deg]"
                />
                <h1 className="relative z-10 whitespace-nowrap font-hero text-[clamp(2.1rem,10vw,4.4rem)] font-extrabold leading-[1.08] text-[#FFF4E5] drop-shadow-[0_3px_0_rgba(0,45,32,0.28)]">
                  أقسام المنيو
                </h1>
              </div>

              <p className="mt-3 max-w-md text-[13px] font-medium leading-relaxed text-[#FFF4E5]/75 sm:text-sm">
                اختار ركنك المفضل… وابدأ الطلب
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex min-h-[32px] items-center rounded-full border border-[#FFF4E5]/12 bg-[#FFF4E5]/8 px-3 text-[10px] font-bold text-[#FFF4E5]/80 backdrop-blur-sm tabular-nums sm:text-[11px]">
                  {categoryTotalLabel}
                </span>
                <span className="inline-flex min-h-[32px] items-center rounded-full border border-[#FFF4E5]/12 bg-[#FFF4E5]/8 px-3 text-[10px] font-bold text-[#FFF4E5]/80 backdrop-blur-sm tabular-nums sm:text-[11px]">
                  {itemTotalLabel}
                </span>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4">
        <div
          className={`sticky top-0 z-40 -mx-4 px-4 pb-3 ${
            isSearching ? 'pt-2' : 'pt-3 sm:pt-4'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#003326] via-[#003326]/94 to-[#003326]/0"
          />
          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="relative mx-auto max-w-2xl"
          >
            <label htmlFor="menu-search" className="sr-only">
              ابحث في المنيو
            </label>
            <div className="relative flex items-center rounded-2xl bg-[#FFFDF9] shadow-[0_18px_45px_rgba(0,15,10,0.38)] ring-1 ring-[#FFF4E5]/25 transition-shadow duration-200 focus-within:shadow-[0_22px_55px_rgba(0,15,10,0.48)] focus-within:ring-2 focus-within:ring-[#FF7A1A]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#003F2D] text-[#FFF4E5]"
              >
                <Search className="h-4 w-4" strokeWidth={2.4} />
              </span>

              <input
                ref={searchInputRef}
                id="menu-search"
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                spellCheck={false}
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && query) clearSearch();
                }}
                placeholder="ابحث عن شاورما، كريب، بيتزا، فتة..."
                aria-label="ابحث في المنيو"
                aria-controls={isSearching ? 'menu-search-results' : 'categories-grid'}
                className="h-[52px] w-full rounded-2xl bg-transparent pl-12 pr-14 text-base font-semibold text-[#0A261B] outline-none placeholder:font-medium placeholder:text-[#526A5F] sm:h-14 [&::-webkit-search-cancel-button]:appearance-none"
              />

              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="مسح البحث"
                  className="absolute left-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-xl text-[#526A5F] transition-colors duration-200 hover:bg-[#003F2D]/6 hover:text-[#B84100] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
                >
                  <X className="h-5 w-5" strokeWidth={2.3} />
                </button>
              )}
            </div>
          </form>
        </div>

        {isSearching ? (
          <motion.section
            key="search-results"
            id="menu-search-results"
            aria-labelledby="search-results-heading"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: MOTION_EASE }}
            className="mt-2 sm:mt-3"
          >
            <div className="overflow-hidden rounded-[28px] bg-[#FFF4E5] p-3 shadow-[0_24px_60px_rgba(0,15,10,0.32)] sm:p-5">
              <header className="flex flex-wrap items-center justify-between gap-3 px-1 pb-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold text-[#B84100]">
                    بحث مباشر
                  </p>
                  <h2
                    id="search-results-heading"
                    className="mt-0.5 truncate font-hero text-xl font-extrabold leading-[1.15] text-[#003F2D] sm:text-2xl"
                  >
                    نتائج «{query}»
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex min-h-[32px] items-center rounded-full bg-[#003F2D] px-3 text-[10px] font-extrabold text-[#FFF4E5] tabular-nums sm:text-[11px]"
                  >
                    {formatResultCount(searchResults.length)}
                  </span>
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold text-[#B84100] transition-colors duration-200 hover:bg-[#D04200]/8 hover:text-[#8F3200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
                  >
                    <X className="h-4 w-4" strokeWidth={2.4} />
                    مسح البحث
                  </button>
                </div>
              </header>

              {searchResults.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {searchResults.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      onOpenDetail={onSelectProduct}
                      onQuickAdd={onQuickAdd ?? onSelectProduct}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Search className="h-6 w-6" />}
                  eyebrow="بحث بدون نتائج"
                  title="مفيش نتائج مطابقة"
                  description={`جرّب كلمة تانية غير «${query}» — مثلاً شاورما، فتة، كريب، بيتزا أو ماريا.`}
                  primaryActionLabel="مسح البحث"
                  onPrimaryAction={clearSearch}
                  className="my-2 ring-1 ring-[#003F2D]/10"
                />
              )}
            </div>
          </motion.section>
        ) : (
          <section
            aria-labelledby="all-categories-heading"
            className="relative mt-2 rounded-[30px] bg-[#004A36] p-3 shadow-[0_24px_60px_rgba(0,15,10,0.26)] ring-1 ring-[#FFF4E5]/12 sm:mt-3 sm:p-5"
            style={{
              backgroundImage:
                'radial-gradient(125% 100% at 100% 0%, #005440 0%, #004A36 50%, #004330 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-5 z-0 hidden h-24 w-44 overflow-hidden opacity-[0.08] lg:block"
            >
              <LogoAccent className="h-full w-full object-contain" />
            </div>

            <div className="relative z-10 flex items-end justify-between gap-3 px-1 pb-3 sm:pb-4">
              <div>
                <p className="text-[10px] font-extrabold text-[#FFB27A] sm:text-[11px]">
                  المنيو كامل
                </p>
                <h2
                  id="all-categories-heading"
                  className="mt-0.5 whitespace-nowrap font-hero text-2xl font-extrabold leading-[1.1] text-[#FFF4E5] sm:text-3xl"
                >
                  كل الأقسام
                </h2>
              </div>

              <span className="mb-1 inline-flex min-h-[30px] shrink-0 items-center rounded-full border border-[#FFF4E5]/12 bg-[#002D20]/45 px-2.5 text-[10px] font-bold text-[#FFF4E5]/90 tabular-nums backdrop-blur-sm sm:px-3 sm:text-[11px]">
                {categoryTotalLabel}
              </span>
            </div>

            <div className="relative z-10 mb-2 flex items-center gap-3 px-1 lg:hidden">
              <span
                id="category-drag-hint"
                className="shrink-0 text-[10px] font-bold text-[#FFF4E5]/80"
              >
                {isAtEnd
                  ? 'وصلت لآخر الأقسام'
                  : 'اسحب لاستكشاف باقي الأقسام'}
              </span>
              <span
                aria-hidden="true"
                className="relative h-1 flex-1 overflow-hidden rounded-full bg-[#002D20]/55"
              >
                <span
                  ref={progressRef}
                  className="absolute inset-y-0 right-0 rounded-full bg-[#FF7A1A] transition-[width] duration-150 ease-out"
                  style={{ width: '6%' }}
                />
              </span>
            </div>

            <div className="relative z-10">
              <div
                ref={railRef}
                id="categories-grid"
                role="region"
                aria-label="أقسام المنيو"
                tabIndex={0}
                onScroll={syncProgress}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => finishDrag(event, false)}
                onPointerCancel={(event) => finishDrag(event, true)}
                onKeyDown={handleRailKeyDown}
                onClickCapture={handleClickCapture}
                onDragStart={(event) => event.preventDefault()}
                className={`no-scrollbar relative grid touch-pan-y select-none grid-flow-col grid-rows-2 gap-3 overflow-x-auto overscroll-x-contain py-1.5 pr-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#004A36] sm:gap-4 [--cat-cols:2] [--cat-gap:0.75rem] sm:[--cat-cols:3] sm:[--cat-gap:1rem] lg:grid-flow-row lg:grid-cols-4 lg:grid-rows-none lg:cursor-default lg:overflow-visible lg:p-0 ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{
                  gridAutoColumns:
                    'calc((100% - (var(--cat-cols) - 1) * var(--cat-gap)) / var(--cat-cols))',
                }}
              >
                {categories.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 18 }
                    }
                    whileInView={
                      prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(index, 7) * 0.035,
                      ease: MOTION_EASE,
                    }}
                    className={`h-full ${
                      category.id === 'drinks'
                        ? 'lg:col-span-2 lg:col-start-2'
                        : ''
                    }`}
                  >
                    <CategoryCard
                      category={category}
                      itemCount={itemCounts[category.id] || 0}
                      cutoutSrc={CATEGORY_CUTOUTS[category.id]}
                      featured={FEATURED_IDS.has(category.id)}
                      ribbon={CATEGORY_RIBBONS[category.id]}
                      onSelect={() => onSelectCategory(category.id)}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        <footer className="mx-auto mt-8 max-w-6xl">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#FFF4E5]/15 to-transparent" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#FF5A00]/70" />
            <span className="whitespace-nowrap text-[10px] font-bold text-[#FFF4E5]/70 sm:text-[11px]">
              واحد شاورما · الطعم الأصلي
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#FF5A00]/70" />
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#FFF4E5]/15 to-transparent" />
          </div>
        </footer>
      </main>
    </div>
  );
};
