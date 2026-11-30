import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowLeft, Bell, ChevronDown, Menu, Tag } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { MOTION_EASE } from '../design/motion';
import {
  CartIndicator,
  IconButton,
  PaintStroke,
  PrimaryButton,
  SecondaryButton,
} from './ui';

interface HeroSectionProps {
  cartCount: number;
  onBrowseMenu: () => void;
  onOpenOffers: () => void;
  onOpenCart: () => void;
  onOpenInfo: () => void;
}

const WAVE_PATH =
  'M0,54 C120,94 268,16 430,43 C590,70 704,101 872,60 C1030,22 1200,50 1440,32';

export const HeroSection: React.FC<HeroSectionProps> = ({
  cartCount,
  onBrowseMenu,
  onOpenOffers,
  onOpenCart,
  onOpenInfo,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { brand } = useMenuData();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 26,
    mass: 0.35,
  });

  const mainWrapY = useTransform(
    smoothProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -48]
  );
  const mainWrapScale = useTransform(
    smoothProgress,
    [0, 1],
    [1, prefersReducedMotion ? 1 : 1.04]
  );
  const topWrapY = useTransform(
    smoothProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -64]
  );
  const tomatoY = useTransform(
    smoothProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -76]
  );
  const checkerLeftY = useTransform(
    smoothProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : 28]
  );
  const checkerRightY = useTransform(
    smoothProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -28]
  );

  const handleScrollDown = () => {
    const target = document.getElementById('kitchen-picks');
    if (target) {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="واجهة واحد شاورما"
      className="relative overflow-hidden bg-[#004531] text-[#FFF4E5]"
    >
      {/* Deep forest vignette + warm light behind the food */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 20% 46%, rgba(255, 90, 0, 0.2) 0%, transparent 44%), radial-gradient(ellipse 95% 85% at 52% 32%, #004531 0%, #002D20 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none overflow-hidden"
      >
        <div className="absolute left-[12%] top-[16%] w-72 h-72 rounded-full bg-[#FF5A00]/10 blur-[80px]" />
        <div className="absolute left-[36%] top-[2%] w-40 h-56 rounded-full bg-[#FFF4E5]/6 blur-3xl" />
        <div className="absolute right-[-6%] top-[12%] w-56 h-56 rounded-full bg-[#00543B]/45 blur-3xl" />

        {/* Flying food crumbs / sauce droplets */}
        <span className="absolute left-[7%] top-[20%] w-2 h-2 rounded-full bg-[#FFB020]/80" />
        <span className="absolute left-[30%] top-[7%] w-1.5 h-1.5 rounded-full bg-[#FFF4E5]/70" />
        <span className="absolute left-[43%] top-[15%] w-2.5 h-2.5 rounded-full border border-[#FFB020]/50" />
        <span className="absolute left-[12%] top-[51%] w-1 h-1 rounded-full bg-[#FF7A1A]/80" />
        <span className="absolute left-[37%] top-[47%] w-2 h-2 rounded-full bg-[#FF5A00]/40 blur-[1px]" />
        <span className="absolute left-[25%] bottom-[17%] w-1.5 h-1.5 rounded-full bg-[#FFF4E5]/40" />
      </div>

      {/* Top Masthead */}
      <header className="relative z-30 max-w-6xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <IconButton
          variant="dark"
          onClick={onOpenInfo}
          aria-label="معلومات المطعم وأرقام الطلب"
          style={{ borderRadius: '9999px' }}
          className="bg-[#002D20]/80 border border-[#FFF4E5]/20 backdrop-blur-sm"
        >
          <Menu className="w-5 h-5 text-[#FFF4E5]" strokeWidth={2.1} />
        </IconButton>

        <img
          src={brand.logoUrl}
          alt={brand.nameEn}
          referrerPolicy="no-referrer"
          decoding="async"
          className="h-12 sm:h-16 lg:h-[70px] w-auto object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
        />

        <div className="flex items-center gap-2">
          <IconButton
            variant="dark"
            onClick={onOpenOffers}
            aria-label="إشعارات العروض"
            style={{ borderRadius: '9999px' }}
            className="bg-[#002D20]/80 border border-[#FFF4E5]/20 backdrop-blur-sm"
          >
            <Bell className="w-5 h-5 text-[#FFF4E5]" strokeWidth={2.1} />
          </IconButton>
          <CartIndicator count={cartCount} onClick={onOpenCart} variant="header" />
        </div>
      </header>

      {/* Checkerboard accents */}
      <motion.div
        aria-hidden="true"
        style={{ y: checkerLeftY }}
        initial={prefersReducedMotion ? false : { opacity: 0, x: -18 }}
        animate={{ opacity: 0.94, x: 0 }}
        transition={{ duration: 0.5, ease: MOTION_EASE }}
        className="absolute -left-8 top-24 sm:top-20 w-24 h-40 sm:w-32 sm:h-48 checker-hero-orange -rotate-12 -skew-y-6 pointer-events-none z-10"
      />

      <motion.div
        aria-hidden="true"
        style={{ y: checkerRightY }}
        initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
        animate={{ opacity: 0.94, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: MOTION_EASE }}
        className="absolute -right-6 bottom-28 sm:bottom-32 w-24 h-24 sm:w-32 sm:h-28 checker-hero-orange rotate-6 pointer-events-none z-10"
      />

      {/* Main asymmetrical editorial stage */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 pt-1 pb-8 sm:pt-4 sm:pb-12">
        <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-[440px] flex flex-col justify-center">
          {/* Food cutouts */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-y-0 left-0 w-[60%] sm:w-[56%] lg:w-[53%] z-10"
          >
            <motion.div
              style={{ y: topWrapY }}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: -10, x: -20 }
              }
              animate={{ opacity: 1, scale: 1, rotate: -4, x: 0 }}
              transition={{ duration: 0.65, ease: MOTION_EASE }}
              className="absolute -left-10 sm:-left-4 lg:left-2 -top-7 sm:-top-6 w-[68%] max-w-[180px] sm:max-w-[240px] lg:max-w-[285px]"
            >
              <img
                src="/assets/hero/shawarma-top.png"
                alt=""
                decoding="async"
                className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
              />
            </motion.div>

            <motion.div
              style={{ y: tomatoY }}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.14, ease: MOTION_EASE }}
              className="absolute left-1 sm:left-4 lg:left-8 top-[39%] sm:top-[41%] w-11 sm:w-14 z-20"
            >
              <img
                src="/assets/hero/tomato-slice.png"
                alt=""
                decoding="async"
                className="w-full h-auto rotate-12 object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
              />
            </motion.div>

            <motion.div
              style={{ y: mainWrapY, scale: mainWrapScale }}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: -8, x: -24, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0, x: 0, y: 0 }}
              transition={{ duration: 0.7, ease: MOTION_EASE }}
              className="absolute -left-8 sm:left-2 lg:left-8 top-[10%] sm:top-[10%] w-[104%] max-w-[270px] sm:max-w-[350px] lg:max-w-[430px]"
            >
              <img
                src="/assets/hero/shawarma-main.png"
                alt="شاورما واحد شاورما الطازجة"
                decoding="async"
                fetchPriority="high"
                className="w-full h-auto object-contain drop-shadow-[0_26px_40px_rgba(0,0,0,0.62)]"
              />
            </motion.div>

            <span className="absolute left-[33%] bottom-[12%] w-2.5 h-2.5 rounded-full bg-[#FF5A00]/70 blur-[0.5px]" />
          </div>

          {/* Expressive Arabic typography */}
          <div className="relative z-20 w-[67%] sm:w-[61%] lg:w-[57%] mr-0 ml-auto text-right pt-1 sm:pt-3">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: MOTION_EASE }}
              className="flex items-end justify-start gap-1.5 mb-2.5"
            >
              <div className="-rotate-2 inline-block">
                <span
                  dir="ltr"
                  className="inline-block font-sans italic text-[11px] sm:text-sm font-extrabold tracking-[0.16em] uppercase text-[#FFF4E5]"
                >
                  NO WAIT... JUST EAT.
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="w-full h-3 text-[#FF5A00] mt-0.5"
                  fill="none"
                >
                  <path
                    d="M2 8.5C45 3.5 125 2 178 6.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <svg
                aria-hidden="true"
                viewBox="0 0 44 34"
                className="w-7 h-6 sm:w-9 sm:h-7 text-[#FFB020] -rotate-12 shrink-0"
                fill="none"
              >
                <path
                  d="M5 27L3 10L15 18L22 5L29 18L41 10L38 27H5Z"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 31C16 29.5 28 29.5 36 31"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </motion.div>

            <h1 className="font-hero text-right">
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.06, ease: MOTION_EASE }}
                className="relative inline-block -rotate-2 px-4 py-1 sm:px-5 sm:py-1.5"
              >
                <PaintStroke
                  fill="#FFF4E5"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_7px_12px_rgba(0,0,0,0.3)]"
                />
                <span className="relative z-10 font-hero text-[#002D20] text-[clamp(1.45rem,5.1vw,2.85rem)] leading-[1.15]">
                  الطعم الأصلي
                </span>
              </motion.span>

              <motion.span
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 16, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.13, ease: MOTION_EASE }}
                className="relative block font-hero text-[clamp(2.85rem,10.4vw,5.6rem)] leading-[0.98] -rotate-1 mt-1 whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 translate-y-[10px] scale-x-105 rounded-full bg-[#FF5A00]/20 blur-2xl"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-[4px] translate-y-[7px] text-[#C24100] opacity-90 blur-[0.4px]"
                >
                  للشاورما
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-[1px] translate-y-[2px] text-[#002D20]"
                >
                  للشاورما
                </span>
                <span
                  className="relative z-10 text-[#FFFDF9]"
                  style={{
                    textShadow:
                      '2px 0 0 #002D20, -2px 0 0 #002D20, 0 2px 0 #002D20, 0 -2px 0 #002D20, 0 14px 28px rgba(0,0,0,0.45)',
                  }}
                >
                  للشاورما
                </span>
              </motion.span>

              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.2, ease: MOTION_EASE }}
                className="relative inline-block -rotate-1 px-4 py-1 sm:px-5 sm:py-1.5 mt-1.5"
              >
                <PaintStroke
                  fill="#D04200"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.32)]"
                />
                <span className="relative z-10 font-hero text-white text-[clamp(1.05rem,3.4vw,1.75rem)] leading-tight">
                  بتتبيلة تصنع يومك.
                </span>
              </motion.span>
            </h1>
          </div>
        </div>

        {/* Dark fade keeps the feature strip readable over the food photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#002D20] via-[#002D20]/85 to-transparent z-20"
        />

        {/* Feature strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.32, ease: MOTION_EASE }}
          className="relative z-30 mt-4 sm:mt-6 pt-4 pb-2 sm:pb-3 border-t border-[#FFF4E5]/12 grid grid-cols-3 items-center max-w-2xl mx-auto text-center"
        >
          <div className="flex flex-col items-center gap-1.5 px-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF7A1A]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
            <span className="font-sans text-[12px] sm:text-sm font-semibold text-[#FFF4E5] [text-shadow:0_1px_8px_rgba(0,0,0,0.85)]">
              مكونات طازجة
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 px-1 border-x border-[#FFF4E5]/20">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF7A1A]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" />
              <path d="M6 17h12" />
            </svg>
            <span className="font-sans text-[12px] sm:text-sm font-semibold text-[#FFF4E5] [text-shadow:0_1px_8px_rgba(0,0,0,0.85)]">
              تحضير عند الطلب
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 px-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF7A1A]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6.5" cy="17.5" r="2.5" />
              <circle cx="17.5" cy="17.5" r="2.5" />
              <path d="M9 17.5h6" />
              <path d="M14 14.5V8h2.5l2 5" />
              <path d="M3 10h6" />
              <path d="M2 13h5" />
            </svg>
            <span className="font-sans text-[12px] sm:text-sm font-semibold text-[#FFF4E5] [text-shadow:0_1px_8px_rgba(0,0,0,0.85)]">
              توصيل سريع
            </span>
          </div>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.38, ease: MOTION_EASE }}
          className="relative z-30 mt-4 sm:mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-3 max-w-2xl mx-auto"
        >
          <PrimaryButton
            size="lg"
            shape="pill"
            onClick={onBrowseMenu}
            className="flex-1 sm:flex-none min-w-[168px] min-h-[52px]"
          >
            <span>تصفح المنيو</span>
            <ArrowLeft className="w-4 h-4" />
          </PrimaryButton>

          <SecondaryButton
            variant="outline-light"
            size="lg"
            shape="pill"
            onClick={onOpenOffers}
            className="flex-1 sm:flex-none min-w-[168px] min-h-[52px] bg-[#002D20]/60 backdrop-blur-sm"
          >
            <Tag className="w-4 h-4 text-[#FF7A1A]" />
            <span>البوكسات والعروض</span>
          </SecondaryButton>
        </motion.div>
      </div>

      {/* Wave transition into the cream menu + scroll cue */}
      <div className="relative z-20 w-full leading-none -mb-px">
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="التمرير لأسفل لاستعراض مختارات المطبخ"
          className="absolute left-1/2 -translate-x-1/2 -top-5 z-30 w-10 h-10 rounded-full bg-[#002D20] border border-[#FFF4E5]/30 text-[#FFB020] hover:bg-[#D04200] hover:text-white transition-colors flex xl:hidden items-center justify-center shadow-lg cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="w-full h-12 sm:h-16 lg:h-20 block"
        >
          <path
            d={`${WAVE_PATH} L1440,110 L0,110 Z`}
            fill="#FFF4E5"
          />
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="#8A4B2A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  );
};
