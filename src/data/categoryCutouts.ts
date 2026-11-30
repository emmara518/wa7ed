import type { CategoryId } from '../types/menu';

/**
 * Transparent category product cutouts, one per menu corner.
 * Generated locally from the studio photography (background removed, trimmed
 * and optimized) so every category card can float the product on cream.
 * Drinks has no source photograph and is rendered as brand vector artwork
 * inside its card instead.
 */
export const CATEGORY_CUTOUTS: Partial<Record<CategoryId, string>> = {
  shawarma: '/assets/categories/shawarma.png',
  meat_shawarma: '/assets/categories/meat_shawarma.png',
  western_sandwiches: '/assets/categories/western_sandwiches.png',
  crepe: '/assets/categories/crepe.png',
  pizza: '/assets/categories/pizza.png',
  meals: '/assets/categories/meals.png',
  boxes: '/assets/categories/boxes.png',
  maria: '/assets/categories/maria.png',
  fatteh: '/assets/categories/fatteh.png',
  nigrisko: '/assets/categories/nigrisko.png',
  weights: '/assets/categories/weights.png',
  appetizers: '/assets/categories/appetizers.png',
};
