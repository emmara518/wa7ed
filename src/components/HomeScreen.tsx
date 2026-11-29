import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowLeft, CupSoda, Flame } from 'lucide-react';
import { CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { MOTION_EASE, sectionRevealProps } from '../design/motion';
import { CategoryId, MenuItem } from '../types/menu';
import { HeroSection } from './HeroSection';
import {
  Badge,
  FeaturedProductCard,
  PriceDisplay,
  PrimaryButton,
  SectionHeader,
  SecondaryButton,
} from './ui';

interface HomeScreenProps {
  onBrowseMenu: () => void;
  onSelectCategory: (categoryId: CategoryId) => void;
  onOpenProductDetail: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onOpenCart: () => void;
  onOpenOffers: () => void;
  onOpenInfo: () => void;
  cartCount: number;
}

const SIGNATURE_IDS = [
  'sh-souri',
  'msh-souri',
  'cr-shawarma',
  'pz-wa7ed-shawarma',
  'mr-chicken',
  'ft-chicken',
];

type CategoryTileVariant = {
  sizeClass: string;
  radiusClass: string;
  objectPosClass: string;
  accentRim?: boolean;
};

function getCategoryTileStyle(index: number, isDrinks: boolean): CategoryTileVariant {
  if (index === 0) {
    return {
      sizeClass: 'w-48 sm:w-56 h-36 sm:h-40',
      radiusClass: 'rounded-tl-[22px] rounded-br-[22px] rounded-tr-lg rounded-bl-lg',
      objectPosClass: 'object-center',
      accentRim: true,
    };
  }
  if (isDrinks) {
    return {
      sizeClass: 'w-30 sm:w-34 h-36 sm:h-40',
      radiusClass: 'rounded-xl',
      objectPosClass: 'object-center',
    };
  }
  const cycle = index % 3;
  if (cycle === 1) {
    return {
      sizeClass: 'w-32 sm:w-36 h-40 sm:h-44',
      radiusClass: 'rounded-tr-[22px] rounded-bl-[22px] rounded-tl-lg rounded-br-lg',
      objectPosClass: 'object-top',
    };
  }
  if (cycle === 2) {
    return {
      sizeClass: 'w-40 sm:w-44 h-32 sm:h-36',
      radiusClass: 'rounded-xl',
      objectPosClass: 'object-center',
    };
  }
  return {
    sizeClass: 'w-34 sm:w-38 h-36 sm:h-40',
    radiusClass: 'rounded-tl-[20px] rounded-br-[20px] rounded-tr-md rounded-bl-md',
    objectPosClass: 'object-bottom',
  };
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onBrowseMenu,
  onSelectCategory,
  onOpenProductDetail,
  onQuickAdd,
  onOpenCart,
  onOpenOffers,
  onOpenInfo,
  cartCount,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const featuredRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress: featuredScroll } = useScroll({
    target: featuredRef,
    offset: ['start 92%', 'end 24%'],
  });

  const smoothFeatured = useSpring(featuredScroll, {
    stiffness: 125,
    damping: 25,
    mass: 0.35,
  });

  const sandwichY = useTransform(
    smoothFeatured,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [36, -24]
  );
  const sandwichScale = useTransform(
    smoothFeatured,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [0.92, 1.03]
  );
  const sandwichRotate = useTransform(
    smoothFeatured,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-4, 2]
  );

  const featuredDish = MENU_ITEMS.find((m) => m.id === 'sh-souri') || MENU_ITEMS[0];
  const signatureItems = SIGNATURE_IDS.map((id) =>
    MENU_ITEMS.find((m) => m.id === id)
  ).filter((m): m is MenuItem => Boolean(m));

  return (
    <div className="min-h-screen bg-[#FFF4E5] text-[#0A261B] pb-24 overflow-x-clip">
      <HeroSection
        cartCount={cartCount}
        onBrowseMenu={onBrowseMenu}
        onOpenOffers={onOpenOffers}
        onOpenCart={onOpenCart}
        onOpenInfo={onOpenInfo}
      />

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-8">
        {/* Section 1: Editorial Varied-Scale Category Carousel */}
        <motion.section
          id="kitchen-picks"
          {...sectionRevealProps}
          aria-label="مختارات من المطبخ"
        >
          <SectionHeader
            title="مختارات من المطبخ"
            actionLabel={`كافة الأقسام (${CATEGORIES.length})`}
            onAction={onBrowseMenu}
            tone="light"
            accentUnderline
            className="mb-4"
          />

          <div className="flex items-end gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4">
            {CATEGORIES.map((cat, idx) => {
              const style = getCategoryTileStyle(idx, cat.visualType === 'drinks');
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  onClick={() => onSelectCategory(cat.id)}
                  className={`group relative shrink-0 snap-start ${style.sizeClass} ${style.radiusClass} overflow-hidden text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A00] ${
                    style.accentRim
                      ? 'ring-2 ring-[#FF5A00] shadow-[0_10px_22px_rgba(255,90,0,0.2)]'
                      : 'shadow-[0_6px_16px_rgba(0,45,32,0.12)]'
                  }`}
                >
                  {cat.visualType === 'drinks' ? (
                    <div className="w-full h-full bg-gradient-to-b from-[#004531] to-[#002D20] flex flex-col items-center justify-center p-3">
                      <CupSoda className="w-8 h-8 text-[#FFF4E5] mb-3" strokeWidth={1.8} />
                    </div>
                  ) : (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${style.objectPosClass} transition-transform duration-300 group-hover:scale-105`}
                    />
                  )}

                  {style.accentRim && (
                    <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-md bg-[#FF5A00] text-white text-[10px] font-bold">
                      الأكثر طلباً
                    </span>
                  )}

                  <div
                    className={`absolute inset-x-0 bottom-0 px-3 py-2.5 z-10 ${
                      style.accentRim
                        ? 'bg-gradient-to-t from-[#002D20] via-[#002D20]/85 to-transparent'
                        : 'bg-gradient-to-t from-[#002D20]/95 via-[#002D20]/65 to-transparent'
                    }`}
                  >
                    <span className="block font-display text-xs sm:text-sm font-bold text-white leading-tight line-clamp-1">
                      {cat.name}
                    </span>
                    {style.accentRim && (
                      <span className="block text-[11px] text-[#FFF4E5]/80 line-clamp-1 mt-0.5">
                        {cat.subtitle}
                      </span>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Section 2: Editorial Featured Product Ad — ساندوتش شاورما سوري */}
        <section
          ref={featuredRef}
          aria-label="المنتج المميز - ساندوتش شاورما سوري"
          className="relative pt-2"
        >
          <div className="relative overflow-visible rounded-2xl bg-[#004531] text-[#FFF4E5] p-5 sm:p-8 shadow-[0_16px_36px_rgba(0,45,32,0.2)]">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 22% 50%, rgba(255, 90, 0, 0.18) 0%, transparent 50%), linear-gradient(135deg, #004531 0%, #002D20 100%)',
                }}
              />
              <div className="absolute top-3 left-3 w-12 h-3.5 checker-tape rounded-sm opacity-90" />
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-5">
              {/* Real Product Copy & Price Variants */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.42, ease: MOTION_EASE }}
                className="md:col-span-7 text-right space-y-3"
              >
                <Badge variant="orange">
                  <Flame className="w-3.5 h-3.5" />
                  <span>الأكثر مبيعاً · ركن الشاورما</span>
                </Badge>

                <h2 className="type-h1 text-white leading-tight">
                  {featuredDish.name}
                </h2>

                {featuredDish.description && (
                  <p className="font-sans text-sm sm:text-base text-[#FFF4E5]/85 font-normal max-w-lg leading-relaxed">
                    {featuredDish.description}
                  </p>
                )}

                <div className="pt-1">
                  <PriceDisplay variants={featuredDish.variants} size="lg" tone="light" />
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <PrimaryButton
                    shape="rounded"
                    onClick={() => onOpenProductDetail(featuredDish)}
                  >
                    <span>اطلب الآن</span>
                    <ArrowLeft className="w-4 h-4" />
                  </PrimaryButton>
                  <SecondaryButton
                    shape="rounded"
                    variant="outline-light"
                    onClick={() => onSelectCategory('shawarma')}
                  >
                    <span>ركن الشاورما</span>
                  </SecondaryButton>
                </div>
              </motion.div>

              {/* Overlapping Shawarma Cutout with Gentle Scroll Parallax */}
              <div className="md:col-span-5 relative flex items-center justify-center min-h-[210px] sm:min-h-[260px]">
                <motion.div
                  style={{
                    y: sandwichY,
                    scale: sandwichScale,
                    rotate: sandwichRotate,
                  }}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 24, scale: 0.9 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: MOTION_EASE }}
                  className="relative z-20 w-52 sm:w-64 -my-4"
                >
                  <img
                    src="/assets/hero/shawarma-main.png"
                    alt={featuredDish.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-contain drop-shadow-[0_22px_32px_rgba(0,0,0,0.58)] pointer-events-none"
                  />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Signature Dishes Horizontal Rail */}
        <motion.section {...sectionRevealProps} aria-label="الأكثر طلباً في واحد شاورما">
          <SectionHeader
            eyebrow="مختارة لك من المطبخ"
            title="الأكثر طلباً في واحد شاورما"
            tone="light"
            className="mb-4"
          />

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-3 -mx-4 px-4">
            {signatureItems.map((item) => (
              <FeaturedProductCard
                key={item.id}
                item={item}
                surface="green"
                onOpenDetail={onOpenProductDetail}
                onQuickAdd={onQuickAdd}
                className="snap-start shrink-0 w-[245px] sm:w-[265px]"
              />
            ))}
          </div>
        </motion.section>
      </main>
    </div>
  );
};
