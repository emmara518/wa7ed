import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, Tag, X } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { gsap, MOTION_MEDIA_QUERY } from '../design/gsap';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { MenuItem, OfferDeal } from '../types/menu';
import {
  Badge,
  EmptyState,
  IconButton,
  LogoAccent,
  OfferCard,
  PaintStroke,
  PriceDisplay,
  PrimaryButton,
  ProductImage,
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
  const { offers: menuOffers, items: menuItems } = useMenuData();
  const offerDialogRef = useDialogA11y(activeOffer !== null, () => setActiveOffer(null));

  const getLinkedItem = (offer: OfferDeal): MenuItem | undefined =>
    menuItems.find((m) => m.id === offer.linkedMenuItemId);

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

  const displayOffers = useMemo(() => {
    const linkedIds = new Set(menuOffers.map((offer) => offer.linkedMenuItemId));
    const tortaOffers: OfferDeal[] = menuItems
      .filter(
        (item) =>
          item.id.startsWith('meal-torta-') && !linkedIds.has(item.id)
      )
      .map((item) => ({
        id: `torta-card-${item.id}`,
        title: item.name,
        subtitle: item.description ?? 'تورتة شاورما عربي عائلي',
        price: item.variants[0]?.price ?? 0,
        contents: item.variants[0] ? [item.variants[0].label] : [],
        badge: 'تورتة عائلية',
        validityNote: 'متاح حسب المنيو الرسمي (بدون تاريخ انتهاء محدد)',
        image: item.image ?? '',
        linkedMenuItemId: item.id,
      }));

    return [...menuOffers, ...tortaOffers];
  }, [menuOffers, menuItems]);
  useEffect(() => {
    const container = mainRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_MEDIA_QUERY, () => {
      const ctx = gsap.context(() => {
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

          <LogoAccent className="h-7 w-auto" />
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="type-caption text-[#FF7A1A]">
              بوكسات التوفير والتورتات العائلية · المنيو الرسمي
            </p>
            <h1 className="relative inline-block -rotate-1 px-4 py-1 sm:px-5 sm:py-1.5 mt-1">
              <PaintStroke
                fill="#D04200"
                className="absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
              />
              <span className="relative z-10 font-hero text-[#FFF4E5] text-[clamp(2rem,5.8vw,3.2rem)] leading-[1.05]">
                العروض والبوكسات
              </span>
            </h1>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#FFF4E5]/20 bg-[#002D20]/60 px-3 py-1.5 text-[11px] font-bold text-[#FFB020] shrink-0">
            {displayOffers.length} عروض متاحة
          </span>
        </div>
      </header>

      <main className="flex-1 bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl px-4 pt-6 pb-12">
        <div ref={mainRef} className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div className="min-w-0">
              <p className="type-caption text-[#B84100]">
                اختيارات العائلة والتوفير
              </p>
              <h2 className="font-hero text-[#003F2D] text-[clamp(1.6rem,4.4vw,2.5rem)] leading-[1.1]">
                كل العروض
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

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] border border-[#003F2D]/10 px-3 py-1.5 text-[11px] font-bold text-[#B84100] shrink-0">
              {displayOffers.length} عروض
            </span>
          </div>

          {displayOffers.length === 0 ? (
            <EmptyState
              icon={<Tag className="w-6 h-6" />}
              title="لا توجد عروض متاحة حالياً"
              description="تابع المنيو لاختيار وجبتك، أو حدّث الصفحة بعد قليل لمشاهدة العروض الجديدة."
              primaryActionLabel="العودة للرئيسية"
              onPrimaryAction={onBackHome}
            />
          ) : (
            <div className="offers-box-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {displayOffers.map((offer) => (
                <div key={offer.id} className="offers-box-item h-full">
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
          )}
        </div>
      </main>

      {/* Offer Details Modal */}
      {activeOffer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
          onClick={() => setActiveOffer(null)}
        >
          <div
            ref={offerDialogRef}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="offer-modal-title"
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto overscroll-contain bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl sm:rounded-3xl shadow-2xl focus:outline-none"
          >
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
                      <CheckCircle2 className="w-4 h-4 text-[#B84100] shrink-0" />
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
