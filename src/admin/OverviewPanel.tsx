import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  LayoutGrid,
  Loader2,
  Plus,
  RefreshCw,
  Settings,
  Tag,
  UtensilsCrossed,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { PrimaryButton, SecondaryButton } from '../components/ui';
import { buildAdminItems, buildAdminOffers } from './data';
import { PanelHeader } from './components/PanelHeader';
import { StatCard } from './components/StatCard';
import {
  formatLastUpdated,
  syncStatusDescription,
  syncStatusLabel,
} from './utils';

interface OverviewPanelProps {
  onAddItem: () => void;
  onOpenItems: () => void;
  onOpenSettings: () => void;
}

const STATUS_STYLES = {
  live: 'border-[#0F7B4F]/25 bg-[#0F7B4F]/10 text-[#0B5A3A]',
  connecting: 'border-[#D04200]/25 bg-[#D04200]/10 text-[#B84100]',
  offline: 'border-[#B3261E]/25 bg-[#B3261E]/10 text-[#8F1D17]',
};

const STATUS_DOTS = {
  live: 'bg-[#0F7B4F]',
  connecting: 'bg-[#D04200]',
  offline: 'bg-[#B3261E]',
};

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  onAddItem,
  onOpenItems,
  onOpenSettings,
}) => {
  const { items, categories, offers, overrides, syncStatus, refresh } =
    useMenuData();
  const [refreshing, setRefreshing] = useState(false);

  const itemRows = useMemo(
    () => buildAdminItems(items, overrides),
    [items, overrides]
  );
  const offerRows = useMemo(
    () => buildAdminOffers(offers, overrides),
    [offers, overrides]
  );

  const activeItems = useMemo(
    () => itemRows.filter((row) => !row.deleted),
    [itemRows]
  );
  const availableCount = activeItems.filter((row) => row.item.available).length;
  const unavailableCount = activeItems.length - availableCount;
  const deletedCount = itemRows.length - activeItems.length;

  const itemRowsById = useMemo(
    () => new Map(itemRows.map((row) => [row.item.id, row])),
    [itemRows]
  );
  const activeOffers = offerRows.filter((row) => {
    const linked = itemRowsById.get(row.offer.linkedMenuItemId);
    return !row.deleted && Boolean(linked) && !linked?.deleted;
  });
  const hiddenOffers = offerRows.length - activeOffers.length;

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    activeItems.forEach((row) => {
      counts.set(
        row.item.categoryId,
        (counts.get(row.item.categoryId) ?? 0) + 1
      );
    });
    return categories.map((category) => ({
      category,
      count: counts.get(category.id) ?? 0,
    }));
  }, [activeItems, categories]);

  const maxCategoryCount = Math.max(
    1,
    ...categoryCounts.map((entry) => entry.count)
  );

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const StatusIcon =
    syncStatus === 'live' ? Wifi : syncStatus === 'offline' ? WifiOff : Loader2;

  return (
    <section>
      <PanelHeader
        eyebrow="نظرة عامة"
        title="المنيو في نظرة واحدة"
        description="تابع حالة الأصناف والعروض، وابدأ أي تعديل من هنا."
        actions={
          <PrimaryButton onClick={onAddItem}>
            <Plus className="h-4 w-4" />
            <span>إضافة صنف</span>
          </PrimaryButton>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="إجمالي الأصناف"
          value={activeItems.length}
          hint="ظاهرة في منيو العملاء"
          icon={<UtensilsCrossed className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="أصناف متاحة"
          value={availableCount}
          hint="جاهزة للطلب دلوقتي"
          icon={<CheckCircle2 className="h-4 w-4" />}
          tone="green"
        />
        <StatCard
          label="غير متاح / محذوف"
          value={unavailableCount + deletedCount}
          hint={`${unavailableCount} غير متاح · ${deletedCount} محذوف`}
          icon={<EyeOff className="h-4 w-4" />}
          tone="red"
        />
        <StatCard
          label="الأقسام"
          value={categories.length}
          hint="أقسام المنيو الأساسية"
          icon={<LayoutGrid className="h-4 w-4" />}
          tone="muted"
        />
        <StatCard
          label="العروض"
          value={activeOffers.length}
          hint={
            hiddenOffers > 0
              ? `${hiddenOffers} عرض مخفي`
              : 'كل العروض ظاهرة للعملاء'
          }
          icon={<Tag className="h-4 w-4" />}
          tone="orange"
          className="col-span-2 xl:col-span-1"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <div className="order-2 space-y-5 xl:order-1 xl:col-span-2">
          <div className="rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.05)] sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-dashed border-[#003F2D]/12 pb-3">
              <div>
                <h2 className="type-product-title text-[#003F2D]">
                  توزيع الأصناف على الأقسام
                </h2>
                <p className="mt-0.5 text-[11px] font-semibold text-[#526A5F]">
                  {activeItems.length} صنف ظاهر على {categories.length} قسم.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenItems}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2 text-[11px] font-bold text-[#B84100] transition-colors hover:bg-[#D04200]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
              >
                <span>إدارة الأصناف</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>

            {activeItems.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-[#003F2D]/15 bg-[#FFF4E5] px-4 py-6 text-center">
                <p className="text-xs font-bold text-[#003F2D]">
                  لسه مفيش أصناف ظاهرة في المنيو
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#526A5F]">
                  أضف أول صنف أو استعيد الأصناف المحذوفة من شاشة الأصناف.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-x-7 gap-y-3.5 sm:grid-cols-2">
                {categoryCounts.map(({ category, count }) => (
                  <div key={category.id}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-bold text-[#003F2D]">
                        {category.name}
                      </span>
                      <span
                        className={`shrink-0 text-[11px] font-extrabold tabular-nums ${
                          count > 0 ? 'text-[#B84100]' : 'text-[#526A5F]'
                        }`}
                      >
                        {count}
                      </span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#003F2D]/10">
                      <div
                        className="h-full rounded-full bg-[#D04200] transition-[width] duration-300"
                        style={{
                          width: `${(count / maxCategoryCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="order-1 flex flex-col gap-5 xl:order-2">
          <div className="order-2 rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.05)] sm:p-5 xl:order-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="type-product-title text-[#003F2D]">
                حالة المزامنة
              </h2>
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${STATUS_STYLES[syncStatus]}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[syncStatus]} ${
                    syncStatus === 'connecting' ? 'animate-pulse' : ''
                  }`}
                />
                {syncStatusLabel(syncStatus)}
              </span>
            </div>

            <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-[#FFF4E5] px-3 py-2.5">
              <StatusIcon
                aria-hidden="true"
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  syncStatus === 'connecting' ? 'animate-spin' : ''
                } ${
                  syncStatus === 'live'
                    ? 'text-[#0F7B4F]'
                    : syncStatus === 'offline'
                      ? 'text-[#B3261E]'
                      : 'text-[#B84100]'
                }`}
              />
              <p className="text-[11px] font-semibold leading-relaxed text-[#526A5F]">
                {syncStatusDescription(syncStatus)}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#003F2D]/12 pt-3">
              <span className="text-[11px] font-semibold text-[#526A5F]">
                آخر تحديث
              </span>
              <span className="text-left text-[11px] font-bold text-[#003F2D]">
                {formatLastUpdated(overrides.updatedAt)}
              </span>
            </div>

            <SecondaryButton
              variant="cream"
              fullWidth
              onClick={handleRefresh}
              disabled={refreshing}
              className="mt-3"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'بنحدّث البيانات...' : 'تحديث البيانات'}</span>
            </SecondaryButton>
          </div>

          <div className="order-1 rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.05)] sm:p-5 xl:order-2">
            <h2 className="type-product-title text-[#003F2D]">
              إجراءات سريعة
            </h2>
            <p className="mt-0.5 text-[11px] font-semibold text-[#526A5F]">
              اختصر الطريق لأكتر المهام اليومية.
            </p>

            <div className="mt-3 space-y-2.5">
              <PrimaryButton fullWidth onClick={onAddItem}>
                <Plus className="h-4 w-4" />
                <span>إضافة صنف جديد</span>
              </PrimaryButton>

              <a
                href="#/"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#003F2D]/20 bg-[#FFF4E5] px-5 py-2.5 font-display text-sm font-bold text-[#003F2D] transition-colors hover:bg-[#ffe8cc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>عرض منيو العملاء</span>
              </a>

              <SecondaryButton
                variant="green"
                fullWidth
                onClick={onOpenSettings}
              >
                <Settings className="h-4 w-4" />
                <span>إعدادات المطعم</span>
              </SecondaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
