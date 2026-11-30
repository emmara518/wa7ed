import React, { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, CupSoda } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { CATEGORY_CUTOUTS } from '../data/categoryCutouts';
import { MOTION_EASE, sectionRevealProps } from '../design/motion';
import { DrinksArtwork } from './ui/CategoryCard';
import { CategoryId, CategoryInfo, MenuItem } from '../types/menu';
import { HeroSection } from './HeroSection';
import {
  CarouselDots,
  PaintStroke,
  PrimaryButton,
} from './ui';

interface HomeScreenProps {
  onBrowseMenu: () => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onQuickAdd: (item: MenuItem) => void;
  onOpenCart: () => void;
  onOpenOffers: () => void;
  onOpenInfo: () => void;
  cartCount: number;
}

/** Curated order that matches the editorial home carousel. */
const HOME_CATEGORY_ORDER: CategoryId[] = [
  'shawarma',
  'pizza',
  'weights',
  'appetizers',
  'drinks',
  'meat_shawarma',
  'western_sandwiches',
  'crepe',
  'boxes',
  'meals',
  'maria',
  'fatteh',
  'nigrisko',
];

const HOME_CATEGORY_LABELS: Partial<Record<CategoryId, string>> = {
  appetizers: 'المقبلات',
};

const CATEGORY_DOTS = 3;

const categoryContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.055, delayChildren: 0.05 },
  },
};

const categoryCardVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: MOTION_EASE },
  },
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onBrowseMenu,
  onSelectCategory,
  onQuickAdd,
  onOpenCart,
  onOpenOffers,
  onOpenInfo,
  cartCount,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { categories, items, offers } = useMenuData();
  const categoryRailRef = useRef<HTMLDivElement | null>(null);
  const offerRailRef = useRef<HTMLDivElement | null>(null);
  const [categoryPage, setCategoryPage] = useState(0);
  const [offerIndex, setOfferIndex] = useState(0);

  const orderedCategories = useMemo(() => {
    const byId = new Map(categories.map((category) => [category.id, category]));
    const preferred = HOME_CATEGORY_ORDER.map((id) => byId.get(id)).filter(
      (category): category is CategoryInfo => Boolean(category)
    );
    const preferredIds = new Set(preferred.map((category) => category.id));
    return [
      ...preferred,
      ...categories.filter((category) => !preferredIds.has(category.id)),
    ];
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<CategoryId, number>> = {};
    for (const item of items) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const featuredOffers = useMemo(() => {
    const boxes = offers.filter((offer) => !offer.id.startsWith('offer-torta-'));
    const sorted = [...boxes].sort((a, b) => {
      if (a.id === 'offer-habayeb') return -1;
      if (b.id === 'offer-habayeb') return 1;
      return 0;
    });
    return sorted.slice(0, 3);
  }, [offers]);

  const handleCategoryScroll = () => {
    const rail = categoryRailRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const progress = max > 0 ? Math.min(1, Math.abs(rail.scrollLeft) / max) : 0;
    setCategoryPage(Math.round(progress * (CATEGORY_DOTS - 1)));
  };

  const scrollToCategoryPage = (index: number) => {
    const rail = categoryRailRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const progress = CATEGORY_DOTS > 1 ? index / (CATEGORY_DOTS - 1) : 0;
    rail.scrollTo({
      left: -max * progress,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleOfferScroll = () => {
    const rail = offerRailRef.current;
    if (!rail) return;
    const index = Math.round(Math.abs(rail.scrollLeft) / Math.max(1, rail.clientWidth));
    setOfferIndex(Math.min(featuredOffers.length - 1, index));
  };

  const scrollToOffer = (index: number) => {
    const rail = offerRailRef.current;
    if (!rail) return;
    rail.scrollTo({
      left: -index * rail.clientWidth,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-[#FFF4E5] text-[#0A261B] pb-28 overflow-x-clip">
      <HeroSection
        cartCount={cartCount}
        onBrowseMenu={onBrowseMenu}
        onOpenOffers={onOpenOffers}
        onOpenCart={onOpenCart}
        onOpenInfo={onOpenInfo}
      />

      <main className="max-w-6xl mx-auto px-4 pt-7 sm:pt-10 space-y-9">
        {/* Editorial category carousel */}
        <section id="kitchen-picks" aria-label="مختارات من المطبخ">
          <div className="flex items-end justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h2 className="font-hero text-[#003F2D] text-[clamp(1.6rem,4.4vw,2.5rem)] leading-[1.1]">
                مختارات من المطبخ
              </h2>
              <svg
                aria-hidden="true"
                viewBox="0 0 200 16"
                className="w-40 sm:w-48 h-3.5 mt-0.5 text-[#D04200]"
                fill="none"
              >
                <path
                  d="M4 9.5C56 2.5 138 1.5 196 6.5"
                  stroke="currentColor"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <button
              type="button"
              onClick={onBrowseMenu}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs sm:text-sm font-bold text-[#B84100] hover:text-[#8F3200] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>كافة الأقسام ({categories.length})</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          <motion.div
            ref={categoryRailRef}
            onScroll={handleCategoryScroll}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={{ once: true, amount: 0.15 }}
            variants={categoryContainerVariants}
            className="flex items-end gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1 -mx-4 px-4 touch-pan-x"
          >
            {orderedCategories.map((category, index) => {
              const isActive = index === 0;
              const label = HOME_CATEGORY_LABELS[category.id] ?? category.name;
              const cutout = CATEGORY_CUTOUTS[category.id];
              const count = categoryCounts[category.id] ?? 0;

              return (
                <motion.button
                  key={category.id}
                  type="button"
                  variants={categoryCardVariants}
                  whileHover={prefersReducedMotion ? undefined : { y: -5 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => onSelectCategory(category.id)}
                  className={`group relative shrink-0 snap-start w-40 h-40 sm:w-44 sm:h-44 lg:w-[180px] lg:h-[180px] rounded-[22px] overflow-hidden text-center cursor-pointer bg-gradient-to-br from-[#004531] via-[#003F2D] to-[#00281C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${
                    isActive
                      ? 'ring-[3px] ring-[#FF5A00] ring-offset-2 ring-offset-[#FFF4E5] shadow-[0_14px_30px_rgba(255,90,0,0.3)]'
                      : 'ring-1 ring-[#003F2D]/10 shadow-[0_8px_20px_rgba(0,45,32,0.14)]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,90,0,0.2),transparent_58%)]"
                  />

                  {count > 0 && (
                    <span className="absolute top-2.5 right-2.5 z-20 rounded-full border border-[#FFF4E5]/20 bg-[#002D20]/90 px-2 py-0.5 text-[10px] font-bold text-[#FFF4E5] backdrop-blur-sm">
                      {count} {count === 1 ? 'صنف' : count <= 10 ? 'أصناف' : 'صنف'}
                    </span>
                  )}

                  <div className="absolute inset-x-0 top-0 bottom-[42px] flex items-center justify-center p-2">
                    {cutout ? (
                      <img
                        src={cutout}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-[88%] object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-2"
                      />
                    ) : category.id === 'drinks' ? (
                      <div className="relative h-full w-full">
                        <DrinksArtwork />
                      </div>
                    ) : (
                      <CupSoda
                        className="w-12 h-12 text-[#FFB020] transition-transform duration-500 group-hover:scale-110"
                        strokeWidth={1.7}
                      />
                    )}
                  </div>

                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 py-2.5 px-2 ${
                      isActive ? 'bg-[#D04200]' : 'bg-[#002D20]'
                    }`}
                  >
                    <span className="block text-center font-display text-[13px] sm:text-sm md:text-base font-extrabold text-white leading-tight">
                      {label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>

          <CarouselDots
            count={CATEGORY_DOTS}
            active={categoryPage}
            onSelect={scrollToCategoryPage}
            className="mt-2.5"
            label="تصفح الأقسام"
          />
        </section>

        {/* Featured offers banner carousel */}
        {featuredOffers.length > 0 && (
          <motion.section {...sectionRevealProps} aria-label="عروض مختارة">
            <div className="flex items-end justify-between gap-4 mb-4">
              <div className="min-w-0">
                <p className="type-caption text-[#B84100]">
                  بوكسات التوفير والعروض
                </p>
                <h2 className="font-hero text-[#003F2D] text-[clamp(1.55rem,4.2vw,2.4rem)] leading-[1.1]">
                  عروض مختارة
                </h2>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 16"
                  className="w-36 sm:w-44 h-3.5 mt-0.5 text-[#D04200]"
                  fill="none"
                >
                  <path
                    d="M4 9.5C56 2.5 138 1.5 196 6.5"
                    stroke="currentColor"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <button
                type="button"
                onClick={onOpenOffers}
                className="inline-flex items-center gap-1.5 min-h-[40px] text-xs sm:text-sm font-bold text-[#B84100] hover:text-[#8F3200] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>كل العروض</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <div
              ref={offerRailRef}
              onScroll={handleOfferScroll}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4"
            >
              {featuredOffers.map((offer) => {
                const linkedItem = items.find(
                  (item) => item.id === offer.linkedMenuItemId
                );
                const boxCategoryImage = categories.find(
                  (category) => category.id === 'boxes'
                )?.image;
                const image = boxCategoryImage ?? linkedItem?.image ?? offer.image;
                const headline =
                  offer.id === 'offer-habayeb'
                    ? 'بوكس الشاورما العائلي'
                    : offer.title;

                return (
                  <div key={offer.id} className="min-w-full snap-center">
                    <article className="relative overflow-hidden rounded-3xl min-h-[250px] sm:min-h-[330px] bg-[#002D20] shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
                      {image && (
                        <img
                          src={image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                      )}
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(90deg, #002D20 0%, rgba(0,45,32,0.92) 32%, rgba(0,45,32,0.55) 50%, rgba(0,45,32,0) 72%)',
                        }}
                      />

                      <div className="relative z-10 p-5 sm:p-8 flex flex-col items-start max-w-[74%] sm:max-w-[54%]">
                        <span className="relative inline-block -rotate-2 px-3 py-1">
                          <PaintStroke
                            fill="#D04200"
                            className="absolute inset-0 w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]"
                          />
                          <span className="relative z-10 font-display text-[10px] sm:text-xs font-bold text-white">
                            {offer.badge || 'عرض خاص'}
                          </span>
                        </span>

                        <h3
                          className="mt-3 font-hero text-[#FFF4E5] text-[clamp(1.9rem,6vw,3.4rem)] leading-[0.98] -rotate-1"
                          style={{ textShadow: '0 4px 14px rgba(0,0,0,0.55)' }}
                        >
                          {offer.id === 'offer-habayeb' ? (
                            <>
                              بوكس الشاورما
                              <br />
                              العائلي
                            </>
                          ) : (
                            headline
                          )}
                        </h3>

                        <p className="mt-1.5 font-sans text-[11px] sm:text-sm text-[#FFF4E5]/85 font-medium line-clamp-2 max-w-xs">
                          {offer.subtitle}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2.5">
                          <PrimaryButton
                            shape="pill"
                            size="md"
                            className="min-h-[44px] px-5 text-xs sm:text-sm"
                            onClick={() => {
                              if (linkedItem) {
                                onQuickAdd(linkedItem);
                              } else {
                                onOpenOffers();
                              }
                            }}
                          >
                            <span>اطلب الآن</span>
                            <ArrowLeft className="w-4 h-4" />
                          </PrimaryButton>

                          <span className="inline-flex items-baseline gap-1 rounded-full bg-[#FFF4E5] text-[#003F2D] px-3 py-1.5 font-display text-sm font-extrabold shadow-sm">
                            {offer.price}
                            <span className="text-[10px] font-bold">ج</span>
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            <CarouselDots
              count={featuredOffers.length}
              active={offerIndex}
              onSelect={scrollToOffer}
              className="mt-3"
              label="تصفح العروض"
            />
          </motion.section>
        )}
      </main>
    </div>
  );
};
