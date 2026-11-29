import React, { useEffect, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/initialData';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../firebase';
import { Product, QuoteRequestStatus } from '../types';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';

type AdminTab = 'overview' | 'quotes-chats' | 'add-product' | 'categories' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    products,
    categories,
    settings,
    quoteRequests,
    chatLogs,
    userInputs,
    navigate,
    isAdminAuthenticated,
    isFirebaseAdminConnected,
    firebaseAdminEmail,
    firestoreConnected,
    firestoreConnectionError,
    recheckFirestoreConnection,
    adminLogin,
    adminLogout,
    connectFirebaseAdminGoogle,
    signOutFirebaseAdmin,
    syncCatalogToFirestore,
    addOrUpdateProduct,
    deleteProduct,
    addCategory,
    moveCategory,
    deleteCategory,
    updateSettings,
    resetStoreData,
    updateQuoteStatus,
    deleteQuoteRequest,
    deleteChatLog,
    deleteUserInput,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [tableFilter, setTableFilter] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  // Add / Edit Product state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('Premium Visiting Card');
  const [formCat, setFormCat] = useState('Visiting Card');
  const [formSizes, setFormSizes] = useState('Standard (3.5 × 2.0 in), Square (2.5 × 2.5 in), Rounded Corner');
  const [formPrice, setFormPrice] = useState('650');
  const [formDiscount, setFormDiscount] = useState('');
  const [formDesc, setFormDesc] = useState(
    '350gsm imported Swedish art card with velvet matte lamination and optional Spot UV finish.'
  );
  const [formSpecs, setFormSpecs] = useState(
    'Material: 350gsm Art Card | Print: 4-Color CMYK | Tags: Popular, Corporate'
  );
  const [formPublished, setFormPublished] = useState(true);
  const [formFeatured, setFormFeatured] = useState(true);
  const [formPopular, setFormPopular] = useState(true);
  const [formPhotos, setFormPhotos] = useState<string[]>(
    products[0]?.gallery ?? [products[0]?.img ?? BRAND_LOGO_URL]
  );

  // Category state
  const [newCategoryName, setNewCategoryName] = useState('');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(settings);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!isFirebaseAdminConnected) {
      navigate('home');
    }
  }, [isFirebaseAdminConnected, navigate]);

  if (!isFirebaseAdminConnected) {
    return null;
  }

  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex flex-col items-center justify-center p-gutter-md">
        <div className="max-w-md w-full bg-light-surface-container-lowest rounded-xl p-gutter-xl shadow-md border border-light-outline-variant/60">
          <div className="text-center mb-6">
            <SafeImage
              src={BRAND_LOGO_URL}
              alt="G.I.P Trade House Logo"
              className="w-14 h-14 rounded-lg object-cover border border-light-outline-variant/60 shadow-sm mx-auto mb-3"
            />
            <h1 className="font-headline text-headline-md text-light-primary">
              G.I.P Trade House Admin
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              শুধুমাত্র নির্ধারিত অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন। এই ইমেইল ও পাসওয়ার্ড ছাড়া কেউ ঢুকতে পারবে না।
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setIsSigningIn(true);
              const ok = await adminLogin(loginEmail, loginPass);
              setIsSigningIn(false);
              if (!ok) {
                setLoginError('Access denied! শুধুমাত্র নির্ধারিত অ্যাডমিন ইমেইল এবং সঠিক পাসওয়ার্ড দিলেই প্রবেশ করা যাবে।');
              } else {
                setLoginError(null);
                setLoginPass('');
              }
            }}
            className="flex flex-col gap-gutter-md"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Admin Email</span>
              <input
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Enter authorized admin email"
                className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">Admin Password</span>
              <div className="relative flex items-center">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded border border-light-outline-variant pl-4 pr-11 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((prev) => !prev)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 p-1 text-light-on-surface-variant hover:text-light-primary rounded"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </label>

            {loginError && (
              <p
                role="alert"
                className="text-body-md text-light-error bg-light-error-container px-3 py-2 rounded"
              >
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSigningIn}
              className="w-full py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary transition-colors disabled:opacity-60"
            >
              {isSigningIn ? 'Verifying...' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-light-outline-variant/50">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="w-full py-2.5 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const openNewProductForm = () => {
    setEditingId(null);
    setFormName('');
    setFormCat(categories[0]?.name ?? 'Visiting Card');
    setFormSizes('Standard Size, Custom Size');
    setFormPrice('');
    setFormDiscount('');
    setFormDesc('');
    setFormSpecs('Material: Imported Stock | Print: 4-Color CMYK | Tags: New');
    setFormPublished(true);
    setFormFeatured(false);
    setFormPopular(false);
    setFormPhotos([products[0]?.img ?? BRAND_LOGO_URL]);
    setActiveTab('add-product');
  };

  const openEditProductForm = (p: Product) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormCat(p.category);
    setFormSizes(p.sizes.join(', '));
    setFormPrice(p.numericPrice ?? p.price.replace(/[^\d]/g, ''));
    setFormDiscount(p.discountPrice ?? '');
    setFormDesc(p.desc);
    setFormSpecs(
      `Material: ${p.specs.material} | Print: ${p.specs.printingDetails} | Tags: ${p.tags}`
    );
    setFormPublished(p.status === 'Published');
    setFormFeatured(p.featured);
    setFormPopular(p.badge === 'Popular' || p.badge === 'Best Seller');
    setFormPhotos(p.gallery.length > 0 ? p.gallery : [p.img]);
    setActiveTab('add-product');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingId ? products.find((p) => p.id === editingId) : null;
    const cleanPriceNum = formPrice.trim() || '500';
    const priceDisplay = formPrice.includes('৳')
      ? formPrice
      : `Starting from ৳${cleanPriceNum}`;

    const slug = formName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const primaryImg = formPhotos[0] ?? products[0]?.img ?? BRAND_LOGO_URL;

    const nextProduct: Product = {
      id: existing?.id ?? `prod-${Date.now()}`,
      slug: slug || `product-${Date.now()}`,
      name: formName.trim() || 'Custom Printing Product',
      category: formCat,
      price: priceDisplay,
      numericPrice: cleanPriceNum,
      discountPrice: formDiscount.trim() || undefined,
      badge: formPopular ? 'Popular' : existing?.badge ?? 'New',
      img: primaryImg,
      gallery: formPhotos.length > 0 ? formPhotos : [primaryImg],
      desc: formDesc.trim() || 'Custom commercial printing by G.I.P Trade House.',
      fullDesc:
        formDesc.trim() ||
        'Custom commercial printing by G.I.P Trade House with full design support.',
      sizes: formSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      specs: existing?.specs ?? {
        material: 'Imported Commercial Print Stock',
        printingDetails: '4-Color CMYK Offset / Digital',
        customization: 'Custom Dimensions, Lamination & Finishing',
        delivery: '24–72 Hours Nationwide',
      },
      tags: formSpecs,
      status: formPublished ? 'Published' : 'Draft',
      featured: formFeatured,
    };

    try {
      await addOrUpdateProduct(nextProduct);
      notify(editingId ? `Updated "${nextProduct.name}"` : `Published "${nextProduct.name}"`);
      setActiveTab('overview');
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Failed to save product to Firestore.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings(settingsForm);
      notify('Storefront banner & WhatsApp settings saved');
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Failed to save settings to Firestore.');
    }
  };

  const filteredRows = products.filter((p) => {
    const q = tableFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q)
    );
  });

  const publishedCount = products.filter((p) => p.status === 'Published').length;
  const featuredCount = products.filter((p) => p.featured).length;

  const navItems: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Dashboard Overview', icon: 'dashboard' },
    {
      id: 'quotes-chats',
      label: `Customer Chats & Quotes (${quoteRequests.length + chatLogs.length + userInputs.length})`,
      icon: 'forum',
    },
    { id: 'add-product', label: 'Add / Edit Product', icon: 'add_box' },
    { id: 'categories', label: `Categories (${categories.length})`, icon: 'category' },
    { id: 'settings', label: 'Banner & WhatsApp', icon: 'tune' },
  ];

  return (
    <div className="bg-light-surface-container-low text-light-on-surface min-h-screen flex flex-col lg:flex-row">
      {/* Left Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-light-primary text-light-on-primary lg:min-h-screen flex flex-col justify-between p-gutter-md shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand */}
          <div className="flex items-center justify-between gap-gutter-sm px-2 py-2 border-b border-light-on-primary/15 pb-4">
            <div className="flex items-center gap-gutter-sm">
              <SafeImage
                src={BRAND_LOGO_URL}
                alt="G.I.P Trade House Logo"
                className="w-10 h-10 rounded object-cover border border-light-on-primary/30 shadow-sm bg-light-surface"
              />
              <div>
                <span className="font-headline text-title-md block leading-tight">G.I.P Admin</span>
                <span className="font-label text-label-md text-light-primary-container block">
                  Storefront Manager
                </span>
              </div>
            </div>
            <div className="lg:hidden flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="px-3 py-1.5 rounded bg-light-on-primary/15 text-light-on-primary font-label text-label-md"
              >
                Storefront
              </button>
              <button
                type="button"
                onClick={() => {
                  adminLogout();
                  navigate('home');
                }}
                className="px-3 py-1.5 rounded bg-light-error text-light-on-error font-label text-label-md"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Nav Items */}
          <nav aria-label="Admin Navigation" className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-gutter-sm px-3 py-2.5 rounded font-label text-label-lg text-left whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-primary-container hover:bg-light-on-primary/10'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => navigate('home')}
              className="hidden lg:flex items-center gap-gutter-sm px-3 py-2.5 rounded text-light-primary-container hover:bg-light-on-primary/10 font-label text-label-lg text-left mt-4 border-t border-light-on-primary/15 pt-4"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                storefront
              </span>
              <span>View Public Website</span>
            </button>
            <button
              type="button"
              onClick={() => {
                adminLogout();
                navigate('home');
              }}
              className="hidden lg:flex items-center gap-gutter-sm px-3 py-2.5 rounded text-light-primary-container hover:bg-light-on-primary/10 font-label text-label-lg text-left"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                logout
              </span>
              <span>Sign Out</span>
            </button>
          </nav>
        </div>

        <div className="hidden lg:flex px-3 py-3 rounded bg-light-on-primary/10 items-center gap-gutter-sm">
          <div className="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center font-label text-label-md">
            GI
          </div>
          <div className="overflow-hidden">
            <p className="font-label text-label-md text-light-on-primary truncate">
              G.I.P Owner
            </p>
            <p className="font-body text-label-md text-light-primary-container truncate">
              giptradehouse@gmail.com
            </p>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant/60 px-gutter-md lg:px-gutter-xl py-4 flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-md text-light-primary">
              G.I.P Trade House — Admin Control Panel
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Manage products, multi-photo galleries, categories, WhatsApp number, and homepage banner.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                resetStoreData();
                setSettingsForm(settings);
                notify('Storefront data reset to defaults');
              }}
              className="px-3.5 py-2.5 rounded border border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary shadow-sm whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add New Product</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl">
          {toastMsg && (
            <div className="px-4 py-3 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-accent/40 font-label text-label-lg flex items-center justify-between">
              <span>{toastMsg}</span>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                aria-label="Dismiss notification"
                className="p-1"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>
          )}

          {/* Firebase Firestore Cloud Connection Banner */}
          <div className="bg-light-surface-container-lowest rounded-lg p-gutter-md border border-light-outline-variant/60 shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span
                className={`material-symbols-outlined text-title-lg ${
                  firestoreConnected ? 'text-whatsapp' : 'text-warning'
                }`}
                aria-hidden="true"
              >
                {firestoreConnected ? 'cloud_done' : 'cloud_off'}
              </span>
              <div>
                <p className="font-title text-title-md text-light-primary">
                  {firestoreConnected
                    ? `Firestore Connected (${FIREBASE_PROJECT_ID} · DB: ${FIRESTORE_DATABASE_ID})`
                    : `Connecting to Firestore (${FIREBASE_PROJECT_ID})...`}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {isFirebaseAdminConnected
                    ? `Admin Google Auth linked (${firebaseAdminEmail}) — catalog edits & customer inbox sync live.`
                    : 'Public customer chats & quotes save automatically to Firestore. Connect Google Account (giptradehouse@gmail.com) to read inbox & push admin edits.'}
                </p>
                {firestoreConnectionError && (
                  <p role="alert" className="text-body-md text-light-error mt-1">
                    Connection check: {firestoreConnectionError}
                  </p>
                )}
                {cloudError && (
                  <p role="alert" className="text-body-md text-light-error mt-1">
                    {cloudError}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={async () => {
                  const ok = await recheckFirestoreConnection();
                  notify(ok ? 'Firestore connection verified!' : 'Firestore connection check failed.');
                }}
                className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:border-accent"
              >
                Verify Connection
              </button>
              {!isFirebaseAdminConnected ? (
                <button
                  type="button"
                  disabled={cloudBusy}
                  onClick={async () => {
                    setCloudBusy(true);
                    setCloudError(null);
                    const res = await connectFirebaseAdminGoogle();
                    setCloudBusy(false);
                    if (!res.ok) {
                      setCloudError(res.error ?? 'Could not connect Google Admin session.');
                    } else {
                      notify('Connected Firebase Firestore Admin session');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-secondary disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    login
                  </span>
                  <span>{cloudBusy ? 'Connecting...' : 'Connect Admin Google Sync'}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={async () => {
                      setCloudBusy(true);
                      setCloudError(null);
                      try {
                        await syncCatalogToFirestore();
                        notify('Synced all products, categories, and settings to Firestore');
                      } catch (err) {
                        setCloudError(err instanceof Error ? err.message : 'Sync failed.');
                      } finally {
                        setCloudBusy(false);
                      }
                    }}
                    className="px-3.5 py-2 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:border-accent disabled:opacity-60"
                  >
                    {cloudBusy ? 'Syncing...' : 'Sync Catalog to Firestore'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutFirebaseAdmin()}
                    className="px-3.5 py-2 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-container-low"
                  >
                    Disconnect Cloud
                  </button>
                </>
              )}
            </div>
          </div>

          {/* TAB 1: Overview & Product Management Table */}
          {activeTab === 'overview' && (
            <section className="flex flex-col gap-gutter-xl">
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
                <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface-variant">
                      Total Products
                    </span>
                    <span className="material-symbols-outlined text-accent" aria-hidden="true">
                      inventory_2
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                    {products.length}
                  </p>
                  <span className="font-body text-label-md text-success">
                    Synced with storefront
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface-variant">
                      Total Categories
                    </span>
                    <span
                      className="material-symbols-outlined text-light-secondary"
                      aria-hidden="true"
                    >
                      category
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                    {categories.length}
                  </p>
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    All printing lines active
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface-variant">
                      Featured Products
                    </span>
                    <span className="material-symbols-outlined text-warning" aria-hidden="true">
                      star
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                    {featuredCount}
                  </p>
                  <span className="font-body text-label-md text-light-on-surface-variant">
                    Shown on Homepage
                  </span>
                </article>

                <article className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface-variant">
                      Published Products
                    </span>
                    <span className="material-symbols-outlined text-whatsapp" aria-hidden="true">
                      check_circle
                    </span>
                  </div>
                  <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                    {publishedCount}
                  </p>
                  <span className="font-body text-label-md text-whatsapp">
                    WhatsApp Order Active
                  </span>
                </article>
              </div>

              {/* Product Management Table */}
              <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-sm overflow-hidden">
                <div className="p-gutter-md border-b border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-gutter-md">
                  <h2 className="font-headline text-title-lg text-light-primary">
                    Product Management
                  </h2>
                  <div className="relative w-64">
                    <span
                      className="material-symbols-outlined absolute left-3 top-2 text-light-outline text-title-md"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      type="search"
                      value={tableFilter}
                      onChange={(e) => setTableFilter(e.target.value)}
                      placeholder="Filter products..."
                      aria-label="Filter admin product table"
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-1.5 text-body-md focus-visible:ring-2 focus-visible:ring-accent outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                      <tr>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                        >
                          Image
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                        >
                          Product Name
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                        >
                          Category
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                        >
                          Price
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant"
                        >
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/40">
                      {filteredRows.map((p) => (
                        <tr key={p.id} className="hover:bg-light-surface-container-low/60">
                          <td className="px-gutter-md py-3">
                            <SafeImage
                              src={p.img}
                              alt={p.name}
                              className="w-12 h-10 rounded object-cover border border-light-outline-variant/50"
                            />
                          </td>
                          <td className="px-gutter-md py-3 font-title text-title-md text-light-primary">
                            {p.name}
                          </td>
                          <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant">
                            {p.category}
                          </td>
                          <td className="px-gutter-md py-3 font-mono text-mono-md text-light-on-surface tabular-nums">
                            {p.price}
                          </td>
                          <td className="px-gutter-md py-3">
                            <button
                              type="button"
                              onClick={() => {
                                addOrUpdateProduct({
                                  ...p,
                                  status: p.status === 'Published' ? 'Draft' : 'Published',
                                });
                              }}
                              className={`px-2.5 py-0.5 rounded font-label text-label-md ${
                                p.status === 'Published'
                                  ? 'bg-light-secondary-container text-light-on-secondary-container'
                                  : 'bg-light-surface-container-high text-light-on-surface-variant'
                              }`}
                            >
                              {p.status}
                            </button>
                          </td>
                          <td className="px-gutter-md py-3 text-right">
                            <div className="inline-flex items-center gap-gutter-xs">
                              <button
                                type="button"
                                onClick={() => navigate('product-details', { productId: p.id })}
                                aria-label={`Preview ${p.name}`}
                                className="p-1.5 rounded hover:bg-light-surface-container text-light-secondary"
                              >
                                <span className="material-symbols-outlined text-title-md">
                                  visibility
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditProductForm(p)}
                                aria-label={`Edit ${p.name}`}
                                className="p-1.5 rounded hover:bg-light-surface-container text-light-primary"
                              >
                                <span className="material-symbols-outlined text-title-md">edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProduct(p.id);
                                  notify(`Deleted "${p.name}"`);
                                }}
                                aria-label={`Delete ${p.name}`}
                                className="p-1.5 rounded hover:bg-light-error-container text-light-error"
                              >
                                <span className="material-symbols-outlined text-title-md">
                                  delete
                                </span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* TAB 2: Add / Edit Product Form with Multi-Image Upload Preview */}
          {activeTab === 'add-product' && (
            <section className="bg-light-surface-container-lowest rounded-lg p-gutter-lg lg:p-gutter-xl shadow-sm border border-light-outline-variant/60">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-6 pb-4 border-b border-light-outline-variant/50">
                <div>
                  <h2 className="font-headline text-headline-md text-light-primary">
                    {editingId ? 'Edit Printing Product' : 'Add Printing Product'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Upload multiple product photos, set pricing, sizes, specifications, and visibility flags.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Back to List
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-lg">Product Name</span>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g., Foil Visiting Card"
                      className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg">Category</span>
                    <select
                      value={formCat}
                      onChange={(e) => setFormCat(e.target.value)}
                      className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg">Available Sizes</span>
                    <input
                      type="text"
                      value={formSizes}
                      onChange={(e) => setFormSizes(e.target.value)}
                      className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg">Price (৳)</span>
                    <input
                      type="text"
                      required
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="rounded border border-light-outline-variant px-4 py-2.5 font-mono text-mono-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg">Discount Price (Optional ৳)</span>
                    <input
                      type="text"
                      value={formDiscount}
                      onChange={(e) => setFormDiscount(e.target.value)}
                      placeholder="e.g., 580"
                      className="rounded border border-light-outline-variant px-4 py-2.5 font-mono text-mono-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-lg">Product Description</span>
                    <textarea
                      rows={3}
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                    <span className="font-label text-label-lg">Specifications &amp; Tags</span>
                    <input
                      type="text"
                      value={formSpecs}
                      onChange={(e) => setFormSpecs(e.target.value)}
                      className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                    />
                  </label>

                  <div className="sm:col-span-2 flex flex-wrap gap-gutter-lg pt-2">
                    <label className="inline-flex items-center gap-gutter-xs font-label text-label-md cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formPublished}
                        onChange={(e) => setFormPublished(e.target.checked)}
                        className="rounded text-light-primary"
                      />
                      <span>Published</span>
                    </label>
                    <label className="inline-flex items-center gap-gutter-xs font-label text-label-md cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formFeatured}
                        onChange={(e) => setFormFeatured(e.target.checked)}
                        className="rounded text-light-primary"
                      />
                      <span>Mark as Featured</span>
                    </label>
                    <label className="inline-flex items-center gap-gutter-xs font-label text-label-md cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formPopular}
                        onChange={(e) => setFormPopular(e.target.checked)}
                        className="rounded text-light-primary"
                      />
                      <span>Mark as Popular</span>
                    </label>
                  </div>
                </div>

                {/* Multi-Image Upload Preview & Delete */}
                <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                  <span className="font-label text-label-lg">
                    Product Photos (Multiple Upload &amp; Delete)
                  </span>
                  <label className="border-2 border-dashed border-light-outline-variant rounded-lg p-6 text-center bg-light-surface-container-low hover:border-accent cursor-pointer flex flex-col items-center gap-gutter-xs">
                    <span
                      className="material-symbols-outlined text-headline-lg text-light-secondary"
                      aria-hidden="true"
                    >
                      cloud_upload
                    </span>
                    <span className="font-label text-label-lg text-light-primary">
                      Click to Upload Product Images
                    </span>
                    <span className="font-body text-label-md text-light-on-surface-variant">
                      PNG, JPG up to 5MB each
                    </span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>

                  <div className="grid grid-cols-3 gap-gutter-sm">
                    {formPhotos.map((src, idx) => (
                      <div
                        key={`${src.slice(0, 24)}-${idx}`}
                        className="relative rounded-md overflow-hidden border border-light-outline-variant"
                      >
                        <SafeImage
                          src={src}
                          alt={`Uploaded photo ${idx + 1}`}
                          className="w-full h-24 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Delete image ${idx + 1}`}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-light-error text-light-on-error flex items-center justify-center shadow"
                        >
                          <span className="material-symbols-outlined text-label-md">close</span>
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="mt-auto w-full py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary shadow-sm"
                  >
                    Save &amp; Publish Product
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* TAB 3: Categories Management */}
          {activeTab === 'categories' && (
            <section className="bg-light-surface-container-lowest rounded-lg p-gutter-lg lg:p-gutter-xl shadow-sm border border-light-outline-variant/60">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md mb-6">
                <div>
                  <h2 className="font-headline text-headline-md text-light-primary">
                    Manage Product Categories &amp; Display Order ({categories.length})
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Reorder or add new commercial printing categories synced to the storefront.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newCategoryName.trim()) {
                      addCategory(newCategoryName);
                      notify(`Added category "${newCategoryName.trim()}"`);
                      setNewCategoryName('');
                    }
                  }}
                  className="flex items-center gap-gutter-sm"
                >
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category name..."
                    aria-label="New category name"
                    className="rounded border border-light-outline-variant px-3 py-2 text-body-md focus:border-accent outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-secondary whitespace-nowrap"
                  >
                    + Add Category
                  </button>
                </form>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-sm">
                {categories.map((cat, idx) => (
                  <div
                    key={cat.id}
                    className="p-3 rounded border border-light-outline-variant/60 flex items-center justify-between gap-2 bg-light-surface-container-low/40"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-label-md text-light-secondary tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="font-label text-label-md text-light-primary truncate">
                        {cat.name}
                      </span>
                    </div>
                    <div className="flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => moveCategory(idx, 'up')}
                        disabled={idx === 0}
                        aria-label={`Move ${cat.name} up`}
                        className="p-1 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-title-md">arrow_upward</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => moveCategory(idx, 'down')}
                        disabled={idx === categories.length - 1}
                        aria-label={`Move ${cat.name} down`}
                        className="p-1 text-light-on-surface-variant hover:text-light-primary disabled:opacity-30"
                      >
                        <span className="material-symbols-outlined text-title-md">
                          arrow_downward
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteCategory(cat.id);
                          notify(`Removed category "${cat.name}"`);
                        }}
                        aria-label={`Delete ${cat.name}`}
                        className="p-1 text-light-error hover:bg-light-error-container rounded"
                      >
                        <span className="material-symbols-outlined text-title-md">close</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 4: WhatsApp, Contact & Homepage Banner Settings */}
          {activeTab === 'settings' && (
            <section className="bg-light-surface-container-lowest rounded-lg p-gutter-lg lg:p-gutter-xl shadow-sm border border-light-outline-variant/60 max-w-3xl">
              <h2 className="font-headline text-headline-md text-light-primary mb-6">
                Homepage Banner &amp; WhatsApp Settings
              </h2>
              <form onSubmit={handleSaveSettings} className="flex flex-col gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg">WhatsApp Order Number</span>
                  <input
                    type="text"
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, whatsappNumber: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant px-4 py-2.5 font-mono text-mono-md focus:border-accent outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg">Homepage Hero Headline (Bangla)</span>
                  <input
                    type="text"
                    value={settingsForm.heroHeadlineBn}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, heroHeadlineBn: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg">Homepage Hero Headline (English)</span>
                  <input
                    type="text"
                    value={settingsForm.heroHeadlineEn}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, heroHeadlineEn: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg">Office Address &amp; Contact Info</span>
                  <input
                    type="text"
                    value={settingsForm.officeAddress}
                    onChange={(e) =>
                      setSettingsForm((s) => ({ ...s, officeAddress: e.target.value }))
                    }
                    className="rounded border border-light-outline-variant px-4 py-2.5 text-body-md focus:border-accent outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="self-start px-6 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary"
                >
                  Save Settings
                </button>
              </form>
            </section>
          )}

          {/* TAB 5: Live Customer Quotes & WhatsApp Chat Logs from Firestore */}
          {activeTab === 'quotes-chats' && (
            <section className="flex flex-col gap-gutter-xl">
              {!isFirebaseAdminConnected ? (
                <div className="bg-light-surface-container-lowest rounded-lg p-8 border border-light-outline-variant/60 text-center flex flex-col items-center gap-gutter-md">
                  <span className="material-symbols-outlined text-4xl text-light-secondary" aria-hidden="true">
                    cloud_lock
                  </span>
                  <h2 className="font-headline text-headline-md text-light-primary">
                    Connect Firebase Cloud to View Customer Inquiries
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                    Customer phone numbers, quote details, and WhatsApp chat logs are PII-protected in Firestore. Click &ldquo;Connect Firebase Cloud&rdquo; above and sign in with giptradehouse@gmail.com to read them securely.
                  </p>
                </div>
              ) : (
                <>
                  {/* Quote Requests */}
                  <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-sm overflow-hidden">
                    <div className="p-gutter-md border-b border-light-outline-variant/50 flex items-center justify-between">
                      <div>
                        <h2 className="font-headline text-title-lg text-light-primary">
                          Custom Quote Requests ({quoteRequests.length})
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          Customer quote forms submitted from the Contact &amp; Quote page.
                        </p>
                      </div>
                    </div>

                    {quoteRequests.length === 0 ? (
                      <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant">
                        No quote requests recorded yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                            <tr>
                              <th className="px-gutter-md py-3 font-label text-label-md">Customer</th>
                              <th className="px-gutter-md py-3 font-label text-label-md">Category</th>
                              <th className="px-gutter-md py-3 font-label text-label-md">Notes</th>
                              <th className="px-gutter-md py-3 font-label text-label-md">Status</th>
                              <th className="px-gutter-md py-3 text-right font-label text-label-md">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-light-outline-variant/40">
                            {quoteRequests.map((q) => (
                              <tr key={q.id} className="hover:bg-light-surface-container-low/50 align-top">
                                <td className="px-gutter-md py-3">
                                  <p className="font-title text-title-md text-light-primary">{q.customerName}</p>
                                  <p className="font-mono text-label-md text-light-secondary tabular-nums">{q.phone}</p>
                                  {q.createdAt && (
                                    <p className="font-body text-label-md text-light-outline mt-0.5">
                                      {new Date(q.createdAt).toLocaleString()}
                                    </p>
                                  )}
                                </td>
                                <td className="px-gutter-md py-3 font-body text-body-md">{q.category}</td>
                                <td className="px-gutter-md py-3 font-body text-body-md max-w-md whitespace-pre-wrap">
                                  {q.notes}
                                </td>
                                <td className="px-gutter-md py-3">
                                  <select
                                    aria-label={`Status for ${q.customerName}`}
                                    value={q.status}
                                    onChange={(e) => {
                                      void updateQuoteStatus(q.id, e.target.value as QuoteRequestStatus);
                                      notify(`Updated quote status for ${q.customerName}`);
                                    }}
                                    className="rounded border border-light-outline-variant px-2.5 py-1 text-label-md bg-light-surface"
                                  >
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="completed">Completed</option>
                                  </select>
                                </td>
                                <td className="px-gutter-md py-3 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <a
                                      href={buildGeneralWhatsAppUrl(
                                        q.phone,
                                        `আসসালামু আলাইকুম ${q.customerName}, আপনার G.I.P Trade House (${q.category}) কোটেশন সম্পর্কে যোগাযোগ করছি।`
                                      )}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`Message ${q.customerName} on WhatsApp`}
                                      className="p-1.5 rounded bg-whatsapp text-on-whatsapp hover:opacity-90"
                                    >
                                      <WhatsAppIcon className="w-4 h-4" />
                                    </a>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        void deleteQuoteRequest(q.id);
                                        notify('Deleted quote request');
                                      }}
                                      aria-label={`Delete quote from ${q.customerName}`}
                                      className="p-1.5 rounded text-light-error hover:bg-light-error-container"
                                    >
                                      <span className="material-symbols-outlined text-title-md">delete</span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Customer Chat & WhatsApp Order Logs */}
                  <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-sm overflow-hidden">
                    <div className="p-gutter-md border-b border-light-outline-variant/50">
                      <h2 className="font-headline text-title-lg text-light-primary">
                        Customer Chat &amp; WhatsApp Order Logs ({chatLogs.length})
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Every message typed in the WhatsApp drawer and order button click saved automatically.
                      </p>
                    </div>

                    {chatLogs.length === 0 ? (
                      <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant">
                        No customer chat activity recorded yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-light-outline-variant/40">
                        {chatLogs.map((log) => (
                          <div
                            key={log.id}
                            className="p-gutter-md flex flex-wrap items-start justify-between gap-gutter-md hover:bg-light-surface-container-low/40"
                          >
                            <div className="flex flex-col gap-1 max-w-3xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-md">
                                  {log.type}
                                </span>
                                {log.productName && (
                                  <span className="font-title text-title-md text-light-primary">
                                    {log.productName}
                                  </span>
                                )}
                                {log.selectedSize && (
                                  <span className="font-mono text-label-md text-light-secondary">
                                    Size: {log.selectedSize}
                                  </span>
                                )}
                                {log.quantity && (
                                  <span className="font-mono text-label-md text-light-secondary">
                                    Qty: {log.quantity}
                                  </span>
                                )}
                                {log.customerName && (
                                  <span className="font-label text-label-md text-light-primary">
                                    · {log.customerName}
                                  </span>
                                )}
                                {log.customerPhone && (
                                  <span className="font-mono text-label-md text-light-secondary tabular-nums">
                                    ({log.customerPhone})
                                  </span>
                                )}
                              </div>
                              <p className="font-body text-body-md text-light-on-surface whitespace-pre-wrap">
                                {log.customerMessage}
                              </p>
                              <p className="font-body text-label-md text-light-outline">
                                {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Just now'}
                                {log.page ? ` · Page: ${log.page}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                void deleteChatLog(log.id);
                                notify('Removed chat log entry');
                              }}
                              aria-label="Delete chat log"
                              className="p-1.5 rounded text-light-error hover:bg-light-error-container"
                            >
                              <span className="material-symbols-outlined text-title-md">delete</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Storefront User Inputs (Searches, Quick Chat & Form Inputs) */}
                  <div className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant/60 shadow-sm overflow-hidden">
                    <div className="p-gutter-md border-b border-light-outline-variant/50">
                      <h2 className="font-headline text-title-lg text-light-primary">
                        Storefront User Inputs ({userInputs.length})
                      </h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Customer product searches, quick messages, and form inputs automatically saved to Firestore.
                      </p>
                    </div>

                    {userInputs.length === 0 ? (
                      <p className="p-gutter-lg font-body text-body-md text-light-on-surface-variant">
                        No user input records yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-light-outline-variant/40">
                        {userInputs.map((item) => (
                          <div
                            key={item.id}
                            className="p-gutter-md flex flex-wrap items-start justify-between gap-gutter-md hover:bg-light-surface-container-low/40"
                          >
                            <div className="flex flex-col gap-1 max-w-3xl">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-light-surface-container-high text-light-primary font-label text-label-md">
                                  {item.inputType}
                                </span>
                                {item.metadata && (
                                  <span className="font-label text-label-md text-light-secondary">
                                    {item.metadata}
                                  </span>
                                )}
                              </div>
                              <p className="font-body text-body-md text-light-on-surface whitespace-pre-wrap">
                                {item.value}
                              </p>
                              <p className="font-body text-label-md text-light-outline">
                                {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Just now'}
                                {item.page ? ` · Page: ${item.page}` : ''}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                void deleteUserInput(item.id);
                                notify('Removed user input record');
                              }}
                              aria-label="Delete user input record"
                              className="p-1.5 rounded text-light-error hover:bg-light-error-container"
                            >
                              <span className="material-symbols-outlined text-title-md">delete</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

        </main>
      </div>
    </div>
  );
};
