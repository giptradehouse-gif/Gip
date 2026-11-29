import React from 'react';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

export const CatalogPage: React.FC = () => {
  const {
    products,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    badgeFilter,
    setBadgeFilter,
    navigate,
    settings,
    logChatInteraction,
  } = useStore();

  const publishedProducts = products.filter((p) => p.status === 'Published');

  const filteredProducts = publishedProducts.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      p.category.toLowerCase() === selectedCategory.toLowerCase() ||
      p.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
      selectedCategory.toLowerCase().includes(p.category.toLowerCase());

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q);

    const matchesBadge = badgeFilter === 'All' || p.badge === badgeFilter;
    return matchesCategory && matchesSearch && matchesBadge;
  });

  return (
    <div className="flex-1 bg-light-surface-container-low py-8">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg">
        {/* Page Title & Breadcrumb */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <p className="font-label text-label-md text-light-secondary mb-1">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:underline"
              >
                Home
              </button>{' '}
              / All Printing Products
              {selectedCategory !== 'All' ? ` / ${selectedCategory}` : ''}
            </p>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
              All Products &amp; Categories
            </h1>
          </div>
          <p className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            Showing {filteredProducts.length} products across {categories.length} categories
          </p>
        </div>

        {/* Search & Badge Filter Bar */}
        <div className="mb-6 bg-light-surface-container-lowest rounded-lg p-gutter-md border border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative flex-1 min-w-[240px]">
            <span
              className="material-symbols-outlined absolute left-3 top-2.5 text-light-outline text-title-md"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${categories.length} printing categories or product names...`}
              aria-label="Filter catalog products"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-4 py-2 text-body-md text-light-on-surface focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {(['All', 'Popular', 'Best Seller', 'New'] as const).map((badge) => (
              <button
                key={badge}
                type="button"
                onClick={() => setBadgeFilter(badge)}
                className={`px-3.5 py-2 rounded font-label text-label-md transition-colors whitespace-nowrap ${
                  badgeFilter === badge
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container'
                }`}
              >
                {badge === 'All' ? 'All Items' : badge}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Category Filter Sidebar */}
          <aside className="lg:col-span-3 bg-light-surface-container-lowest rounded-lg p-gutter-md shadow-sm border border-light-outline-variant/50">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-light-outline-variant/40">
              <h2 className="font-headline text-title-lg text-light-primary">
                Categories ({categories.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setBadgeFilter('All');
                }}
                className="font-label text-label-md text-light-secondary hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-1 max-h-[620px] overflow-y-auto pr-1">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`text-left px-3 py-2 rounded font-label text-label-md transition-colors duration-state-change ${
                  selectedCategory === 'All'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`text-left px-3 py-2 rounded font-label text-label-md transition-colors duration-state-change flex items-center gap-2 ${
                    selectedCategory === cat.name
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">
                    {cat.icon}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9 flex flex-col gap-gutter-lg">
            {filteredProducts.length === 0 ? (
              <div className="bg-light-surface-container-lowest rounded-lg p-10 border border-light-outline-variant/50 text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-4xl text-light-secondary" aria-hidden="true">
                  inventory_2
                </span>
                <div>
                  <h3 className="font-headline text-headline-md text-light-primary">
                    Custom Printing Available for {selectedCategory !== 'All' ? selectedCategory : 'Your Search'}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant mt-1 max-w-md mx-auto">
                    We produce custom orders for all {categories.length} printing categories. Message our WhatsApp desk for instant sizing and pricing, or reset filters to browse ready items.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <a
                    href={buildGeneralWhatsAppUrl(
                      settings.whatsappNumber,
                      `আসসালামু আলাইকুম। আমি ${selectedCategory} প্রিন্টিং সম্পর্কে জানতে চাই।`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      void logChatInteraction({
                        type: 'general_chat',
                        customerMessage: `Asked price on WhatsApp for category: ${selectedCategory}`,
                        page: 'products',
                      }).catch((err) => console.error(err));
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>Ask Price on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setBadgeFilter('All');
                    }}
                    className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-surface-container-low"
                  >
                    Show All Products
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
