import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Lock, LogIn } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { GSM_DESCRIPTIONS, type GsmWeight } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { validateCustomQuoteForm, type CustomQuoteInput } from '../utils/store';

interface CustomManufacturingSectionProps {
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
}

const INITIAL_QUOTE: CustomQuoteInput = {
  name: '',
  email: '',
  productType: 'Heavyweight Hoodies',
  gsm: 350,
  quantity: '50',
  notes: '',
};

export function CustomManufacturingSection({
  user,
  authBusy,
  onSignIn,
}: CustomManufacturingSectionProps) {
  const [form, setForm] = useState<CustomQuoteInput>(INITIAL_QUOTE);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.displayName || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const validation = validateCustomQuoteForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const quoteCode = `Q-${Math.floor(1000 + Math.random() * 9000)}`;
    const quoteId = `quote-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    try {
      await setDoc(doc(db, 'bulkQuotes', quoteId), {
        quoteCode,
        userId: user.uid,
        name: form.name.trim().slice(0, 120),
        email: form.email.trim().slice(0, 160),
        productType: form.productType.slice(0, 80),
        gsm: form.gsm,
        quantity: Math.floor(Number(form.quantity)),
        notes: form.notes.trim().slice(0, 1000),
        status: 'submitted',
        createdAt: serverTimestamp(),
      });
      setSubmittedRef(quoteCode);
    } catch (error) {
      setSubmitting(false);
      handleFirestoreError(error, OperationType.CREATE, `bulkQuotes/${quoteId}`);
    }
    setSubmitting(false);
  };

  return (
    <section
      id="manufacturing"
      aria-labelledby="manufacturing-heading"
      className="min-h-[75vh] bg-[#111114]"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-6 py-16 sm:py-20 lg:grid-cols-12 lg:px-10 lg:py-24">
        {/* Left Story & GSM Engineering Specs */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
            Factory Direct · Karachi, Pakistan
          </p>
          <h1
            id="manufacturing-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F4F8] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Custom Manufacturing & Private Label Apparel
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#B4BAC4]">
            Associated with Immersive Threads, Beyond Immersion supplies wholesale blank garments and high-volume custom production. Choose your GSM density, dye colors, screen printing, embroidery, and woven labels.
          </p>

          <dl className="mt-10 divide-y divide-[#C8CCD4]/15 border-y border-[#C8CCD4]/15">
            {([280, 350, 400] as GsmWeight[]).map((gsm) => (
              <div key={gsm} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
                <dt className="font-mono text-sm font-semibold tabular-nums text-[#F2F4F8]">
                  {GSM_DESCRIPTIONS[gsm].title}
                </dt>
                <dd className="text-sm text-[#B4BAC4] sm:col-span-2">
                  {GSM_DESCRIPTIONS[gsm].summary}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right Custom Quote Form (Login Required) */}
        <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#17171B] p-6 sm:p-8 lg:col-span-6">
          {!user ? (
            <div className="flex h-full flex-col justify-center py-8">
              <Lock className="h-9 w-9 text-[#FF1E2D]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[#F2F4F8]">
                Wholesale Login Required
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B4BAC4]">
                Sign in with your Google account to submit private-label manufacturing requests, lock custom GSM pricing, and track your production quotes.
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="mt-6 inline-flex min-h-11 self-start items-center gap-2 rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : submittedRef ? (
            <div className="flex h-full flex-col justify-center py-6">
              <CheckCircle2 className="h-10 w-10 text-[#FF1E2D]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[#F2F4F8]">
                Quote Request {submittedRef} Received
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC4]">
                Our Karachi production team will respond to {form.email} within 24 hours with unit pricing for {form.quantity} units of {form.productType} ({form.gsm} GSM).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmittedRef(null);
                  setForm({
                    ...INITIAL_QUOTE,
                    name: user.displayName || '',
                    email: user.email || '',
                  });
                }}
                className="mt-6 self-start rounded-sm border border-[#C8CCD4]/25 px-5 py-2.5 text-xs font-semibold text-[#F2F4F8] hover:border-[#FF1E2D] hover:text-[#FF1E2D] cursor-pointer"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F2F4F8]">
                  Request a Custom Quote
                </h2>
                <p className="mt-1 text-xs text-[#9BA3B0]">
                  Signed in as {user.email} · Minimum 10 units for private label or custom embroidery.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="quote-name" className="block text-xs font-semibold text-[#F2F4F8]">
                    Name or Brand
                  </label>
                  <input
                    id="quote-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Studio North"
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#FF4D58]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="quote-email" className="block text-xs font-semibold text-[#F2F4F8]">
                    Work Email
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="orders@studionorth.com"
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#FF4D58]">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-1">
                  <label htmlFor="quote-product" className="block text-xs font-semibold text-[#F2F4F8]">
                    Garment Type
                  </label>
                  <select
                    id="quote-product"
                    value={form.productType}
                    onChange={(e) => setForm({ ...form, productType: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] px-2.5 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                  >
                    <option value="Heavyweight Hoodies">Heavyweight Hoodies</option>
                    <option value="Sweatshirts & Sets">Sweatshirts & Sets</option>
                    <option value="Tees & Polos">Tees & Polos</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="quote-gsm" className="block text-xs font-semibold text-[#F2F4F8]">
                    Fabric Weight
                  </label>
                  <select
                    id="quote-gsm"
                    value={form.gsm}
                    onChange={(e) => setForm({ ...form, gsm: Number(e.target.value) as GsmWeight })}
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] px-2.5 font-mono text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                  >
                    <option value={280}>280 GSM</option>
                    <option value={350}>350 GSM</option>
                    <option value={400}>400 GSM</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="quote-qty" className="block text-xs font-semibold text-[#F2F4F8]">
                    Quantity (Min 10)
                  </label>
                  <input
                    id="quote-qty"
                    type="number"
                    min={10}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] px-3 font-mono text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                  />
                  {errors.quantity && (
                    <p className="mt-1 text-xs text-[#FF4D58]">{errors.quantity}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="quote-notes" className="block text-xs font-semibold text-[#F2F4F8]">
                  Sizing, Colorways & Branding Notes
                </label>
                <textarea
                  id="quote-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional details on screen printing, puff print, woven neck tags, or custom Pantone colors..."
                  className="mt-1.5 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#0E0E11] p-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Submitting Quote...' : 'Get Custom Manufacturing Quote'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
