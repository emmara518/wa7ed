import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, X } from 'lucide-react';
import { MENU_ITEMS, OFFICIAL_OFFERS } from '../data/menuData';
import { gsap, MOTION_MEDIA_QUERY } from '../design/gsap';
import { MenuItem, OfferDeal } from '../types/menu';
import {
  Badge,
  FeaturedProductCard,
  IconButton,
  OfferCard,
  PriceDisplay,
  PrimaryButton,
  ProductImage,
  SectionHeader,
} from './ui';

interface OffersScreenProps {
  onBackHome: () => void;
  onQuickAddItem: (item: MenuItem) => void;
  onOpenProductDetail: (item: MenuItem) => void;
}

export const OffersScreen: React.FC<OffersScreenProps> = ({
  onBackHome,
  onQuickAddItem,
  onOpenProductDetail,
}) => {
  const [activeOffer, setActiveOffer] = useState<OfferDeal | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);

  const getLinkedItem = (offer: OfferDeal): MenuItem | undefined =>
    MENU_ITEMS.find((m) => m.id === offer.linkedMenuItemId);

  const handleAddOffer = (offer: OfferDeal) => {
    const item = getLinkedItem(offer);
    if (item) {
      onQuickAddItem(item);
    }
  };

  const handleOpenInProductSheet = (offer: OfferDeal) => {
    const item = getLinkedItem(offer);
    setActiveOffer(null);
    if (item) {
      onOpenProductDetail(item);
    }
  };

  const heroBundle =
    OFFICIAL_OFFERS.find((o) => o.id === 'offer-habayeb') || OFFICIAL_OFFERS[0];
  const standardBoxes = OFFICIAL_OFFERS.filter(
    (o) => o.id !== heroBundle.id && !o.id.startsWith('offer-torta-')
  );
  const allTortas = MENU_ITEMS.filter((m) => m.id.startsWith('meal-torta-'));

  useEffect(() => {
    const container = mainRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_MEDIA_QUERY, () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.offers-hero-mask',
          { clipPath: 'inset(10% 0% 10% 0% round 20px)', opacity: 0.4 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 20px)',
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'clipPath,opacity',
          }
        );

        gsap.from('.offers-box-item', {
          y: 22,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.offers-box-grid',
            start: 'top 86%',
            once: true,
          },
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="min-h-screen bg-brand-green pb-24 flex flex-col">
      {/* Header */}
      <header className="pt-4 pb-5 px-4 max-w-6xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3">
          <IconButton
            variant="dark"
            onClick={onBackHome}
            aria-label="العودة للرئيسية"
            className="px-3 w-auto text-xs font-bold"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الرئيسية</span>
          </IconButton>

          <div
            aria-hidden="true"
            className="w-14 h-4 checker-tape rounded-sm opacity-95"
          />
        </div>

        <div className="mt-4">
          <p className="type-caption text-[#FF7A1A]">
            بوكسات التوفير والتورتات العائلية · المنيو الرسمي
          </p>
          <h1 className="type-h1 text-white mt-0.5">العروض والبوكسات</h1>
        </div>
      </header>

      <main className="flex-1 bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl px-4 pt-6 pb-12">
        <div ref={mainRef} className="max-w-6xl mx-auto space-y-8">
          {/* 1. Hero Campaign Feature Bundle with Mask Reveal */}
          <section aria-label="العرض الرئيسي" className="offers-hero-mask">
            <OfferCard
              offer={heroBundle}
              variant="hero"
              onAdd={handleAddOffer}
              onViewDetails={setActiveOffer}
            />
          </section>

          {/* 2. Combo Boxes Grid with GSAP ScrollTrigger Stagger */}
          <section aria-label="بوكسات التوفير" className="offers-box-grid">
            <SectionHeader
              eyebrow="متاحة يومياً حسب المنيو الرسمي"
              title="بوكسات التوفير"
              tone="light"
              accentUnderline
              className="mb-4"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {standardBoxes.map((offer) => (
                <div key={offer.id} className="offers-box-item">
                  <OfferCard
                    offer={offer}
                    variant="standard"
                    onAdd={handleAddOffer}
                    onViewDetails={setActiveOffer}
                    className="h-full"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 3. Family Torta Horizontal Showcase */}
          <section aria-label="تورتات الشاورما العائلية">
            <SectionHeader
              eyebrow="24 · 36 · 48 · 60 قطعة"
              title="تورتات الشاورما العربي العائلية"
              tone="light"
              className="mb-4"
            />

            <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4">
              {allTortas.map((torta) => (
                <FeaturedProductCard
                  key={torta.id}
                  item={torta}
                  badgeText={torta.variants[0].label}
                  surface="green"
                  onOpenDetail={onOpenProductDetail}
                  onQuickAdd={onQuickAddItem}
                  className="snap-start shrink-0 w-[235px] sm:w-[255px]"
                />
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Offer Details Modal */}
      {activeOffer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
        >
          <div className="w-full max-w-lg bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative bg-[#003F2D]">
              <IconButton
                variant="dark"
                onClick={() => setActiveOffer(null)}
                aria-label="إغلاق تفاصيل العرض"
                className="absolute top-4 right-4 z-20"
              >
                <X className="w-5 h-5" />
              </IconButton>
              <ProductImage
                src={activeOffer.image}
                alt={activeOffer.title}
                zoomOnHover={false}
                scrim="bottom"
                className="w-full h-52"
              />
            </div>

            <div className="px-6 pb-6 pt-5 bg-[#FFF4E5] rounded-t-3xl -mt-4 relative z-20">
              <div className="flex items-start justify-between gap-3 border-b border-[#003F2D]/12 pb-3">
                <div>
                  <Badge variant="orange">{activeOffer.badge}</Badge>
                  <h3 id="offer-modal-title" className="type-h2 text-[#0A261B] mt-2">
                    {activeOffer.title}
                  </h3>
                  <p className="type-caption text-[#526A5F] mt-0.5">
                    {activeOffer.subtitle}
                  </p>
                </div>
                <PriceDisplay price={activeOffer.price} size="lg" className="shrink-0" />
              </div>

              <div className="py-4">
                <h4 className="type-caption text-[#526A5F] mb-2.5">محتويات العرض:</h4>
                <ul className="space-y-2">
                  {activeOffer.contents.map((line, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-[#FF5A00] shrink-0" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] font-medium text-[#526A5F] flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-[#003F2D]" />
                  <span>{activeOffer.validityNote}</span>
                </p>
              </div>

              <PrimaryButton
                size="lg"
                fullWidth
                onClick={() => handleOpenInProductSheet(activeOffer)}
              >
                تخصيص وإضافة للطلب
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
