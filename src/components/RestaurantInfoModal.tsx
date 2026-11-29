import React, { useState } from 'react';
import { Check, Copy, Phone, QrCode, X } from 'lucide-react';
import { BRAND_INFO } from '../data/menuData';

interface RestaurantInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RestaurantInfoModal: React.FC<RestaurantInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!isOpen) return null;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restaurant-info-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#003F2D] border border-[#FFF4E5]/15 text-[#FFF4E5] overflow-hidden shadow-2xl">
        <div className="p-5 flex items-center justify-between border-b border-[#FFF4E5]/12">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_INFO.logoUrl}
              alt={BRAND_INFO.nameEn}
              referrerPolicy="no-referrer"
              className="h-11 w-auto object-contain"
            />
            <div>
              <h2 id="restaurant-info-title" className="type-product-title text-white">
                {BRAND_INFO.nameAr}
              </h2>
              <p className="type-caption text-[#FF7A1A]">{BRAND_INFO.taglineAr}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#00281C] text-white flex items-center justify-center hover:bg-[#FF5A00] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="type-body text-[#FFF4E5]/85">
            {BRAND_INFO.descriptionAr}
          </p>

          <div className="rounded-2xl bg-[#00281C] p-4 space-y-2">
            <h3 className="type-caption text-[#FF7A1A]">
              أرقام الطلب والتوصيل الرسمية
            </h3>
            {BRAND_INFO.phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone}`}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#003F2D] hover:bg-[#004D37] transition-colors tabular-nums"
              >
                <span className="text-sm font-display font-bold text-white">{phone}</span>
                <span className="flex items-center gap-1 text-xs font-bold text-[#FF7A1A]">
                  <Phone className="w-4 h-4" />
                  اتصال
                </span>
              </a>
            ))}
          </div>

          <div className="rounded-2xl bg-[#FFF4E5] text-[#0A261B] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <QrCode className="w-8 h-8 text-[#FF5A00] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-display font-bold">رابط المنيو الإلكتروني (QR)</p>
                <p className="text-[11px] font-medium text-[#526A5F] truncate">
                  شارك رابط المنيو مباشرة مع الأصدقاء
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#FF5A00] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedUrl ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
