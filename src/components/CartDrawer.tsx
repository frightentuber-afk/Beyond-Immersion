import type { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  db,
  getGmailAccessToken,
  handleFirestoreError,
  OperationType,
  sendGmailMessage,
} from '../firebase';
import {
  buildOrderEmailContent,
  buildOrderMailtoHref,
  calculateCartSummary,
  STORE_ORDER_EMAIL,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormInput,
  type OrderEmailContent,
} from '../utils/store';
import { GoogleSignInButton } from './GoogleSignInButton';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  user: User | null;
  authBusy: boolean;
  hasGmailToken: boolean;
  onSignIn: () => Promise<void> | void;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

interface PendingOrderSnapshot {
  orderCode: string;
  customer: CheckoutFormInput;
  emailContent: OrderEmailContent;
  mailtoHref: string;
  total: number;
  country: 'USA' | 'International';
  paymentMethod: CheckoutFormInput['paymentMethod'];
  itemCount: number;
}

const INITIAL_FORM: CheckoutFormInput = {
  fullName: '',
  email: '',
  country: 'USA',
  address: '',
  postalCode: '',
  paymentMethod: 'Card',
};

export function CartDrawer({
  open,
  items,
  user,
  authBusy,
  hasGmailToken,
  onSignIn,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'email_confirm' | 'confirmed'>('bag');
  const [form, setForm] = useState<CheckoutFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PendingOrderSnapshot | null>(null);
  const [sentMethod, setSentMethod] = useState<'gmail' | 'mailto'>('gmail');

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.displayName || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const summary = calculateCartSummary(items, form.country);
  const bulkBlocked = summary.hasBulk && !user;
  const gmailReady = Boolean(user && (hasGmailToken || getGmailAccessToken()));

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (bulkBlocked) return;

    const validation = validateCheckoutForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setEmailError(null);
    const refCode = `BI-${Math.floor(1000 + Math.random() * 9000)}`;

    if (summary.hasBulk && user) {
      setSubmitting(true);
      const orderId = `order-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const itemsSummary = items
        .map((i) => `${i.quantity}x ${i.name} (${i.color}/${i.size})`)
        .join(', ')
        .slice(0, 490);

      try {
        const batch = writeBatch(db);
        const orderRef = doc(db, 'bulkOrders', orderId);
        batch.set(orderRef, {
          orderCode: refCode,
          userId: user.uid,
          userEmail: user.email || form.email.trim(),
          customerName: form.fullName.trim().slice(0, 120),
          country: form.country,
          address: form.address.trim().slice(0, 240),
          postalCode: form.postalCode.trim().slice(0, 24),
          paymentMethod: form.paymentMethod,
          itemCount: summary.itemCount,
          itemsSummary,
          subtotal: summary.subtotal,
          shipping: summary.shipping,
          total: summary.total,
          status: 'confirmed',
          createdAt: serverTimestamp(),
        });

        items.forEach((item, index) => {
          const itemRef = doc(db, 'bulkOrders', orderId, 'items', `item-${index + 1}`);
          batch.set(itemRef, {
            userId: user.uid,
            productId: item.productId,
            name: item.name.slice(0, 120),
            gsm: item.gsm,
            color: item.color.slice(0, 60),
            size: item.size,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          });
        });

        await batch.commit();
      } catch (error) {
        setSubmitting(false);
        setSubmitError('Unable to save bulk order right now. Please try again.');
        handleFirestoreError(error, OperationType.WRITE, `bulkOrders/${orderId}`);
      }
      setSubmitting(false);
    }

    const emailContent = buildOrderEmailContent({
      orderCode: refCode,
      customer: form,
      items,
      summary,
      senderEmail: user?.email || form.email,
    });
    const mailtoHref = buildOrderMailtoHref(emailContent);

    setPendingOrder({
      orderCode: refCode,
      customer: { ...form },
      emailContent,
      mailtoHref,
      total: summary.total,
      country: form.country,
      paymentMethod: form.paymentMethod,
      itemCount: summary.itemCount,
    });
    setStep('email_confirm');
  };

  const handleConfirmSendViaGmail = async () => {
    if (!pendingOrder) return;
    setSendingEmail(true);
    setEmailError(null);
    try {
      await sendGmailMessage({
        to: pendingOrder.emailContent.to,
        replyTo: pendingOrder.emailContent.from,
        subject: pendingOrder.emailContent.subject,
        body: pendingOrder.emailContent.body,
      });
      setSentMethod('gmail');
      setStep('confirmed');
      onClearCart();
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message === 'GMAIL_TOKEN_MISSING' || message === 'GMAIL_TOKEN_EXPIRED') {
        setEmailError(
          'Your Gmail send permission expired or has not been authorized yet. Sign in with Google below or use Open Email App.'
        );
      } else {
        setEmailError(
          'Could not send via Gmail API right now. Please retry or use Open Email App below.'
        );
      }
    } finally {
      setSendingEmail(false);
    }
  };

  const handleMailtoSend = () => {
    if (!pendingOrder) return;
    setSentMethod('mailto');
    setStep('confirmed');
    onClearCart();
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
      setPendingOrder(null);
      setForm(INITIAL_FORM);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[3px]"
      onClick={handleClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#C8CCD4]/15 bg-[#121215] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#C8CCD4]/15 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#FF1E2D]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#F2F4F8]">
              {step === 'bag' && `Shopping Bag (${summary.itemCount})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'email_confirm' && 'Confirm Order Email'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#B4BAC4] hover:bg-[#1E1E24] hover:text-[#F2F4F8] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'confirmed' && pendingOrder ? (
            <div className="py-6 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-[#FF1E2D]"
                aria-hidden="true"
              />
              <h3 className="mt-4 font-display text-2xl font-bold text-[#F2F4F8]">
                Order {pendingOrder.orderCode} Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B4BAC4]">
                {sentMethod === 'gmail' ? (
                  <>
                    Order confirmation email sent directly from{' '}
                    <span className="font-medium text-[#F2F4F8]">
                      {pendingOrder.emailContent.from}
                    </span>{' '}
                    to{' '}
                    <span className="font-medium text-[#F2F4F8]">
                      {STORE_ORDER_EMAIL}
                    </span>
                    .
                  </>
                ) : (
                  <>
                    Your email draft from{' '}
                    <span className="font-medium text-[#F2F4F8]">
                      {pendingOrder.emailContent.from}
                    </span>{' '}
                    to{' '}
                    <span className="font-medium text-[#F2F4F8]">
                      {STORE_ORDER_EMAIL}
                    </span>{' '}
                    was opened in your email app.
                  </>
                )}
              </p>

              <div className="mt-6 rounded-sm border border-[#C8CCD4]/15 bg-[#18181D] p-4 text-left text-xs text-[#B4BAC4]">
                <div className="flex justify-between py-1">
                  <span>Email Recipient</span>
                  <span className="font-medium text-[#F2F4F8]">{STORE_ORDER_EMAIL}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Destination</span>
                  <span className="font-medium text-[#F2F4F8]">{pendingOrder.country}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Payment</span>
                  <span className="font-medium text-[#F2F4F8]">{pendingOrder.paymentMethod}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-[#C8CCD4]/15 pt-2 font-mono text-sm font-semibold text-[#F2F4F8]">
                  <span>Order Total</span>
                  <span className="tabular-nums text-[#FF1E2D]">
                    ${pendingOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {sentMethod === 'mailto' && (
                <a
                  href={pendingOrder.mailtoHref}
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-sm border border-[#C8CCD4]/25 bg-[#18181D] px-4 py-2.5 text-xs font-semibold text-[#F2F4F8] hover:border-[#FF1E2D]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Email Draft Again</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="mt-6 w-full min-h-11 rounded-sm bg-[#FF1E2D] px-5 py-3 text-sm font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : step === 'email_confirm' && pendingOrder ? (
            <div className="space-y-4">
              <div className="rounded-sm border border-[#FF1E2D]/35 bg-[#18181D] p-4">
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1E2D]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-[#F2F4F8]">
                      Send Order Email to Beyond Immersion?
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#B4BAC4]">
                      Review your order message ({pendingOrder.itemCount} unit
                      {pendingOrder.itemCount === 1 ? '' : 's'}) below before sending from your email address to{' '}
                      <span className="font-semibold text-[#F2F4F8]">{STORE_ORDER_EMAIL}</span>.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#16161A] p-4 text-xs">
                <div className="space-y-1.5 border-b border-[#C8CCD4]/12 pb-3 text-[#B4BAC4]">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#9BA3B0]">To:</span>
                    <span className="font-mono text-[#F2F4F8]">{pendingOrder.emailContent.to}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#9BA3B0]">From:</span>
                    <span className="font-mono text-[#F2F4F8]">{pendingOrder.emailContent.from}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#9BA3B0]">Subject:</span>
                    <span className="text-right font-medium text-[#F2F4F8]">
                      {pendingOrder.emailContent.subject}
                    </span>
                  </div>
                </div>

                <pre className="mt-3 max-h-52 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#D0D5DD]">
                  {pendingOrder.emailContent.body}
                </pre>
              </div>

              {emailError && (
                <p className="rounded-sm border border-[#FF4D58]/40 bg-[#FF1E2D]/10 p-3 text-xs text-[#FF4D58]">
                  {emailError}
                </p>
              )}

              <div className="space-y-3 pt-1">
                {gmailReady ? (
                  <button
                    type="button"
                    disabled={sendingEmail}
                    onClick={() => void handleConfirmSendViaGmail()}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#FF1E2D] px-5 py-3 text-sm font-bold text-[#09090B] hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {sendingEmail
                        ? 'Sending via Gmail...'
                        : `Confirm & Send via Gmail`}
                    </span>
                  </button>
                ) : (
                  <div className="space-y-2 rounded-sm border border-[#C8CCD4]/15 bg-[#18181D] p-3">
                    <p className="text-xs text-[#B4BAC4]">
                      Connect your Google account to send directly from Gmail, or use your default email app below.
                    </p>
                    <GoogleSignInButton
                      label={authBusy ? 'Connecting Google...' : 'Sign in with Google to Send via Gmail'}
                      disabled={authBusy}
                      onClick={() => void onSignIn()}
                      className="w-full"
                    />
                  </div>
                )}

                <a
                  href={pendingOrder.mailtoHref}
                  onClick={handleMailtoSend}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-[#C8CCD4]/30 bg-[#1B1B20] px-5 py-3 text-sm font-semibold text-[#F2F4F8] transition-colors hover:border-[#FF1E2D] hover:text-[#FF1E2D]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Open Email App (mailto:)</span>
                </a>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-sm border border-[#C8CCD4]/15 px-4 py-2 text-xs font-medium text-[#B4BAC4] hover:text-[#F2F4F8] cursor-pointer"
                >
                  Cancel / Edit Checkout Details
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag
                className="h-10 w-10 stroke-[1.25] text-[#7E8592]"
                aria-hidden="true"
              />
              <p className="mt-4 font-display text-lg font-semibold text-[#F2F4F8]">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#B4BAC4]">
                Pick a retail anime hoodie or sweatshirt ($50 free shipping) or sign in to add wholesale bulk garments.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 min-h-10 rounded-sm bg-[#FF1E2D] px-6 py-2.5 text-xs font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          ) : step === 'bag' ? (
            <ul className="divide-y divide-[#C8CCD4]/12">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 shrink-0 rounded-sm border border-[#C8CCD4]/15 bg-[#18181D] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-[#F2F4F8]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#9BA3B0]">
                          {item.kind === 'retail' ? 'Retail · Free Ship' : `Bulk · ${item.gsm} GSM`} · {item.color} · {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#9BA3B0] hover:text-[#FF1E2D] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-sm border border-[#C8CCD4]/20 bg-[#18181D]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#F2F4F8] hover:bg-[#232329] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-medium tabular-nums text-[#F2F4F8]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#F2F4F8] hover:bg-[#232329] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#F2F4F8]">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : bulkBlocked ? (
            <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#18181D] p-6 text-center">
              <Lock className="mx-auto h-8 w-8 text-[#FF1E2D]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#F2F4F8]">
                Wholesale Login Required
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#B4BAC4]">
                Your bag includes bulk items. Please sign in with Google to complete a bulk wholesale checkout.
              </p>
              <div className="mt-5 flex justify-center">
                <GoogleSignInButton
                  label={authBusy ? 'Signing in...' : 'Sign in with Google'}
                  disabled={authBusy}
                  onClick={() => void onSignIn()}
                  className="w-full"
                />
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
              {submitError && (
                <p className="rounded-sm border border-[#FF4D58]/40 bg-[#FF1E2D]/10 p-3 text-xs text-[#FF4D58]">
                  {submitError}
                </p>
              )}
              <div>
                <label htmlFor="checkout-name" className="block text-xs font-semibold text-[#F2F4F8]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Alex Mercer"
                  className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#FF4D58]">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-xs font-semibold text-[#F2F4F8]">
                  Your Email Address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@domain.com"
                  className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#9BA3B0]">
                  Checkout sends your order request email from this address to {STORE_ORDER_EMAIL}.
                </p>
                {errors.email && (
                  <p className="mt-1 text-xs text-[#FF4D58]">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-country" className="block text-xs font-semibold text-[#F2F4F8]">
                  Shipping Region
                </label>
                <select
                  id="checkout-country"
                  value={form.country}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      country: e.target.value as 'USA' | 'International',
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                >
                  <option value="USA">United States (Free Shipping)</option>
                  <option value="International">
                    {summary.hasBulk
                      ? 'Worldwide Dispatch ($18 Bulk Carrier Rate)'
                      : 'Worldwide Dispatch (Free Retail Shipping)'}
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-xs font-semibold text-[#F2F4F8]">
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="742 Evergreen Terrace, Apt 4B"
                  className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#FF4D58]">{errors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="checkout-zip" className="block text-xs font-semibold text-[#F2F4F8]">
                    Postal / ZIP Code
                  </label>
                  <input
                    id="checkout-zip"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    placeholder="10001"
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] placeholder:text-[#7E8592] focus:border-[#FF1E2D] focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-[#FF4D58]">{errors.postalCode}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-payment" className="block text-xs font-semibold text-[#F2F4F8]">
                    Payment Method
                  </label>
                  <select
                    id="checkout-payment"
                    value={form.paymentMethod}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paymentMethod: e.target.value as CheckoutFormInput['paymentMethod'],
                      })
                    }
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#C8CCD4]/20 bg-[#18181D] px-3 text-sm text-[#F2F4F8] focus:border-[#FF1E2D] focus:outline-none"
                  >
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Bank Transfer">Wholesale Wire / Bank</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                  </select>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Totals & Actions */}
        {items.length > 0 && (step === 'bag' || step === 'checkout') && (
          <div className="border-t border-[#C8CCD4]/15 bg-[#16161B] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#B4BAC4]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${summary.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#B4BAC4]">
                <span>Shipping ({form.country})</span>
                <span className="font-mono tabular-nums">
                  {summary.shipping === 0 ? 'Free' : `$${summary.shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#C8CCD4]/15 pt-2.5 font-semibold text-[#F2F4F8]">
                <span>Total</span>
                <span className="font-mono text-base tabular-nums text-[#FF1E2D]">
                  ${summary.total.toFixed(2)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="mt-4 w-full min-h-11 rounded-sm bg-[#FF1E2D] px-5 py-3 text-sm font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : !bulkBlocked ? (
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="min-h-11 rounded-sm border border-[#C8CCD4]/25 px-4 py-3 text-xs font-semibold text-[#F2F4F8] hover:bg-[#1E1E24] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="min-h-11 flex-1 rounded-sm bg-[#FF1E2D] px-5 py-3 text-sm font-bold text-[#09090B] hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Preparing Order...'
                    : `Continue to Order Email · $${summary.total.toFixed(2)}`}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="mt-4 w-full min-h-11 rounded-sm border border-[#C8CCD4]/25 px-4 py-3 text-xs font-semibold text-[#F2F4F8] hover:bg-[#1E1E24] cursor-pointer"
              >
                Back to Bag
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
