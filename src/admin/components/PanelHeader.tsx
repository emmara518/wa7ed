import React from 'react';

interface PanelHeaderProps {
  eyebrow: string;
  title: string;
  titleId?: string;
  description?: string;
  actions?: React.ReactNode;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({
  eyebrow,
  title,
  titleId,
  description,
  actions,
}) => {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="type-caption text-[#B84100]">{eyebrow}</p>
        <h1 id={titleId} className="type-h1 mt-0.5 text-[#003F2D]">
          {title}
        </h1>
        {description && (
          <p className="type-body mt-1.5 max-w-2xl text-[#526A5F]">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
};
