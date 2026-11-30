import { MENU_ITEMS, OFFICIAL_OFFERS } from '../data/menuData';
import type { MenuOverrides } from '../menu/types';
import type { MenuItem, OfferDeal } from '../types/menu';

export interface AdminItemRow {
  /** Fully merged item (base + override, ignoring the soft-delete flag). */
  item: MenuItem;
  isCustom: boolean;
  deleted: boolean;
}

export interface AdminOfferRow {
  /** Fully merged offer (base + override, ignoring the soft-delete flag). */
  offer: OfferDeal;
  isCustom: boolean;
  deleted: boolean;
}

function applyOverride<T extends { id: string }>(
  base: T,
  patch: (Partial<T> & { deleted?: boolean }) | undefined
): T {
  if (!patch) return base;

  const result = { ...base } as Record<string, unknown>;
  Object.entries(patch).forEach(([key, value]) => {
    if (key !== 'deleted' && value !== undefined) {
      result[key] = value;
    }
  });
  return result as T;
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (!item || typeof item.id !== 'string' || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

/**
 * The customer menu hides deleted items, so the admin list is built from the
 * shipped data plus custom items, then enriched with merged values when the
 * item is still visible.
 */
export function buildAdminItems(
  mergedItems: MenuItem[],
  overrides: MenuOverrides
): AdminItemRow[] {
  const mergedById = new Map(mergedItems.map((item) => [item.id, item]));
  const customIds = new Set(overrides.customItems.map((item) => item.id));

  return dedupeById([...MENU_ITEMS, ...overrides.customItems]).map((base) => {
    const override = overrides.items[base.id];
    return {
      item: mergedById.get(base.id) ?? applyOverride(base, override),
      isCustom: customIds.has(base.id),
      deleted: Boolean(override?.deleted),
    };
  });
}

export function buildAdminOffers(
  mergedOffers: OfferDeal[],
  overrides: MenuOverrides
): AdminOfferRow[] {
  const mergedById = new Map(mergedOffers.map((offer) => [offer.id, offer]));
  const customIds = new Set(overrides.customOffers.map((offer) => offer.id));

  return dedupeById([...OFFICIAL_OFFERS, ...overrides.customOffers]).map(
    (base) => {
      const override = overrides.offers[base.id];
      return {
        offer: mergedById.get(base.id) ?? applyOverride(base, override),
        isCustom: customIds.has(base.id),
        deleted: Boolean(override?.deleted),
      };
    }
  );
}
