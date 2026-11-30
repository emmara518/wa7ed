import React from 'react';

export const inputClass =
  'w-full min-h-[44px] rounded-xl border border-[#003F2D]/15 bg-[#FFF4E5] px-3.5 py-2.5 text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] transition-colors focus:border-[#D04200] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FFFDF9] disabled:cursor-not-allowed disabled:opacity-60';

export const selectClass = `${inputClass} cursor-pointer`;

export const textareaClass = `${inputClass} min-h-[92px] resize-y leading-relaxed`;

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared label + hint + inline error wrapper. Inputs should point their
 * aria-describedby at `${id}-hint` / `${id}-error` when those are present.
 */
export const Field: React.FC<FieldProps> = ({
  id,
  label,
  hint,
  error,
  required = false,
  children,
  className = '',
}) => {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center gap-1 text-xs font-bold text-[#003F2D]"
      >
        <span>{label}</span>
        {required && (
          <span aria-hidden="true" className="text-[#B3261E]">
            *
          </span>
        )}
        {required && <span className="sr-only">(مطلوب)</span>}
      </label>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-[11px] font-bold leading-relaxed text-[#B3261E]"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-[11px] font-medium leading-relaxed text-[#526A5F]"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export function fieldDescribedBy(
  id: string,
  error?: string,
  hint?: string
): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
