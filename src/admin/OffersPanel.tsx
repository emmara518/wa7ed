import React, { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tag,
} from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import {
  Badge,
  EmptyState,
  IconButton,
  PrimaryButton,
  ProductImage,
} from '../components/ui';
import { buildAdminItems, buildAdminOffers } from './data';
import type { AdminOfferRow } from './data';
import { OfferEditor } from './OfferEditor';
import { PanelHeader } from './components/PanelHeader';
import { useToast } from './components/Toast';
import { inputClass } from './components/Field';
import { adminApi, getAdminErrorMessage, isUnauthorizedError } from './api';
import { normalizeSearch } from './utils';

interface OffersPanelProps {
  openCreateSignal?: number;
  onConsumeCreateSignal?: () => void;
}

interface EditorState {
  open: boolean;
  mode: 'create' | 'edit';
  row: AdminOfferRow | null;
}

const CLOSED_EDITOR: EditorState = { open: false, mode: 'create', row: null };

export const OffersPanel: React.FC<OffersPanelProps> = ({
  openCreateSignal = 0,
  onConsumeCreateSignal,
}) => {
  const { items, offers, overrides, refresh } = useMenuData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState>(CLOSED_EDITOR);

  const rows = useMemo(
    () => buildAdminOffers(offers, overrides),
    [offers, overrides]
  );
  const itemRows = useMemo(
    () => buildAdminItems(items, overrides),
    [items, overrides]
  );
  const itemById = useMemo(
    () => new Map(itemRows.map((row) => [row.item.id, row])),
    [itemRows]
  );

  const visibleCount = rows.filter((row) => {
    const linked = itemById.get(row.offer.linkedMenuItemId);
    return !row.deleted && Boolean(linked) && !linked?.deleted;
  }).length;
  const hiddenCount = rows.length - visibleCount;

  const filteredRows = useMemo(() => {
    const query = normalizeSearch(search);
    return rows
      .filter((row) => {
        if (!query) return true;
        const linked = itemById.get(row.offer.linkedMenuItemId);
        const haystack = [
          row.offer.title,
          row.offer.subtitle,
          row.offer.badge,
          row.offer.contents.join(' '),
          linked?.item.name ?? '',
          row.offer.id,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      })
      .sort((a, b) => Number(a.deleted) - Number(b.deleted));
  }, [rows, search, itemById]);

  useEffect(() => {
    if (openCreateSignal > 0) {
      setEditor({ open: true, mode: 'create', row: null });
      onConsumeCreateSignal?.();
    }
  }, [openCreateSignal, onConsumeCreateSignal]);

  const handleRestore = async (row: AdminOfferRow) => {
    if (pendingId) return;
    setPendingId(row.offer.id);
    try {
      await adminApi.restoreOffer(row.offer.id);
      await refresh();
      showToast('تم استعادة العرض للمنيو.');
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setPendingId(null);
    }
  };

  return (
    <section>
      <PanelHeader
        eyebrow="العروض والبوكسات"
        title="عروض المنيو"
        description="عدّل الأسعار والمحتويات، أضف عروض جديدة، وتحكم في ظهور العروض للعملاء."
        actions={
          <PrimaryButton
            onClick={() => setEditor({ open: true, mode: 'create', row: null })}
          >
            <Plus className="h-4 w-4" />
            <span>إضافة عرض</span>
          </PrimaryButton>
        }
      />

      <div className="mb-4 rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-3 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <label
              htmlFor="admin-offer-search"
              className="mb-1 block text-[11px] font-bold text-[#003F2D]"
            >
              بحث في العروض
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526A5F]"
              />
              <input
                id="admin-offer-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="اسم العرض، الشارة، أو الصنف المرتبط"
                className={`${inputClass} pr-10`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#003F2D]/10 bg-[#FFF4E5] px-3 py-1.5 text-[11px] font-bold text-[#003F2D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F7B4F]" aria-hidden="true" />
              ظاهرة: <span className="tabular-nums">{visibleCount}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#003F2D]/10 bg-[#FFF4E5] px-3 py-1.5 text-[11px] font-bold text-[#526A5F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B3261E]" aria-hidden="true" />
              مخفية: <span className="tabular-nums">{hiddenCount}</span>
            </span>
          </div>
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <EmptyState
          icon={<Tag className="h-7 w-7" />}
          eyebrow="العروض"
          title={rows.length === 0 ? 'لسه مفيش عروض' : 'مفيش عروض مطابقة'}
          description={
            rows.length === 0
              ? 'أضف أول عرض أو بوكس واربطه بصنف من المنيو عشان يظهر للعملاء.'
              : 'جرّب كلمة بحث تانية، أو امسح البحث عشان تشوف كل العروض.'
          }
          primaryActionLabel={
            rows.length === 0 ? 'إضافة أول عرض' : 'مسح البحث'
          }
          onPrimaryAction={
            rows.length === 0
              ? () => setEditor({ open: true, mode: 'create', row: null })
              : () => setSearch('')
          }
        />
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {filteredRows.map((row) => {
            const linked = itemById.get(row.offer.linkedMenuItemId);
            const rowPending = pendingId === row.offer.id;

            return (
              <li key={row.offer.id}>
                <article
                  className={`flex h-full flex-col overflow-hidden rounded-2xl border shadow-[0_4px_16px_rgba(0,40,28,0.05)] sm:flex-row ${
                    row.deleted
                      ? 'border-[#B3261E]/15 bg-[#FFF8F2]'
                      : 'border-[#003F2D]/10 bg-[#FFFDF9]'
                  }`}
                >
                  <ProductImage
                    key={row.offer.image || 'no-image'}
                    src={row.offer.image}
                    alt={row.offer.title}
                    visualType="photo"
                    zoomOnHover={false}
                    className={`h-36 w-full shrink-0 sm:h-auto sm:w-36 ${
                      row.deleted ? 'opacity-50 saturate-50' : ''
                    }`}
                  />

                  <div className="flex min-w-0 flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.offer.badge && (
                        <Badge variant="orange">{row.offer.badge}</Badge>
                      )}
                      {row.deleted && (
                        <Badge
                          variant="muted"
                          className="border border-[#B3261E]/20 bg-[#B3261E]/10 text-[#8F1D17]"
                        >
                          مخفي
                        </Badge>
                      )}
                      {row.isCustom && <Badge variant="cream">عرض مضاف</Badge>}
                      {!row.deleted && (!linked || linked.deleted) && (
                        <Badge
                          variant="muted"
                          className="border border-[#D04200]/25 bg-[#D04200]/10 text-[#B84100]"
                        >
                          {linked
                            ? 'الصنف المرتبط محذوف'
                            : 'الصنف المرتبط مش موجود'}
                        </Badge>
                      )}
                    </div>

                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <h2 className="type-product-title text-[#0A261B]">
                        {row.offer.title}
                      </h2>
                      <span className="shrink-0 font-display text-lg font-extrabold tabular-nums text-[#B84100]">
                        {row.offer.price} ج
                      </span>
                    </div>

                    {row.offer.subtitle && (
                      <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-[#526A5F]">
                        {row.offer.subtitle}
                      </p>
                    )}

                    {row.offer.contents.length > 0 && (
                      <p className="mt-2 line-clamp-2 text-[11px] font-medium leading-relaxed text-[#526A5F]">
                        {row.offer.contents.join(' · ')}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold text-[#526A5F]">
                      <span>
                        الصنف المرتبط:{' '}
                        <span className="text-[#003F2D]">
                          {linked?.item.name ?? 'غير موجود'}
                          {linked?.deleted ? ' (محذوف)' : ''}
                        </span>
                      </span>
                      {row.offer.validityNote && (
                        <span className="line-clamp-1">{row.offer.validityNote}</span>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                      <span className="text-[10px] font-semibold text-[#526A5F]">
                        {row.deleted
                          ? 'مش ظاهر في منيو العملاء'
                          : !linked
                            ? 'هيتخفي — الصنف المرتبط مش موجود'
                            : linked.deleted
                              ? 'هيتخفي تلقائياً للعملاء'
                              : 'ظاهر في منيو العملاء'}
                      </span>

                      <div className="flex items-center gap-1">
                        {row.deleted && (
                          <button
                            type="button"
                            onClick={() => handleRestore(row)}
                            disabled={pendingId !== null}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#003F2D]/15 bg-[#FFFDF9] px-3 text-xs font-bold text-[#003F2D] transition-colors hover:bg-[#FFF4E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {rowPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RotateCcw className="h-4 w-4" />
                            )}
                            <span>استعادة</span>
                          </button>
                        )}

                        <IconButton
                          variant="light"
                          onClick={() =>
                            setEditor({ open: true, mode: 'edit', row })
                          }
                          aria-label={`تعديل ${row.offer.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </IconButton>
                      </div>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      <OfferEditor
        open={editor.open}
        mode={editor.mode}
        offer={editor.row?.offer ?? null}
        hidden={editor.row?.deleted ?? false}
        onClose={() => setEditor((previous) => ({ ...previous, open: false }))}
      />
    </section>
  );
};
