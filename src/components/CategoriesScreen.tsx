import React, { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { gsap, MOTION_MEDIA_QUERY } from '../design/gsap';
import { CategoryId, MenuItem } from '../types/menu';
import {
  CategoryCard,
  EmptyState,
  FeaturedCategoryCard,
  IconButton,
  ProductCard,
  SectionHeader,
} from './ui';

interface CategoriesScreenProps {
  onSelectCategory: (categoryId: CategoryId) => void;
  onSelectProduct: (item: MenuItem) => void;
  onQuickAdd?: (item: MenuItem) => void;
  onBackHome: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onBackHome,
  searchQuery,
  onSearchChange,
}) => {
  const mainRef = useRef<HTMLElement | null>(null);

  const itemCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of MENU_ITEMS) {
      map[item.categoryId] = (map[item.categoryId] || 0) + 1;
    }
    return map;
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return [];
    return MENU_ITEMS.filter(
      (item) =>
        item.name.includes(q) ||
        item.subCategory.includes(q) ||
        (item.description && item.description.includes(q))
    );
  }, [searchQuery]);

  const featuredIds: CategoryId[] = ['shawarma', 'boxes'];
  const featuredCategories = CATEGORIES.filter((c) => featuredIds.includes(c.id));
  const mainCategories = CATEGORIES.filter(
    (c) => !featuredIds.includes(c.id) && c.id !== 'drinks'
  );
  const drinksCategory = CATEGORIES.find((c) => c.id === 'drinks');

  useEffect(() => {
    if (searchQuery.trim()) return;
    const container = mainRef.current;
    if (!container) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_MEDIA_QUERY, () => {
      const ctx = gsap.context(() => {
        gsap.from('.cat-featured-item', {
          y: 22,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        gsap.from('.cat-grid-item', {
          y: 24,
          opacity: 0,
          duration: 0.48,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.cat-grid-container',
            start: 'top 85%',
            once: true,
          },
        });
      }, container);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-brand-green pb-24">
      {/* Editorial Header */}
      <header className="pt-4 pb-4 px-4 max-w-6xl mx-auto">
        <div className="flex items-center justify-between gap-3">
          <IconButton
            variant="dark"
            onClick={onBackHome}
            aria-label="العودة للرئيسية"
            className="px-3 w-auto text-xs font-bold"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الرئيسية</span>
          </IconButton>

          <div
            aria-hidden="true"
            className="w-16 h-4 checker-tape rounded-sm opacity-95"
          />
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="type-caption text-[#FF7A1A]">
              {CATEGORIES.length} قسماً · {MENU_ITEMS.length} صنفاً
            </p>
            <h1 className="type-h1 text-white mt-0.5">أقسام المنيو</h1>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-[#526A5F] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن شاورما، كريب، بيتزا، فتة..."
              className="w-full h-11 pr-10 pl-10 rounded-xl bg-[#FFFDF9] text-[#0A261B] placeholder:text-[#526A5F] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5A00]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="مسح البحث"
                className="absolute left-1 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[#526A5F] hover:text-[#FF5A00] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Quick-Jump Scroll Strip */}
        {!searchQuery.trim() && (
          <div className="mt-4 flex gap-2 overflow-x-auto snap-x no-scrollbar pb-1 -mx-4 px-4">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCategory(c.id)}
                className="snap-start shrink-0 px-3.5 py-2 rounded-xl bg-[#00281C]/80 hover:bg-[#FF5A00] text-[#FFF4E5] text-xs font-bold transition-colors whitespace-nowrap min-h-[40px] cursor-pointer"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </header>

      <main ref={mainRef} className="max-w-6xl mx-auto px-4 pt-2">
        {searchQuery.trim() ? (
          <section aria-label="نتائج البحث" className="space-y-4">
            <SectionHeader
              title={`نتائج البحث (${searchResults.length})`}
              actionLabel="العودة للأقسام"
              onAction={() => onSearchChange('')}
              tone="dark"
            />

            {searchResults.length === 0 ? (
              <EmptyState
                icon={<Search className="w-6 h-6" />}
                title={`لا توجد أصناف مطابقة لـ "${searchQuery}"`}
                description="جرّب البحث بكلمة أخرى مثل: شاورما، كريب، بيتزا، ماريا، أو فتة."
                primaryActionLabel="مسح البحث"
                onPrimaryAction={() => onSearchChange('')}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchResults.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    onOpenDetail={onSelectProduct}
                    onQuickAdd={onQuickAdd ?? onSelectProduct}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-8">
            {/* 1. Asymmetric Featured Categories with Overlapping Shawarma Cutout */}
            <section aria-label="الأقسام الرئيسية المميزة">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                {featuredCategories.map((category, idx) => (
                  <div
                    key={category.id}
                    className={`cat-featured-item ${
                      idx === 0 ? 'md:col-span-7' : 'md:col-span-5'
                    }`}
                  >
                    <FeaturedCategoryCard
                      category={category}
                      itemCount={itemCounts[category.id] || 0}
                      badgeLabel={`${itemCounts[category.id] || 0} أصناف مميزة`}
                      cutoutSrc={
                        category.id === 'shawarma'
                          ? '/assets/hero/shawarma-main.png'
                          : undefined
                      }
                      onSelect={() => onSelectCategory(category.id)}
                      className="h-full"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* 2. Asymmetric Variable-Size Category Editorial Grid */}
            <section aria-label="جميع الأقسام" className="cat-grid-container">
              <SectionHeader
                title="كل أقسام المنيو"
                tone="dark"
                className="mb-4"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                {mainCategories.map((category, idx) => {
                  const isWide = idx === 2 || idx === 6;
                  return (
                    <div
                      key={category.id}
                      className={`cat-grid-item ${
                        isWide ? 'col-span-2 sm:col-span-2' : 'col-span-1'
                      }`}
                    >
                      <CategoryCard
                        category={category}
                        itemCount={itemCounts[category.id] || 0}
                        variant={isWide ? 'wide' : 'standard'}
                        onSelect={() => onSelectCategory(category.id)}
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Drinks Horizontal Category Card */}
            {drinksCategory && (
              <section aria-label="قسم المشروبات">
                <CategoryCard
                  category={drinksCategory}
                  variant="horizontal"
                  onSelect={() => onSelectCategory(drinksCategory.id)}
                />
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
