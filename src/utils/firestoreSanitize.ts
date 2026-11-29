import { Category, ChatLogType, Product, StoreSettings, UserInputType } from '../types';

function clampString(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return fallback.slice(0, maxLen);
  return trimmed.slice(0, maxLen);
}

export function sanitizeId(id: string, fallbackPrefix = 'item'): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeSlug(slug: string, fallbackName: string): string {
  const raw = (slug || fallbackName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
  return raw || `item-${Date.now()}`;
}

export function sanitizeProductPayload(
  product: Product,
  updatedAtValue: unknown
): Record<string, unknown> {
  const safeId = sanitizeId(product.id, 'prod');
  const safeSlug = sanitizeSlug(product.slug, product.name);
  const safeImg = (product.img || '').slice(0, 600000);
  const safeGallery = (product.gallery || [])
    .filter((item): item is string => typeof item === 'string' && item.length > 0)
    .slice(0, 8)
    .map((item) => item.slice(0, 600000));
  const safeSizes = (product.sizes || [])
    .map((s) => s.trim().slice(0, 100))
    .filter(Boolean)
    .slice(0, 15);

  const payload: Record<string, unknown> = {
    id: safeId,
    slug: safeSlug,
    name: clampString(product.name, 160, 'Custom Printing Product'),
    category: clampString(product.category, 100, 'Visiting Card'),
    price: clampString(product.price, 80, 'Starting from ৳500'),
    badge: product.badge ?? '',
    img: safeImg || 'https://placehold.co/600x400?text=GIP+Trade+House',
    gallery: safeGallery.length > 0 ? safeGallery : [safeImg || 'https://placehold.co/600x400?text=GIP+Trade+House'],
    desc: clampString(product.desc, 500, 'Custom commercial printing by G.I.P Trade House.'),
    fullDesc: clampString(product.fullDesc || product.desc, 2000),
    sizes: safeSizes,
    specs: {
      material: clampString(product.specs?.material, 300, 'Imported Commercial Stock'),
      printingDetails: clampString(product.specs?.printingDetails, 300, '4-Color CMYK'),
      customization: clampString(product.specs?.customization, 300, 'Custom Dimensions & Finish'),
      delivery: clampString(product.specs?.delivery, 300, '24–72 Hours Nationwide'),
    },
    tags: clampString(product.tags, 300),
    status: product.status === 'Draft' ? 'Draft' : 'Published',
    featured: Boolean(product.featured),
    updatedAt: updatedAtValue,
  };

  if (product.numericPrice && product.numericPrice.trim()) {
    payload.numericPrice = clampString(product.numericPrice, 40);
  }
  if (product.discountPrice && product.discountPrice.trim()) {
    payload.discountPrice = clampString(product.discountPrice, 40);
  }

  return payload;
}

export function sanitizeCategoryPayload(category: Category, order: number): Record<string, unknown> {
  return {
    id: sanitizeId(category.id, 'cat'),
    name: clampString(category.name, 100, 'Printing Category'),
    icon: clampString(category.icon, 60, 'category'),
    order: Math.max(0, Math.min(1000, Math.floor(order))),
  };
}

export function sanitizeSettingsPayload(
  settings: StoreSettings,
  updatedAtValue: unknown
): Record<string, unknown> {
  return {
    whatsappNumber: clampString(settings.whatsappNumber, 30, '01998078040'),
    heroHeadlineBn: clampString(settings.heroHeadlineBn, 200, 'আপনার পরিচয় আপনার ডিজাইনের উপর'),
    heroHeadlineEn: clampString(settings.heroHeadlineEn, 200, 'Your Identity Depends on Your Design'),
    heroSubcopyBn: clampString(settings.heroSubcopyBn, 500, 'G.I.P Trade House Print Studio'),
    heroSubcopyEn: clampString(settings.heroSubcopyEn, 500, 'G.I.P Trade House Print Studio'),
    officeAddress: clampString(settings.officeAddress, 300, '194/3,Fakirapool. Culbert (1st lane), Motiheel, Dhaka-1000.'),
    businessHours: clampString(settings.businessHours, 120, 'Sat–Thu: 10:00 AM – 8:00 PM'),
    email: clampString(settings.email, 160, 'giptradehouse@gmail.com'),
    updatedAt: updatedAtValue,
  };
}

export function sanitizeQuotePayload(
  input: {
    customerName: string;
    phone: string;
    category: string;
    notes: string;
  },
  createdAtValue: unknown
): Record<string, unknown> {
  const safePhone = clampString(input.phone, 30, '01998078040');
  return {
    customerName: clampString(input.customerName, 120, 'Customer'),
    phone: safePhone.length >= 6 ? safePhone : '01998078040',
    category: clampString(input.category, 100, 'Visiting Card'),
    notes: clampString(input.notes, 2000, 'Custom printing quote inquiry'),
    status: 'new',
    createdAt: createdAtValue,
  };
}

export function sanitizeChatLogPayload(
  input: {
    type: ChatLogType;
    customerName?: string;
    customerPhone?: string;
    customerMessage: string;
    productName?: string;
    selectedSize?: string;
    quantity?: string;
    whatsappNumber: string;
    page?: string;
  },
  createdAtValue: unknown
): Record<string, unknown> {
  const safeWa = clampString(input.whatsappNumber, 30, '01998078040');
  const payload: Record<string, unknown> = {
    type: input.type,
    customerMessage: clampString(input.customerMessage, 2000, 'WhatsApp chat started'),
    whatsappNumber: safeWa.length >= 6 ? safeWa : '01998078040',
    createdAt: createdAtValue,
  };

  if (input.customerName && input.customerName.trim()) {
    payload.customerName = clampString(input.customerName, 120);
  }
  if (input.customerPhone && input.customerPhone.trim()) {
    payload.customerPhone = clampString(input.customerPhone, 30);
  }
  if (input.productName && input.productName.trim()) {
    payload.productName = clampString(input.productName, 160);
  }
  if (input.selectedSize && input.selectedSize.trim()) {
    payload.selectedSize = clampString(input.selectedSize, 100);
  }
  if (input.quantity && input.quantity.trim()) {
    payload.quantity = clampString(input.quantity, 60);
  }
  if (input.page && input.page.trim()) {
    payload.page = clampString(input.page, 60);
  }

  return payload;
}

export function sanitizeUserInputPayload(
  input: {
    inputType: UserInputType;
    value: string;
    page?: string;
    metadata?: string;
  },
  createdAtValue: unknown
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    inputType: input.inputType,
    value: clampString(input.value, 2000, 'input'),
    createdAt: createdAtValue,
  };

  if (input.page && input.page.trim()) {
    payload.page = clampString(input.page, 60);
  }
  if (input.metadata && input.metadata.trim()) {
    payload.metadata = clampString(input.metadata, 300);
  }

  return payload;
}
