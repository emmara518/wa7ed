import React, { useEffect, useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import type { CategoryId, MenuItem } from '../types/menu';
import type { ItemOverride } from '../menu/types';
import { useMenuData } from '../menu/MenuDataContext';
import {
  ConfirmDialog,
  IconButton,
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
import { adminApi, getAdminErrorMessage, isUnauthorizedError } from './api';
import { parseTagsInput } from './utils';

interface ItemEditorProps {
  open: boolean;
  mode: 'create' | 'edit';
  item: MenuItem | null;
  deleted?: boolean;
  defaultCategoryId?: CategoryId;
  onClose: () => void;
}

interface VariantForm {
  key: string;
  id: string;
  label: string;
  price: string;
}

interface ItemFormState {
  name: string;
  description: string;
  categoryId: CategoryId;
  subCategory: string;
  image: string;
  tags: string;
  allowAddons: boolean;
  available: boolean;
  variants: VariantForm[];
}

let variantSeed = 0;

function makeVariantForm(
  id?: string,
  label = '',
  price = ''
): VariantForm {
  variantSeed += 1;
  return {
    key: `variant-row-${variantSeed}`,
    id: id ?? `variant-${Date.now()}-${variantSeed}`,
    label,
    price,
  };
}

function emptyForm(categoryId: CategoryId): ItemFormState {
  return {
    name: '',
    description: '',
    categoryId,
    subCategory: '',
    image: '',
    tags: '',
    allowAddons: true,
    available: true,
    variants: [makeVariantForm('regular', 'عادي')],
  };
}

function formFromItem(item: MenuItem): ItemFormState {
  return {
    name: item.name,
    description: item.description ?? '',
    categoryId: item.categoryId,
    subCategory: item.subCategory,
    image: item.image ?? '',
    tags: item.tags?.join('، ') ?? '',
    allowAddons: Boolean(item.allowAddons),
    available: item.available,
    variants:
      item.variants.length > 0
        ? item.variants.map((variant) =>
            makeVariantForm(variant.id, variant.label, String(variant.price))
          )
        : [makeVariantForm()],
  };
}

export const ItemEditor: React.FC<ItemEditorProps> = ({
  open,
  mode,
  item,
  deleted = false,
  defaultCategoryId,
  onClose,
}) => {
  const { categories, refresh } = useMenuData();
  const { showToast } = useToast();
  const initialCategoryId =
    defaultCategoryId ?? categories[0]?.id ?? ('shawarma' as CategoryId);

  const [form, setForm] = useState<ItemFormState>(() =>
    item ? formFromItem(item) : emptyForm(initialCategoryId)
  );
  const [nameError, setNameError] = useState('');
  const [variantErrors, setVariantErrors] = useState<Record<string, string>>({});
  const [variantsError, setVariantsError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(item ? formFromItem(item) : emptyForm(initialCategoryId));
    setNameError('');
    setVariantErrors({});
    setVariantsError('');
    setSaving(false);
    setDeleteOpen(false);
    // Form is initialised from the row the moment the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const updateForm = (patch: Partial<ItemFormState>) => {
    setForm((previous) => ({ ...previous, ...patch }));
  };

  const updateVariant = (
    key: string,
    patch: Partial<Pick<VariantForm, 'label' | 'price'>>
  ) => {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant) =>
        variant.key === key ? { ...variant, ...patch } : variant
      ),
    }));
    if (variantErrors[key]) {
      setVariantErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
    }
  };

  const handleClose = () => {
    if (saving) return;
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || deleted) return;

    const name = form.name.trim();
    if (!name) {
      setNameError('اكتب اسم الصنف.');
      nameRef.current?.focus();
      return;
    }
    setNameError('');

    const candidates = form.variants
      .map((variant) => ({ ...variant, priceNumber: Number(variant.price) }))
      .filter(
        (variant) => variant.label.trim() !== '' || variant.price.trim() !== ''
      );

    const rowErrors: Record<string, string> = {};
    const validVariants: ItemFormState['variants'] = [];

    candidates.forEach((variant) => {
      if (!variant.label.trim()) {
        rowErrors[variant.key] = 'اكتب اسم الحجم.';
        return;
      }
      if (
        !variant.price.trim() ||
        !Number.isFinite(variant.priceNumber) ||
        variant.priceNumber <= 0
      ) {
        rowErrors[variant.key] = 'اكتب سعر صحيح أكبر من صفر.';
        return;
      }
      validVariants.push(variant);
    });

    setVariantErrors(rowErrors);

    if (candidates.length === 0) {
      setVariantsError('أضف حجم واحد على الأقل مع سعر.');
      return;
    }
    if (Object.keys(rowErrors).length > 0) {
      setVariantsError('راجع الأحجام والأسعار قبل الحفظ.');
      return;
    }
    setVariantsError('');

    const category = categories.find(
      (candidate) => candidate.id === form.categoryId
    );
    const image = form.image.trim() || category?.image || '';
    const subCategory = form.subCategory.trim() || category?.name || '';
    const tags = parseTagsInput(form.tags);
    const variants = validVariants.map((variant) => ({
      id: variant.id,
      label: variant.label.trim(),
      price: Math.round(Number(variant.price) * 100) / 100,
    }));

    setSaving(true);
    try {
      if (mode === 'create') {
        const newItem: MenuItem = {
          id: `custom-${Date.now()}`,
          name,
          categoryId: form.categoryId,
          subCategory,
          description: form.description.trim() || undefined,
          image: image || undefined,
          visualType: 'photo',
          variants,
          available: form.available,
          allowAddons: form.allowAddons,
          tags,
        };
        await adminApi.createItem(newItem);
        await refresh();
        showToast('تم إضافة الصنف للمنيو بنجاح.');
      } else if (item) {
        const patch: ItemOverride = {
          name,
          description: form.description.trim(),
          categoryId: form.categoryId,
          subCategory,
          image,
          tags: tags ?? [],
          allowAddons: form.allowAddons,
          available: form.available,
          variants,
          visualType: item.visualType ?? 'photo',
        };
        await adminApi.updateItem(item.id, patch);
        await refresh();
        showToast('تم حفظ تعديلات الصنف.');
      }

      onClose();
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!item || saving) return;
    setSaving(true);
    try {
      await adminApi.deleteItem(item.id);
      await refresh();
      setDeleteOpen(false);
      showToast('تم حذف الصنف من منيو العملاء. تقدر تستعيده في أي وقت.');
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
    if (!item || saving) return;
    setSaving(true);
    try {
      await adminApi.restoreItem(item.id);
      await refresh();
      showToast('تم استعادة الصنف للمنيو.');
      onClose();
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const category = categories.find(
    (candidate) => candidate.id === form.categoryId
  );
  const previewImage =
    form.image.trim() || category?.image || item?.image || undefined;

  return (
    <>
      <AdminModal
        open={open}
        onClose={handleClose}
        a11yActive={!deleteOpen}
        eyebrow="الأصناف"
        title={mode === 'create' ? 'إضافة صنف جديد' : 'تعديل الصنف'}
        description="أي تعديل بيتحفظ على السيرفر ويظهر فوراً في منيو العملاء."
        icon={<UtensilsCrossed className="h-5 w-5" strokeWidth={2.1} />}
        maxWidth="lg"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              {mode === 'edit' && !deleted && (
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-xs font-bold text-[#B3261E] transition-colors hover:bg-[#B3261E]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>حذف الصنف</span>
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

              {deleted ? (
                <PrimaryButton
                  onClick={handleRestore}
                  disabled={saving}
                  className="flex-1 sm:flex-none"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  <span>استعادة الصنف</span>
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  type="submit"
                  form="item-editor-form"
                  disabled={saving}
                  className="flex-1 sm:flex-none"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{mode === 'create' ? 'إضافة الصنف' : 'حفظ التعديلات'}</span>
                </PrimaryButton>
              )}
            </div>
          </div>
        }
      >
        {deleted && (
          <InlineAlert
            tone="warning"
            title="الصنف محذوف من منيو العملاء"
            className="mb-4"
          >
            الحقول متقفلة لحد ما تستعيد الصنف. الاستعادة بترجّعه فوراً للمنيو
            بنفس بياناته.
          </InlineAlert>
        )}

        <form
          id="item-editor-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5"
        >
          <fieldset disabled={deleted} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="item-name"
                label="اسم الصنف"
                required
                error={nameError}
                className="sm:col-span-2"
              >
                <input
                  ref={nameRef}
                  id="item-name"
                  type="text"
                  value={form.name}
                  onChange={(event) => {
                    updateForm({ name: event.target.value });
                    if (nameError) setNameError('');
                  }}
                  placeholder="مثال: شاورما سوري مع بطاطس"
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={fieldDescribedBy('item-name', nameError)}
                  className={inputClass}
                />
              </Field>

              <Field id="item-category" label="القسم" required>
                <select
                  id="item-category"
                  value={form.categoryId}
                  onChange={(event) =>
                    updateForm({ categoryId: event.target.value as CategoryId })
                  }
                  className={selectClass}
                >
                  {categories.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                id="item-subcategory"
                label="النوع / القسم الفرعي"
                hint="اتركه فاضي لاستخدام اسم القسم."
              >
                <input
                  id="item-subcategory"
                  type="text"
                  value={form.subCategory}
                  onChange={(event) =>
                    updateForm({ subCategory: event.target.value })
                  }
                  placeholder={category?.name ?? 'مثال: إضافات الشاورما'}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field id="item-description" label="الوصف">
              <textarea
                id="item-description"
                rows={2}
                value={form.description}
                onChange={(event) =>
                  updateForm({ description: event.target.value })
                }
                placeholder="وصف قصير يظهر للعميل تحت اسم الصنف"
                className={textareaClass}
              />
            </Field>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <Field
                id="item-image"
                label="رابط صورة الصنف"
                hint="اتركه فاضي لاستخدام صورة القسم تلقائياً."
                className="flex-1"
              >
                <input
                  id="item-image"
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
                  alt="معاينة صورة الصنف"
                  visualType="photo"
                  zoomOnHover={false}
                  className="h-24 w-24 rounded-xl border border-[#003F2D]/10 bg-[#FFF4E5]"
                />
              </div>
            </div>

            <Field
              id="item-tags"
              label="التاجات"
              hint="مفصولة بفاصلة، وبتستخدمها أزرار الفلترة (مثال: syrian، addons)."
            >
              <input
                id="item-tags"
                type="text"
                value={form.tags}
                onChange={(event) => updateForm({ tags: event.target.value })}
                placeholder="syrian، addons"
                className={inputClass}
              />
            </Field>

            <div className="grid gap-2 rounded-2xl border border-[#003F2D]/10 bg-[#FFF4E5]/65 p-3 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-3 rounded-xl px-1">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#003F2D]">متاح للطلب</p>
                  <p className="mt-0.5 text-[10px] font-medium leading-relaxed text-[#526A5F]">
                    لو مقفول، الصنف بيظهر كغير متاح.
                  </p>
                </div>
                <Toggle
                  checked={form.available}
                  onChange={(next) => updateForm({ available: next })}
                  ariaLabel="إتاحة الصنف للطلب"
                  label={form.available ? 'متاح' : 'موقوف'}
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl px-1">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#003F2D]">يسمح بالإضافة</p>
                  <p className="mt-0.5 text-[10px] font-medium leading-relaxed text-[#526A5F]">
                    يظهر معاه اختيار إضافات الشاورما.
                  </p>
                </div>
                <Toggle
                  checked={form.allowAddons}
                  onChange={(next) => updateForm({ allowAddons: next })}
                  ariaLabel="السماح بإضافات الشاورما"
                  label={form.allowAddons ? 'مسموح' : 'مقفول'}
                  tone="orange"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#003F2D]/10 bg-[#FFF4E5]/45 p-3 sm:p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="type-product-title text-[#003F2D]">
                    الأحجام والأسعار
                  </h3>
                  <p className="mt-0.5 text-[10px] font-medium text-[#526A5F]">
                    لازم حجم واحد على الأقل بسعر صحيح.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      variants: [...previous.variants, makeVariantForm()],
                    }))
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-[#B84100] transition-colors hover:bg-[#D04200]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة حجم</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {form.variants.map((variant, index) => {
                  const rowError = variantErrors[variant.key];
                  return (
                    <div key={variant.key}>
                      <div className="grid grid-cols-[minmax(0,1fr)_108px_44px] items-start gap-2">
                        <div>
                          <label
                            htmlFor={`variant-label-${variant.key}`}
                            className="sr-only"
                          >
                            اسم الحجم {index + 1}
                          </label>
                          <input
                            id={`variant-label-${variant.key}`}
                            type="text"
                            value={variant.label}
                            onChange={(event) =>
                              updateVariant(variant.key, {
                                label: event.target.value,
                              })
                            }
                            placeholder={`الحجم ${index + 1} (مثال: عادي)`}
                            aria-invalid={Boolean(rowError)}
                            aria-describedby={
                              rowError ? `variant-error-${variant.key}` : undefined
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="relative">
                          <label
                            htmlFor={`variant-price-${variant.key}`}
                            className="sr-only"
                          >
                            سعر الحجم {index + 1}
                          </label>
                          <input
                            id={`variant-price-${variant.key}`}
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="1"
                            value={variant.price}
                            onChange={(event) =>
                              updateVariant(variant.key, {
                                price: event.target.value,
                              })
                            }
                            placeholder="السعر"
                            aria-invalid={Boolean(rowError)}
                            aria-describedby={
                              rowError ? `variant-error-${variant.key}` : undefined
                            }
                            className={`${inputClass} pl-8 tabular-nums`}
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#526A5F]"
                          >
                            ج
                          </span>
                        </div>

                        <IconButton
                          variant="ghost"
                          onClick={() =>
                            setForm((previous) => ({
                              ...previous,
                              variants:
                                previous.variants.length > 1
                                  ? previous.variants.filter(
                                      (row) => row.key !== variant.key
                                    )
                                  : previous.variants,
                            }))
                          }
                          disabled={form.variants.length === 1}
                          aria-label={`حذف الحجم ${index + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </IconButton>
                      </div>

                      {rowError && (
                        <p
                          id={`variant-error-${variant.key}`}
                          role="alert"
                          className="mt-1 text-[11px] font-bold text-[#B3261E]"
                        >
                          {rowError}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {variantsError && (
                <p role="alert" className="mt-2 text-[11px] font-bold text-[#B3261E]">
                  {variantsError}
                </p>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-[#003F2D]/5 px-3 py-2.5 text-[10px] font-semibold leading-relaxed text-[#526A5F]">
              <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B84100]" />
              <span>
                صورة القسم بتظهر تلقائياً لو رابط الصورة فاضي، وده بيحافظ على
                شكل المنيو حتى لو الصنف لسه من غير صورة.
              </span>
            </div>
          </fieldset>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={deleteOpen}
        title="حذف الصنف من المنيو؟"
        description={`سيتم إخفاء "${item?.name ?? 'الصنف'}" من منيو العملاء. الحذف مؤقت وتقدر تستعيد الصنف في أي وقت من نفس الشاشة.`}
        confirmLabel="نعم، احذف الصنف"
        cancelLabel="رجوع"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </>
  );
};
