import React, { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { HERO_SHOWCASE_URL } from '../data/initialData';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    settings,
    language,
    navigate,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    logChatInteraction,
  } = useStore();

  const [activeBadge, setActiveBadge] = useState<'All' | 'Popular' | 'Best Seller' | 'New'>('All');
  const [activeHomeCategory, setActiveHomeCategory] = useState<string>('All');
  const [showAllCategories, setShowAllCategories] = useState<boolean>(true);

  const publishedProducts = products.filter((p) => p.status === 'Published');

  const filteredProducts = publishedProducts.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q);
    const matchesBadge = activeBadge === 'All' || p.badge === activeBadge;
    const matchesCat =
      activeHomeCategory === 'All' ||
      p.category.toLowerCase().includes(activeHomeCategory.toLowerCase()) ||
      activeHomeCategory.toLowerCase().includes(p.category.toLowerCase());
    return matchesSearch && matchesBadge && matchesCat;
  });

  const displayProducts =
    filteredProducts.length > 0 ? filteredProducts : publishedProducts;

  const handleCategoryClick = (catName: string) => {
    setActiveHomeCategory(catName);
    setActiveBadge('All');
    const el = document.getElementById('products');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="flex-1 flex flex-col">
      {/* Mobile Search Strip (matching Homepage__Mobile_.html) */}
      <div className="md:hidden px-gutter-md pt-gutter-md bg-light-surface-container-low">
        <div className="relative flex items-center">
          <span
            className="material-symbols-outlined absolute left-3 text-light-outline text-title-md"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'bn'
                ? 'ভিজিটিং কার্ড, বক্স, ব্যানার খুঁজুন...'
                : 'Search visiting cards, boxes...'
            }
            aria-label="Search printing products on mobile"
            className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-4 py-2.5 text-body-md focus-visible:ring-2 focus-visible:ring-accent outline-none focus:border-accent"
          />
        </div>
      </div>

      {/* Hero Section */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant/40 py-8 lg:py-16">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start text-light-secondary font-label text-label-md">
              <span className="material-symbols-outlined text-body-md text-accent" aria-hidden="true">
                auto_awesome
              </span>
              <span>Graphics Design · Digital · Offset · Packaging</span>
            </div>

            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-primary text-balance">
              {language === 'bn' ? settings.heroHeadlineBn : settings.heroHeadlineEn}
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {language === 'bn' ? settings.heroSubcopyBn : settings.heroSubcopyEn}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  navigate('products');
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded bg-light-primary text-light-on-primary shadow-md hover:bg-light-secondary transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  grid_view
                </span>
                <span className="font-label text-label-lg">
                  {language === 'bn' ? 'প্রোডাক্ট দেখুন' : 'Explore Products'}
                </span>
              </button>

              <a
                href={buildGeneralWhatsAppUrl(
                  settings.whatsappNumber,
                  'আসসালামু আলাইকুম। আমি G.I.P Trade House থেকে প্রিন্টিং অর্ডার করতে চাই।'
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void logChatInteraction({
                    type: 'general_chat',
                    customerMessage: 'Clicked Hero Contact on WhatsApp button',
                    page: 'home',
                  }).catch((err) => console.error(err));
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded bg-whatsapp text-on-whatsapp shadow-md hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span className="font-label text-label-lg">
                  {language === 'bn' ? 'WhatsApp-এ যোগাযোগ করুন' : 'Contact on WhatsApp'}
                </span>
              </a>
            </div>

            {/* Trust Highlights */}
            <div className="grid grid-cols-3 gap-gutter-md pt-4 border-t border-light-outline-variant/60">
              <div>
                <p className="font-headline text-headline-md text-light-primary tabular-nums">
                  {categories.length}+
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {language === 'bn' ? 'প্রিন্টিং ক্যাটাগরি' : 'Printing Categories'}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-light-primary tabular-nums">
                  100%
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {language === 'bn' ? 'কাস্টম ডিজাইন সাপোর্ট' : 'Custom Design Support'}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-light-primary tabular-nums">
                  24h–72h
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {language === 'bn' ? 'দ্রুত ডেলিভারি (BD)' : 'Fast BD Delivery'}
                </p>
              </div>
            </div>
          </div>

          {/* Hero Printing Mockups Showcase */}
          <div className="lg:col-span-6">
            <div className="relative bg-light-surface-container-lowest rounded-xl p-4 shadow-lg border border-light-outline-variant/40">
              <SafeImage
                src={HERO_SHOWCASE_URL}
                alt="G.I.P Trade House commercial printing product mockups including business cards, brochures, packaging boxes, ID cards, and stickers"
                className="w-full h-64 sm:h-80 lg:h-96 object-cover rounded-lg"
                fallbackLabel="G.I.P Trade House Printing Showcase"
              />
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('products', { category: 'Visiting Card' })}
                  className="bg-light-surface-container-low hover:bg-light-secondary-container transition-colors rounded-md p-3 flex items-center gap-gutter-sm text-left"
                >
                  <span className="material-symbols-outlined text-accent" aria-hidden="true">
                    badge
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    Visiting &amp; PVC Cards
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products', { category: 'Packaging Box' })}
                  className="bg-light-surface-container-low hover:bg-light-secondary-container transition-colors rounded-md p-3 flex items-center gap-gutter-sm text-left"
                >
                  <span className="material-symbols-outlined text-accent" aria-hidden="true">
                    inventory_2
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    Packaging &amp; Boxes
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('products', { category: 'Banner & Festoon' })}
                  className="bg-light-surface-container-low hover:bg-light-secondary-container transition-colors rounded-md p-3 flex items-center gap-gutter-sm text-left"
                >
                  <span className="material-symbols-outlined text-accent" aria-hidden="true">
                    campaign
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    Banners &amp; Brochures
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Printing Categories Section (All 33 Categories) */}
      <section id="categories" className="py-12 lg:py-section bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-8">
            <div>
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
                {language === 'bn' ? 'প্রিন্টিং ক্যাটাগরি সমূহ' : 'Printing Categories'}
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant mt-1">
                {language === 'bn'
                  ? `আমাদের ${categories.length}টি বিশেষায়িত কমার্শিয়াল, ডিজিটাল, অফসেট ও কাস্টম ব্র্যান্ডিং ক্যাটাগরি দেখুন।`
                  : `Explore our ${categories.length} specialized commercial, digital, offset, and custom branding categories.`}
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveHomeCategory('All');
                  setShowAllCategories((v) => !v);
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-secondary transition-colors whitespace-nowrap"
              >
                {showAllCategories
                  ? `Showing All (${categories.length})`
                  : `Show All (${categories.length})`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  navigate('products');
                }}
                className="px-4 py-2 rounded border border-light-outline-variant text-light-primary font-label text-label-md hover:border-accent whitespace-nowrap"
              >
                Open Full Catalog
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-gutter-md">
            {(showAllCategories ? categories : categories.slice(0, 12)).map((cat) => {
              const isSelected = activeHomeCategory === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.name)}
                  className={`text-left rounded-md p-3.5 shadow-sm hover:shadow-md border flex items-center gap-gutter-sm transition-all duration-card-hover hover:-translate-y-0.5 ${
                    isSelected
                      ? 'bg-light-secondary-container border-accent'
                      : 'bg-light-surface-container-lowest border-light-outline-variant/50 hover:border-accent'
                  }`}
                >
                  <div className="w-9 h-9 rounded bg-light-secondary-container text-light-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </div>
                  <span className="font-body text-body-md font-medium text-light-primary leading-snug">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured & Popular Products Showcase */}
      <section
        id="products"
        className="py-12 lg:py-section bg-light-surface-container-low border-y border-light-outline-variant/40"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-8">
            <div>
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
                {language === 'bn' ? 'জনপ্রিয় ও ফিচার্ড প্রোডাক্ট' : 'Popular & Featured Products'}
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant mt-1">
                {activeHomeCategory !== 'All'
                  ? `Filtered by "${activeHomeCategory}" — click "All Products" to reset.`
                  : language === 'bn'
                  ? 'বিস্তারিত দেখতে যেকোনো প্রোডাক্টে ক্লিক করুন অথবা সরাসরি WhatsApp-এ অর্ডার করুন।'
                  : 'Select any printing product to view specifications or order directly on WhatsApp.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              {(['All', 'Popular', 'Best Seller', 'New'] as const).map((badge) => {
                const isActive = activeBadge === badge && activeHomeCategory === 'All';
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => {
                      setActiveHomeCategory('All');
                      setActiveBadge(badge);
                    }}
                    className={`px-4 py-2 rounded font-label text-label-md transition-colors whitespace-nowrap ${
                      isActive || (badge !== 'All' && activeBadge === badge)
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-accent'
                    }`}
                  >
                    {badge === 'All' ? 'All Products' : badge}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 && searchQuery.trim() !== '' ? (
            <div className="bg-light-surface-container-lowest rounded-lg p-8 border border-light-outline-variant/50 text-center">
              <p className="font-headline text-title-lg text-light-primary">
                No exact match for &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1 mb-4">
                Showing all available printing products below, or contact us on WhatsApp for custom jobs.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Clear Search
              </button>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-lg items-stretch mt-4">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose G.I.P Trade House & Our Printing Services */}
      <section id="why-choose-us" className="py-12 lg:py-section bg-light-surface">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
              {language === 'bn'
                ? 'কেন G.I.P Trade House বেছে নেবেন?'
                : 'Why Choose G.I.P Trade House?'}
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant mt-2">
              Reliable commercial printing backed by modern machinery, creative designers, and timely nationwide delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md items-stretch">
            {[
              {
                icon: 'high_quality',
                title: 'Quality Printing',
                desc: 'Sharp CMYK color accuracy on premium imported paper, vinyl, and board stocks.',
                darkBg: true,
              },
              {
                icon: 'palette',
                title: 'Graphic Design',
                desc: 'In-house branding specialists for logos, packaging dielines, and social media visuals.',
                darkBg: false,
              },
              {
                icon: 'support_agent',
                title: 'Professional Service',
                desc: 'Dedicated WhatsApp consultation, proof approval before press, and transparent pricing.',
                darkBg: true,
              },
              {
                icon: 'tune',
                title: 'Customized Solutions',
                desc: 'Tailored sizes, die-cuts, spot UV, foil stamping, and corporate bulk quantities.',
                darkBg: false,
              },
              {
                icon: 'category',
                title: 'Wide Product Range',
                desc: 'Everything from visiting cards and cash memos to laser engraving and food packaging.',
                darkBg: true,
              },
            ].map((item) => (
              <article
                key={item.title}
                className="bg-light-surface-container-low rounded-lg p-gutter-lg flex flex-col gap-gutter-sm border border-light-outline-variant/40"
              >
                <div
                  className={`w-11 h-11 rounded flex items-center justify-center ${
                    item.darkBg
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-secondary text-light-on-secondary'
                  }`}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <h3 className="font-headline text-title-lg text-light-primary">{item.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{item.desc}</p>
              </article>
            ))}
          </div>

          {/* Our Printing Services Strip */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-gutter-md">
            <div className="p-gutter-lg rounded-lg bg-light-primary text-light-on-primary flex flex-col gap-gutter-xs">
              <span className="material-symbols-outlined text-accent" aria-hidden="true">
                precision_manufacturing
              </span>
              <h3 className="font-headline text-title-lg">Offset Printing</h3>
              <p className="font-body text-body-md text-light-primary-container">
                High-volume catalogs, boxes, books, calendars, and corporate stationery.
              </p>
            </div>
            <div className="p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-xs">
              <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                print
              </span>
              <h3 className="font-headline text-title-lg text-light-primary">Digital Printing</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Fast turnaround short-run flyers, stickers, ID cards, and invitations.
              </p>
            </div>
            <div className="p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-xs">
              <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                design_services
              </span>
              <h3 className="font-headline text-title-lg text-light-primary">Graphic Design</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Logo design, brand identity guidelines, and social media campaign kits.
              </p>
            </div>
            <div className="p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-xs">
              <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
                redeem
              </span>
              <h3 className="font-headline text-title-lg text-light-primary">
                Promotional &amp; Packaging
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Custom food boxes, paper bags, mugs, t-shirts, and corporate gift diaries.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How to Order + Customer Testimonials */}
      <section className="py-12 lg:py-section bg-light-surface-container-low border-t border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
          {/* How to Order */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-lg text-light-primary">
              {language === 'bn' ? 'কিভাবে WhatsApp-এ অর্ডার করবেন' : 'How to Order on WhatsApp'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="bg-light-surface-container-lowest p-gutter-md rounded-lg shadow-sm border border-light-outline-variant/40">
                <span className="material-symbols-outlined text-accent mb-2" aria-hidden="true">
                  touch_app
                </span>
                <h3 className="font-title text-title-md text-light-primary">1. Choose Product</h3>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Browse categories and click &ldquo;Order Now&rdquo; on any item.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest p-gutter-md rounded-lg shadow-sm border border-light-outline-variant/40">
                <div className="text-whatsapp mb-2">
                  <WhatsAppIcon className="w-6 h-6" />
                </div>
                <h3 className="font-title text-title-md text-light-primary">
                  2. Confirm on WhatsApp
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Pre-filled Bangla order details open directly in WhatsApp.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest p-gutter-md rounded-lg shadow-sm border border-light-outline-variant/40">
                <span
                  className="material-symbols-outlined text-light-primary mb-2"
                  aria-hidden="true"
                >
                  local_shipping
                </span>
                <h3 className="font-title text-title-md text-light-primary">3. Print &amp; Delivery</h3>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Approve digital proof and receive delivery anywhere in BD.
                </p>
              </div>
            </div>
          </div>

          {/* Customer Testimonials */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <h2 className="font-headline text-headline-lg text-light-primary">
              {language === 'bn' ? 'ক্লায়েন্ট মতামত' : 'Client Feedback'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <blockquote className="bg-light-surface-container-lowest p-gutter-lg rounded-lg shadow-sm border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  &ldquo;Our restaurant&apos;s custom food boxes and stickers arrived with crisp colors and sturdy board quality. Ordering via WhatsApp was effortless.&rdquo;
                </p>
                <footer className="flex items-center gap-gutter-sm">
                  <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-label-md">
                    TH
                  </div>
                  <div>
                    <p className="font-title text-title-md text-light-primary">Tanvir Hasan</p>
                    <p className="font-body text-label-md text-light-on-surface-variant">
                      Dhaka Kitchen Hub
                    </p>
                  </div>
                </footer>
              </blockquote>

              <blockquote className="bg-light-surface-container-lowest p-gutter-lg rounded-lg shadow-sm border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-md">
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  &ldquo;G.I.P Trade House handled our entire corporate kit—visiting cards, PVC IDs, and letterheads—on schedule with zero color mismatch.&rdquo;
                </p>
                <footer className="flex items-center gap-gutter-sm">
                  <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-md">
                    NR
                  </div>
                  <div>
                    <p className="font-title text-title-md text-light-primary">Nusrat Rahman</p>
                    <p className="font-body text-label-md text-light-on-surface-variant">
                      Apex Logistics BD
                    </p>
                  </div>
                </footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* WhatsApp Contact CTA Banner */}
      <section className="py-12 bg-light-primary text-light-on-primary">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-balance">
              {language === 'bn'
                ? 'কাস্টম প্রিন্টিং বা বাল্ক কোটেশন প্রয়োজন?'
                : 'Need Custom Printing or Bulk Quotation?'}
            </h2>
            <p className="font-body text-body-lg text-light-primary-container">
              Message G.I.P Trade House directly on WhatsApp ({settings.whatsappNumber}) for instant pricing and design support.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="inline-flex items-center gap-gutter-xs px-5 py-3.5 rounded bg-light-on-primary/10 border border-light-on-primary/30 text-light-on-primary font-label text-label-lg hover:bg-light-on-primary/20 transition-colors"
            >
              <span>Request Quote</span>
            </button>
            <a
              href={buildGeneralWhatsAppUrl(
                settings.whatsappNumber,
                'আসসালামু আলাইকুম। আমি কাস্টম প্রিন্টিং কোটেশন চাই।'
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void logChatInteraction({
                  type: 'custom_quote',
                  customerMessage: 'Clicked Homepage bottom custom quotation WhatsApp CTA',
                  page: 'home',
                }).catch((err) => console.error(err));
              }}
              className="inline-flex items-center gap-gutter-sm px-6 py-3.5 rounded-full bg-whatsapp text-on-whatsapp shadow-lg hover:opacity-90 transition-opacity duration-state-change shrink-0"
            >
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span className="font-label text-label-lg">
                Chat on WhatsApp: {settings.whatsappNumber}
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
