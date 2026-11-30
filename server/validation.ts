import type {
  BrandInfo,
  CategoryId,
  MenuItem,
  OfferDeal,
  PriceVariant,
} from '../src/types/menu';
import type { ItemOverride, OfferOverride } from '../src/menu/types';
import { ApiError } from './errors';

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/;
const MAX_PRICE = 100_000;

const CATEGORY_IDS = [
  'shawarma',
  'meat_shawarma',
  'western_sandwiches',
  'crepe',
  'pizza',
  'meals',
  'boxes',
  'maria',
  'fatteh',
  'nigrisko',
  'weights',
  'appetizers',
  'drinks',
] as const satisfies readonly CategoryId[];

const VISUAL_TYPES = ['photo', 'scale', 'sauce', 'drinks', 'nigrisko'] as const;
type VisualType = NonNullable<MenuItem['visualType']>;

interface TextOptions {
  required?: boolean;
  max?: number;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!isRecord(value)) {
    throw new ApiError(400, message);
  }
  return value;
}

export function isValidId(value: unknown): value is string {
  return typeof value === 'string' && ID_PATTERN.test(value);
}

export function parseId(value: unknown, field = 'id'): string {
  if (!isValidId(value)) {
    throw new ApiError(400, `قيمة ${field} غير صالحة`);
  }
  return value;
}

function text(value: unknown, field: string, options: TextOptions = {}): string {
  const { required = false, max = 2000 } = options;
  if (typeof value !== 'string') {
    throw new ApiError(400, `الحقل "${field}" يجب أن يكون نصاً`);
  }
  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    throw new ApiError(400, `الحقل "${field}" مطلوب`);
  }
  if (value.length > max) {
    throw new ApiError(400, `الحقل "${field}" أطول من المسموح (${max} حرف)`);
  }
  return trimmed;
}

function bool(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') {
    throw new ApiError(400, `الحقل "${field}" يجب أن يكون true أو false`);
  }
  return value;
}

function parsePrice(value: unknown, field: string): number {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > MAX_PRICE
  ) {
    throw new ApiError(
      400,
      `الحقل "${field}" يجب أن يكون سعراً بين 0 و${MAX_PRICE}`
    );
  }
  return value;
}

function parseCategoryId(value: unknown): CategoryId {
  if (typeof value === 'string' && (CATEGORY_IDS as readonly string[]).includes(value)) {
    return value as CategoryId;
  }
  throw new ApiError(400, 'التصنيف غير صالح');
}

function parseVisualType(value: unknown): VisualType {
  if (typeof value === 'string' && (VISUAL_TYPES as readonly string[]).includes(value)) {
    return value as VisualType;
  }
  throw new ApiError(400, 'نوع العرض غير صالح');
}

function parseVariants(value: unknown): PriceVariant[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    throw new ApiError(400, 'يجب إضافة حجم سعر واحد على الأقل (بحد أقصى 50)');
  }

  const variants: PriceVariant[] = [];
  const seen = new Set<string>();
  value.forEach((entry, index) => {
    const raw = asRecord(entry, `بيانات الحجم رقم ${index + 1} غير صالحة`);
    const id = parseId(raw.id, `variants[${index}].id`);
    if (seen.has(id)) {
      throw new ApiError(400, `معرّف الحجم مكرر: ${id}`);
    }
    seen.add(id);
    variants.push({
      id,
      label: text(raw.label, `variants[${index}].label`, {
        required: true,
        max: 80,
      }),
      price: parsePrice(raw.price, `variants[${index}].price`),
    });
  });
  return variants;
}

function parseTags(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 30) {
    throw new ApiError(400, 'حقل "tags" يجب أن يكون قائمة بحد أقصى 30 عنصر');
  }

  const tags: string[] = [];
  for (const entry of value) {
    const tag = text(entry, 'tags', { required: true, max: 60 });
    if (!tags.includes(tag)) {
      tags.push(tag);
    }
  }
  return tags;
}

function parseContents(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 50) {
    throw new ApiError(400, 'حقل "contents" يجب أن يكون قائمة بحد أقصى 50 عنصر');
  }
  return value.map((entry) => text(entry, 'contents', { required: true, max: 500 }));
}

function parsePhones(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > 20) {
    throw new ApiError(400, 'حقل "phones" يجب أن يكون قائمة بحد أقصى 20 رقماً');
  }
  return value.map((entry) => text(entry, 'phones', { required: true, max: 30 }));
}

function parseWhatsappNumbers(value: unknown): BrandInfo['whatsappNumbers'] {
  if (!Array.isArray(value) || value.length > 20) {
    throw new ApiError(
      400,
      'حقل "whatsappNumbers" يجب أن يكون قائمة بحد أقصى 20 عنصر'
    );
  }
  return value.map((entry, index) => {
    const raw = asRecord(
      entry,
      `بيانات واتساب رقم ${index + 1} غير صالحة`
    );
    return {
      label: text(raw.label, `whatsappNumbers[${index}].label`, {
        required: true,
        max: 120,
      }),
      number: text(raw.number, `whatsappNumbers[${index}].number`, {
        required: true,
        max: 30,
      }),
      display: text(raw.display, `whatsappNumbers[${index}].display`, {
        required: true,
        max: 30,
      }),
    };
  });
}

/**
 * Validates an item override. Unknown keys (including `id`) are stripped.
 */
export function parseItemPatch(body: unknown): ItemOverride {
  const payload = asRecord(body, 'صيغة الطلب غير صالحة');
  const raw = asRecord(payload.patch, 'حقل "patch" مطلوب');
  const patch: ItemOverride = {};
  let validFields = 0;

  for (const key of Object.keys(raw)) {
    switch (key) {
      case 'name':
        patch.name = text(raw.name, 'name', { required: true, max: 160 });
        validFields += 1;
        break;
      case 'categoryId':
        patch.categoryId = parseCategoryId(raw.categoryId);
        validFields += 1;
        break;
      case 'subCategory':
        patch.subCategory = text(raw.subCategory, 'subCategory', { max: 160 });
        validFields += 1;
        break;
      case 'description':
        patch.description = text(raw.description, 'description', { max: 2000 });
        validFields += 1;
        break;
      case 'menuNote':
        patch.menuNote = text(raw.menuNote, 'menuNote', { max: 2000 });
        validFields += 1;
        break;
      case 'image':
        patch.image = text(raw.image, 'image', { max: 4000 });
        validFields += 1;
        break;
      case 'visualType':
        patch.visualType = parseVisualType(raw.visualType);
        validFields += 1;
        break;
      case 'variants':
        patch.variants = parseVariants(raw.variants);
        validFields += 1;
        break;
      case 'available':
        patch.available = bool(raw.available, 'available');
        validFields += 1;
        break;
      case 'allowAddons':
        patch.allowAddons = bool(raw.allowAddons, 'allowAddons');
        validFields += 1;
        break;
      case 'tags':
        patch.tags = parseTags(raw.tags);
        validFields += 1;
        break;
      case 'deleted':
        patch.deleted = bool(raw.deleted, 'deleted');
        validFields += 1;
        break;
      default:
        // Unknown/legacy keys are intentionally ignored.
        break;
    }
  }

  if (validFields === 0) {
    throw new ApiError(400, 'لا توجد حقول صالحة للتحديث');
  }
  return patch;
}

/** Validates an offer override. Unknown keys (including `id`) are stripped. */
export function parseOfferPatch(body: unknown): OfferOverride {
  const payload = asRecord(body, 'صيغة الطلب غير صالحة');
  const raw = asRecord(payload.patch, 'حقل "patch" مطلوب');
  const patch: OfferOverride = {};
  let validFields = 0;

  for (const key of Object.keys(raw)) {
    switch (key) {
      case 'title':
        patch.title = text(raw.title, 'title', { required: true, max: 200 });
        validFields += 1;
        break;
      case 'subtitle':
        patch.subtitle = text(raw.subtitle, 'subtitle', { max: 300 });
        validFields += 1;
        break;
      case 'price':
        patch.price = parsePrice(raw.price, 'price');
        validFields += 1;
        break;
      case 'contents':
        patch.contents = parseContents(raw.contents);
        validFields += 1;
        break;
      case 'badge':
        patch.badge = text(raw.badge, 'badge', { max: 120 });
        validFields += 1;
        break;
      case 'validityNote':
        patch.validityNote = text(raw.validityNote, 'validityNote', { max: 500 });
        validFields += 1;
        break;
      case 'image':
        patch.image = text(raw.image, 'image', { max: 4000 });
        validFields += 1;
        break;
      case 'linkedMenuItemId':
        patch.linkedMenuItemId = parseId(raw.linkedMenuItemId, 'linkedMenuItemId');
        validFields += 1;
        break;
      case 'isUncertainNote':
        patch.isUncertainNote = text(raw.isUncertainNote, 'isUncertainNote', {
          max: 1000,
        });
        validFields += 1;
        break;
      case 'deleted':
        patch.deleted = bool(raw.deleted, 'deleted');
        validFields += 1;
        break;
      default:
        break;
    }
  }

  if (validFields === 0) {
    throw new ApiError(400, 'لا توجد حقول صالحة للتحديث');
  }
  return patch;
}

/** Validates a brand patch. Unknown keys are stripped. */
export function parseBrandPatch(body: unknown): Partial<BrandInfo> {
  const payload = asRecord(body, 'صيغة الطلب غير صالحة');
  const raw = asRecord(payload.patch, 'حقل "patch" مطلوب');
  const patch: Partial<BrandInfo> = {};
  let validFields = 0;

  for (const key of Object.keys(raw)) {
    switch (key) {
      case 'nameEn':
        patch.nameEn = text(raw.nameEn, 'nameEn', { required: true, max: 160 });
        validFields += 1;
        break;
      case 'nameAr':
        patch.nameAr = text(raw.nameAr, 'nameAr', { required: true, max: 160 });
        validFields += 1;
        break;
      case 'taglineAr':
        patch.taglineAr = text(raw.taglineAr, 'taglineAr', { max: 300 });
        validFields += 1;
        break;
      case 'taglineEn':
        patch.taglineEn = text(raw.taglineEn, 'taglineEn', { max: 300 });
        validFields += 1;
        break;
      case 'descriptionEn':
        patch.descriptionEn = text(raw.descriptionEn, 'descriptionEn', {
          max: 3000,
        });
        validFields += 1;
        break;
      case 'descriptionAr':
        patch.descriptionAr = text(raw.descriptionAr, 'descriptionAr', {
          max: 3000,
        });
        validFields += 1;
        break;
      case 'phones':
        patch.phones = parsePhones(raw.phones);
        validFields += 1;
        break;
      case 'whatsappNumbers':
        patch.whatsappNumbers = parseWhatsappNumbers(raw.whatsappNumbers);
        validFields += 1;
        break;
      case 'logoUrl':
        patch.logoUrl = text(raw.logoUrl, 'logoUrl', { max: 4000 });
        validFields += 1;
        break;
      case 'arabicBadgeUrl':
        patch.arabicBadgeUrl = text(raw.arabicBadgeUrl, 'arabicBadgeUrl', {
          max: 4000,
        });
        validFields += 1;
        break;
      default:
        break;
    }
  }

  if (validFields === 0) {
    throw new ApiError(400, 'لا توجد حقول صالحة للتحديث');
  }
  return patch;
}

/** Validates and normalizes a new custom menu item. */
export function parseNewItem(body: unknown): MenuItem {
  const payload = asRecord(body, 'صيغة الطلب غير صالحة');
  const raw = asRecord(payload.item, 'حقل "item" مطلوب');

  const item: MenuItem = {
    id: parseId(raw.id),
    name: text(raw.name, 'name', { required: true, max: 160 }),
    categoryId: parseCategoryId(raw.categoryId),
    subCategory: text(raw.subCategory, 'subCategory', { max: 160 }),
    variants: parseVariants(raw.variants),
    available: raw.available === undefined ? true : bool(raw.available, 'available'),
  };

  if (raw.description !== undefined) {
    item.description = text(raw.description, 'description', { max: 2000 });
  }
  if (raw.menuNote !== undefined) {
    item.menuNote = text(raw.menuNote, 'menuNote', { max: 2000 });
  }
  if (raw.image !== undefined) {
    item.image = text(raw.image, 'image', { max: 4000 });
  }
  if (raw.visualType !== undefined) {
    item.visualType = parseVisualType(raw.visualType);
  }
  if (raw.allowAddons !== undefined) {
    item.allowAddons = bool(raw.allowAddons, 'allowAddons');
  }
  if (raw.tags !== undefined) {
    item.tags = parseTags(raw.tags);
  }

  return item;
}

/** Validates and normalizes a new custom offer. */
export function parseNewOffer(body: unknown): OfferDeal {
  const payload = asRecord(body, 'صيغة الطلب غير صالحة');
  const raw = asRecord(payload.offer, 'حقل "offer" مطلوب');

  if (raw.contents === undefined) {
    throw new ApiError(400, 'الحقل "contents" مطلوب');
  }

  const offer: OfferDeal = {
    id: parseId(raw.id),
    title: text(raw.title, 'title', { required: true, max: 200 }),
    subtitle:
      raw.subtitle === undefined
        ? ''
        : text(raw.subtitle, 'subtitle', { max: 300 }),
    price: parsePrice(raw.price, 'price'),
    contents: parseContents(raw.contents),
    badge: raw.badge === undefined ? '' : text(raw.badge, 'badge', { max: 120 }),
    validityNote:
      raw.validityNote === undefined
        ? ''
        : text(raw.validityNote, 'validityNote', { max: 500 }),
    image: raw.image === undefined ? '' : text(raw.image, 'image', { max: 4000 }),
    linkedMenuItemId: parseId(raw.linkedMenuItemId, 'linkedMenuItemId'),
  };

  if (raw.isUncertainNote !== undefined) {
    offer.isUncertainNote = text(raw.isUncertainNote, 'isUncertainNote', {
      max: 1000,
    });
  }

  return offer;
}
