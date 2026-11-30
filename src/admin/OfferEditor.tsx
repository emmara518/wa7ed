import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Loader2,
  Plus,
  RotateCcw,
  Tag,
  Trash2,
} from 'lucide-react';
import type { OfferDeal } from '../types/menu';
import type { OfferOverride } from '../menu/types';
import { useMenuData } from '../menu/MenuDataContext';
import {
  ConfirmDialog,
  PrimaryButton,
  ProductImage,
  SecondaryButton,
} from '../components/ui';
import { AdminModal } from './components/AdminModal';
import {
  Field,
  fieldDescribedBy,
  inputClass,
  selectClass,
  textareaClass,
} from './components/Field';
import { InlineAlert } from './components/InlineAlert';
import { Toggle } from './components/Toggle';
import { useToast } from './components/Toast';
import { buildAdminItems } from './data';
import { adminApi, getAdminErrorMessage, isUnauthorizedError } from './api';
import { parseLines } from './utils';

interface OfferEditorProps {
  open: boolean;
  mode: 'create' | 'edit';
  offer: OfferDeal | null;
  hidden?: boolean;
  onClose: () => void;
}

interface OfferFormState {
  title: string;
  subtitle: string;
  price: string;
  badge: string;
  validityNote: string;
  contents: string;
  image: string;
  linkedMenuItemId: string;
  hidden: boolean;
}

function emptyOfferForm(linkedItemId: string): OfferFormState {
  return {
    title: '',
    subtitle: '',
    price: '',
    badge: '',
    validityNote: '',
    contents: '',
    image: '',
    linkedMenuItemId: linkedItemId,
    hidden: false,
  };
}

function formFromOffer(offer: OfferDeal, hidden: boolean): OfferFormState {
  return {
    title: offer.title,
    subtitle: offer.subtitle,
    price: String(offer.price),
    badge: offer.badge,
    validityNote: offer.validityNote,
    contents: offer.contents.join('\n'),
    image: offer.image,
    linkedMenuItemId: offer.linkedMenuItemId,
    hidden,
  };
}

export const OfferEditor: React.FC<OfferEditorProps> = ({
  open,
  mode,
  offer,
  hidden = false,
  onClose,
}) => {
  const { items, overrides, refresh } = useMenuData();
  const { showToast } = useToast();

  const itemRows = useMemo(
    () => buildAdminItems(items, overrides),
    [items, overrides]
  );
  const linkedOptions = useMemo(
    () =>
      [...itemRows].sort((a, b) => Number(a.deleted) - Number(b.deleted)),
    [itemRows]
  );

  const [form, setForm] = useState<OfferFormState>(() =>
    offer
      ? formFromOffer(offer, hidden)
      : emptyOfferForm(linkedOptions[0]?.item.id ?? '')
  );
  const [errors, setErrors] = useState<{
    title?: string;
    price?: string;
    linked?: string;
    contents?: string;
  }>({});
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(
      offer
        ? formFromOffer(offer, hidden)
        : emptyOfferForm(linkedOptions[0]?.item.id ?? '')
    );
    setErrors({});
    setSaving(false);
    setDeleteOpen(false);
    // Initialise from the row when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const updateForm = (patch: Partial<OfferFormState>) => {
    setForm((previous) => ({ ...previous, ...patch }));
  };

  const handleClose = () => {
    if (saving) return;
    onClose();
  };

  const selectedLink = itemRows.find(
    (row) => row.item.id === form.linkedMenuItemId
  );

  const validate = () => {
    const nextErrors: typeof errors = {};
    if (!form.title.trim()) nextErrors.title = 'اكتب اسم العرض.';

    const price = Number(form.price);
    if (
      !form.price.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      nextErrors.price = 'اكتب سعر صحيح أكبر من صفر.';
    }

    if (!form.linkedMenuItemId) {
      nextErrors.linked = 'اختر الصنف المرتبط بالعرض.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    if (!validate()) {
      if (!form.title.trim()) titleRef.current?.focus();
      return;
    }

    const title = form.title.trim();
    const subtitle = form.subtitle.trim();
    const price = Math.round(Number(form.price) * 100) / 100;
    const badge = form.badge.trim();
    const validityNote = form.validityNote.trim();
    const contents = parseLines(form.contents);
    const linkedMenuItemId = form.linkedMenuItemId;
    const fallbackImage = selectedLink?.item.image ?? '';
    const image = form.image.trim() || fallbackImage;

    setSaving(true);
    try {
      if (mode === 'create') {
        const id = `offer-custom-${Date.now()}`;
        const newOffer: OfferDeal = {
          id,
          title,
          subtitle,
          price,
          contents,
          badge,
          validityNote,
          image,
          linkedMenuItemId,
        };

        await adminApi.createOffer(newOffer);

        let hideFailed = false;
        if (form.hidden) {
          try {
            await adminApi.updateOffer(id, { deleted: true });
          } catch {
            hideFailed = true;
          }
        }

        await refresh();

        if (hideFailed) {
          showToast(
            'تم إضافة العرض لكن تعذّر إخفاؤه. جرّب تخفيه من قائمة العروض.',
            'error'
          );
        } else {
          showToast(
            form.hidden
              ? 'تم إضافة العرض وحفظه كعرض مخفي.'
              : 'تم إضافة العرض للمنيو بنجاح.'
          );
        }
        onClose();
      } else if (offer) {
        const patch: OfferOverride = {
          title,
          subtitle,
          price,
          contents,
          badge,
          validityNote,
          image,
          linkedMenuItemId,
          deleted: form.hidden,
        };
        await adminApi.updateOffer(offer.id, patch);
        await refresh();

        if (form.hidden && !hidden) {
          showToast('تم إخفاء العرض من منيو العملاء.');
        } else if (!form.hidden && hidden) {
          showToast('تم استعادة العرض للمنيو.');
        } else {
          showToast('تم حفظ تعديلات العرض.');
        }
        onClose();
      }
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!offer || saving) return;
    setSaving(true);
    try {
      await adminApi.deleteOffer(offer.id);
      await refresh();
      setDeleteOpen(false);
      showToast('تم إخفاء العرض من منيو العملاء. تقدر تستعيده في أي وقت.');
      onClose();
    } catch (caught) {
      setDeleteOpen(false);
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = async () => {
    if (!offer || saving) return;
    setSaving(true);
    try {
      await adminApi.restoreOffer(offer.id);
      await refresh();
      showToast('تم استعادة العرض للمنيو.');
      onClose();
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const previewImage =
    form.image.trim() || selectedLink?.item.image || offer?.image || undefined;

  return (
    <>
      <AdminModal
        open={open}
        onClose={handleClose}
        a11yActive={!deleteOpen}
        eyebrow="العروض"
        title={mode === 'create' ? 'إضافة عرض جديد' : 'تعديل العرض'}
        description="العرض مرتبط بصنف من المنيو، وأي تعديل بيظهر فوراً للعملاء."
        icon={<Tag className="h-5 w-5" strokeWidth={2.1} />}
        maxWidth="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              {mode === 'edit' && hidden && (
                <button
                  type="button"
                  onClick={handleRestore}
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-[#003F2D] transition-colors hover:bg-[#003F2D]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#003F2D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>استعادة العرض</span>
                </button>
              )}

              {mode === 'edit' && !hidden && (
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-[#B3261E] transition-colors hover:bg-[#B3261E]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>حذف العرض</span>
                </button>
              )}
            </div>

            <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5 sm:flex-none">
              <SecondaryButton
                variant="cream"
                onClick={handleClose}
                disabled={saving}
                className="flex-1 sm:flex-none"
              >
                إلغاء
              </SecondaryButton>
              <PrimaryButton
                type="submit"
                form="offer-editor-form"
                disabled={saving}
                className="flex-1 sm:flex-none"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>{mode === 'create' ? 'إضافة العرض' : 'حفظ التعديلات'}</span>
              </PrimaryButton>
            </div>
          </div>
        }
      >
        {hidden && (
          <InlineAlert
            tone="warning"
            title="العرض مخفي حالياً"
            className="mb-4"
          >
            العرض مش ظاهر للعملاء. تقدر تعدّل بياناته وتحفظ، أو تستعيده فوراً من
            زرار الاستعادة.
          </InlineAlert>
        )}

        {offer?.isUncertainNote && (
          <InlineAlert tone="info" title="ملاحظة من المنيو الأصلي" className="mb-4">
            {offer.isUncertainNote}
          </InlineAlert>
        )}

        <form
          id="offer-editor-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <Field
            id="offer-title"
            label="اسم العرض"
            required
            error={errors.title}
          >
            <input
              ref={titleRef}
              id="offer-title"
              type="text"
              value={form.title}
              onChange={(event) => {
                updateForm({ title: event.target.value });
                if (errors.title) {
                  setErrors((previous) => ({ ...previous, title: undefined }));
                }
              }}
              placeholder="مثال: بوكس الرايق"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={fieldDescribedBy('offer-title', errors.title)}
              className={inputClass}
            />
          </Field>

          <Field id="offer-subtitle" label="الوصف المختصر">
            <input
              id="offer-subtitle"
              type="text"
              value={form.subtitle}
              onChange={(event) => updateForm({ subtitle: event.target.value })}
              placeholder="مثال: مثالي لوجبة سريعة مشبعة"
              className={inputClass}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="offer-price"
              label="السعر"
              required
              error={errors.price}
            >
              <div className="relative">
                <input
                  id="offer-price"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={(event) => {
                    updateForm({ price: event.target.value });
                    if (errors.price) {
                      setErrors((previous) => ({
                        ...previous,
                        price: undefined,
                      }));
                    }
                  }}
                  placeholder="0"
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={fieldDescribedBy('offer-price', errors.price)}
                  className={`${inputClass} pl-8 tabular-nums`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#526A5F]"
                >
                  ج
                </span>
              </div>
            </Field>

            <Field id="offer-badge" label="شارة العرض">
              <input
                id="offer-badge"
                type="text"
                value={form.badge}
                onChange={(event) => updateForm({ badge: event.target.value })}
                placeholder="مثال: بوكس توفير"
                className={inputClass}
              />
            </Field>
          </div>

          <Field
            id="offer-linked"
            label="الصنف المرتبط بالعرض"
            required
            error={errors.linked}
            hint="العرض بيظهر في المنيو طالما الصنف المرتبط موجود."
          >
            <select
              id="offer-linked"
              value={form.linkedMenuItemId}
              onChange={(event) => {
                updateForm({ linkedMenuItemId: event.target.value });
                if (errors.linked) {
                  setErrors((previous) => ({
                    ...previous,
                    linked: undefined,
                  }));
                }
              }}
              aria-invalid={Boolean(errors.linked)}
              aria-describedby={fieldDescribedBy('offer-linked', errors.linked)}
              className={selectClass}
            >
              <option value="">اختر الصنف...</option>
              {linkedOptions.map((row) => (
                <option key={row.item.id} value={row.item.id}>
                  {row.item.name}
                  {row.deleted ? ' — محذوف من المنيو' : ''}
                </option>
              ))}
            </select>
          </Field>

          {selectedLink?.deleted && (
            <InlineAlert tone="warning" title="الصنف المرتبط محذوف">
              العرض ده مش هيظهر للعملاء لحد ما تستعيد الصنف المرتبط أو تغيّره
              لصنف تاني.
            </InlineAlert>
          )}

          <Field
            id="offer-contents"
            label="محتويات العرض"
            error={errors.contents}
            hint="اكتب كل بند في سطر منفصل."
          >
            <textarea
              id="offer-contents"
              rows={4}
              value={form.contents}
              onChange={(event) =>
                updateForm({ contents: event.target.value })
              }
              placeholder={'6 قطع شاورما سوري\n1 قطعة كريسبي'}
              className={textareaClass}
            />
          </Field>

          <Field id="offer-validity" label="ملاحظة الصلاحية">
            <input
              id="offer-validity"
              type="text"
              value={form.validityNote}
              onChange={(event) =>
                updateForm({ validityNote: event.target.value })
              }
              placeholder="مثال: متاح حسب المنيو الرسمي"
              className={inputClass}
            />
          </Field>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <Field
              id="offer-image"
              label="رابط صورة العرض"
              hint="اتركه فاضي لاستخدام صورة الصنف المرتبط."
              className="flex-1"
            >
              <input
                id="offer-image"
                type="text"
                inputMode="url"
                dir="ltr"
                value={form.image}
                onChange={(event) => updateForm({ image: event.target.value })}
                placeholder="/assets/image.jpg"
                className={`${inputClass} text-left`}
              />
            </Field>

            <div className="shrink-0 sm:pt-6">
              <ProductImage
                key={previewImage ?? 'empty-preview'}
                src={previewImage}
                alt="معاينة صورة العرض"
                visualType="photo"
                zoomOnHover={false}
                className="h-24 w-24 rounded-xl border border-[#003F2D]/10 bg-[#FFF4E5]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#003F2D]/10 bg-[#FFF4E5]/65 px-3 py-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#003F2D]">
                ظهور العرض في المنيو
              </p>
              <p className="mt-0.5 text-[10px] font-medium leading-relaxed text-[#526A5F]">
                لو مقفول، العرض هيتخفي من منيو العملاء.
              </p>
            </div>
            <Toggle
              checked={!form.hidden}
              onChange={(visible) => updateForm({ hidden: !visible })}
              ariaLabel="إظهار العرض في منيو العملاء"
              label={form.hidden ? 'مخفي' : 'ظاهر'}
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#003F2D]/5 px-3 py-2.5 text-[10px] font-semibold leading-relaxed text-[#526A5F]">
            <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B84100]" />
            <span>
              صورة الصنف المرتبط بتستخدم تلقائياً لو رابط الصورة فاضي، عشان
              العرض يفضل بشكل متناسق في المنيو.
            </span>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={deleteOpen}
        title="حذف العرض من المنيو؟"
        description={`سيتم إخفاء "${offer?.title ?? 'العرض'}" من منيو العملاء. الحذف مؤقت وتقدر تستعيده في أي وقت.`}
        confirmLabel="نعم، احذف العرض"
        cancelLabel="رجوع"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
};
