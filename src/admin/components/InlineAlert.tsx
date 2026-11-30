import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

type AlertTone = 'error' | 'warning' | 'info' | 'success';

const TONE_STYLES: Record<AlertTone, string> = {
  error: 'border-[#B3261E]/25 bg-[#B3261E]/7 text-[#7A1712]',
  warning: 'border-[#D04200]/25 bg-[#D04200]/8 text-[#7A2A00]',
  info: 'border-[#003F2D]/15 bg-[#003F2D]/6 text-[#003F2D]',
  success: 'border-[#0F7B4F]/25 bg-[#0F7B4F]/8 text-[#0B5A3A]',
};

const ICONS = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle2,
};

interface InlineAlertProps {
  id?: string;
  tone?: AlertTone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}

export const InlineAlert: React.FC<InlineAlertProps> = ({
  id,
  tone = 'info',
  title,
  children,
  className = '',
}) => {
  const Icon = ICONS[tone];

  return (
    <div
      id={id}
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 ${TONE_STYLES[tone]} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      <div className="min-w-0">
        {title && <p className="text-xs font-extrabold leading-snug">{title}</p>}
        {children && (
          <div className={`text-[11px] font-semibold leading-relaxed ${title ? 'mt-0.5' : ''}`}>
            {children}
          </div>
        )}
      </div>
    </div>
  );
};
