import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Loader2,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { BrandInfo } from '../types/menu';
import { useMenuData } from '../menu/MenuDataContext';
import {
  ConfirmDialog,
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '../components/ui';
import { PanelHeader } from './components/PanelHeader';
import {
  Field,
  fieldDescribedBy,
  inputClass,
  textareaClass,
} from './components/Field';
import { InlineAlert } from './components/InlineAlert';
import { useToast } from './components/Toast';
import { adminApi, getAdminErrorMessage, isUnauthorizedError } from './api';
import { formatLastUpdated } from './utils';

interface WhatsAppForm {
  key: string;
  label: string;
  display: string;
  number: string;
}

interface BrandFormState {
  taglineAr: string;
  taglineEn: string;
  descriptionAr: string;
  descriptionEn: string;
  phones: string[];
  whatsappNumbers: WhatsAppForm[];
}

interface FormErrors {
  taglineAr?: string;
  phones: Record<number, string>;
  whatsapp: Record<string, { display?: string; number?: string }>;
  general?: string;
}

let waRowSeed = 0;

function brandToForm(brand: BrandInfo): BrandFormState {
  return {
    taglineAr: brand.taglineAr,
    taglineEn: brand.taglineEn,
    descriptionAr: brand.descriptionAr,
    descriptionEn: brand.descriptionEn,
    phones: brand.phones.length > 0 ? [...brand.phones] : [''],
    whatsappNumbers:
      brand.whatsappNumbers.length > 0
        ? brand.whatsappNumbers.map((entry) => {
            waRowSeed += 1;
            return {
              key: `wa-row-${waRowSeed}`,
              label: entry.label,
              display: entry.display,
              number: entry.number,
            };
          })
        : [],
  };
}

const EMPTY_ERRORS: FormErrors = { phones: {}, whatsapp: {} };

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export const SettingsPanel: React.FC = () => {
  const { brand, overrides, refresh } = useMenuData();
  const { showToast } = useToast();

  const [form, setForm] = useState<BrandFormState>(() => brandToForm(brand));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS);
  const taglineRef = useRef<HTMLInputElement | null>(null);

  // Keep the form in sync with background updates unless the user is editing.
  useEffect(() => {
    if (!dirty) {
      setForm(brandToForm(brand));
    }
  }, [brand, dirty]);

  const updateForm = (patch: Partial<BrandFormState>) => {
    setDirty(true);
    setForm((previous) => ({ ...previous, ...patch }));
  };

  const updatePhone = (index: number, value: string) => {
    setDirty(true);
    setForm((previous) => ({
      ...previous,
      phones: previous.phones.map((phone, position) =>
        position === index ? value : phone
      ),
    }));
    setErrors((previous) => {
      if (!previous.phones[index]) return previous;
      const phones = { ...previous.phones };
      delete phones[index];
      return { ...previous, phones, general: undefined };
    });
  };

  const updateWhatsApp = (
    key: string,
    patch: Partial<Pick<WhatsAppForm, 'label' | 'display' | 'number'>>
  ) => {
    setDirty(true);
    setForm((previous) => ({
      ...previous,
      whatsappNumbers: previous.whatsappNumbers.map((entry) =>
        entry.key === key ? { ...entry, ...patch } : entry
      ),
    }));
    setErrors((previous) => {
      if (!previous.whatsapp[key]) return previous;
      const whatsapp = { ...previous.whatsapp };
      delete whatsapp[key];
      return { ...previous, whatsapp, general: undefined };
    });
  };

  const handleDiscard = () => {
    setForm(brandToForm(brand));
    setDirty(false);
    setErrors(EMPTY_ERRORS);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors: FormErrors = { phones: {}, whatsapp: {} };

    const taglineAr = form.taglineAr.trim();
    if (!taglineAr) {
      nextErrors.taglineAr = 'اكتب الشعار العربي للمطعم.';
    }

    form.phones.forEach((phone, index) => {
      const value = phone.trim();
      if (!value) return;
      const digits = digitsOnly(value);
      if (digits.length < 8 || digits.length > 15) {
        nextErrors.phones[index] = 'اكتب رقم موبايل صحيح (8 لـ 15 رقم).';
      }
    });

    const whatsappRows = form.whatsappNumbers.filter(
      (entry) =>
        entry.display.trim() !== '' ||
        entry.number.trim() !== '' ||
        entry.label.trim() !== ''
    );

    if (whatsappRows.length === 0) {
      nextErrors.general = 'أضف رقم واتساب واحد على الأقل للطلبات.';
    }

    whatsappRows.forEach((entry) => {
      const display = entry.display.trim();
      const number = digitsOnly(entry.number.trim());
      const rowErrors: { display?: string; number?: string } = {};

      if (!display) {
        rowErrors.display = 'اكتب الرقم الظاهر للعميل.';
      }
      if (!number) {
        rowErrors.number = 'اكتب الرقم الدولي.';
      } else if (number.length < 8 || number.length > 15) {
        rowErrors.number = 'رقم دولي غير صحيح (8 لـ 15 رقم).';
      }

      if (rowErrors.display || rowErrors.number) {
        nextErrors.whatsapp[entry.key] = rowErrors;
      }
    });

    const phoneValues = form.phones
      .map((phone) => phone.trim())
      .filter(Boolean);
    if (phoneValues.length === 0) {
      nextErrors.general =
        'لازم يكون في رقم موبايل واحد على الأقل للمطعم.';
    }

    setErrors(nextErrors);

    if (!taglineAr) {
      taglineRef.current?.focus();
      return;
    }
    if (
      nextErrors.general ||
      Object.keys(nextErrors.phones).length > 0 ||
      Object.keys(nextErrors.whatsapp).length > 0
    ) {
      return;
    }

    const patch: Partial<BrandInfo> = {
      taglineAr,
      taglineEn: form.taglineEn.trim(),
      descriptionAr: form.descriptionAr.trim(),
      descriptionEn: form.descriptionEn.trim(),
      phones: phoneValues,
      whatsappNumbers: whatsappRows.map((entry, index) => {
        const display = entry.display.trim();
        return {
          label:
            entry.label.trim() || `واتساب ${index + 1} - ${display}`,
          display,
          number: digitsOnly(entry.number.trim()),
        };
      }),
    };

    setSaving(true);
    try {
      await adminApi.updateBrand(patch);
      await refresh();
      setDirty(false);
      showToast('تم حفظ إعدادات المطعم بنجاح.');
    } catch (caught) {
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (resetting) return;
    setResetting(true);
    try {
      await adminApi.reset();
      await refresh();
      setDirty(false);
      setErrors(EMPTY_ERRORS);
      setResetOpen(false);
      showToast('تمت إعادة تعيين كل تعديلات المنيو للوضع الأصلي.');
    } catch (caught) {
      setResetOpen(false);
      if (!isUnauthorizedError(caught)) {
        showToast(getAdminErrorMessage(caught), 'error');
      }
    } finally {
      setResetting(false);
    }
  };

  return (
    <section>
      <PanelHeader
        eyebrow="الإعدادات"
        title="إعدادات المطعم"
        description="عدّل كلام المطعم وأرقام التواصل اللي بتظهر للعملاء، أو ارجّع المنيو لأصله."
      />

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:p-5">
          <div className="mb-4 flex items-center gap-3 border-b border-dashed border-[#003F2D]/12 pb-4">
            <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#003F2D] p-1.5">
              <img
                src={brand.logoUrl}
                alt={brand.nameAr}
                referrerPolicy="no-referrer"
                className="max-h-9 w-auto object-contain"
              />
            </span>
            <div className="min-w-0">
              <h2 className="type-product-title text-[#003F2D]">
                هوية المطعم وكلامه التعريفي
              </h2>
              <p className="mt-0.5 text-[11px] font-semibold text-[#526A5F]">
                {brand.nameAr} · {brand.nameEn}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="brand-tagline-ar"
              label="الشعار العربي"
              required
              error={errors.taglineAr}
            >
              <input
                ref={taglineRef}
                id="brand-tagline-ar"
                type="text"
                value={form.taglineAr}
                onChange={(event) => {
                  updateForm({ taglineAr: event.target.value });
                  if (errors.taglineAr) {
                    setErrors((previous) => ({
                      ...previous,
                      taglineAr: undefined,
                    }));
                  }
                }}
                placeholder="الطعم الأصلي للشاورما"
                aria-invalid={Boolean(errors.taglineAr)}
                aria-describedby={fieldDescribedBy(
                  'brand-tagline-ar',
                  errors.taglineAr
                )}
                className={inputClass}
              />
            </Field>

            <Field id="brand-tagline-en" label="الشعار بالإنجليزي">
              <input
                id="brand-tagline-en"
                type="text"
                dir="ltr"
                value={form.taglineEn}
                onChange={(event) =>
                  updateForm({ taglineEn: event.target.value })
                }
                placeholder="No wait.. Just eat."
                className={`${inputClass} text-left`}
              />
            </Field>

            <Field id="brand-description-ar" label="الوصف العربي">
              <textarea
                id="brand-description-ar"
                rows={3}
                value={form.descriptionAr}
                onChange={(event) =>
                  updateForm({ descriptionAr: event.target.value })
                }
                placeholder="كلام المطعم اللي بيظهر في صفحة المعلومات"
                className={textareaClass}
              />
            </Field>

            <Field id="brand-description-en" label="الوصف بالإنجليزي">
              <textarea
                id="brand-description-en"
                rows={3}
                dir="ltr"
                value={form.descriptionEn}
                onChange={(event) =>
                  updateForm({ descriptionEn: event.target.value })
                }
                placeholder="وصف المطعم بالإنجليزي"
                className={`${textareaClass} text-left`}
              />
            </Field>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-2 border-b border-dashed border-[#003F2D]/12 pb-3">
              <div>
                <h2 className="flex items-center gap-2 type-product-title text-[#003F2D]">
                  <Phone className="h-4 w-4 text-[#B84100]" aria-hidden="true" />
                  أرقام الموبايل
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold text-[#526A5F]">
                  أرقام التواصل الأساسية للمطعم.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setForm((previous) => ({
                    ...previous,
                    phones: [...previous.phones, ''],
                  }));
                  setErrors((previous) => ({
                    ...previous,
                    general: undefined,
                  }));
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#B84100] transition-colors hover:bg-[#D04200]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة</span>
              </button>
            </div>

            <div className="space-y-3">
              {form.phones.map((phone, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Field
                    id={`brand-phone-${index}`}
                    label={`رقم ${index + 1}`}
                    error={errors.phones[index]}
                    className="flex-1"
                  >
                    <input
                      id={`brand-phone-${index}`}
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(event) =>
                        updatePhone(index, event.target.value)
                      }
                      placeholder="01060218143"
                      aria-invalid={Boolean(errors.phones[index])}
                      aria-describedby={fieldDescribedBy(
                        `brand-phone-${index}`,
                        errors.phones[index]
                      )}
                      className={`${inputClass} text-left tabular-nums`}
                    />
                  </Field>

                  <IconButton
                    variant="ghost"
                    onClick={() => {
                      setDirty(true);
                      setForm((previous) => ({
                        ...previous,
                        phones:
                          previous.phones.length > 1
                            ? previous.phones.filter(
                                (_, position) => position !== index
                              )
                            : previous.phones,
                      }));
                      setErrors(EMPTY_ERRORS);
                    }}
                    disabled={form.phones.length === 1}
                    aria-label={`حذف رقم الموبايل ${index + 1}`}
                    className="mt-6 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-2 border-b border-dashed border-[#003F2D]/12 pb-3">
              <div>
                <h2 className="flex items-center gap-2 type-product-title text-[#003F2D]">
                  <MessageCircle
                    className="h-4 w-4 text-[#B84100]"
                    aria-hidden="true"
                  />
                  أرقام واتساب
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold text-[#526A5F]">
                  الرقم الظاهر للعميل + الرقم الدولي المستخدم في الطلبات.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  waRowSeed += 1;
                  setDirty(true);
                  setForm((previous) => ({
                    ...previous,
                    whatsappNumbers: [
                      ...previous.whatsappNumbers,
                      {
                        key: `wa-row-${waRowSeed}`,
                        label: '',
                        display: '',
                        number: '',
                      },
                    ],
                  }));
                  setErrors((previous) => ({
                    ...previous,
                    general: undefined,
                  }));
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-[#B84100] transition-colors hover:bg-[#D04200]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D04200]"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة</span>
              </button>
            </div>

            {form.whatsappNumbers.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#003F2D]/15 bg-[#FFF4E5] px-3 py-4 text-center text-[11px] font-semibold text-[#526A5F]">
                لسه مفيش أرقام واتساب. أضف رقم واحد على الأقل عشان العملاء
                يقدروا يبعتوا الطلبات.
              </p>
            ) : (
              <div className="space-y-3">
                {form.whatsappNumbers.map((entry, index) => {
                  const rowErrors = errors.whatsapp[entry.key] ?? {};
                  return (
                    <div
                      key={entry.key}
                      className="rounded-xl border border-[#003F2D]/10 bg-[#FFF4E5]/45 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-[11px] font-extrabold text-[#003F2D]">
                          واتساب {index + 1}
                        </p>
                        <IconButton
                          variant="ghost"
                          onClick={() => {
                            setDirty(true);
                            setForm((previous) => ({
                              ...previous,
                              whatsappNumbers:
                                previous.whatsappNumbers.filter(
                                  (row) => row.key !== entry.key
                                ),
                            }));
                          }}
                          aria-label={`حذف رقم واتساب ${index + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </IconButton>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        <Field
                          id={`wa-display-${entry.key}`}
                          label="الرقم الظاهر"
                          error={rowErrors.display}
                        >
                          <input
                            id={`wa-display-${entry.key}`}
                            type="tel"
                            inputMode="tel"
                            dir="ltr"
                            value={entry.display}
                            onChange={(event) =>
                              updateWhatsApp(entry.key, {
                                display: event.target.value,
                              })
                            }
                            placeholder="01060218143"
                            aria-invalid={Boolean(rowErrors.display)}
                            aria-describedby={fieldDescribedBy(
                              `wa-display-${entry.key}`,
                              rowErrors.display
                            )}
                            className={`${inputClass} text-left tabular-nums`}
                          />
                        </Field>

                        <Field
                          id={`wa-number-${entry.key}`}
                          label="الرقم الدولي"
                          error={rowErrors.number}
                          hint="بدون + (مثال: 201060218143)."
                        >
                          <input
                            id={`wa-number-${entry.key}`}
                            type="tel"
                            inputMode="tel"
                            dir="ltr"
                            value={entry.number}
                            onChange={(event) =>
                              updateWhatsApp(entry.key, {
                                number: event.target.value,
                              })
                            }
                            placeholder="201060218143"
                            aria-invalid={Boolean(rowErrors.number)}
                            aria-describedby={fieldDescribedBy(
                              `wa-number-${entry.key}`,
                              rowErrors.number,
                              'بدون + (مثال: 201060218143).'
                            )}
                            className={`${inputClass} text-left tabular-nums`}
                          />
                        </Field>
                      </div>

                      <div className="mt-2">
                        <Field
                          id={`wa-label-${entry.key}`}
                          label="الاسم الظاهر (اختياري)"
                          hint="لو سيبته فاضي هنسميه واتساب تلقائياً."
                        >
                          <input
                            id={`wa-label-${entry.key}`}
                            type="text"
                            value={entry.label}
                            onChange={(event) =>
                              updateWhatsApp(entry.key, {
                                label: event.target.value,
                              })
                            }
                            placeholder="مثال: واتساب الطلبات"
                            className={inputClass}
                          />
                        </Field>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {errors.general && (
          <InlineAlert tone="error" title="راجع البيانات">
            {errors.general}
          </InlineAlert>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-[#003F2D]/10 bg-[#FFFDF9] p-4 shadow-[0_4px_16px_rgba(0,40,28,0.04)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-[#003F2D]">
              {dirty ? 'عندك تعديلات لسه متحفظتش' : 'كل الإعدادات محفوظة'}
            </p>
            <p className="mt-0.5 text-[10px] font-semibold text-[#526A5F]">
              آخر تحديث محفوظ: {formatLastUpdated(overrides.updatedAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {dirty && (
              <SecondaryButton
                variant="cream"
                onClick={handleDiscard}
                disabled={saving}
                className="flex-1 sm:flex-none"
              >
                تراجع
              </SecondaryButton>
            )}
            <PrimaryButton
              type="submit"
              disabled={saving}
              className="flex-1 sm:flex-none"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>حفظ التعديلات</span>
            </PrimaryButton>
          </div>
        </div>
      </form>

      <div className="mt-6 rounded-2xl border border-[#B3261E]/25 bg-[#FFF8F2] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B3261E]/10 text-[#B3261E]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="type-product-title text-[#7A1712]">منطقة الخطر</h2>
            <p className="mt-1 max-w-2xl text-[11px] font-semibold leading-relaxed text-[#7A1712]/85">
              إعادة التعيين بتحذف كل تعديلات الأصناف والعروض وإعدادات البراند،
              وترجّع المنيو الأصلي زي ما اتسلّم. الخطوة دي مش ممكن التراجع عنها.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              disabled={resetting}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#B3261E] px-4 text-xs font-bold text-white transition-colors hover:bg-[#8F1D17] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3261E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resetting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
              <span>إعادة تعيين كل تعديلات المنيو</span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="إعادة تعيين كل التعديلات؟"
        description="كل تعديلات الأصناف والعروض والبراند هتتحذف، والمنيو هيرجع للنسخة الأصلية. الإجراء ده نهائي ومش ممكن التراجع عنه."
        confirmLabel="نعم، رجّع المنيو"
        cancelLabel="إلغاء"
        onCancel={() => setResetOpen(false)}
        onConfirm={handleReset}
      />
    </section>
  );
};
