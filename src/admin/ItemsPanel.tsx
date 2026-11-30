import React, { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  UtensilsCrossed,
} from 'lucide-react';
import type { CategoryId } from '../types/menu';
import { useMenuData } from '../menu/MenuDataContext';
import {
  Badge,
  EmptyState,
  IconButton,
  PrimaryButton,
  ProductImage,
} from '../components/ui';
import { buildAdminItems } from './data';
import type { AdminItemRow } from './data';
import { ItemEditor } from './ItemEditor';
import { PanelHeader } from './components/PanelHeader';
import { Toggle } from './components/Toggle';
import { useToast } from './components/Toast';
import { inputClass, selectClass } from './components/Field';
import { adminApi, getAdminErrorMessage, isUnauthorizedError } from './api';
import { normalizeSearch, priceRangeLabel } from './utils';

type AvailabilityFilter = 'all' | 'available' | 'unavailable';

interface ItemsPanelProps {
  openCreateSignal?: number;
  onConsumeCreateSignal?: () => void;
}

interface EditorState {
  open: boolean;
  mode: 'create' | 'edit';
  row: AdminItemRow | null;
}

const CLOSED_EDITOR: EditorState = { open: false, mode: 'create', row: null };

export const ItemsPanel: React.FC<ItemsPanelProps> = ({
  openCreateSignal = 0,
  onConsumeCreateSignal,
}) => {
  const { items, categories, overrides, refresh } = useMenuData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>('all');
  const [showDeleted, setShowDeleted] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [optimisticAvailability, setOptimisticAvailability] = useState<
    Record<string, boolean>
  >({});
  const [editor, setEditor] = useState<EditorState>(CLOSED_EDITOR);

  const rows = useMemo(
    () => buildAdminItems(items, overrides),
    [items, overrides]
  );

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories]
  );

  const deletedCount = useMemo(
    () => rows.filter((row) => row.deleted).length,
    [rows]
  );

  // Clear optimistic values as soon as the provider receives fresh state.
  useEffect(() => {
    setOptimisticAvailability({});
  }, [overrides]);

  useEffect(() => {
    if (openCreateSignal > 0) {
      setEditor({ open: true, mode: 'create', row: null });
      onConsumeCreateSignal?.();
    }
  }, [openCreateSignal, onConsumeCreateSignal]);

  const filteredRows = useMemo(() => {
    const query = normalizeSearch(search);

    return rows
      .filter((row) => {
        if (!showDeleted && row.deleted) return false;

        if (categoryFilter !== 'all' && row.item.categoryId !== categoryFilter) {
          return false;
        }

        const available =
          optimisticAvailability[row.item.id] ?? row.item.available;
        if (
          availabilityFilter === 'available' &&
          (row.deleted || !available)
        ) {
          return false;
        }
        if (
          availabilityFilter === 'unavailable' &&
          !row.deleted &&
          available
        ) {
          return false;
        }

        if (query) {
          const haystack = [
            row.item.name,
            row.item.subCategory,
            row.item.id,
            categoryNames.get(row.item.categoryId) ?? '',
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        return true;
      })
      .sort((a, b) => Number(a.deleted) - Number(b.deleted));
  }, [
    rows,
    showDeleted,
    categoryFilter,
    availabilityFilter,
    optimisticAvailability,
    search,
    categoryNames,
  ]);

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'all' ||
    availabilityFilter !== 'all' ||
    showDeleted;

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
    setShowDeleted(false);
  };

  const handleToggleAvailability = async (row: AdminItemRow) => {
    if (row.deleted || pendingId) return;

    const previous =
      optimisticAvailability[row.item.id] ?? row.item.available;
    const next = !previous;

    setOptimisticAvailability((current) => ({
      ...current,
      [row.item.id]: next,
    }));
    setPendingId(row.item.id);

    try {
      await adminApi.updateItem(row.item.id, { available: next });
      await refresh();
      showToast(
        next
          ? 'تم تفعيل الصنف للطلب من جديد.'
          : 'تم إيقاف الصنف مؤقتاً. لسه ظاهر في المنيو كغير متاح.'
      );
    } catch (caught) {
      setOptimisticAvailability((current) => {
        const copy = { ...current };
        delete copy[row.item.id];
        return copy;
      });
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setPendingId(null);
    }
  };

  const handleRestore = async (row: AdminItemRow) => {
    if (pendingId) return;
    setPendingId(row.item.id);
    try {
      await adminApi.restoreItem(row.item.id);
      await refresh();
      showToast('تم استعادة الصنف للمنيو.');
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section aria-labelledby="items-panel-title">
      <PanelHeader
        eyebrow="إدارة المنيو"
        title="كل الأصناف"
        titleId="items-panel-title"
        description="عدّل الأسعار والإتاحة، أضف أصناف جديدة، واستعيد المحذوف في أي وقت."
        actions={
          <PrimaryButton
            onClick={() => setEditor({ open: true, mode: 'create', row: null })}
          >
            <Plus className="h-4 w-4" />
            <span>إضافة صنف</span>
          </PrimaryButton>
        }
      />

      <div className="mb-4 rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-3 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:p-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
          <div>
            <label
              htmlFor="admin-item-search"
              className="mb-1 block text-[11px] font-bold text-[#003F2D]"
            >
              بحث
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A5F]"
              />
              <input
                id="admin-item-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="اسم الصنف، النوع، أو الكود"
                className={`${inputClass} pr-10`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-item-category"
              className="mb-1 block text-[11px] font-bold text-[#003F2D]"
            >
              القسم
            </label>
            <select
              id="admin-item-category"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as 'all' | CategoryId)
              }
              className={selectClass}
            >
              <option value="all">كل الأقسام</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="admin-item-availability"
              className="mb-1 block text-[11px] font-bold text-[#003F2D]"
            >
              حالة الإتاحة
            </label>
            <select
              id="admin-item-availability"
              value={availabilityFilter}
              onChange={(event) =>
                setAvailabilityFilter(event.target.value as AvailabilityFilter)
              }
              className={selectClass}
            >
              <option value="all">كل الحالات</option>
              <option value="available">متاح</option>
              <option value="unavailable">غير متاح</option>
            </select>
          </div>

          <div className="flex items-center xl:pb-0.5">
            <Toggle
              checked={showDeleted}
              onChange={setShowDeleted}
              label={`إظهار المحذوفة (${deletedCount})`}
              ariaLabel="إظهار الأصناف المحذوفة"
            />
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#003F2D]/10 pt-2.5 text-[11px] font-semibold text-[#526A5F]">
          <span>
            بنعرض <span className="tabular-nums text-[#003F2D]">{filteredRows.length}</span>{' '}
            من إجمالي <span className="tabular-nums text-[#003F2D]">{rows.length}</span> صنف
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[#B84100] transition-colors hover:bg-[#D04200]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
            >
              مسح الفلاتر
            </button>
          )}
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-7 w-7" />}
          eyebrow="الأصناف"
          title={rows.length === 0 ? 'لسه مفيش أصناف' : 'مفيش نتائج مطابقة'}
          description={
            rows.length === 0
              ? 'ابدأ بإضافة أول صنف للمنيو وحدد أحجامه وأسعاره.'
              : 'جرّب تغيّر كلمة البحث أو الفلاتر، أو امسح الفلاتر واعرض كل الأصناف.'
          }
          primaryActionLabel={
            rows.length === 0 ? 'إضافة أول صنف' : 'مسح الفلاتر'
          }
          onPrimaryAction={
            rows.length === 0
              ? () => setEditor({ open: true, mode: 'create', row: null })
              : resetFilters
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {filteredRows.map((row) => {
            const available =
              optimisticAvailability[row.item.id] ?? row.item.available;
            const rowPending = pendingId === row.item.id;
            const actionsDisabled = pendingId !== null;

            const actionButtons = (
              <div className="flex shrink-0 items-center gap-1">
                {row.deleted ? (
                  <button
                    type="button"
                    onClick={() => handleRestore(row)}
                    disabled={actionsDisabled}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#003F2D]/15 bg-[#FFFDF9] px-3 text-xs font-bold text-[#003F2D] transition-colors hover:bg-[#FFF4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {rowPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                    <span>استعادة</span>
                  </button>
                ) : (
                  <Toggle
                    checked={available}
                    onChange={() => handleToggleAvailability(row)}
                    disabled={actionsDisabled}
                    ariaLabel={`تغيير إتاحة ${row.item.name}`}
                    label={available ? 'متاح' : 'موقوف'}
                  />
                )}

                <IconButton
                  variant="light"
                  onClick={() => setEditor({ open: true, mode: 'edit', row })}
                  aria-label={`تعديل ${row.item.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </IconButton>
              </div>
            );

            return (
              <li
                key={row.item.id}
                className={`rounded-2xl border p-3 shadow-[0_3px_14px_rgba(0,40,28,0.04)] sm:p-4 ${
                  row.deleted
                    ? 'border-[#B3261E]/15 bg-[#FFF8F2]'
                    : 'border-[#003F2D]/10 bg-[#FFFDF9]'
                }`}
              >
                <div className="flex flex-wrap items-start gap-3 xl:flex-nowrap xl:items-center">
                  <ProductImage
                    key={row.item.image ?? 'no-image'}
                    src={row.item.image}
                    alt={row.item.name}
                    visualType={row.item.visualType}
                    zoomOnHover={false}
                    className={`h-16 w-16 shrink-0 rounded-xl sm:h-20 sm:w-20 ${
                      row.deleted ? 'opacity-50 saturate-50' : ''
                    }`}
                  />

                  <div className="min-w-0 flex-1 basis-[180px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2
                        className={`type-product-title text-[#0A261B] ${
                          row.deleted ? 'line-through decoration-[#B3261E]/50' : ''
                        }`}
                      >
                        {row.item.name}
                      </h2>
                      {row.deleted && (
                        <Badge
                          variant="muted"
                          className="border border-[#B3261E]/20 bg-[#B3261E]/10 text-[#8F1D17]"
                        >
                          محذوف
                        </Badge>
                      )}
                      {!row.deleted && !available && (
                        <Badge variant="muted">غير متاح</Badge>
                      )}
                      {row.isCustom && <Badge variant="cream">صنف مضاف</Badge>}
                    </div>

                    <p className="mt-1 truncate text-[11px] font-semibold text-[#526A5F] xl:hidden">
                      {categoryNames.get(row.item.categoryId) ?? row.item.categoryId}
                      {' · '}
                      {row.item.subCategory}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 xl:hidden">
                      <span className="text-xs font-bold tabular-nums text-[#B84100]">
                        {priceRangeLabel(row.item.variants)}
                      </span>
                      <span className="text-[10px] font-semibold text-[#526A5F]">
                        {row.item.variants.length}{' '}
                        {row.item.variants.length === 1 ? 'حجم' : 'أحجام'}
                      </span>
                      <span
                        dir="ltr"
                        className="hidden text-[10px] font-semibold text-[#526A5F] sm:inline"
                      >
                        {row.item.id}
                      </span>
                    </div>
                  </div>

                  <div className="hidden w-40 shrink-0 xl:block">
                    <p className="truncate text-[11px] font-bold text-[#003F2D]">
                      {categoryNames.get(row.item.categoryId) ?? row.item.categoryId}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] font-semibold text-[#526A5F]">
                      {row.item.subCategory}
                    </p>
                  </div>

                  <div className="hidden w-36 shrink-0 xl:block">
                    <p className="whitespace-nowrap text-xs font-bold tabular-nums text-[#B84100]">
                      {priceRangeLabel(row.item.variants)}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#526A5F]">
                      {row.item.variants.length}{' '}
                      {row.item.variants.length === 1 ? 'حجم' : 'أحجام'}
                    </p>
                  </div>

                  <div className="ms-auto hidden shrink-0 items-center gap-1 sm:flex xl:ms-0">
                    {actionButtons}
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 border-t border-dashed border-[#003F2D]/10 pt-2 text-[10px] font-semibold text-[#526A5F] sm:hidden">
                  <span className="min-w-0 truncate">
                    {row.deleted
                      ? 'الصنف مخفي عن منيو العملاء'
                      : available
                        ? 'ظاهر للعملاء ومتاح للطلب'
                        : 'ظاهر للعملاء كغير متاح'}
                    {rowPending ? ' · بيتحدّث...' : ''}
                  </span>
                  {actionButtons}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ItemEditor
        open={editor.open}
        mode={editor.mode}
        item={editor.row?.item ?? null}
        deleted={editor.row?.deleted ?? false}
        defaultCategoryId={
          categoryFilter !== 'all' ? categoryFilter : undefined
        }
        onClose={() => setEditor((previous) => ({ ...previous, open: false }))}
      />
    </section>
  );
};
