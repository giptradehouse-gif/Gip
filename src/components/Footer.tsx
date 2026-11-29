import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export const Footer: React.FC = () => {
  const {
    navigate,
    route,
    settings,
    language,
    setSelectedCategory,
    logChatInteraction,
    logUserInput,
    currentUser,
    isFirebaseAdminConnected,
  } = useStore();

  const [chatOpen, setChatOpen] = useState(false);
  const [chatName, setChatName] = useState('');
  const [chatPhone, setChatPhone] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [chatSaving, setChatSaving] = useState(false);
  const [chatFeedback, setChatFeedback] = useState<string | null>(null);
  const [readyWaUrl, setReadyWaUrl] = useState<string | null>(null);
  const quickWaLinkRef = useRef<HTMLAnchorElement | null>(null);
  const prefilledUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (currentUser?.uid && prefilledUidRef.current !== currentUser.uid) {
      prefilledUidRef.current = currentUser.uid;
      if (currentUser.displayName) {
        setChatName((prev) => prev.trim() || currentUser.displayName || '');
      }
    } else if (!currentUser) {
      prefilledUidRef.current = null;
    }
  }, [currentUser]);

  const handleQuickChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedMsg = chatMessage.trim();
    if (!trimmedMsg) return;

    setChatSaving(true);
    setChatFeedback(null);

    const formattedMsg = [
      chatName.trim() ? `নাম: ${chatName.trim()}` : '',
      chatPhone.trim() ? `ফোন: ${chatPhone.trim()}` : '',
      `বার্তা: ${trimmedMsg}`,
    ]
      .filter(Boolean)
      .join('\n');

    const waUrl = buildGeneralWhatsAppUrl(settings.whatsappNumber, formattedMsg);

    try {
      await Promise.all([
        logChatInteraction({
          type: 'general_chat',
          customerName: chatName.trim() || undefined,
          customerPhone: chatPhone.trim() || undefined,
          customerMessage: trimmedMsg,
          page: route,
        }),
        logUserInput({
          inputType: 'quick_chat',
          value: formattedMsg,
          page: route,
        }),
      ]);
      setReadyWaUrl(waUrl);
      setChatFeedback(
        language === 'bn'
          ? 'আপনার চ্যাট তথ্য সংরক্ষিত হয়েছে — WhatsApp খুলছে...'
          : 'Message saved — opening WhatsApp...'
      );
      setChatMessage('');
      requestAnimationFrame(() => {
        quickWaLinkRef.current?.click();
      });
    } catch (error) {
      setReadyWaUrl(waUrl);
      const errText = error instanceof Error ? error.message : 'Database save failed.';
      setChatFeedback(
        language === 'bn'
          ? `ডেটাবেসে সেভ হয়নি (${errText}), তবে WhatsApp-এ পাঠাতে পারেন।`
          : `Could not save to Firestore (${errText}), you can still open WhatsApp.`
      );
    } finally {
      setChatSaving(false);
    }
  };

  return (
    <>
      <footer className="bg-light-inverse-surface text-light-inverse-on-surface py-12 pb-24 lg:pb-12">
        <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 md:grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-lg">G.I.P Trade House</h3>
            <p className="font-body text-body-md text-light-outline-variant">
              &ldquo;আপনার পরিচয় আপনার ডিজাইনের উপর&rdquo; — Complete commercial, offset, digital printing &amp; graphic design services in Bangladesh.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs items-start">
            <h4 className="font-label text-label-lg mb-1">
              {language === 'bn' ? 'প্রয়োজনীয় লিংক' : 'Quick Links'}
            </h4>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                navigate('products');
              }}
              className="font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface transition-colors"
            >
              All Products
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface transition-colors"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface transition-colors"
            >
              Contact Us
            </button>
            {isFirebaseAdminConnected && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface transition-colors inline-flex items-center gap-1 pt-1"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  admin_panel_settings
                </span>
                <span>Admin Panel</span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h4 className="font-label text-label-lg mb-1">
              {language === 'bn' ? 'জনপ্রিয় সার্ভিস' : 'Popular Services'}
            </h4>
            <button
              type="button"
              onClick={() => navigate('products', { category: 'Visiting Card' })}
              className="text-left font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface"
            >
              Visiting Cards &amp; PVC IDs
            </button>
            <button
              type="button"
              onClick={() => navigate('products', { category: 'Packaging Box' })}
              className="text-left font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface"
            >
              Packaging Boxes &amp; Paper Bags
            </button>
            <button
              type="button"
              onClick={() => navigate('products', { category: 'Banner & Festoon' })}
              className="text-left font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface"
            >
              Banners, Festoons &amp; Brochures
            </button>
            <button
              type="button"
              onClick={() => navigate('products', { category: 'Custom Graphic Design' })}
              className="text-left font-body text-body-md text-light-outline-variant hover:text-light-inverse-on-surface"
            >
              Custom Graphic Design
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h4 className="font-label text-label-lg mb-1">
              {language === 'bn' ? 'যোগাযোগের তথ্য' : 'Contact Info'}
            </h4>
            <p className="font-body text-body-md text-light-outline-variant tabular-nums">
              WhatsApp / Phone: {settings.whatsappNumber}
            </p>
            <p className="font-body text-body-md text-light-outline-variant">
              {settings.officeAddress}
            </p>
            <p className="font-body text-body-md text-light-outline-variant">{settings.email}</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-gutter-lg mt-8 pt-6 border-t border-light-outline/30 flex flex-wrap items-center justify-between gap-gutter-sm text-label-md text-light-outline-variant">
          <span>© 2026 G.I.P Trade House. All rights reserved.</span>
          <span>Graphics Design · Digital Printing · Offset Printing</span>
        </div>
      </footer>

      {/* Sticky Mobile Bottom Navigation (matches Homepage__Mobile_.html) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface border-t border-light-outline-variant/60 px-gutter-md py-2 grid grid-cols-4 gap-1 text-center shadow-lg"
      >
        <button
          type="button"
          onClick={() => navigate('home')}
          className={`flex flex-col items-center font-label text-label-md ${
            route === 'home' ? 'text-light-secondary' : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            home
          </span>
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('All');
            navigate('products');
          }}
          className={`flex flex-col items-center font-label text-label-md ${
            route === 'products' || route === 'product-details'
              ? 'text-light-secondary'
              : 'text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            grid_view
          </span>
          <span>Products</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (route === 'home') {
              document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
            } else {
              navigate('products');
            }
          }}
          className="flex flex-col items-center text-light-on-surface-variant font-label text-label-md"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            category
          </span>
          <span>Categories</span>
        </button>
        <a
          href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void logChatInteraction({
              type: 'general_chat',
              customerMessage: 'Clicked mobile bottom bar WhatsApp chat',
              page: route,
            }).catch((err) => console.error(err));
          }}
          className="flex flex-col items-center text-whatsapp font-label text-label-md"
        >
          <WhatsAppIcon className="w-5 h-5 mb-0.5" />
          <span>WhatsApp</span>
        </a>
      </nav>

      {/* Direct WhatsApp Quick Chat Drawer (saves user chat message to Firestore & opens WhatsApp) */}
      {chatOpen && (
        <div
          role="dialog"
          aria-label="Direct WhatsApp Message Box"
          className="fixed bottom-36 right-4 lg:bottom-24 lg:right-6 z-50 w-[min(92vw,360px)] bg-light-surface-container-lowest rounded-xl shadow-2xl border border-light-outline-variant/70 overflow-hidden"
        >
          <div className="bg-light-primary text-light-on-primary px-4 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <WhatsAppIcon className="w-5 h-5 text-on-whatsapp shrink-0" />
              <div className="min-w-0">
                <p className="font-headline text-title-md leading-tight truncate">
                  G.I.P Trade House Desk
                </p>
                <p className="font-mono text-label-md text-light-primary-container tabular-nums">
                  WhatsApp: {settings.whatsappNumber}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              aria-label="Close WhatsApp message box"
              className="p-1 rounded hover:bg-light-on-primary/15"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          </div>

          <form onSubmit={handleQuickChatSubmit} className="p-4 flex flex-col gap-3">
            <p className="font-body text-body-md text-light-on-surface-variant">
              {language === 'bn'
                ? 'আপনার প্রিন্টিং অর্ডার বা প্রশ্ন লিখুন — সরাসরি WhatsApp-এ পাঠানো হবে।'
                : 'Write your printing inquiry — saved and sent straight to our WhatsApp desk.'}
            </p>
            <input
              type="text"
              value={chatName}
              onChange={(e) => setChatName(e.target.value)}
              maxLength={120}
              placeholder={language === 'bn' ? 'আপনার নাম (ঐচ্ছিক)' : 'Your name (optional)'}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md focus:border-accent outline-none"
            />
            <input
              type="tel"
              value={chatPhone}
              onChange={(e) => setChatPhone(e.target.value)}
              maxLength={30}
              placeholder={language === 'bn' ? 'মোবাইল নম্বর (ঐচ্ছিক)' : 'Phone number (optional)'}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md focus:border-accent outline-none"
            />
            <textarea
              rows={3}
              required
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              maxLength={2000}
              placeholder={
                language === 'bn'
                  ? 'যেমন: ৫০০ পিস ভিজিটিং কার্ডের দাম কত?'
                  : 'e.g., Price for 500 pcs matte visiting cards?'
              }
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md focus:border-accent outline-none"
            />
            {chatFeedback && (
              <p className="font-label text-label-md text-whatsapp bg-light-secondary-container/70 px-3 py-1.5 rounded">
                {chatFeedback}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={chatSaving}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 disabled:opacity-60"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>{chatSaving ? 'Saving...' : language === 'bn' ? 'পাঠান (WhatsApp)' : 'Send to WhatsApp'}</span>
              </button>
              <a
                ref={quickWaLinkRef}
                href={readyWaUrl ?? buildGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (!readyWaUrl) {
                    const typed = chatMessage.trim();
                    void logChatInteraction({
                      type: 'general_chat',
                      customerName: chatName.trim() || undefined,
                      customerPhone: chatPhone.trim() || undefined,
                      customerMessage: typed || 'Opened direct WhatsApp chat from drawer',
                      page: route,
                    }).catch((err) => console.error(err));
                    if (typed) {
                      void logUserInput({
                        inputType: 'quick_chat',
                        value: typed,
                        page: route,
                      }).catch((err) => console.error(err));
                    }
                  }
                }}
                className="px-3 py-2.5 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:border-accent whitespace-nowrap"
              >
                Direct
              </a>
            </div>
          </form>
        </div>
      )}

      {/* Floating WhatsApp Button for Public Storefront */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        aria-label={`Order or chat on WhatsApp ${settings.whatsappNumber}`}
        title={`WhatsApp Order: ${settings.whatsappNumber}`}
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-whatsapp text-on-whatsapp shadow-lg hover:scale-105 transition-transform duration-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp"
      >
        <WhatsAppIcon className="w-6 h-6 shrink-0" />
        <span className="hidden sm:inline font-label text-label-lg tabular-nums">
          {settings.whatsappNumber}
        </span>
      </button>
    </>
  );
};
