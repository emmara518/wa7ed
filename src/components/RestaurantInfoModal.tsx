import React, { useState } from 'react';
import { Check, Copy, Phone, QrCode, X } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface RestaurantInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RestaurantInfoModal: React.FC<RestaurantInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const { brand } = useMenuData();
  const dialogRef = useDialogA11y(isOpen, onClose);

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
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="restaurant-info-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-[#003F2D] border border-[#FFF4E5]/15 text-[#FFF4E5] shadow-2xl focus:outline-none"
      >
        <div className="p-5 flex items-center justify-between border-b border-[#FFF4E5]/12">
          <div className="flex items-center gap-3">
            <img
              src={brand.logoUrl}
              alt={brand.nameEn}
              referrerPolicy="no-referrer"
              className="h-11 w-auto object-contain"
            />
            <div>
              <h2 id="restaurant-info-title" className="type-product-title text-white">
                {brand.nameAr}
              </h2>
              <p className="type-caption text-[#FF7A1A]">{brand.taglineAr}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#00281C] text-white flex items-center justify-center hover:bg-[#D04200] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="type-body text-[#FFF4E5]/85">
            {brand.descriptionAr}
          </p>

          <div className="rounded-2xl bg-[#00281C] p-4 space-y-2">
            <h3 className="type-caption text-[#FF7A1A]">
              أرقام الطلب والتوصيل الرسمية
            </h3>
            {brand.phones.map((phone) => (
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
              <QrCode className="w-8 h-8 text-[#B84100] shrink-0" />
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
              className="min-h-[40px] px-3.5 rounded-xl bg-[#D04200] hover:bg-[#B83A00] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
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
