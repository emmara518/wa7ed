import {
  AddonItem,
  BrandInfo,
  CategoryInfo,
  MenuItem,
  OfferDeal,
} from '../types/menu';

/** Per-item edits coming from the admin dashboard. `deleted` soft-deletes it. */
export type ItemOverride = Partial<Omit<MenuItem, 'id'>> & { deleted?: boolean };

/** Per-offer edits coming from the admin dashboard. */
export type OfferOverride = Partial<Omit<OfferDeal, 'id'>> & { deleted?: boolean };

export interface MenuOverrides {
  items: Record<string, ItemOverride>;
  customItems: MenuItem[];
  offers: Record<string, OfferOverride>;
  customOffers: OfferDeal[];
  brand: Partial<BrandInfo>;
  updatedAt: string | null;
}

export interface MenuData {
  items: MenuItem[];
  categories: CategoryInfo[];
  offers: OfferDeal[];
  addons: AddonItem[];
  brand: BrandInfo;
}

export interface MenuStateResponse {
  overrides: MenuOverrides;
  updatedAt?: string | null;
}

export const EMPTY_MENU_OVERRIDES: MenuOverrides = {
  items: {},
  customItems: [],
  offers: {},
  customOffers: [],
  brand: {},
  updatedAt: null,
};

export function coerceMenuOverrides(value: unknown): MenuOverrides {
  if (!value || typeof value !== 'object') return EMPTY_MENU_OVERRIDES;

  const candidate = value as Partial<MenuOverrides>;
  return {
    items:
      candidate.items && typeof candidate.items === 'object' ? candidate.items : {},
    customItems: Array.isArray(candidate.customItems) ? candidate.customItems : [],
    offers:
      candidate.offers && typeof candidate.offers === 'object' ? candidate.offers : {},
    customOffers: Array.isArray(candidate.customOffers) ? candidate.customOffers : [],
    brand:
      candidate.brand && typeof candidate.brand === 'object' ? candidate.brand : {},
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : null,
  };
}
