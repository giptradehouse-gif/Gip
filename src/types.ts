export type Language = 'bn' | 'en';

export type RouteView =
  | 'home'
  | 'products'
  | 'categories'
  | 'product-details'
  | 'about'
  | 'contact'
  | 'admin';

export interface Category {
  id: string;
  name: string;
  icon: string;
  order?: number;
}

export interface ProductSpecs {
  material: string;
  printingDetails: string;
  customization: string;
  delivery: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: string;
  numericPrice?: string;
  discountPrice?: string;
  badge: 'Popular' | 'Best Seller' | 'New' | '';
  img: string;
  gallery: string[];
  desc: string;
  fullDesc: string;
  sizes: string[];
  specs: ProductSpecs;
  tags: string;
  status: 'Published' | 'Draft';
  featured: boolean;
}

export interface StoreSettings {
  whatsappNumber: string;
  heroHeadlineBn: string;
  heroHeadlineEn: string;
  heroSubcopyBn: string;
  heroSubcopyEn: string;
  officeAddress: string;
  businessHours: string;
  email: string;
}

export type QuoteRequestStatus = 'new' | 'contacted' | 'completed';

export interface QuoteRequest {
  id: string;
  customerName: string;
  phone: string;
  category: string;
  notes: string;
  status: QuoteRequestStatus;
  createdAt?: string;
}

export type ChatLogType = 'product_order' | 'custom_quote' | 'general_chat';

export interface ChatLog {
  id: string;
  type: ChatLogType;
  customerName?: string;
  customerPhone?: string;
  customerMessage: string;
  productName?: string;
  selectedSize?: string;
  quantity?: string;
  whatsappNumber: string;
  page?: string;
  createdAt?: string;
}

export type UserInputType = 'search' | 'quote_form' | 'quick_chat' | 'whatsapp_click';

export interface UserInput {
  id: string;
  inputType: UserInputType;
  value: string;
  page?: string;
  metadata?: string;
  createdAt?: string;
}
