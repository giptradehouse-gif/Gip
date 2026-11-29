import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/initialData';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

const GoogleLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.2 0-5.9-2.7-5.9-5.9s2.7-5.9 5.9-5.9c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12Z"
    />
    <path
      fill="#34A853"
      d="M3.7 7.6 6.9 10c.9-1.9 2.8-3.2 5.1-3.2 1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6c-3.7 0-6.8 2.1-8.3 5Z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.4c2.5 0 4.6-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-2.5 0-4.6-1.7-5.4-4l-3.2 2.5c1.5 3 4.7 5.2 8.6 5.2Z"
    />
    <path
      fill="#4285F4"
      d="M21 12.3c0-.6-.1-1.2-.2-1.7H12v3.9h5.4c-.3 1.4-1.1 2.5-2.1 3.2l2.9 2.4c1.7-1.6 2.8-4 2.8-7.8Z"
    />
  </svg>
);

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    language,
    toggleLanguage,
    settings,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    logChatInteraction,
    logUserInput,
    currentUser,
    isFirebaseAdminConnected,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logoutUser,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const lastLoggedSearchRef = useRef('');
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3 || trimmed === lastLoggedSearchRef.current) return;
    const timer = window.setTimeout(() => {
      lastLoggedSearchRef.current = trimmed;
      void logUserInput({
        inputType: 'search',
        value: trimmed,
        page: route,
      }).catch((err) => console.error(err));
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [searchQuery, route, logUserInput]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        setLoginModalOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && route !== 'home' && route !== 'products') {
      navigate('products');
    }
  };

  const openAuthModal = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthError(null);
    setAuthPassword('');
    setShowAuthPassword(false);
    setLoginModalOpen(true);
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await loginWithGoogle();
    setAuthBusy(false);
    if (res.ok) {
      setLoginModalOpen(false);
      setMobileMenuOpen(false);
    } else if (res.error) {
      setAuthError(res.error);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    const res =
      authMode === 'login'
        ? await loginWithEmail(authEmail, authPassword)
        : await registerWithEmail(authName, authEmail, authPassword);
    setAuthBusy(false);
    if (res.ok) {
      setLoginModalOpen(false);
      setMobileMenuOpen(false);
      setAuthPassword('');
    } else if (res.error) {
      setAuthError(res.error);
    }
  };

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    await logoutUser();
  };

  const navItems: {
    label: string;
    labelBn: string;
    view: 'home' | 'products' | 'categories' | 'about' | 'contact';
  }[] = [
    { label: 'Home', labelBn: 'হোম', view: 'home' },
    { label: 'All Products', labelBn: 'সকল প্রোডাক্ট', view: 'products' },
    { label: 'Categories', labelBn: 'ক্যাটাগরি', view: 'categories' },
    { label: 'About Us', labelBn: 'আমাদের সম্পর্কে', view: 'about' },
    { label: 'Contact', labelBn: 'যোগাযোগ', view: 'contact' },
  ];

  const handleNavClick = (view: 'home' | 'products' | 'categories' | 'about' | 'contact') => {
    setMobileMenuOpen(false);
    if (view === 'categories') {
      if (route === 'home') {
        const el = document.getElementById('categories');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      setSelectedCategory('All');
      navigate('products');
      return;
    }
    if (view === 'products') {
      setSelectedCategory('All');
    }
    navigate(view);
  };

  const userInitial =
    currentUser?.displayName?.trim().charAt(0).toUpperCase() ||
    currentUser?.email?.trim().charAt(0).toUpperCase() ||
    'U';
  const shortName =
    currentUser?.displayName?.trim().split(/\s+/)[0] ||
    currentUser?.email?.split('@')[0] ||
    'Account';

  return (
    <>
      {/* Top Announcement Strip (Desktop & Tablet) */}
      <div className="hidden sm:block bg-light-primary text-light-on-primary py-2 px-gutter-lg">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm text-label-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-body-md text-accent" aria-hidden="true">
              verified
            </span>
            <span>
              আপনার পরিচয় আপনার ডিজাইনের উপর — Trusted Offset, Digital &amp; Commercial Printing Across Bangladesh
            </span>
          </div>
          <div className="flex items-center gap-gutter-md tabular-nums">
            <a
              href={`tel:${settings.whatsappNumber}`}
              className="inline-flex items-center gap-gutter-xs hover:text-light-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                call
              </span>
              <span>{settings.whatsappNumber}</span>
            </a>
            <span aria-hidden="true">|</span>
            <span>{settings.businessHours}</span>
          </div>
        </div>
      </div>

      {/* Sticky Primary Navigation */}
      <header className="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-3 flex items-center justify-between gap-gutter-sm lg:gap-gutter-md">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-gutter-sm shrink-0 text-left focus-visible:outline-2 focus-visible:outline-accent rounded"
          >
            <SafeImage
              src={BRAND_LOGO_URL}
              alt="G.I.P Trade House Logo"
              className="w-10 h-10 lg:w-11 lg:h-11 rounded object-cover border border-light-outline-variant/60 shadow-sm bg-light-surface"
              fallbackIcon="print"
            />
            <div>
              <span className="font-headline text-title-md lg:text-title-lg text-light-primary block leading-tight whitespace-nowrap">
                G.I.P Trade House
              </span>
              <span className="font-body text-label-md text-light-secondary block whitespace-nowrap">
                {language === 'bn' ? 'আপনার পরিচয় আপনার ডিজাইনের উপর' : 'Print & Design Studio'}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-md xl:gap-gutter-lg">
            {navItems.map((item) => {
              const isActive =
                route === item.view ||
                (item.view === 'products' && route === 'product-details');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNavClick(item.view)}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 pb-1 transition-colors duration-state-change ${
                    isActive
                      ? 'text-light-secondary border-b-2 border-accent'
                      : 'text-light-on-surface-variant hover:text-light-primary border-b-2 border-transparent'
                  }`}
                >
                  {language === 'bn' ? item.labelBn : item.label}
                </button>
              );
            })}
          </nav>

          {/* Search + Language + WhatsApp + Login/Account + Mobile Menu */}
          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm justify-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = searchQuery.trim();
                if (trimmed && trimmed !== lastLoggedSearchRef.current) {
                  lastLoggedSearchRef.current = trimmed;
                  void logUserInput({
                    inputType: 'search',
                    value: trimmed,
                    page: route,
                  }).catch((err) => console.error(err));
                }
              }}
              className="relative hidden md:flex items-center w-44 xl:w-56"
            >
              <span className="material-symbols-outlined absolute left-3 text-light-outline text-title-md" aria-hidden="true">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={
                  language === 'bn' ? 'কার্ড, ব্যানার, বক্স...' : 'Search cards, boxes...'
                }
                aria-label="Search printing products"
                className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent focus:bg-light-surface-container-lowest focus:ring-2 focus:ring-accent/20 outline-none"
              />
            </form>

            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language between Bangla and English"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                translate
              </span>
              <span>{language === 'bn' ? 'BN' : 'EN'}</span>
            </button>

            <a
              href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                void logChatInteraction({
                  type: 'general_chat',
                  customerMessage: 'Clicked Navbar WhatsApp button',
                  page: route,
                }).catch((err) => console.error(err));
              }}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-xs px-3.5 py-2 rounded-full bg-whatsapp text-on-whatsapp shadow-sm hover:opacity-90 transition-opacity duration-state-change shrink-0 whitespace-nowrap"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-md">WhatsApp</span>
            </a>

            {/* Professional Login & Registration Buttons / Account Menu */}
            {!currentUser ? (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-accent hover:bg-light-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    login
                  </span>
                  <span>{language === 'bn' ? 'লগইন' : 'Login'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('register')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-secondary transition-colors duration-state-change shadow-sm whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    person_add
                  </span>
                  <span>{language === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}</span>
                </button>
              </div>
            ) : (
              <div ref={accountMenuRef} className="relative hidden sm:block shrink-0">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low hover:border-accent transition-colors"
                >
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName ?? 'User avatar'}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover border border-light-outline-variant/60"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md">
                      {userInitial}
                    </span>
                  )}
                  <span className="font-label text-label-md text-light-primary max-w-[90px] truncate">
                    {shortName}
                  </span>
                  <span className="material-symbols-outlined text-body-md text-light-on-surface-variant" aria-hidden="true">
                    expand_more
                  </span>
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 bg-light-surface-container-lowest rounded-xl shadow-xl border border-light-outline-variant/70 overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant/50 flex items-center gap-3">
                      {currentUser.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt={currentUser.displayName ?? 'User avatar'}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-light-outline-variant/60 shrink-0"
                        />
                      ) : (
                        <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-title-md shrink-0">
                          {userInitial}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-light-primary truncate">
                          {currentUser.displayName || 'Customer Account'}
                        </p>
                        <p className="font-body text-label-md text-light-on-surface-variant truncate">
                          {currentUser.email}
                        </p>
                      </div>
                    </div>

                    <div className="p-1.5 flex flex-col gap-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          navigate('contact');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low flex items-center gap-2.5"
                      >
                        <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                          request_quote
                        </span>
                        <span>{language === 'bn' ? 'কোটেশন চান' : 'Request Custom Quote'}</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setSelectedCategory('All');
                          navigate('products');
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low flex items-center gap-2.5"
                      >
                        <span className="material-symbols-outlined text-title-md text-light-secondary" aria-hidden="true">
                          grid_view
                        </span>
                        <span>{language === 'bn' ? 'সকল প্রোডাক্ট' : 'Browse Catalog'}</span>
                      </button>

                      {isFirebaseAdminConnected && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            navigate('admin');
                          }}
                          className="w-full text-left px-3 py-2 rounded-lg font-label text-label-md text-light-primary hover:bg-light-secondary-container/70 flex items-center gap-2.5"
                        >
                          <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                            admin_panel_settings
                          </span>
                          <span>Admin Dashboard</span>
                        </button>
                      )}

                      <div className="my-1 border-t border-light-outline-variant/50" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogout()}
                        className="w-full text-left px-3 py-2 rounded-lg font-label text-label-md text-light-error hover:bg-light-error-container/70 flex items-center gap-2.5"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          logout
                        </span>
                        <span>{language === 'bn' ? 'লগআউট' : 'Logout'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 rounded bg-light-surface-container-low text-light-primary border border-light-outline-variant/60"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline-variant/60 bg-light-surface px-gutter-md py-4 flex flex-col gap-2">
            {currentUser && (
              <div className="mb-1 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/50 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName ?? 'User avatar'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-title-md shrink-0">
                      {userInitial}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-primary truncate">
                      {currentUser.displayName || 'Customer Account'}
                    </p>
                    <p className="font-body text-label-md text-light-on-surface-variant truncate">
                      {currentUser.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="px-3 py-1.5 rounded bg-light-error-container text-light-error font-label text-label-md inline-flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    logout
                  </span>
                  <span>{language === 'bn' ? 'লগআউট' : 'Logout'}</span>
                </button>
              </div>
            )}

            {navItems.map((item) => (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNavClick(item.view)}
                className={`text-left px-3 py-2.5 rounded font-label text-label-lg ${
                  route === item.view
                    ? 'bg-light-secondary-container text-light-on-secondary-container'
                    : 'text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {language === 'bn' ? `${item.labelBn} (${item.label})` : item.label}
              </button>
            ))}

            {isFirebaseAdminConnected && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('admin');
                }}
                className="mt-1 px-3 py-2.5 rounded font-label text-label-lg bg-light-secondary-container text-light-primary flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Admin Dashboard</span>
              </button>
            )}

            {!currentUser && (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('login');
                  }}
                  className="px-3 py-2.5 rounded font-label text-label-lg border border-light-outline-variant bg-light-surface-container-low text-light-primary flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    login
                  </span>
                  <span>{language === 'bn' ? 'লগইন' : 'Login'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('register');
                  }}
                  className="px-3 py-2.5 rounded font-label text-label-lg bg-light-primary text-light-on-primary flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person_add
                  </span>
                  <span>{language === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}</span>
                </button>
              </div>
            )}

            <a
              href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setMobileMenuOpen(false);
                void logChatInteraction({
                  type: 'general_chat',
                  customerMessage: 'Clicked Mobile Drawer WhatsApp Order button',
                  page: route,
                }).catch((err) => console.error(err));
              }}
              className="mt-1 px-3 py-2.5 rounded font-label text-label-lg bg-whatsapp text-on-whatsapp flex items-center gap-2"
            >
              <WhatsAppIcon className="w-5 h-5 shrink-0" />
              <span>WhatsApp Order ({settings.whatsappNumber})</span>
            </a>
          </div>
        )}
      </header>

      {/* Professional Account Login & Registration Modal */}
      {loginModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLoginModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest rounded-2xl shadow-2xl border border-light-outline-variant/60 overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={BRAND_LOGO_URL}
                  alt="G.I.P Trade House Logo"
                  className="w-10 h-10 rounded-lg object-cover border border-light-outline-variant/60"
                  fallbackIcon="print"
                />
                <div>
                  <h2 id="login-modal-title" className="font-headline text-title-lg text-light-primary leading-tight">
                    {authMode === 'login'
                      ? language === 'bn'
                        ? 'অ্যাকাউন্ট লগইন'
                        : 'Sign In to Your Account'
                      : language === 'bn'
                      ? 'নতুন অ্যাকাউন্ট রেজিস্ট্রেশন'
                      : 'Create Your Account'}
                  </h2>
                  <p className="font-body text-label-md text-light-on-surface-variant">
                    G.I.P Trade House · Print &amp; Design Studio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                aria-label="Close login modal"
                className="p-1.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-high"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-light-surface-container-low border border-light-outline-variant/50">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-lg font-label text-label-md transition-colors ${
                    authMode === 'login'
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {language === 'bn' ? 'লগইন (Login)' : 'Login'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`py-2 rounded-lg font-label text-label-md transition-colors ${
                    authMode === 'register'
                      ? 'bg-light-primary text-light-on-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {language === 'bn' ? 'রেজিস্ট্রেশন (Register)' : 'Register'}
                </button>
              </div>

              <form onSubmit={(e) => void handleEmailAuthSubmit(e)} className="flex flex-col gap-3">
                {authMode === 'register' && (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      {language === 'bn' ? 'আপনার নাম' : 'Full Name'}
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder={language === 'bn' ? 'যেমন: মো. করিম উদ্দিন' : 'e.g., Md. Karim'}
                      className="rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    {language === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    {language === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                  </span>
                  <div className="relative flex items-center">
                    <input
                      type={showAuthPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder={
                        authMode === 'register'
                          ? language === 'bn'
                            ? 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড'
                            : 'Minimum 6 characters'
                          : language === 'bn'
                          ? 'আপনার পাসওয়ার্ড লিখুন'
                          : 'Enter your password'
                      }
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface pl-3.5 pr-11 py-2.5 text-body-md focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((prev) => !prev)}
                      aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 p-1 text-light-on-surface-variant hover:text-light-primary rounded"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {showAuthPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </label>

                {authError && (
                  <p role="alert" className="text-body-md text-light-error bg-light-error-container px-3.5 py-2.5 rounded-lg">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 px-4 rounded-xl bg-light-primary text-light-on-primary hover:bg-light-secondary font-label text-label-lg shadow-sm transition-colors disabled:opacity-60"
                >
                  {authBusy
                    ? language === 'bn'
                      ? 'অপেক্ষা করুন...'
                      : 'Please wait...'
                    : authMode === 'login'
                    ? language === 'bn'
                      ? 'ইমেইল দিয়ে লগইন করুন'
                      : 'Login with Email'
                    : language === 'bn'
                    ? 'রেজিস্ট্রেশন সম্পন্ন করুন'
                    : 'Create Account'}
                </button>
              </form>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-light-outline-variant/60" />
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {language === 'bn' ? 'অথবা' : 'OR'}
                </span>
                <div className="flex-1 h-px bg-light-outline-variant/60" />
              </div>

              <button
                type="button"
                disabled={authBusy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full py-2.5 px-4 rounded-xl border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low font-label text-label-lg text-light-primary shadow-sm flex items-center justify-center gap-3 transition-colors disabled:opacity-60"
              >
                <GoogleLogoIcon className="w-5 h-5 shrink-0" />
                <span>
                  {language === 'bn'
                    ? 'Google দিয়ে লগইন / সাইন আপ করুন'
                    : 'Continue with Google'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
