import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CupSoda, Search, ShoppingBag, X } from 'lucide-react';
import { useMenuData } from '../menu/MenuDataContext';
import { gsap, MOTION_MEDIA_QUERY } from '../design/gsap';
import { CategoryId, MenuItem } from '../types/menu';
import { matchesArabicQuery } from '../utils/search';
import {
  EmptyState,
  FeaturedProductCard,
  IconButton,
  LogoAccent,
  PaintStroke,
  ProductCard,
  ProductImage,
  SectionHeader,
} from './ui';

interface ProductListingScreenProps {
  categoryId: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  onBackToCategories: () => void;
  onOpenProductDetail: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
  onGoToCart: () => void;
}

export const ProductListingScreen: React.FC<ProductListingScreenProps> = ({
  categoryId,
  onSelectCategory,
  onBackToCategories,
  onOpenProductDetail,
  onQuickAdd,
  onGoToCart,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [localSearch, setLocalSearch] = useState<string>('');
  const listRef = useRef<HTMLDivElement | null>(null);
  const { categories, items: menuItems } = useMenuData();

  const category = useMemo(
    () => categories.find((c) => c.id === categoryId) || categories[0],
    [categoryId, categories]
  );

  React.useEffect(() => {
    setActiveFilter('all');
    setLocalSearch('');
  }, [categoryId]);

  const items = useMemo(() => {
    return menuItems.filter((item) => {
      if (item.categoryId !== categoryId) return false;
      if (activeFilter !== 'all') {
        if (!item.tags || !item.tags.includes(activeFilter)) return false;
      }
      if (localSearch.trim()) {
        return matchesArabicQuery(
          [item.name, item.subCategory, item.description ?? '', item.menuNote ?? ''].join(' '),
          localSearch
        );
      }
      return true;
    });
  }, [categoryId, activeFilter, localSearch, menuItems]);

  const spotlightItems = useMemo(() => {
    if (localSearch.trim() || items.length < 3) return [];
    return items.slice(0, 4);
  }, [items, localSearch]);

  useEffect(() => {
    const el = listRef.current;
    if (!el || items.length === 0) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_MEDIA_QUERY, () => {
      const ctx = gsap.context(() => {
        gsap.from('.pl-grid-item', {
          y: 16,
          opacity: 0,
          duration: 0.36,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.pl-grid-container',
            start: 'top 90%',
            once: true,
          },
        });
      }, el);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [categoryId, activeFilter, items.length]);

  return (
    <div className="min-h-screen bg-[#003F2D] pb-24 flex flex-col">
      {/* Dynamic Editorial Header */}
      <header className="relative overflow-hidden">
        {category.image && (
          <>
            <img
              src={category.image}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#003F2D] via-[#003F2D]/85 to-[#00281C]/85" />
          </>
        )}

        <div className="relative z-10 max-w-6xl mx-auto px-4 pt-4 pb-6">
          <div className="flex items-center justify-between gap-3">
            <IconButton
              variant="dark"
              onClick={onBackToCategories}
              aria-label="العودة للأقسام"
              className="px-3 w-auto text-xs font-bold"
            >
              <ArrowRight className="w-4 h-4" />
              <span>الأقسام</span>
            </IconButton>

            <LogoAccent className="h-7 w-auto" />
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="type-caption text-[#FF7A1A]">{category.subtitle}</p>
              <h1 className="relative inline-block -rotate-1 px-4 py-1 sm:px-5 sm:py-1.5 mt-1">
                <PaintStroke
                  fill="#D04200"
                  className="absolute inset-0 w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
                />
                <span className="relative z-10 font-hero text-[#FFF4E5] text-[clamp(1.9rem,5.5vw,3rem)] leading-[1.05]">
                  {category.name}
                </span>
              </h1>
            </div>
            {category.image && (
              <ProductImage
                src={category.image}
                alt=""
                visualType={category.visualType}
                zoomOnHover={false}
                className="hidden sm:block w-24 h-20 editorial-petal shrink-0 ring-1 ring-[#FFF4E5]/20"
              />
            )}
          </div>

          {/* Horizontal Category Switcher */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto snap-x no-scrollbar pb-1 -mx-4 px-4">
            {categories.map((c) => {
              const isActive = c.id === categoryId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCategory(c.id)}
                  className={`snap-start px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
                    isActive
                      ? 'bg-[#D04200] text-white shadow-sm'
                      : 'bg-[#00281C]/75 text-[#FFF4E5]/85 hover:text-white hover:bg-[#00281C]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Warm Off-White Content Canvas */}
      <main className="flex-1 bg-[#FFF4E5] text-[#0A261B] rounded-t-3xl px-4 pt-6 pb-12">
        <div ref={listRef} className="max-w-6xl mx-auto">
          {/* Sub-filters & Local Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#003F2D]/12">
            {category.filterTabs.length > 1 ? (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {category.filterTabs.map((tab) => {
                  const active = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
                        active
                          ? 'bg-[#003F2D] text-[#FFF4E5]'
                          : 'bg-[#FFFDF9] text-[#0A261B] hover:bg-[#D04200]/10'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="type-caption text-[#526A5F] tabular-nums">
                {items.length} {items.length === 1 ? 'صنف متاح' : items.length <= 10 ? 'أصناف متاحة' : 'صنف متاح'}
              </p>
            )}

            {category.id !== 'drinks' && (
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#526A5F] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder={`ابحث في ${category.name}...`}
                  aria-label={`ابحث في ${category.name}`}
                  enterKeyHint="search"
                  className="w-full h-10 pr-9 pl-9 rounded-xl bg-[#FFFDF9] border border-[#003F2D]/12 text-base sm:text-sm font-medium text-[#0A261B] placeholder:text-[#526A5F] focus:border-[#D04200] focus:outline-none"
                />
                {localSearch && (
                  <button
                    type="button"
                    onClick={() => setLocalSearch('')}
                    aria-label="مسح البحث"
                    className="absolute left-1 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-[#526A5F]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {category.id === 'drinks' ? (
            <div className="py-8">
              <EmptyState
                icon={<CupSoda className="w-7 h-7" />}
                title="قسم المشروبات"
                description={category.emptyNotice || 'اطلب مشروبك المفضل في ملاحظات السلة.'}
                primaryActionLabel="إضافة ملاحظة في السلة"
                onPrimaryAction={onGoToCart}
                secondaryActionLabel="تصفح باقي الأقسام"
                onSecondaryAction={onBackToCategories}
              />
            </div>
          ) : items.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={<ShoppingBag className="w-6 h-6" />}
                title="لا توجد أصناف مطابقة لهذا الفلتر"
                description="جرّب إزالة البحث أو اختيار تبويب آخر لعرض كافة الأصناف."
                primaryActionLabel="عرض كل الأصناف"
                onPrimaryAction={() => {
                  setActiveFilter('all');
                  setLocalSearch('');
                }}
              />
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              {/* 1. Horizontal Spotlight Carousel */}
              {spotlightItems.length > 0 && (
                <section aria-label="أبرز أصناف القسم">
                  <SectionHeader
                    eyebrow="اسحب للتصفح"
                    title={`مختارات ${category.name}`}
                    tone="light"
                    className="mb-3"
                  />

                  <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4">
                    {spotlightItems.map((item) => (
                      <FeaturedProductCard
                        key={`spot-${item.id}`}
                        item={item}
                        surface="green"
                        onOpenDetail={onOpenProductDetail}
                        onQuickAdd={onQuickAdd}
                        className="snap-start shrink-0 w-[240px] sm:w-[260px]"
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* 2. Image-Led Product Grid with GSAP ScrollTrigger Stagger */}
              <section aria-label="جميع أصناف القسم" className="pl-grid-container">
                <SectionHeader
                  title={`كل الأصناف (${items.length})`}
                  tone="light"
                  className="mb-4"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <div key={item.id} className="pl-grid-item">
                      <ProductCard
                        item={item}
                        hideSubCategory={item.subCategory === category.name}
                        onOpenDetail={onOpenProductDetail}
                        onQuickAdd={onQuickAdd}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
