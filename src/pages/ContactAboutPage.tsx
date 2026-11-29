import React, { useEffect, useRef, useState } from 'react';
import { WhatsAppIcon } from '../components/WhatsAppIcon';
import { useStore } from '../context/StoreContext';
import {
  buildCustomQuoteWhatsAppUrl,
  buildGeneralWhatsAppUrl,
} from '../utils/whatsapp';

interface ContactAboutPageProps {
  mode: 'about' | 'contact';
}

export const ContactAboutPage: React.FC<ContactAboutPageProps> = ({ mode }) => {
  const { settings, categories, navigate, submitQuoteRequest, logChatInteraction, currentUser } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(categories[0]?.name ?? 'Visiting Card');
  const [notes, setNotes] = useState('');
  const [submittedQuoteUrl, setSubmittedQuoteUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const waAnchorRef = useRef<HTMLAnchorElement | null>(null);
  const prefilledUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (currentUser?.uid && prefilledUidRef.current !== currentUser.uid) {
      prefilledUidRef.current = currentUser.uid;
      if (currentUser.displayName) {
        setName((prev) => prev.trim() || currentUser.displayName || '');
      }
    } else if (!currentUser) {
      prefilledUidRef.current = null;
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSavedNotice(false);

    const url = buildCustomQuoteWhatsAppUrl(settings.whatsappNumber, {
      name,
      customerPhone: phone,
      category,
      notes,
    });

    try {
      await submitQuoteRequest({
        customerName: name,
        phone,
        category,
        notes,
      });
      setSavedNotice(true);
      setSubmittedQuoteUrl(url);
      requestAnimationFrame(() => {
        waAnchorRef.current?.click();
      });
    } catch {
      setSubmitError('Could not save quote to cloud database. You can still send via WhatsApp below.');
      setSubmittedQuoteUrl(url);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-light-surface-container-low py-12">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg flex flex-col gap-gutter-xl">
        {/* Header Intro */}
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="max-w-2xl">
            <p className="font-label text-label-md text-light-secondary mb-1">
              G.I.P Trade House · Bangladesh
            </p>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-primary">
              {mode === 'about'
                ? 'About G.I.P Trade House & Print Studio'
                : 'Contact & Print Studio Desk'}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant mt-2 text-pretty">
              &ldquo;আপনার পরিচয় আপনার ডিজাইনের উপর&rdquo; — Reach out for custom offset quotes, corporate branding packages, or urgent digital printing in Dhaka and across Bangladesh.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('products')}
              className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-md text-light-primary hover:border-accent"
            >
              Browse All Products
            </button>
          </div>
        </div>

        {/* About Studio Overview (shown prominently in About mode, and available as context) */}
        {mode === 'about' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant/50 shadow-sm">
              <span className="material-symbols-outlined text-accent text-3xl mb-3" aria-hidden="true">
                precision_manufacturing
              </span>
              <h2 className="font-headline text-title-lg text-light-primary mb-2">
                Offset &amp; Digital Press Hub
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Located in Dhaka&apos;s commercial printing district, our press floor runs calibrated 4-color offset machines alongside high-speed digital and eco-solvent wide-format printers.
              </p>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant/50 shadow-sm">
              <span className="material-symbols-outlined text-light-secondary text-3xl mb-3" aria-hidden="true">
                design_services
              </span>
              <h2 className="font-headline text-title-lg text-light-primary mb-2">
                In-House Graphic Design
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Every print run includes pre-press file verification, bleed checks, and optional custom logo, packaging dieline, or social media creative support.
              </p>
            </div>
            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant/50 shadow-sm">
              <span className="material-symbols-outlined text-whatsapp text-3xl mb-3" aria-hidden="true">
                local_shipping
              </span>
              <h2 className="font-headline text-title-lg text-light-primary mb-2">
                Nationwide Delivery (64 Districts)
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Same-day &amp; 24–48 hour dispatch inside Dhaka Metro, with moisture-sealed packaging and courier delivery across all 64 districts of Bangladesh.
              </p>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Contact Cards */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <div className="bg-light-primary text-light-on-primary rounded-lg p-gutter-lg shadow-md flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <WhatsAppIcon className="w-6 h-6 text-on-whatsapp shrink-0" />
                <h2 className="font-headline text-headline-md">Instant WhatsApp Order Desk</h2>
              </div>
              <p className="font-body text-body-md text-light-primary-container">
                Send your artwork, size, or quantity requirements directly to our print production team.
              </p>
              <p className="font-mono text-headline-md tabular-nums">
                {settings.whatsappNumber}
              </p>
              <a
                href={buildGeneralWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  void logChatInteraction({
                    type: 'general_chat',
                    customerMessage: 'Clicked Start WhatsApp Chat on Contact page',
                    page: mode,
                  }).catch((err) => console.error(err));
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-5 py-3 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Start WhatsApp Chat</span>
              </a>
            </div>

            <div className="bg-light-surface-container-lowest rounded-lg p-gutter-lg shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-md">
                <span className="material-symbols-outlined text-light-secondary mt-0.5" aria-hidden="true">
                  location_on
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-primary">
                    Press &amp; Office Address
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {settings.officeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-md">
                <span className="material-symbols-outlined text-light-secondary mt-0.5" aria-hidden="true">
                  schedule
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-primary">Business Hours</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {settings.businessHours} (Friday Closed)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-gutter-md">
                <span className="material-symbols-outlined text-light-secondary mt-0.5" aria-hidden="true">
                  mail
                </span>
                <div>
                  <h3 className="font-title text-title-md text-light-primary">Email</h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {settings.email}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Custom Quote Form (Builds live WhatsApp quote link) */}
          <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-lg p-gutter-lg lg:p-gutter-xl shadow-sm border border-light-outline-variant/50">
            <h2 className="font-headline text-headline-md text-light-primary mb-2">
              Request a Custom Printing Quote
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mb-6">
              Fill in your project details and send directly to our WhatsApp desk for a fast estimate.
            </p>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">Your Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Mahbub Alam"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface">
                  Phone / WhatsApp
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Printing Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-label text-label-lg text-light-on-surface">
                  Quantity, Size &amp; Notes
                </span>
                <textarea
                  rows={4}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., 1000 pcs 350gsm matte visiting card with spot UV..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 text-body-md focus:border-accent focus-visible:ring-2 focus-visible:ring-accent outline-none"
                />
              </label>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-6 py-3.5 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg hover:opacity-90 shadow-sm transition-opacity disabled:opacity-60"
                >
                  <WhatsAppIcon className="w-5 h-5 shrink-0" />
                  <span>
                    {isSubmitting
                      ? 'Saving Quote & Opening WhatsApp...'
                      : `Send Quote Request to WhatsApp (${settings.whatsappNumber})`}
                  </span>
                </button>
              </div>
            </form>

            {submitError && (
              <p role="alert" className="mt-4 text-body-md text-light-error bg-light-error-container px-4 py-2.5 rounded">
                {submitError}
              </p>
            )}

            {submittedQuoteUrl && (
              <div className="mt-6 p-gutter-md rounded-lg bg-light-secondary-container border border-accent/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
                <div>
                  <p className="font-title text-title-md text-light-primary">
                    {savedNotice ? `Quote Saved & Ready for ${name}` : `Quote Ready for ${name}`}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Your Bangla quotation summary ({category}) is saved to our database and formatted for WhatsApp {settings.whatsappNumber}.
                  </p>
                </div>
                <a
                  ref={waAnchorRef}
                  href={submittedQuoteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-whatsapp text-on-whatsapp font-label text-label-lg shrink-0 hover:opacity-90"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Open WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
