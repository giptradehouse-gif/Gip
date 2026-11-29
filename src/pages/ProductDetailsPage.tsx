import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { buildProductWhatsAppUrl } from '../utils/whatsapp';

export const ProductDetailsPage: React.FC = () => {
  const { products, selectedProductId, navigate, settings, language, logChatInteraction } = useStore();

  const product =
    products.find((p) => p.id === selectedProductId) ?? products[0];

  const [activePhoto, setActivePhoto] = useState<string>(product.img);
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes[0] ?? 'Standard'
  );
  const [quantity, setQuantity] = useState<string>('500 pcs');

  useEffect(() => {
    setActivePhoto(product.img);
    setSelectedSize(product.sizes[0] ?? 'Standard');
    setQuantity('500 pcs');
  }, [product]);

  const galleryPhotos =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [product.img];

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.status === 'Published')
    .slice(0, 4);

  return (
    <div className="flex-1 py-8 bg-light-surface">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="font-label text-label-md text-light-secondary mb-6 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:underline"
          >
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => navigate('products', { category: product.category })}
            className="hover:underline"
          >
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface-variant">{product.name}</span>
        </nav>

        {/* Product Detail Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left: Large Gallery + Thumbnails */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <div className="bg-light-surface-container-low rounded-xl overflow-hidden border border-light-outline-variant/40 shadow-sm">
              <SafeImage
                src={activePhoto}
                alt={`${product.name} main view`}
                className="w-full h-80 sm:h-96 object-cover"
                fallbackLabel={product.name}
              />
            </div>

            <div className="grid grid-cols-4 gap-gutter-sm">
              {galleryPhotos.map((src, idx) => {
                const isSelected = activePhoto === src;
                return (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActivePhoto(src)}
                    className={`rounded-md overflow-hidden transition-all ${
                      isSelected
                        ? 'border-2 border-accent shadow-sm'
                        : 'border border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    <SafeImage
                      src={src}
                      alt={`${product.name} angle ${idx + 1}`}
                      className="w-full h-20 object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Product Info, Options, Specs & WhatsApp Order */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm text-label-md">
                {product.badge && (
                  <span className="font-label text-light-secondary font-semibold">
                    {product.badge}
                  </span>
                )}
                {product.badge && (
                  <span className="text-light-outline" aria-hidden="true">
                    ·
                  </span>
                )}
                <span className="font-label text-light-on-surface-variant">
                  Category: {product.category}
                </span>
              </div>
              <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
                {product.name}
              </h1>
              <p className="font-mono text-headline-md text-light-secondary tabular-nums">
                {product.price}{' '}
                {product.discountPrice && (
                  <span className="text-body-md text-success font-body ml-2">
                    Special Offer: ৳{product.discountPrice}
                  </span>
                )}
              </p>
            </div>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
              {product.fullDesc || product.desc}
            </p>

            {/* Size & Finish Options */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-primary">
                {language === 'bn' ? 'সাইজ / অপশন নির্বাচন করুন' : 'Select Size Option'}
              </span>
              <div className="flex flex-wrap gap-gutter-sm">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded font-label text-label-md transition-colors ${
                        active
                          ? 'border-2 border-light-primary bg-light-primary text-light-on-primary'
                          : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-accent'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-primary">
                {language === 'bn' ? 'পরিমাণ নির্বাচন করুন' : 'Select Quantity'}
              </span>
              <div className="flex flex-wrap gap-gutter-sm">
                {['100 pcs', '250 pcs', '500 pcs', '1,000 pcs', 'Custom Bulk'].map((qty) => {
                  const active = quantity === qty;
                  return (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setQuantity(qty)}
                      className={`px-3.5 py-2 rounded font-label text-label-md transition-colors tabular-nums ${
                        active
                          ? 'border-2 border-light-primary bg-light-primary text-light-on-primary'
                          : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-accent'
                      }`}
                    >
                      {qty}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specifications Grid */}
            <div className="bg-light-surface-container-low rounded-lg p-gutter-md border border-light-outline-variant/50 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <span className="font-label text-label-md text-light-secondary block">
                  Material Information
                </span>
                <span className="font-body text-body-md text-light-on-surface">
                  {product.specs.material}
                </span>
              </div>
              <div>
                <span className="font-label text-label-md text-light-secondary block">
                  Printing Details
                </span>
                <span className="font-body text-body-md text-light-on-surface">
                  {product.specs.printingDetails}
                </span>
              </div>
              <div>
                <span className="font-label text-label-md text-light-secondary block">
                  Customization Available
                </span>
                <span className="font-body text-body-md text-light-on-surface">
                  {product.specs.customization}
                </span>
              </div>
              <div>
                <span className="font-label text-label-md text-light-secondary block">
                  Production &amp; Delivery
                </span>
                <span className="font-body text-body-md text-light-on-surface">
                  {product.specs.delivery}
                </span>
              </div>
            </div>

            {/* Primary WhatsApp Order CTA */}
            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              <a
                href={buildProductWhatsAppUrl(
                  product,
                  settings.whatsappNumber,
                  selectedSize,
                  quantity
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void logChatInteraction({
                    type: 'product_order',
                    productName: product.name,
                    selectedSize,
                    quantity,
                    customerMessage: `Product order on WhatsApp: ${product.name} (${selectedSize}, ${quantity})`,
                    page: 'product-details',
                  }).catch((err) => console.error(err));
                }}
                className="flex-1 min-w-[260px] inline-flex items-center justify-center gap-gutter-sm px-6 py-4 rounded-lg bg-whatsapp text-on-whatsapp shadow-md hover:opacity-90 transition-opacity duration-state-change"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span className="font-label text-label-lg">
                  Order Now on WhatsApp ({settings.whatsappNumber})
                </span>
              </a>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-5 py-4 rounded-lg border border-light-outline-variant font-label text-label-lg text-light-primary hover:border-accent hover:bg-light-surface-container-low transition-colors"
              >
                Bulk Quote
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-light-outline-variant/50">
          <h2 className="font-headline text-headline-lg text-light-primary mb-6">
            Related Printing Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                className="bg-light-surface-container-lowest rounded-lg overflow-hidden shadow-sm border border-light-outline-variant/50 flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => navigate('product-details', { productId: rel.id })}
                  className="block w-full text-left"
                >
                  <SafeImage
                    src={rel.img}
                    alt={rel.name}
                    className="w-full h-40 object-cover"
                    fallbackLabel={rel.name}
                  />
                </button>
                <div className="p-gutter-md flex flex-col gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => navigate('product-details', { productId: rel.id })}
                    className="text-left font-headline text-title-lg text-light-primary hover:text-light-secondary"
                  >
                    {rel.name}
                  </button>
                  <p className="font-mono text-mono-md text-light-secondary tabular-nums">
                    {rel.price}
                  </p>
                  <a
                    href={buildProductWhatsAppUrl(rel, settings.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void logChatInteraction({
                        type: 'product_order',
                        productName: rel.name,
                        customerMessage: `Related product WhatsApp order clicked: ${rel.name}`,
                        page: 'product-details',
                      }).catch((err) => console.error(err));
                    }}
                    className="mt-2 inline-flex items-center justify-center gap-gutter-xs px-4 py-2 rounded bg-whatsapp text-on-whatsapp font-label text-label-md hover:opacity-90"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Order Now</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
