import { Minus, Plus, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types';
import { calculateCartTotals, formatCurrency, FREE_SHIPPING_THRESHOLD } from '../utils/pricing';
import { BookCoverThumb } from './BookCover';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (bookId: string, quantity: number) => void;
  onRemoveItem: (bookId: string) => void;
  onProceedToCheckout: () => void;
  onBrowseCatalog: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onBrowseCatalog,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const totals = calculateCartTotals(items);
  const progressPct = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1F18]/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#FBF8F1] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5DBC9] px-6 py-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1B3B2B]">Your Cart</h2>
            <p className="text-xs text-[#6C574A] tabular-nums">
              {totals.itemCount} {totals.itemCount === 1 ? 'book' : 'books'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0] hover:text-[#1B3B2B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#E5DBC9] bg-[#F3EDE0]/70 px-6 py-3">
            <p className="text-xs text-[#46362C] tabular-nums">
              {totals.amountUntilFreeShipping > 0
                ? `Add ${formatCurrency(totals.amountUntilFreeShipping)} more for free shipping.`
                : 'Your order qualifies for free standard shipping.'}
            </p>
            <div className="mt-2 h-1.5 w-full bg-[#E0D6C5]">
              <div
                className="h-full bg-[#1B3B2B] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-xl font-medium text-[#1B3B2B]">
                Your bag is quiet for now
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#6C574A]">
                Explore our shelves to add novels, histories, or cookbooks to your cart.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="mt-6 cursor-pointer bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
              >
                Browse Books
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5DBC9]">
              {items.map((item) => (
                <li key={item.bookId} className="flex gap-4 py-4">
                  <BookCoverThumb title={item.title} coverImage={item.coverImage} />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-sm font-semibold text-[#2A1F18]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#6C574A]">{item.author}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.bookId)}
                        aria-label={`Remove ${item.title}`}
                        className="cursor-pointer p-1 text-[#8A7566] hover:text-[#7A2E2E]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex h-8 items-center border border-[#D8CCB6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.bookId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.title}`}
                          className="flex h-full w-7 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums text-[#2A1F18]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.bookId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.title}`}
                          className="flex h-full w-7 cursor-pointer items-center justify-center text-[#5C493D] hover:bg-[#F3EDE0]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[#2A1F18]">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E5DBC9] bg-[#F3EDE0]/55 px-6 py-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5C493D]">
                <dt>Subtotal</dt>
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
              <div className="flex justify-between border-t border-[#D8CCB6] pt-2.5 text-base font-semibold text-[#1B3B2B]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatCurrency(totals.totalAmount)}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="mt-5 min-h-[44px] w-full cursor-pointer bg-[#1B3B2B] px-5 py-3 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
