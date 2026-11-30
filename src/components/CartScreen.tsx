import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  ShoppingCart,
  Ticket,
  Trash2,
} from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { useSessionState } from '../hooks/useSessionState';
import { CartItem } from '../types/menu';
import {
  ConfirmDialog,
  EmptyState,
  IconButton,
  LogoAccent,
  OptionSelector,
  PriceDisplay,
  ProductImage,
  QuantitySelector,
  SecondaryButton,
} from './ui';

interface CartScreenProps {
  items: CartItem[];
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onBrowseCategories: () => void;
  onBrowseOffers: () => void;
}

type OrderType = 'delivery' | 'pickup';

interface CheckoutState {
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  orderNotes: string;
  selectedWaIndex: number;
  couponInput: string;
  appliedNoteCoupon: string;
}

const CHECKOUT_STORAGE_KEY = 'wa7ed_checkout_v1';

const DEFAULT_CHECKOUT: CheckoutState = {
  orderType: 'delivery',
  customerName: '',
  customerPhone: '',
  customerAddress: '',
  orderNotes: '',
  selectedWaIndex: 0,
  couponInput: '',
  appliedNoteCoupon: '',
};

export const CartScreen: React.FC<CartScreenProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseCategories,
  onBrowseOffers,
}) => {
  const [checkout, setCheckout] = useSessionState<CheckoutState>(
    CHECKOUT_STORAGE_KEY,
    DEFAULT_CHECKOUT
  );
  const {
    orderType,
    customerName,
    customerPhone,
    customerAddress,
    orderNotes,
    selectedWaIndex,
    couponInput,
    appliedNoteCoupon,
  } = checkout;

  const updateCheckout = (patch: Partial<CheckoutState>) =>
    setCheckout((previous) => ({ ...previous, ...patch }));

  const [couponNotice, setCouponNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const addressRef = useRef<HTMLInputElement | null>(null);
  const { brand } = useMenuData();

  const totalItemsCount = useMemo(
    () => items.reduce((sum, ci) => sum + ci.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce((sum, ci) => {
        const addonsCost = ci.selectedAddons.reduce((a, b) => a + b.price, 0);
        return sum + (ci.selectedVariant.price + addonsCost) * ci.quantity;
      }, 0),
    [items]
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) {
      setCouponNotice('أدخل كود الخصم أولاً لإرفاقه مع طلبك.');
      return;
    }
    updateCheckout({ appliedNoteCoupon: code });
    setCouponNotice(
      `تم إرفاق الكود (${code}) مع الطلب. لا يتم تطبيق أي خصم تلقائياً في المنيو الرقمي؛ سيتم تأكيده مع الفرع عبر واتساب.`
    );
  };

  const buildWhatsAppMessage = () => {
    const lines: string[] = [
      `🌯 *طلب جديد - ${brand.nameEn} (${brand.nameAr})*`,
      '------------------------',
      `📌 *نوع الطلب:* ${orderType === 'delivery' ? 'توصيل (دليفري)' : 'استلام من المطعم'}`,
    ];

    if (customerName.trim()) lines.push(`👤 *الاسم:* ${customerName.trim()}`);
    if (customerPhone.trim()) lines.push(`📞 *الموبايل:* ${customerPhone.trim()}`);
    if (orderType === 'delivery' && customerAddress.trim()) {
      lines.push(`📍 *العنوان:* ${customerAddress.trim()}`);
    }

    lines.push('', '🛒 *تفاصيل الأصناف:*');

    items.forEach((ci, idx) => {
      const addonsCost = ci.selectedAddons.reduce((s, a) => s + a.price, 0);
      const unitPrice = ci.selectedVariant.price + addonsCost;
      const lineTotal = unitPrice * ci.quantity;
      const variantText =
        ci.item.variants.length > 1 ? ` (${ci.selectedVariant.label})` : '';
      lines.push(`${idx + 1}. ${ci.item.name}${variantText} × ${ci.quantity} = ${lineTotal} ج`);
      if (ci.selectedAddons.length > 0) {
        lines.push(
          `   + إضافات: ${ci.selectedAddons
            .map((a) => `${a.name} (${a.price} ج)`)
            .join('، ')}`
        );
      }
      if (ci.notes) {
        lines.push(`   📝 ملاحظة: ${ci.notes}`);
      }
    });

    lines.push('------------------------');
    lines.push(`📦 *إجمالي الأصناف:* ${totalItemsCount}`);
    lines.push(`💰 *الإجمالي:* ${subtotal} ج`);

    if (appliedNoteCoupon) {
      lines.push(`🎟️ *كود خصم مرفق:* ${appliedNoteCoupon}`);
    }
    if (orderNotes.trim()) {
      lines.push(`🗒️ *ملاحظات إضافية:* ${orderNotes.trim()}`);
    }

    return lines.join('\n');
  };

  const selectedWa =
    brand.whatsappNumbers[selectedWaIndex] || brand.whatsappNumbers[0];
  const whatsappUrl = selectedWa
    ? `https://wa.me/${selectedWa.number}?text=${encodeURIComponent(
        buildWhatsAppMessage()
      )}`
    : '#';

  const validateOrder = () => {
    const nextErrors: { phone?: string; address?: string } = {};
    const phoneDigits = customerPhone.replace(/\D/g, '');

    if (!phoneDigits) {
      nextErrors.phone = 'أدخل رقم موبايل للتواصل قبل إرسال الطلب.';
    } else if (!/^01[0125]\d{8}$/.test(phoneDigits)) {
      nextErrors.phone = 'اكتب رقم موبايل مصري صحيح (مثال: 01012345678).';
    }

    if (orderType === 'delivery' && !customerAddress.trim()) {
      nextErrors.address = 'أدخل عنوان التوصيل بالتفصيل.';
    }

    setErrors(nextErrors);

    if (nextErrors.phone) {
      phoneRef.current?.focus();
    } else if (nextErrors.address) {
      addressRef.current?.focus();
    }

    return Object.keys(nextErrors).length === 0;
  };

  const handleWhatsAppClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validateOrder()) {
      event.preventDefault();
    }
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppMessage());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  return (
    <div className="min-h-screen bg-brand-green pb-24 flex flex-col">
      {/* Header */}
      <header className="pt-4 pb-4 px-4 max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between gap-3">
          <IconButton
            variant="dark"
            onClick={onBrowseCategories}
            aria-label="العودة للأقسام"
            className="px-3 w-auto text-xs font-bold"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الأقسام</span>
          </IconButton>

          {items.length > 0 ? (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="min-h-[40px] px-3 rounded-xl text-[#FF7A1A] hover:bg-[#00281C]/70 text-xs font-bold cursor-pointer"
            >
              تفريغ السلة
            </button>
          ) : (
            <LogoAccent className="h-6 w-auto" />
          )}
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h1 className="type-h1 text-white">سلة الطلب</h1>
          {items.length > 0 && (
            <span className="type-caption text-[#FF7A1A] tabular-nums">
              {totalItemsCount} {totalItemsCount === 1 ? 'صنف' : 'أصناف'}
            </span>
          )}
        </div>
      </header>

      {/* Main Warm Off-White Surface */}
      <main className="flex-1 bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl px-4 pt-6 pb-12">
        <div className="max-w-4xl mx-auto">
          {items.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={<ShoppingCart className="w-7 h-7" />}
                eyebrow={brand.taglineAr}
                title="السلة جاهزة لطلبك الأول"
                description="اختر وجبتك من الشاورما أو الكريب أو البوكسات وأرسل طلبك مباشرة عبر واتساب."
                primaryActionLabel="تصفح المنيو"
                onPrimaryAction={onBrowseCategories}
                secondaryActionLabel="البوكسات والعروض"
                onSecondaryAction={onBrowseOffers}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Cart Items */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl bg-[#FFFDF9] divide-y divide-dashed divide-[#003F2D]/14 shadow-[0_6px_20px_rgba(0,40,28,0.06)]">
                  {items.map((ci) => {
                    const addonsCost = ci.selectedAddons.reduce((s, a) => s + a.price, 0);
                    const lineTotal = (ci.selectedVariant.price + addonsCost) * ci.quantity;
                    return (
                      <div
                        key={ci.cartKey}
                        className="p-4 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProductImage
                            src={ci.item.image}
                            alt=""
                            visualType={ci.item.visualType}
                            zoomOnHover={false}
                            className="w-16 h-16 rounded-xl shrink-0"
                          />

                          <div className="min-w-0">
                            <h3 className="type-product-title text-[#0A261B] line-clamp-2 leading-snug">
                              {ci.item.name}
                            </h3>
                            <p className="type-caption text-[#526A5F] mt-0.5">
                              {ci.item.variants.length > 1
                                ? `${ci.selectedVariant.label} · ${ci.selectedVariant.price} ج`
                                : `${ci.selectedVariant.price} ج`}
                            </p>
                            {ci.selectedAddons.length > 0 && (
                              <p className="text-[11px] font-semibold text-[#003F2D] mt-1">
                                + {ci.selectedAddons.map((a) => `${a.name} (${a.price} ج)`).join('، ')}
                              </p>
                            )}
                            {ci.notes && (
                              <p className="text-[11px] font-semibold text-[#B84100] mt-0.5">
                                ملاحظة: {ci.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <div className="flex items-center gap-2">
                            <PriceDisplay price={lineTotal} size="sm" />
                            <IconButton
                              variant="ghost"
                              size="sm"
                              onClick={() => onRemoveItem(ci.cartKey)}
                              aria-label={`حذف ${ci.item.name}`}
                              className="hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </IconButton>
                          </div>

                          <QuantitySelector
                            size="sm"
                            min={0}
                            value={ci.quantity}
                            onDecrement={() => onUpdateQuantity(ci.cartKey, -1)}
                            onIncrement={() => onUpdateQuantity(ci.cartKey, 1)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Coupon Form */}
                <form
                  onSubmit={handleApplyCoupon}
                  className="rounded-2xl bg-[#FFFDF9] p-3 flex items-center gap-2 shadow-[0_2px_10px_rgba(0,40,28,0.04)]"
                >
                  <Ticket className="w-5 h-5 text-[#B84100] shrink-0" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => updateCheckout({ couponInput: e.target.value })}
                    placeholder="كود خصم (اختياري - يُراجع مع الفرع)"
                    aria-label="كود الخصم"
                    className="flex-1 bg-transparent text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:outline-none min-w-0"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 rounded-xl bg-[#FFF4E5] text-[#003F2D] hover:bg-[#D04200] hover:text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    تطبيق
                  </button>
                </form>
                {couponNotice && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="type-caption text-[#003F2D] bg-[#FFFDF9] rounded-xl px-4 py-2.5"
                  >
                    {couponNotice}
                  </p>
                )}
              </div>

              {/* Order Summary & WhatsApp Checkout */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-[#FFFDF9] p-5 shadow-[0_6px_20px_rgba(0,40,28,0.06)] space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#003F2D]/10">
                    <h2 className="type-product-title text-[#003F2D]">تأكيد الطلب</h2>
                    <LogoAccent className="h-6 w-auto" />
                  </div>

                  {/* Order Type */}
                  <OptionSelector
                    options={[
                      { id: 'delivery', label: 'توصيل (دليفري)' },
                      { id: 'pickup', label: 'استلام من المطعم' },
                    ]}
                    selectedIds={[orderType]}
                    onToggle={(id) => {
                      updateCheckout({ orderType: id as OrderType });
                      if (id === 'pickup') {
                        setErrors((previous) => ({ ...previous, address: undefined }));
                      }
                    }}
                    columns={2}
                    tone="green"
                  />

                  <div className="space-y-2.5">
                    <div>
                      <label htmlFor="checkout-name" className="sr-only">
                        الاسم
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => updateCheckout({ customerName: e.target.value })}
                        placeholder="الاسم (اختياري)"
                        autoComplete="name"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FFF4E5] text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:outline-none focus:ring-2 focus:ring-[#D04200]"
                      />
                    </div>

                    <div>
                      <label htmlFor="checkout-phone" className="sr-only">
                        رقم الموبايل
                      </label>
                      <input
                        ref={phoneRef}
                        id="checkout-phone"
                        type="tel"
                        inputMode="tel"
                        value={customerPhone}
                        onChange={(e) => {
                          updateCheckout({ customerPhone: e.target.value });
                          if (errors.phone) {
                            setErrors((previous) => ({ ...previous, phone: undefined }));
                          }
                        }}
                        placeholder="رقم الموبايل (مطلوب)"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                        className={`w-full h-11 px-3.5 rounded-xl bg-[#FFF4E5] text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:outline-none focus:ring-2 ${
                          errors.phone
                            ? 'ring-2 ring-[#B3261E]'
                            : 'focus:ring-[#D04200]'
                        }`}
                      />
                      {errors.phone && (
                        <p
                          id="checkout-phone-error"
                          role="alert"
                          className="text-[11px] font-bold text-[#B3261E] mt-1"
                        >
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    {orderType === 'delivery' && (
                      <div>
                        <div className="relative">
                          <label htmlFor="checkout-address" className="sr-only">
                            عنوان التوصيل
                          </label>
                          <MapPin className="w-4 h-4 text-[#B84100] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            ref={addressRef}
                            id="checkout-address"
                            type="text"
                            value={customerAddress}
                            onChange={(e) => {
                              updateCheckout({ customerAddress: e.target.value });
                              if (errors.address) {
                                setErrors((previous) => ({ ...previous, address: undefined }));
                              }
                            }}
                            placeholder="العنوان بالتفصيل (مطلوب للتوصيل)"
                            autoComplete="street-address"
                            aria-invalid={Boolean(errors.address)}
                            aria-describedby={
                              errors.address ? 'checkout-address-error' : undefined
                            }
                            className={`w-full h-11 pr-9 pl-3.5 rounded-xl bg-[#FFF4E5] text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:outline-none focus:ring-2 ${
                              errors.address
                                ? 'ring-2 ring-[#B3261E]'
                                : 'focus:ring-[#D04200]'
                            }`}
                          />
                        </div>
                        {errors.address && (
                          <p
                            id="checkout-address-error"
                            role="alert"
                            className="text-[11px] font-bold text-[#B3261E] mt-1"
                          >
                            {errors.address}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label htmlFor="checkout-notes" className="sr-only">
                        ملاحظات إضافية
                      </label>
                      <textarea
                        id="checkout-notes"
                        rows={2}
                        value={orderNotes}
                        onChange={(e) => updateCheckout({ orderNotes: e.target.value })}
                        placeholder="ملاحظات إضافية (مشروبات مطلوبة، تفاصيل التوصيل...)"
                        className="w-full p-3 rounded-xl bg-[#FFF4E5] text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:outline-none focus:ring-2 focus:ring-[#D04200] resize-none"
                      />
                    </div>
                  </div>

                  {/* WhatsApp Number Selector */}
                  <div>
                    <p className="text-[11px] font-bold text-[#526A5F] mb-2">
                      رقم الواتساب المستلم للطلب:
                    </p>
                    <OptionSelector
                      options={brand.whatsappNumbers.map((wa, idx) => ({
                        id: String(idx),
                        label: wa.display,
                      }))}
                      selectedIds={[String(selectedWaIndex)]}
                      onToggle={(id) => updateCheckout({ selectedWaIndex: Number(id) })}
                      columns={2}
                      tone="orange"
                    />
                  </div>

                  {/* Totals */}
                  <div className="pt-3 border-t border-dashed border-[#003F2D]/20 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#526A5F]">
                      <span>إجمالي الأصناف</span>
                      <span className="tabular-nums">{totalItemsCount}</span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-base font-bold text-[#003F2D]">
                        إجمالي الأصناف
                      </span>
                      <PriceDisplay price={subtotal} size="lg" />
                    </div>
                    {orderType === 'delivery' && (
                      <p className="text-[11px] font-medium text-[#526A5F] leading-relaxed">
                        لا يشمل رسوم التوصيل — تُحسب وتُؤكد مع الفرع عبر واتساب.
                      </p>
                    )}
                  </div>

                  {/* WhatsApp CTA */}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleWhatsAppClick}
                    className="w-full min-h-[52px] px-5 py-3.5 rounded-full bg-[#003F2D] hover:bg-[#004D37] text-white font-display font-bold text-sm sm:text-base active:scale-[0.98] transition-all flex items-center justify-center gap-2.5"
                  >
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                    <span>إتمام الطلب عبر واتساب</span>
                  </a>

                  <SecondaryButton
                    variant="cream"
                    fullWidth
                    onClick={handleCopyOrder}
                    className="min-h-[42px] text-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>تم نسخ تفاصيل الطلب</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>نسخ تفاصيل الطلب</span>
                      </>
                    )}
                  </SecondaryButton>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <ConfirmDialog
        open={confirmClearOpen}
        title="تفريغ السلة؟"
        description="سيتم حذف كل الأصناف من السلة. لا يمكن التراجع عن هذه الخطوة."
        confirmLabel="نعم، فرّغ السلة"
        cancelLabel="إلغاء"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearCart();
          setConfirmClearOpen(false);
          setErrors({});
          setCouponNotice(null);
        }}
      />
    </div>
  );
};
