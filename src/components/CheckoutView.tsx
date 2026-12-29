import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import type { CartItem, CheckoutFormData, Order, PaymentMethod, UserProfile } from '../types';
import { calculateCartTotals, formatCurrency } from '../utils/pricing';
import { BookCoverThumb } from './BookCover';

interface CheckoutViewProps {
  items: CartItem[];
  profile: UserProfile | null;
  isSignedIn: boolean;
  onRequestSignIn: () => void;
  onBackToCatalog: () => void;
  onPlaceOrder: (form: CheckoutFormData) => Promise<Order>;
  onViewOrder: (orderId: string) => void;
}

export function CheckoutView({
  items,
  profile,
  isSignedIn,
  onRequestSignIn,
  onBackToCatalog,
  onPlaceOrder,
  onViewOrder,
}: CheckoutViewProps) {
  const [form, setForm] = useState<CheckoutFormData>({
    recipientName: '',
    phone: '',
    addressLine: '',
    city: '',
    postalCode: '',
    country: '',
    deliveryNotes: '',
    paymentMethod: 'CASH_ON_DELIVERY',
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      recipientName: prev.recipientName || profile.fullName || '',
      phone: prev.phone || profile.phone || '',
      addressLine: prev.addressLine || profile.addressLine || '',
      city: prev.city || profile.city || '',
      postalCode: prev.postalCode || profile.postalCode || '',
      country: prev.country || profile.country || '',
    }));
  }, [profile]);

  const totals = calculateCartTotals(items);

  if (confirmedOrder) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-16 lg:py-24">
        <div className="border border-[#E0D6C5] bg-[#F3EDE0]/60 p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#1B3B2B]">
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
            <p className="text-xs font-medium tracking-[0.14em] uppercase">Order Confirmed</p>
          </div>
          <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1B3B2B]">
            Thank you, {confirmedOrder.recipientName}.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5C493D]">
            Your order <span className="font-mono font-medium text-[#2A1F18]">{confirmedOrder.orderNumber}</span>{' '}
            has been placed and is queued for careful wrapping.
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-[#D8CCB6] py-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#6C574A]">Tracking Reference</dt>
              <dd className="mt-1 font-mono font-medium text-[#2A1F18]">
                {confirmedOrder.trackingCode}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C574A]">Estimated Delivery</dt>
              <dd className="mt-1 font-medium text-[#2A1F18]">
                {confirmedOrder.estimatedDelivery}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6C574A]">Total Charged</dt>
              <dd className="mt-1 font-semibold tabular-nums text-[#1B3B2B]">
                {formatCurrency(confirmedOrder.totalAmount)}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => onViewOrder(confirmedOrder.id)}
              className="min-h-[44px] cursor-pointer bg-[#1B3B2B] px-6 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
            >
              Track Order Status
            </button>
            <button
              type="button"
              onClick={onBackToCatalog}
              className="min-h-[44px] cursor-pointer border border-[#5C3D2E]/40 px-6 py-2.5 text-sm font-medium text-[#5C3D2E] hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#1B3B2B]">Your cart is empty</h1>
        <p className="mt-3 text-sm text-[#6C574A]">
          Add at least one book to your cart before checking out.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-6 cursor-pointer bg-[#1B3B2B] px-6 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
        >
          Browse Catalog
        </button>
      </section>
    );
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!isSignedIn) {
      onRequestSignIn();
      return;
    }

    if (form.recipientName.trim().length < 2) {
      setError('Please enter the recipient full name.');
      return;
    }
    if (form.phone.trim().length < 5) {
      setError('Please enter a valid contact phone number (at least 5 characters).');
      return;
    }
    if (form.addressLine.trim().length < 3) {
      setError('Please enter a complete street delivery address.');
      return;
    }
    if (form.city.trim().length < 1 || form.postalCode.trim().length < 2 || form.country.trim().length < 2) {
      setError('Please complete your city, postal code, and country.');
      return;
    }

    try {
      setSubmitting(true);
      const order = await onPlaceOrder(form);
      setConfirmedOrder(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not place your order right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#5C493D] hover:text-[#1B3B2B]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Catalog
      </button>

      <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1B3B2B] sm:text-4xl">
        Checkout
      </h1>
      <p className="mt-2 text-sm text-[#6C574A]">
        Confirm your delivery details to complete your BookNest order.
      </p>

      {!isSignedIn && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#D8CCB6] bg-[#F3EDE0] px-5 py-4">
          <div className="flex items-center gap-3 text-sm text-[#2A1F18]">
            <Lock className="h-4 w-4 text-[#1B3B2B]" aria-hidden="true" />
            <span>Sign in to securely save your order history and delivery address.</span>
          </div>
          <button
            type="button"
            onClick={onRequestSignIn}
            className="cursor-pointer bg-[#1B3B2B] px-4 py-2 text-xs font-medium text-[#FBF8F1] hover:bg-[#142D21]"
          >
            Sign In to Continue
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Delivery Form */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7" noValidate>
          <div className="border-t border-[#E5DBC9] pt-6">
            <h2 className="font-serif text-xl font-semibold text-[#1B3B2B]">
              Delivery Address
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="recipientName" className="block text-xs font-medium text-[#5C493D]">
                  Full Name
                </label>
                <input
                  id="recipientName"
                  type="text"
                  required
                  maxLength={100}
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  placeholder="Ananya Sharma"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="phone" className="block text-xs font-medium text-[#5C493D]">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  required
                  maxLength={32}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="addressLine" className="block text-xs font-medium text-[#5C493D]">
                  Street Address
                </label>
                <input
                  id="addressLine"
                  type="text"
                  required
                  maxLength={200}
                  value={form.addressLine}
                  onChange={(e) => setForm({ ...form, addressLine: e.target.value })}
                  placeholder="14 MG Road, Indiranagar"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-xs font-medium text-[#5C493D]">
                  City
                </label>
                <input
                  id="city"
                  type="text"
                  required
                  maxLength={80}
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Bengaluru"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="postalCode" className="block text-xs font-medium text-[#5C493D]">
                  PIN / Postal Code
                </label>
                <input
                  id="postalCode"
                  type="text"
                  required
                  maxLength={24}
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="560038"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="country" className="block text-xs font-medium text-[#5C493D]">
                  Country
                </label>
                <input
                  id="country"
                  type="text"
                  required
                  maxLength={80}
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="India"
                  className="mt-1.5 h-11 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="deliveryNotes" className="block text-xs font-medium text-[#5C493D]">
                  Delivery Notes (Optional)
                </label>
                <textarea
                  id="deliveryNotes"
                  rows={2}
                  maxLength={300}
                  value={form.deliveryNotes}
                  onChange={(e) => setForm({ ...form, deliveryNotes: e.target.value })}
                  placeholder="Leave parcel inside the covered porch."
                  className="mt-1.5 w-full border border-[#D8CCB6] bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#2A1F18] focus:border-[#1B3B2B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-[#E5DBC9] pt-6">
            <h2 className="font-serif text-xl font-semibold text-[#1B3B2B]">
              Payment Method
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    value: 'CASH_ON_DELIVERY',
                    label: 'Cash on Delivery',
                    desc: 'Pay in person when your books arrive.',
                  },
                  {
                    value: 'CARD_DEMO',
                    label: 'Card (Demo Checkout)',
                    desc: 'No real card is charged in this preview.',
                  },
                ] as Array<{ value: PaymentMethod; label: string; desc: string }>
              ).map((option) => {
                const selected = form.paymentMethod === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setForm({ ...form, paymentMethod: option.value })}
                    className={`cursor-pointer border p-4 text-left transition-colors ${
                      selected
                        ? 'border-[#1B3B2B] bg-[#1B3B2B]/5'
                        : 'border-[#E0D6C5] bg-[#FBF8F1] hover:border-[#9A7B4F]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#2A1F18]">{option.label}</p>
                    <p className="mt-1 text-xs text-[#6C574A]">{option.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="border border-[#9A3A3A]/35 bg-[#FDF2F2] px-4 py-3 text-sm text-[#7A2323]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full cursor-pointer bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? 'Placing Order...'
              : `Place Order · ${formatCurrency(totals.totalAmount)}`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-[#E5DBC9] bg-[#F3EDE0]/55 p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1B3B2B]">
              Order Summary
            </h2>
            <ul className="mt-5 divide-y divide-[#E5DBC9]">
              {items.map((item) => (
                <li key={item.bookId} className="flex gap-3 py-3.5">
                  <BookCoverThumb title={item.title} coverImage={item.coverImage} />
                  <div className="flex flex-1 flex-col">
                    <p className="font-serif text-sm font-semibold text-[#2A1F18]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6C574A]">
                      {item.author} · Qty {item.quantity}
                    </p>
                    <p className="mt-auto text-sm font-medium tabular-nums text-[#2A1F18]">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-[#D8CCB6] pt-4 text-sm">
              <div className="flex justify-between text-[#5C493D]">
                <dt>Subtotal ({totals.itemCount} books)</dt>
                <dd className="tabular-nums">{formatCurrency(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#5C493D]">
                <dt>Shipping</dt>
                <dd className="tabular-nums">
                  {totals.shippingFee === 0 ? 'Free' : formatCurrency(totals.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#5C493D]">
                <dt>Estimated GST (5%)</dt>
                <dd className="tabular-nums">{formatCurrency(totals.taxAmount)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#D8CCB6] pt-3 text-base font-semibold text-[#1B3B2B]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatCurrency(totals.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
}
