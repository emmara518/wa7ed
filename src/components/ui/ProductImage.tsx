import React, { useState } from 'react';
import { CupSoda, Flame, Scale, UtensilsCrossed } from 'lucide-react';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  visualType?: 'photo' | 'scale' | 'sauce' | 'drinks' | 'nigrisko';
  className?: string;
  imgClassName?: string;
  zoomOnHover?: boolean;
  scrim?: 'none' | 'bottom' | 'subtle';
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  visualType = 'photo',
  className = '',
  imgClassName = '',
  zoomOnHover = true,
  scrim = 'none',
}) => {
  const [hasError, setHasError] = useState(false);

  if (visualType === 'drinks') {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#004D37] to-[#00281C] text-[#FFF4E5] ${className}`}
        aria-label={alt}
      >
        <CupSoda className="w-8 h-8 text-[#FF7A1A]" strokeWidth={2} />
        <span className="mt-1 text-[11px] font-bold text-[#FFF4E5]/85">مشروبات</span>
      </div>
    );
  }

  if (visualType === 'sauce') {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#FF5A00] to-[#C93E00] text-white ${className}`}
        aria-label={alt}
      >
        <Flame className="w-7 h-7 text-[#FFF4E5]" strokeWidth={2.2} />
        <span className="mt-1 text-[10px] font-bold text-[#FFF4E5]/95">صوص</span>
      </div>
    );
  }

  if (visualType === 'scale' && !src) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#004D37] to-[#00281C] text-[#FFF4E5] ${className}`}
        aria-label={alt}
      >
        <Scale className="w-8 h-8 text-[#FF7A1A]" strokeWidth={2} />
        <span className="mt-1 text-[11px] font-bold text-[#FFF4E5]/85">بالوزن</span>
      </div>
    );
  }

  if (!src || hasError) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center bg-gradient-to-br from-[#004D37] to-[#00281C] text-[#FFF4E5] p-2 text-center ${className}`}
        aria-label={alt}
      >
        <UtensilsCrossed className="w-7 h-7 text-[#FF5A00]" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#00281C] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${
          zoomOnHover
            ? 'transition-transform duration-300 ease-out group-hover:scale-[1.04]'
            : ''
        } ${imgClassName}`}
      />
      {scrim === 'bottom' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#00281C]/90 via-[#00281C]/25 to-transparent pointer-events-none"
        />
      )}
      {scrim === 'subtle' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none"
        />
      )}
    </div>
  );
};
