import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Eye, Plus } from 'lucide-react';
import { cardInteractiveMotion } from '../../design/motion';
import { OfferDeal } from '../../types/menu';
import { Badge } from './Badge';
import { LogoAccent } from './LogoAccent';
import { PriceDisplay } from './PriceDisplay';
import { PrimaryButton } from './PrimaryButton';
import { ProductImage } from './ProductImage';
import { SecondaryButton } from './SecondaryButton';

interface OfferCardProps {
  offer: OfferDeal;
  variant?: 'hero' | 'standard';
  oldPrice?: number;
  onAdd: (offer: OfferDeal) => void;
  onViewDetails: (offer: OfferDeal) => void;
  className?: string;
}

export const OfferCard: React.FC<OfferCardProps> = ({
  offer,
  variant = 'standard',
  oldPrice,
  onAdd,
  onViewDetails,
  className = '',
}) => {
  if (variant === 'hero') {
    return (
      <article
        className={`relative rounded-3xl overflow-hidden bg-[#003F2D] text-[#FFF4E5] shadow-[0_14px_32px_rgba(0,40,28,0.24)] grid grid-cols-1 lg:grid-cols-12 items-stretch ${className}`}
      >
        <div className="lg:col-span-6 relative min-h-[220px] sm:min-h-[280px]">
          <ProductImage
            src={offer.image}
            alt=""
            scrim="subtle"
            className="w-full h-full min-h-[220px]"
          />
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <Badge variant="orange">{offer.badge}</Badge>
          </div>
          <LogoAccent className="absolute bottom-3 left-3 z-10 h-6 w-auto" />
        </div>

        <div className="lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="type-caption text-[#FF7A1A] mb-1">بوكس المشاركة الرسمي</p>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="type-h1 text-white">{offer.title}</h2>
              <PriceDisplay price={offer.price} oldPrice={oldPrice} size="lg" tone="light" />
            </div>
            <p className="type-body text-[#FFF4E5]/80 mt-1">{offer.subtitle}</p>

            <ul className="mt-4 pt-4 border-t border-[#FFF4E5]/14 space-y-2">
              {offer.contents.map((line, i) => (
                <li key={i} className="flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-[#FF7A1A] shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-3">
            <PrimaryButton
              onClick={() => onAdd(offer)}
              className="w-full sm:flex-1 sm:min-w-[180px]"
            >
              <Plus className="w-4 h-4" />
              <span>أضف البوكس للطلب</span>
            </PrimaryButton>
            <SecondaryButton
              variant="outline-light"
              onClick={() => onViewDetails(offer)}
              className="w-full sm:w-auto"
            >
              <Eye className="w-4 h-4" />
              <span>التفاصيل</span>
            </SecondaryButton>
          </div>
        </div>
      </article>
    );
  }

  // Standard OfferCard — distinct editorial box presentation
  return (
    <motion.article
      {...cardInteractiveMotion}
      className={`group rounded-3xl overflow-hidden bg-[#FFFDF9] text-[#0A261B] shadow-[0_6px_18px_rgba(0,40,28,0.08)] flex flex-col justify-between border-t-4 border-[#FF5A00] ${className}`}
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <ProductImage
            src={offer.image}
            alt=""
            scrim="bottom"
            className="w-full h-full"
          />
          <div className="absolute top-3 right-3 z-10">
            <Badge variant="orange">{offer.badge}</Badge>
          </div>
          <div className="absolute bottom-3 inset-x-3 z-10 flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold text-white leading-snug">
              {offer.title}
            </h3>
            <PriceDisplay
              price={offer.price}
              oldPrice={oldPrice}
              size="md"
              tone="light"
              className="shrink-0"
            />
          </div>
        </div>

        <div className="p-4">
          <p className="type-caption text-[#526A5F]">{offer.subtitle}</p>

          <ul className="mt-3 space-y-1.5">
            {offer.contents.map((line, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-[#0A261B]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#003F2D] shrink-0 mt-0.5" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {offer.isUncertainNote && (
            <p className="mt-2 text-[11px] font-medium text-[#B84100]">
              {offer.isUncertainNote}
            </p>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-3 border-t border-[#003F2D]/10 flex items-center gap-2">
        <SecondaryButton
          variant="green"
          onClick={() => onAdd(offer)}
          className="flex-1 min-h-[42px] py-2 px-3 rounded-xl text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>أضف للسلة</span>
        </SecondaryButton>
        <SecondaryButton
          variant="cream"
          onClick={() => onViewDetails(offer)}
          className="min-h-[42px] py-2 px-3 rounded-xl text-xs"
        >
          <Eye className="w-4 h-4" />
          <span>التفاصيل</span>
        </SecondaryButton>
      </div>
    </motion.article>
  );
};
