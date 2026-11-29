/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { CartScreen } from './components/CartScreen';
import { CategoriesScreen } from './components/CategoriesScreen';
import { HomeScreen } from './components/HomeScreen';
import { OffersScreen } from './components/OffersScreen';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductListingScreen } from './components/ProductListingScreen';
import { RestaurantInfoModal } from './components/RestaurantInfoModal';
import { MOTION_EASE } from './design/motion';
import { ScrollTrigger } from './design/gsap';
import {
  AddonItem,
  CartItem,
  CategoryId,
  MenuItem,
  PriceVariant,
  ScreenId,
} from './types/menu';

const CART_STORAGE_KEY = 'wa7ed_shawerma_cart_v1';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('shawarma');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [infoOpen, setInfoOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const refreshId = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 220);
    return () => clearTimeout(refreshId);
  }, [activeScreen, selectedCategory]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = (
    item: MenuItem,
    variant: PriceVariant,
    addons: AddonItem[],
    quantity: number,
    notes?: string
  ) => {
    const addonKey = addons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${item.id}__${variant.id}__${addonKey}__${notes || ''}`;

    setCart((prev) => {
      const existing = prev.find((ci) => ci.cartKey === cartKey);
      if (existing) {
        return prev.map((ci) =>
          ci.cartKey === cartKey
            ? { ...ci, quantity: ci.quantity + quantity }
            : ci
        );
      }
      return [
        ...prev,
        {
          cartKey,
          item,
          selectedVariant: variant,
          selectedAddons: addons,
          quantity,
          notes,
        },
      ];
    });

    showToast(`تمت إضافة ${item.name} إلى الطلب`);
  };

  const quickAdd = (item: MenuItem) => {
    addToCart(item, item.variants[0], [], 1);
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) =>
          ci.cartKey === cartKey ? { ...ci, quantity: ci.quantity + delta } : ci
        )
        .filter((ci) => ci.quantity > 0)
    );
  };

  const removeCartItem = (cartKey: string) => {
    setCart((prev) => prev.filter((ci) => ci.cartKey !== cartKey));
  };

  const clearCart = () => {
    setCart([]);
  };

  const handleSelectCategory = (catId: CategoryId) => {
    setSelectedCategory(catId);
    setActiveScreen('products');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div dir="rtl" className="min-h-screen bg-[#003F2D] text-[#FFF4E5]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScreen === 'products' ? `products-${selectedCategory}` : activeScreen}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: MOTION_EASE }}
          >
            {activeScreen === 'home' && (
              <HomeScreen
                onBrowseMenu={() => setActiveScreen('categories')}
                onSelectCategory={handleSelectCategory}
                onOpenProductDetail={(item) => setDetailItem(item)}
                onQuickAdd={quickAdd}
                onOpenCart={() => setActiveScreen('cart')}
                onOpenOffers={() => setActiveScreen('offers')}
                onOpenInfo={() => setInfoOpen(true)}
                cartCount={totalCartCount}
              />
            )}

            {activeScreen === 'categories' && (
              <CategoriesScreen
                onSelectCategory={handleSelectCategory}
                onSelectProduct={(item) => setDetailItem(item)}
                onQuickAdd={quickAdd}
                onBackHome={() => setActiveScreen('home')}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            )}

          {activeScreen === 'products' && (
            <ProductListingScreen
              categoryId={selectedCategory}
              onSelectCategory={(catId) => setSelectedCategory(catId)}
              onBackToCategories={() => setActiveScreen('categories')}
              onOpenProductDetail={(item) => setDetailItem(item)}
              onQuickAdd={quickAdd}
              onGoToCart={() => setActiveScreen('cart')}
            />
          )}

          {activeScreen === 'offers' && (
            <OffersScreen
              onBackHome={() => setActiveScreen('home')}
              onQuickAddItem={quickAdd}
              onOpenProductDetail={(item) => setDetailItem(item)}
            />
          )}

          {activeScreen === 'cart' && (
            <CartScreen
              items={cart}
              onUpdateQuantity={updateCartQuantity}
              onRemoveItem={removeCartItem}
              onClearCart={clearCart}
              onBrowseCategories={() => setActiveScreen('categories')}
              onBrowseOffers={() => setActiveScreen('offers')}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Added to Cart Confirmation Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 inset-x-4 z-40 max-w-md mx-auto rounded-2xl bg-[#00281C] border border-[#FF5A00] text-[#FFF4E5] px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-5 h-5 text-[#FF5A00] shrink-0" />
              <span className="text-xs sm:text-sm font-bold truncate">
                {toastMessage}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setActiveScreen('cart');
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#FF5A00] text-white text-xs font-display font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              عرض السلة
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Details Sheet */}
      <ProductDetailModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onAddToCart={addToCart}
      />

      {/* Restaurant Info & QR Modal */}
      <RestaurantInfoModal isOpen={infoOpen} onClose={() => setInfoOpen(false)} />

      {/* Persistent Mobile-First Bottom Navigation */}
      <BottomNav
        activeScreen={activeScreen}
        onNavigate={(screen) => setActiveScreen(screen)}
        cartCount={totalCartCount}
      />
      </div>
    </MotionConfig>
  );
}
