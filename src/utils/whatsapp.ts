import { Product } from '../types';

export function formatWhatsappDigits(raw: string): string {
  const digits = (raw || '01998078040').replace(/\D/g, '');
  if (!digits) return '8801998078040';
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('0')) return `88${digits}`;
  return `880${digits}`;
}

export function buildGeneralWhatsAppUrl(phone: string, customMessage?: string): string {
  const waNumber = formatWhatsappDigits(phone);
  const defaultMsg =
    'আসসালামু আলাইকুম। আমি G.I.P Trade House থেকে প্রিন্টিং সার্ভিস সম্পর্কে জানতে চাই।';
  const text = customMessage ?? defaultMsg;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;
}

export function buildProductWhatsAppUrl(
  product: Product,
  phone: string,
  selectedSize?: string,
  quantity?: string
): string {
  const waNumber = formatWhatsappDigits(phone);
  const sizeLabel = selectedSize ? ` (${selectedSize})` : '';
  const qtyLine = quantity ? `\nপরিমাণ: ${quantity}` : '';
  const url = `https://giptradehouse.com/products/${product.slug}`;
  const msg = `আসসালামু আলাইকুম।\nআমি আপনাদের ওয়েবসাইট থেকে একটি প্রোডাক্ট অর্ডার করতে চাই।\nপ্রোডাক্টের নাম: ${product.name}${sizeLabel}${qtyLine}\nপ্রোডাক্ট লিংক: ${url}\nপ্রোডাক্টের মূল্য: ${product.price}\nপ্রোডাক্টের বিস্তারিত: ${product.desc}\nদয়া করে অর্ডারের বিস্তারিত জানাবেন।`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
}

export function buildCustomQuoteWhatsAppUrl(
  phone: string,
  payload: { name: string; customerPhone: string; category: string; notes: string }
): string {
  const waNumber = formatWhatsappDigits(phone);
  const msg = `আসসালামু আলাইকুম।\nআমি একটি কাস্টম প্রিন্টিং কোটেশন চাই।\nনাম: ${payload.name}\nফোন: ${payload.customerPhone}\nক্যাটাগরি: ${payload.category}\nবিস্তারিত: ${payload.notes}`;
  return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
}
