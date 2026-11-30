import { BrandInfo, MenuItem, OfferDeal } from '../types/menu';
import { MenuData, MenuOverrides } from './types';

interface BaseMenuData {
  items: MenuItem[];
  categories: MenuData['categories'];
  offers: OfferDeal[];
  addons: MenuData['addons'];
  brand: BrandInfo;
}

function withoutUndefined<T extends object>(base: T, patch: Partial<T> | undefined): T {
  if (!patch) return base;

  const result = { ...base } as Record<string, unknown>;
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined && key !== 'deleted') {
      result[key] = value;
    }
  }
  return result as T;
}

/**
 * Merges the static menu (shipped with the app) with the overrides saved by
 * the admin dashboard. It runs on every menu surface so prices, availability,
 * brand details and offers stay in sync everywhere.
 */
export function buildMenuData(
  base: BaseMenuData,
  overrides: MenuOverrides
): MenuData {
  const seenItemIds = new Set<string>();
  const mergedItems = [...base.items, ...overrides.customItems]
    .filter((item) => {
      if (!item || typeof item.id !== 'string' || seenItemIds.has(item.id)) {
        return false;
      }
      seenItemIds.add(item.id);
      return !overrides.items[item.id]?.deleted;
    })
    .map((item) => withoutUndefined(item, overrides.items[item.id]));

  const itemIds = new Set(mergedItems.map((item) => item.id));
  const seenOfferIds = new Set<string>();
  const mergedOffers = [...base.offers, ...overrides.customOffers]
    .filter((offer) => {
      if (!offer || typeof offer.id !== 'string' || seenOfferIds.has(offer.id)) {
        return false;
      }
      seenOfferIds.add(offer.id);
      return !overrides.offers[offer.id]?.deleted;
    })
    .map((offer) => withoutUndefined(offer, overrides.offers[offer.id]))
    // An offer can only be ordered while its linked dish still exists.
    .filter((offer) => itemIds.has(offer.linkedMenuItemId));

  return {
    items: mergedItems,
    categories: base.categories,
    offers: mergedOffers,
    addons: base.addons,
    brand: withoutUndefined(base.brand, overrides.brand),
  };
}
