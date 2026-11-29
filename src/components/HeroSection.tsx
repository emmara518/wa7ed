import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowLeft, ChevronDown, Menu, Tag } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';
import { MOTION_EASE } from '../design/motion';
import { CartIndicator, IconButton, PrimaryButton, SecondaryButton } from './ui';

interface HeroSectionProps {
  cartCount: number;
  onBrowseMenu: () => void;
  onOpenOffers: () => void;
  onOpenCart: () => void;
  onOpenInfo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  cartCount,
  onBrowseMenu,
  onOpenOffers,
  onOpenCart,
  onOpenInfo,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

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
    [1, prefersReducedMotion ? 1 : 1.05]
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
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      aria-label="واجهة واحد شاورما"
      className="relative overflow-hidden bg-[#004531] text-[#FFF4E5]"
    >
      {/* Controlled Forest Vignette (#004531 -> #002D20) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 22% 48%, rgba(255, 90, 0, 0.14) 0%, transparent 44%), radial-gradient(ellipse 95% 85% at 50% 35%, #004531 0%, #002D20 100%)',
        }}
      />

      {/* Top Masthead */}
      <header className="relative z-30 max-w-6xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-4">
        <IconButton
          variant="dark"
          onClick={onOpenInfo}
          aria-label="معلومات المطعم وأرقام الطلب"
          className="bg-[#002D20]/85 border border-[#FFF4E5]/15"
        >
          <Menu className="w-5 h-5 text-[#FFF4E5]" strokeWidth={2.1} />
        </IconButton>

        <img
          src={BRAND_INFO.logoUrl}
          alt={BRAND_INFO.nameEn}
          referrerPolicy="no-referrer"
          decoding="async"
          className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
        />

        <CartIndicator count={cartCount} onClick={onOpenCart} variant="header" />
      </header>

      {/* Controlled Racing Checkerboard Accents */}
      <motion.div
        aria-hidden="true"
        style={{ y: checkerLeftY }}
        initial={prefersReducedMotion ? false : { opacity: 0, x: -18 }}
        animate={{ opacity: 0.94, x: 0 }}
        transition={{ duration: 0.5, ease: MOTION_EASE }}
        className="absolute -left-7 top-24 sm:top-20 w-24 h-36 sm:w-32 sm:h-44 checker-hero-orange -rotate-12 -skew-y-6 pointer-events-none z-10"
      />

      <motion.div
        aria-hidden="true"
        style={{ y: checkerRightY }}
        initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
        animate={{ opacity: 0.94, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: MOTION_EASE }}
        className="absolute -right-5 bottom-36 sm:bottom-32 w-24 h-24 sm:w-32 sm:h-28 checker-hero-orange rotate-6 pointer-events-none z-10"
      />

      {/* Main Asymmetrical Editorial Stage */}
      <div className="relative z-20 max-w-6xl mx-auto px-4 pt-2 pb-12 sm:pt-5 sm:pb-14">
        <div className="relative min-h-[390px] sm:min-h-[450px] lg:min-h-[500px] flex flex-col justify-center">
          {/* LEFT: Isolated Transparent Food Cutouts Extending Naturally */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-y-0 left-0 w-[50%] sm:w-[46%] lg:w-[48%] z-10"
          >
            {/* Secondary Upper Shawarma Wrap for Layered Depth */}
            <motion.div
              style={{ y: topWrapY }}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: -10, x: -20 }
              }
              animate={{ opacity: 1, scale: 1, rotate: -3, x: 0 }}
              transition={{ duration: 0.65, ease: MOTION_EASE }}
              className="absolute -left-8 sm:-left-4 lg:left-2 -top-2 sm:top-0 w-[64%] max-w-[185px] sm:max-w-[230px] lg:max-w-[265px]"
            >
              <img
                src="/assets/hero/shawarma-top.png"
                alt=""
                decoding="async"
                className="w-full h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
              />
            </motion.div>

            {/* Tomato Slice Cutout */}
            <motion.div
              style={{ y: tomatoY }}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.78 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.14, ease: MOTION_EASE }}
              className="absolute left-0 sm:left-3 lg:left-8 top-[46%] sm:top-[44%] w-10 sm:w-13 z-20"
            >
              <img
                src="/assets/hero/tomato-slice.png"
                alt=""
                decoding="async"
                className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]"
              />
            </motion.div>

            {/* Primary Oversized Hero Shawarma Wrap */}
            <motion.div
              style={{ y: mainWrapY, scale: mainWrapScale }}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.88, rotate: -8, x: -24, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0, x: 0, y: 0 }}
              transition={{ duration: 0.7, ease: MOTION_EASE }}
              className="absolute -left-3 sm:left-6 lg:left-14 top-[20%] sm:top-[15%] w-[96%] max-w-[260px] sm:max-w-[335px] lg:max-w-[395px]"
            >
              <img
                src="/assets/hero/shawarma-main.png"
                alt="شاورما واحد شاورما الطازجة"
                decoding="async"
                fetchPriority="high"
                className="w-full h-auto object-contain drop-shadow-[0_24px_36px_rgba(0,0,0,0.62)]"
              />
            </motion.div>
          </div>

          {/* RIGHT: Expressive Arabic Typography Hierarchy */}
          <div className="relative z-20 w-[63%] sm:w-[57%] lg:w-[54%] mr-0 ml-auto text-right pt-2 sm:pt-4">
            {/* Crown Doodle + Eyebrow */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: MOTION_EASE }}
              className="flex items-end justify-start gap-2 mb-2"
            >
              <div className="-rotate-2 inline-block">
                <span
                  dir="ltr"
                  className="inline-block font-display text-[11px] sm:text-sm font-bold tracking-widest uppercase text-[#FFF4E5]"
                >
                  NO WAIT... JUST EAT.
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="w-full h-2.5 text-[#FF5A00] mt-0.5"
                  fill="none"
                >
                  <path
                    d="M2 8.5C45 3.5 125 2 178 6.5"
                    stroke="currentColor"
                    strokeWidth="4"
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

            {/* Staggered Display Headlines */}
            <h1 className="font-display text-right">
              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.06, ease: MOTION_EASE }}
                className="relative inline-block -rotate-2 px-3 py-0.5 sm:px-4 sm:py-1"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#FFF4E5] rounded-md -skew-x-6"
                />
                <span className="relative z-10 font-extrabold text-[#002D20] text-[clamp(1.38rem,5.2vw,2.65rem)] leading-[1.15]">
                  الطعم الأصلي
                </span>
              </motion.span>

              <motion.span
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.46, delay: 0.13, ease: MOTION_EASE }}
                className="block font-black text-[#FFFFFF] text-[clamp(2.25rem,8.6vw,4.4rem)] leading-[1.06] mt-1 drop-shadow-[0_6px_16px_rgba(0,0,0,0.4)]"
              >
                للشاورما
              </motion.span>
            </h1>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.2, ease: MOTION_EASE }}
              className="mt-2 sm:mt-3"
            >
              <p className="relative inline-block -rotate-2 px-3.5 py-1 sm:px-4 sm:py-1.5">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#FF5A00] rounded-md -skew-x-6"
                />
                <span className="relative z-10 font-display font-bold text-white text-[clamp(1rem,3.6vw,1.72rem)] leading-tight">
                  بتتبيلة تصنع يومك.
                </span>
              </p>
            </motion.div>

            {/* Supporting Body Copy in Cairo (Normal/Medium Weight, Breathable Line Height) */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: 0.26, ease: MOTION_EASE }}
              className="mt-4 sm:mt-5 pr-3 border-r-2 border-[#FF5A00] font-sans text-[13px] sm:text-[15px] leading-[1.75] text-[#FFF4E5]/90 font-normal max-w-md"
            >
              في واحد شاورما، بنختار مكوناتنا بعناية ونلف كل قطعة بدقة، عشان نقدم لك الطعم الأصلي للشاورما بجودة ثابتة في كل طلب.
            </motion.p>
          </div>
        </div>

        {/* Minimal Editorial Feature Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.32, ease: MOTION_EASE }}
          className="mt-6 sm:mt-8 pt-4 border-t border-[#FFF4E5]/12 grid grid-cols-3 items-center max-w-2xl mx-auto text-center"
        >
          <div className="flex flex-col items-center gap-1.5 px-2">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF5A00]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
            <span className="font-sans text-[12px] sm:text-xs font-semibold text-[#FFF4E5]">
              مكونات طازجة
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 px-2 border-x border-[#FFF4E5]/20">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF5A00]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z" />
              <path d="M6 17h12" />
            </svg>
            <span className="font-sans text-[12px] sm:text-xs font-semibold text-[#FFF4E5]">
              تحضير عند الطلب
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5 px-2">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#FF5A00]"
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
            <span className="font-sans text-[12px] sm:text-xs font-semibold text-[#FFF4E5]">
              توصيل سريع
            </span>
          </div>
        </motion.div>

        {/* Controlled-Radius CTA Composition */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.38, ease: MOTION_EASE }}
          className="mt-6 flex flex-wrap items-center justify-center sm:justify-start gap-3 max-w-2xl mx-auto"
        >
          <PrimaryButton
            size="lg"
            shape="rounded"
            onClick={onBrowseMenu}
            className="flex-1 sm:flex-none min-w-[165px]"
          >
            <span>تصفح المنيو</span>
            <ArrowLeft className="w-4 h-4" />
          </PrimaryButton>

          <SecondaryButton
            variant="outline-light"
            size="lg"
            shape="rounded"
            onClick={onOpenOffers}
            className="flex-1 sm:flex-none min-w-[165px]"
          >
            <Tag className="w-4 h-4 text-[#FF7A1A]" />
            <span>البوكسات والعروض</span>
          </SecondaryButton>
        </motion.div>
      </div>

      {/* Smooth Cream Transition Edge + Scroll Cue */}
      <div className="relative z-20 w-full leading-none -mb-px">
        <button
          type="button"
          onClick={handleScrollDown}
          aria-label="التمرير لأسفل لاستعراض مختارات المطبخ"
          className="absolute left-1/2 -translate-x-1/2 -top-3 z-30 w-9 h-9 rounded-full bg-[#002D20] border border-[#FFF4E5]/25 text-[#FF7A1A] hover:bg-[#FF5A00] hover:text-white transition-colors flex items-center justify-center shadow-md cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          className="w-full h-7 sm:h-10 text-[#FFF4E5] block"
          fill="currentColor"
        >
          <path d="M0,26 L48,18 L92,28 L148,14 L202,24 L264,12 L322,25 L380,10 L446,24 L506,15 L568,26 L630,11 L695,22 L755,13 L820,25 L886,10 L952,24 L1018,14 L1085,26 L1150,11 L1218,22 L1284,12 L1346,25 L1398,16 L1440,22 L1440,44 L0,44 Z" />
        </svg>
      </div>
    </section>
  );
};
