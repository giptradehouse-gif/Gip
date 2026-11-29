import React from 'react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, settings, language, logChatInteraction } = useStore();

  return (
    <article className="h-full bg-light-surface-container-lowest rounded-lg overflow-hidden shadow-sm hover:shadow-lg border border-light-outline-variant/50 flex flex-col justify-between transition-transform duration-card-hover hover:-translate-y-1">
      <div>
        <button
          type="button"
          onClick={() => navigate('product-details', { productId: product.id })}
          className="w-full text-left block relative bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-accent"
        >
          <SafeImage
            src={product.img}
            alt={product.name}
            className="w-full h-48 object-cover"
            fallbackLabel={product.name}
          />
          {product.badge && (
            <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-label-md shadow-sm">
              {product.badge}
            </span>
          )}
        </button>

        <div className="p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-secondary">
            {product.category}
          </span>
          <button
            type="button"
            onClick={() => navigate('product-details', { productId: product.id })}
            className="text-left font-headline text-title-lg text-light-primary hover:text-light-secondary transition-colors"
          >
            {product.name}
          </button>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {product.desc}
          </p>
          <p className="font-mono text-mono-md text-light-primary tabular-nums pt-1">
            {product.price}
          </p>
        </div>
      </div>

      <footer className="px-gutter-md pb-gutter-md pt-gutter-sm flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('product-details', { productId: product.id })}
          className="px-3.5 py-2.5 rounded border border-light-outline-variant text-light-primary font-label text-label-md hover:border-accent hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
        >
          {language === 'bn' ? 'বিস্তারিত' : 'Details'}
        </button>
        <a
          href={buildProductWhatsAppUrl(product, settings.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void logChatInteraction({
              type: 'product_order',
              productName: product.name,
              customerMessage: `WhatsApp Order clicked for ${product.name} (${product.price})`,
            }).catch((err) => console.error(err));
          }}
          className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-4 py-2.5 rounded bg-whatsapp text-on-whatsapp hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span className="font-label text-label-lg">
            {language === 'bn' ? 'অর্ডার করুন' : 'Order Now'}
          </span>
        </a>
      </footer>
    </article>
  );
};
