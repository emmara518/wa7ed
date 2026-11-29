import { CategoryId } from '../types/menu';

export const STUDIO_PHOTOS = {
  chickenShawarmaWrap: '/src/assets/images/shawarma_wrap_hero_1795932372817.jpg',
  beefShawarmaSouri: '/src/assets/images/meat_shawarma_souri_1795933083362.jpg',
  crispyZingerSandwich: '/src/assets/images/crispy_zinger_sandwich_1795933084080.jpg',
  savoryCrepe: '/src/assets/images/crepe_shawarma_1795932372764.jpg',
  shawarmaPizza: '/src/assets/images/shawarma_pizza_1795932372359.jpg',
  arabicMealBox: '/src/assets/images/arabic_meal_box_1795932374204.jpg',
  familyTortaPlatter: '/src/assets/images/family_shawarma_torta_1795933086753.jpg',
  mariaShawarma: '/src/assets/images/maria_shawarma_cut_1795933084857.jpg',
  shawarmaFatteh: '/src/assets/images/shawarma_fatteh_1795932372883.jpg',
  nigriskoBake: '/src/assets/images/nigrisko_pasta_bake_1795933085516.jpg',
  shawarmaByWeight: '/src/assets/images/shawarma_by_weight_1795933086782.jpg',
  friesAndToumia: '/src/assets/images/fries_appetizers_1795932374044.jpg',
} as const;

export const CATEGORY_HERO_IMAGES: Record<CategoryId, string | null> = {
  shawarma: STUDIO_PHOTOS.chickenShawarmaWrap,
  meat_shawarma: STUDIO_PHOTOS.beefShawarmaSouri,
  western_sandwiches: STUDIO_PHOTOS.crispyZingerSandwich,
  crepe: STUDIO_PHOTOS.savoryCrepe,
  pizza: STUDIO_PHOTOS.shawarmaPizza,
  meals: STUDIO_PHOTOS.familyTortaPlatter,
  boxes: STUDIO_PHOTOS.arabicMealBox,
  maria: STUDIO_PHOTOS.mariaShawarma,
  fatteh: STUDIO_PHOTOS.shawarmaFatteh,
  nigrisko: STUDIO_PHOTOS.nigriskoBake,
  weights: STUDIO_PHOTOS.shawarmaByWeight,
  appetizers: STUDIO_PHOTOS.friesAndToumia,
  drinks: null,
};

export type GeometricFrameKind = 'arch' | 'chamfer' | 'hex' | 'slant' | 'diamond';

export const CATEGORY_GEO_STYLES: Record<CategoryId, GeometricFrameKind> = {
  shawarma: 'arch',
  meat_shawarma: 'chamfer',
  western_sandwiches: 'slant',
  crepe: 'diamond',
  pizza: 'hex',
  meals: 'arch',
  boxes: 'chamfer',
  maria: 'slant',
  fatteh: 'hex',
  nigrisko: 'arch',
  weights: 'chamfer',
  appetizers: 'diamond',
  drinks: 'arch',
};

/**
 * Maps each product to its most accurate studio photograph for vibrant visual cards
 * while keeping explicit `null` for non-photographic items like sauces/drinks.
 */
export function getProductVisualPhoto(
  itemId: string,
  categoryId: CategoryId
): string | null {
  if (itemId === 'west-fries' || itemId === 'cr-fries') {
    return STUDIO_PHOTOS.friesAndToumia;
  }
  if (
    itemId === 'meal-arabi-souri' ||
    itemId === 'meal-arabi-double' ||
    itemId === 'meal-meat-single' ||
    itemId === 'meal-meat-double'
  ) {
    return itemId.includes('meat')
      ? STUDIO_PHOTOS.beefShawarmaSouri
      : STUDIO_PHOTOS.arabicMealBox;
  }
  if (itemId === 'box-habayeb') return STUDIO_PHOTOS.familyTortaPlatter;
  if (itemId === 'box-ghawy') return STUDIO_PHOTOS.chickenShawarmaWrap;
  if (itemId === 'box-nos-dasta') return STUDIO_PHOTOS.crispyZingerSandwich;
  if (itemId === 'box-mix') return STUDIO_PHOTOS.mariaShawarma;
  if (itemId === 'mr-crispy' || itemId === 'mr-zinger' || itemId === 'mr-fajita') {
    return STUDIO_PHOTOS.mariaShawarma;
  }
  if (itemId === 'mr-meat') return STUDIO_PHOTOS.beefShawarmaSouri;
  if (itemId === 'cr-meat-shawarma' || itemId === 'cr-meat-mix') {
    return STUDIO_PHOTOS.beefShawarmaSouri;
  }
  if (itemId === 'pz-meat-shawarma' || itemId === 'pz-mix-shawarma') {
    return STUDIO_PHOTOS.shawarmaPizza;
  }
  if (itemId.startsWith('sauce-')) return null;
  if (itemId === 'app-rice') return STUDIO_PHOTOS.shawarmaFatteh;

  return CATEGORY_HERO_IMAGES[categoryId] ?? null;
}

export function getProductDetailHeroImage(
  itemId: string,
  categoryId: CategoryId
): { src: string | null; isCategoryFallback: boolean } {
  const photo = getProductVisualPhoto(itemId, categoryId);
  return { src: photo, isCategoryFallback: false };
}
