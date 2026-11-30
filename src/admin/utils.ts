import type { PriceVariant } from '../types/menu';
import type { MenuSyncStatus } from '../menu/MenuDataContext';

/** Friendly Arabic timestamp used across the dashboard. */
export function formatLastUpdated(value?: string | null): string {
  if (!value) return 'لسه مفيش تعديلات محفوظة';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('ar-EG-u-nu-latn', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatPrice(value: number): string {
  return `${value} ج`;
}

export function priceRangeLabel(variants: PriceVariant[]): string {
  const prices = variants
    .map((variant) => variant.price)
    .filter((price) => Number.isFinite(price));

  if (prices.length === 0) return 'بدون سعر';
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatPrice(min)
    : `من ${min} إلى ${max} ج`;
}

export function parseTagsInput(value: string): string[] | undefined {
  const tags = Array.from(
    new Set(
      value
        .split(/[,،]/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    )
  );
  return tags.length > 0 ? tags : undefined;
}

export function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function normalizeSearch(value: string): string {
  return value.trim().toLowerCase();
}

export function syncStatusLabel(status: MenuSyncStatus): string {
  if (status === 'live') return 'مباشر';
  if (status === 'connecting') return 'بيتصل...';
  return 'غير متصل';
}

export function syncStatusDescription(status: MenuSyncStatus): string {
  if (status === 'live') {
    return 'متصل. أي تعديل بيتحفظ ويظهر فوراً في منيو العملاء.';
  }
  if (status === 'connecting') {
    return 'بنجهّز الاتصال بخدمة المزامنة. المنيو الأساسي ظاهر لحد ما الاتصال يكتمل.';
  }
  return 'المزامنة اللحظية مش متاحة دلوقتي. المنيو الأساسي ظاهر، وجرّب التحديث أو راجع الاتصال.';
}
