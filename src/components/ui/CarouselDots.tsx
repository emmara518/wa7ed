import React from 'react';

interface CarouselDotsProps {
  count: number;
  active: number;
  onSelect?: (index: number) => void;
  className?: string;
  label?: string;
}

export const CarouselDots: React.FC<CarouselDotsProps> = ({
  count,
  active,
  onSelect,
  className = '',
  label = 'التنقل بين العناصر',
}) => {
  if (count <= 1) return null;

  return (
    <div
      className={`flex items-center justify-center gap-1 ${className}`}
      role="group"
      aria-label={label}
    >
      {Array.from({ length: count }).map((_, index) => {
        const isActive = index === active;
        return (
          <button
            key={index}
            type="button"
            onClick={() => onSelect?.(index)}
            aria-label={`${label}: ${index + 1}`}
            aria-current={isActive ? 'true' : undefined}
            disabled={!onSelect}
            className="min-w-[28px] min-h-[28px] flex items-center justify-center rounded-full cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                isActive
                  ? 'w-2.5 h-2.5 bg-[#D04200]'
                  : 'w-2 h-2 bg-[#D8C7B4] hover:bg-[#C2AD97]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
