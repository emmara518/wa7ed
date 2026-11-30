import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import { getProductDetailHeroImage } from '../data/imageRegistry';
import { MENU_ADDONS } from '../data/menuData';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { MOTION_EASE } from '../design/motion';
import { AddonItem, MenuItem, PriceVariant } from '../types/menu';
import {
  Badge,
  IconButton,
  LogoAccent,
  OptionSelector,
  PriceDisplay,
  PrimaryButton,
  ProductImage,
  QuantitySelector,
} from './ui';

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    variant: PriceVariant,
    addons: AddonItem[],
    quantity: number,
    notes?: string
  ) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  item,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<PriceVariant | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<AddonItem[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [showAddons, setShowAddons] = useState<boolean>(false);
  const dialogRef = useDialogA11y(Boolean(item && selectedVariant), onClose);

  useEffect(() => {
    if (item) {
      setSelectedVariant(item.variants[0]);
      setSelectedAddons([]);
      setQuantity(1);
      setNotes('');
      setShowAddons(false);
    }
  }, [item]);

  const addonsTotal = useMemo(
    () => selectedAddons.reduce((sum, a) => sum + a.price, 0),
    [selectedAddons]
  );

  if (!item || !selectedVariant) return null;

  const { src: heroSrc } = getProductDetailHeroImage(item.id, item.categoryId);
  const isSauceOnly = item.visualType === 'sauce';
  const unitTotal = selectedVariant.price + addonsTotal;
  const lineTotal = unitTotal * quantity;

  const toggleAddon = (addonId: string) => {
    const addon = MENU_ADDONS.find((a) => a.id === addonId);
    if (!addon) return;
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleConfirm = () => {
    onAddToCart(item, selectedVariant, selectedAddons, quantity, notes.trim() || undefined);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-detail-title"
        onClick={onClose}
      >
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          initial={{ y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.24, ease: MOTION_EASE }}
          onClick={(event) => event.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[94dvh] bg-[#FFF4E5] text-[#0A261B] sm:rounded-3xl rounded-t-3xl overflow-hidden flex flex-col shadow-2xl focus:outline-none"
        >
          {/* Dominant Food Photography Stage */}
          <div className="relative shrink-0 bg-[#003F2D]">
            <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between">
              <IconButton
                variant="dark"
                onClick={onClose}
                aria-label="إغلاق التفاصيل"
                className="px-3 w-auto text-xs font-bold"
              >
                <ArrowRight className="w-4 h-4" />
                <span>رجوع</span>
              </IconButton>

              <LogoAccent className="h-7 w-auto" />
            </div>

            {!isSauceOnly && heroSrc ? (
              <ProductImage
                src={heroSrc}
                alt={item.name}
                visualType={item.visualType}
                zoomOnHover={false}
                scrim="bottom"
                className="w-full h-56 sm:h-68"
              />
            ) : (
              <div className="h-24 bg-[#003F2D]" />
            )}
          </div>

          {/* Product Details Body */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-6 pt-5 pb-6 bg-[#FFF4E5] rounded-t-3xl -mt-5 relative z-20 space-y-5">
            <div className="pb-4 border-b border-[#003F2D]/12">
              <div className="flex items-center gap-2">
                <span className="type-caption text-[#B84100]">{item.subCategory}</span>
                {!item.available && <Badge variant="muted">غير متاح</Badge>}
              </div>

              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <h2
                  id="product-detail-title"
                  className="type-h2 text-[#0A261B] text-balance"
                >
                  {item.name}
                </h2>
                <PriceDisplay price={selectedVariant.price} size="lg" className="shrink-0" />
              </div>

              {item.description && (
                <p className="type-body text-[#526A5F] mt-2">{item.description}</p>
              )}
              {item.menuNote && (
                <p className="type-caption text-[#B84100] mt-2">{item.menuNote}</p>
              )}
            </div>

            {/* Size / Type Selector */}
            <div className="pb-4 border-b border-[#003F2D]/12">
              <h3 className="type-caption text-[#526A5F] mb-3">
                {item.variants.length > 1 ? 'اختر الحجم / النوع' : 'السعر المعتمد'}
              </h3>
              <OptionSelector
                options={item.variants.map((v) => ({
                  id: v.id,
                  label: v.label,
                  price: v.price,
                }))}
                selectedIds={[selectedVariant.id]}
                onToggle={(id) => {
                  const found = item.variants.find((v) => v.id === id);
                  if (found) setSelectedVariant(found);
                }}
                columns={2}
                tone="orange"
              />
            </div>

            {/* Add-ons & Extras */}
            {item.allowAddons && (
              <div className="pb-4 border-b border-[#003F2D]/12">
                <button
                  type="button"
                  onClick={() => setShowAddons((v) => !v)}
                  className="w-full min-h-[44px] flex items-center justify-between text-sm font-display font-bold text-[#003F2D] cursor-pointer"
                >
                  <span>
                    إضافات وصوصات (اختياري)
                    {selectedAddons.length > 0 && ` · ${selectedAddons.length}`}
                  </span>
                  <span className="text-xs font-bold text-[#B84100]">
                    {showAddons ? 'إخفاء' : 'تخصيص'}
                  </span>
                </button>

                {showAddons && (
                  <div className="mt-3">
                    <OptionSelector
                      options={MENU_ADDONS.map((a) => ({
                        id: a.id,
                        label: a.name,
                        price: a.price,
                        pricePrefix: '+',
                      }))}
                      selectedIds={selectedAddons.map((a) => a.id)}
                      onToggle={toggleAddon}
                      columns={3}
                      tone="green"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Notes Input */}
            <div>
              <label htmlFor="item-notes" className="sr-only">
                ملاحظات على الصنف
              </label>
              <input
                id="item-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات إضافية (مثال: بدون مخلل، تومية زيادة...)"
                className="w-full h-11 px-4 rounded-xl bg-[#FFFDF9] border border-[#003F2D]/12 text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:border-[#D04200] focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Bottom Add-to-Cart Footer */}
          <div className="shrink-0 px-4 sm:px-6 py-3.5 pb-safe-lg bg-[#FFFDF9] border-t border-[#003F2D]/10 flex items-center gap-2 sm:gap-3">
            <QuantitySelector
              className="shrink-0"
              value={quantity}
              onDecrement={() => setQuantity((q) => Math.max(1, q - 1))}
              onIncrement={() => setQuantity((q) => q + 1)}
            />

            <PrimaryButton
              size="lg"
              onClick={handleConfirm}
              disabled={!item.available}
              className="flex-1 min-w-0 tabular-nums"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>أضف للطلب</span>
              <span aria-hidden="true">·</span>
              <span>{lineTotal} ج</span>
            </PrimaryButton>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
