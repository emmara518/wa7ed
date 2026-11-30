export type ScreenId = 'home' | 'categories' | 'products' | 'offers' | 'cart';

export type CategoryId =
  | 'shawarma'
  | 'meat_shawarma'
  | 'western_sandwiches'
  | 'crepe'
  | 'pizza'
  | 'meals'
  | 'boxes'
  | 'maria'
  | 'fatteh'
  | 'nigrisko'
  | 'weights'
  | 'appetizers'
  | 'drinks';

export interface PriceVariant {
  id: string;
  label: string;
  price: number;
}

export interface AddonItem {
  id: string;
  name: string;
  price: number;
  group: 'appetizer' | 'sauce';
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: CategoryId;
  subCategory: string;
  description?: string;
  menuNote?: string;
  image?: string;
  visualType?: 'photo' | 'scale' | 'sauce' | 'drinks' | 'nigrisko';
  variants: PriceVariant[];
  available: boolean;
  allowAddons?: boolean;
  tags?: string[];
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  subtitle: string;
  image?: string;
  visualType: 'photo' | 'scale' | 'drinks' | 'nigrisko';
  filterTabs: { id: string; label: string }[];
  emptyNotice?: string;
}

export interface WhatsAppNumber {
  label: string;
  number: string;
  display: string;
}

export interface BrandInfo {
  nameEn: string;
  nameAr: string;
  taglineAr: string;
  taglineEn: string;
  descriptionEn: string;
  descriptionAr: string;
  phones: string[];
  whatsappNumbers: WhatsAppNumber[];
  logoUrl: string;
  arabicBadgeUrl: string;
}

export interface OfferDeal {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  contents: string[];
  badge: string;
  validityNote: string;
  image: string;
  linkedMenuItemId: string;
  isUncertainNote?: string;
}

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  selectedVariant: PriceVariant;
  selectedAddons: AddonItem[];
  quantity: number;
  notes?: string;
}
