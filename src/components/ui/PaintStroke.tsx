import React from 'react';

interface PaintStrokeProps {
  fill?: string;
  className?: string;
}

/**
 * Rough paint-stroke slab used behind the hero headlines and offer ribbons.
 * preserveAspectRatio="none" lets it stretch to any label size.
 */
export const PaintStroke: React.FC<PaintStrokeProps> = ({
  fill = '#FFF4E5',
  className = '',
}) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 400 100"
    preserveAspectRatio="none"
    className={className}
  >
    <path
      d="M14,19 C47,5 86,17 128,9 C173,0 214,15 258,7 C303,-1 348,7 381,22 C398,30 398,46 386,59 C370,77 333,66 295,77 C250,90 203,79 158,87 C111,96 64,87 31,75 C7,66 -1,49 4,35 C7,26 9,22 14,19 Z"
      fill={fill}
    />
  </svg>
);
