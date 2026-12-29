import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Package, Truck } from 'lucide-react';
import type { Order, OrderItem, OrderStatus } from '../types';
import { formatCurrency } from '../utils/pricing';

interface OrdersViewProps {
  isSignedIn: boolean;
  orders: Order[];
  loading: boolean;
  focusedOrderId: string | null;
  onRequestSignIn: () => void;
  onBrowseCatalog: () => void;
  onLoadOrderItems: (orderId: string) => Promise<OrderItem[]>;
  onAdvanceStatus: (orderId: string, currentStatus: OrderStatus) => Promise<void>;
}

const STATUS_STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: 'PLACED', label: 'Placed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: 'Order Placed',
  PREPARING: 'Preparing Parcel',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
};

function formatDate(ms?: number): string {
  if (!ms) return 'Just placed';
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function OrdersView({
  isSignedIn,
  orders,
  loading,
  focusedOrderId,
  onRequestSignIn,
  onBrowseCatalog,
  onLoadOrderItems,
  onAdvanceStatus,
}: OrdersViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(focusedOrderId);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, OrderItem[]>>({});
  const [loadingItemsId, setLoadingItemsId] = useState<string | null>(null);
  const [advancingId, setAdvancingId] = useState<string | null>(null);

  useEffect(() => {
    if (focusedOrderId) {
      setExpandedId(focusedOrderId);
    }
  }, [focusedOrderId]);

  useEffect(() => {
    if (!expandedId || itemsByOrder[expandedId]) return;
    const match = orders.find((o) => o.id === expandedId);
    if (match?.items && match.items.length > 0) {
      setItemsByOrder((prev) => ({ ...prev, [expandedId]: match.items! }));
      return;
    }
    if (!isSignedIn) return;
    let cancelled = false;
    setLoadingItemsId(expandedId);
    void onLoadOrderItems(expandedId)
      .then((loaded) => {
        if (!cancelled) {
          setItemsByOrder((prev) => ({ ...prev, [expandedId]: loaded }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingItemsId(null);
      });
    return () => {
      cancelled = true;
    };
  }, [expandedId, isSignedIn, itemsByOrder, onLoadOrderItems, orders]);

  if (!isSignedIn) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <Package className="mx-auto h-9 w-9 text-[#5C3D2E]" aria-hidden="true" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-[#1B3B2B]">
          Your Order History
        </h1>
        <p className="mt-3 text-sm text-[#6C574A]">
          Sign in to view past purchases, itemized receipts, and live order tracking.
        </p>
        <button
          type="button"
          onClick={onRequestSignIn}
          className="mt-6 cursor-pointer bg-[#1B3B2B] px-6 py-3 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
        >
          Sign In / Create Account
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-12 lg:py-16">
      <div className="border-b border-[#E5DBC9] pb-6">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5C3D2E]">
          Customer Account
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1B3B2B] sm:text-4xl">
          Orders & Tracking
        </h1>
        <p className="mt-2 text-sm text-[#6C574A]">
          Review your order receipts and track each parcel from preparation to delivery.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#6C574A]">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="mt-10 border border-[#E5DBC9] bg-[#F3EDE0]/50 px-6 py-16 text-center">
          <h2 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
            No orders placed yet
          </h2>
          <p className="mt-2 text-sm text-[#6C574A]">
            Once you complete checkout, your orders and tracking timelines will appear here.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-6 cursor-pointer bg-[#1B3B2B] px-6 py-2.5 text-sm font-medium text-[#FBF8F1] hover:bg-[#142D21]"
          >
            Browse Books
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => {
            const isExpanded = expandedId === order.id;
            const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
            const items = itemsByOrder[order.id] || order.items || [];

            return (
              <article
                key={order.id}
                className="border border-[#E5DBC9] bg-[#FBF8F1]"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE3D3] px-6 py-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="font-mono text-sm font-semibold text-[#1B3B2B]">
                        {order.orderNumber}
                      </h2>
                      <span className="text-xs text-[#6C574A]">·</span>
                      <span className="text-xs text-[#6C574A]">
                        {formatDate(order.createdAtMs)}
                      </span>
                      <span className="text-xs text-[#6C574A]">·</span>
                      <span className="text-xs font-medium text-[#5C3D2E]">
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6C574A] tabular-nums">
                      {order.itemCount} {order.itemCount === 1 ? 'book' : 'books'} · Tracking{' '}
                      <span className="font-mono text-[#2A1F18]">{order.trackingCode}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <span className="text-base font-semibold tabular-nums text-[#2A1F18]">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : order.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#1B3B2B] hover:opacity-75"
                    >
                      {isExpanded ? 'Hide Details' : 'Track & Details'}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-6 py-6">
                    {/* Tracking Timeline */}
                    <div className="bg-[#F3EDE0]/65 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-[#1B3B2B]">
                          <Truck className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {order.status === 'DELIVERED'
                              ? 'Delivered to recipient'
                              : `Estimated delivery: ${order.estimatedDelivery}`}
                          </span>
                        </div>
                        {order.status !== 'DELIVERED' && (
                          <button
                            type="button"
                            disabled={advancingId === order.id}
                            onClick={async () => {
                              setAdvancingId(order.id);
                              try {
                                await onAdvanceStatus(order.id, order.status);
                              } finally {
                                setAdvancingId(null);
                              }
                            }}
                            className="cursor-pointer border border-[#1B3B2B]/35 px-3 py-1.5 text-xs font-medium text-[#1B3B2B] transition-colors hover:bg-[#1B3B2B] hover:text-[#FBF8F1] disabled:opacity-50"
                          >
                            {advancingId === order.id
                              ? 'Updating...'
                              : 'Simulate Next Tracking Update'}
                          </button>
                        )}
                      </div>

                      <ol className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
                        {STATUS_STEPS.map((step, idx) => {
                          const completed = idx <= currentStepIndex;
                          const isCurrent = idx === currentStepIndex;
                          return (
                            <li key={step.key} className="flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center border text-xs ${
                                    completed
                                      ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#FBF8F1]'
                                      : 'border-[#CFC2AE] bg-[#FBF8F1] text-[#8A7566]'
                                  }`}
                                >
                                  {completed ? (
                                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    idx + 1
                                  )}
                                </span>
                                <div
                                  className={`hidden h-px flex-1 sm:block ${
                                    idx < currentStepIndex ? 'bg-[#1B3B2B]' : 'bg-[#D8CCB6]'
                                  }`}
                                />
                              </div>
                              <p
                                className={`text-xs ${
                                  isCurrent
                                    ? 'font-semibold text-[#1B3B2B]'
                                    : completed
                                      ? 'font-medium text-[#46362C]'
                                      : 'text-[#8A7566]'
                                }`}
                              >
                                {step.label}
                              </p>
                            </li>
                          );
                        })}
                      </ol>
                    </div>

                    {/* Receipt & Address */}
                    <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
                      <div className="md:col-span-7">
                        <h3 className="text-xs font-semibold tracking-[0.1em] uppercase text-[#5C3D2E]">
                          Items Ordered
                        </h3>
                        {loadingItemsId === order.id ? (
                          <p className="mt-3 text-xs text-[#6C574A]">Loading receipt items...</p>
                        ) : (
                          <ul className="mt-3 divide-y divide-[#ECE3D3] border-t border-b border-[#ECE3D3]">
                            {items.map((item) => (
                              <li
                                key={item.id || item.bookId}
                                className="flex items-baseline justify-between gap-4 py-3 text-sm"
                              >
                                <div>
                                  <p className="font-serif font-medium text-[#2A1F18]">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-[#6C574A]">
                                    {item.author} · {item.quantity} ×{' '}
                                    {formatCurrency(item.unitPrice)}
                                  </p>
                                </div>
                                <span className="font-medium tabular-nums text-[#2A1F18]">
                                  {formatCurrency(item.lineTotal)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="space-y-4 md:col-span-5">
                        <div>
                          <h3 className="text-xs font-semibold tracking-[0.1em] uppercase text-[#5C3D2E]">
                            Delivery Address
                          </h3>
                          <address className="mt-2 text-sm leading-relaxed text-[#46362C] not-italic">
                            {order.recipientName}
                            <br />
                            {order.addressLine}
                            <br />
                            {order.city}, {order.postalCode}
                            <br />
                            {order.country}
                            <br />
                            <span className="text-xs text-[#6C574A]">{order.phone}</span>
                          </address>
                        </div>

                        <dl className="space-y-1.5 border-t border-[#ECE3D3] pt-3 text-xs">
                          <div className="flex justify-between text-[#5C493D]">
                            <dt>Subtotal</dt>
                            <dd className="tabular-nums">{formatCurrency(order.subtotal)}</dd>
                          </div>
                          <div className="flex justify-between text-[#5C493D]">
                            <dt>Shipping</dt>
                            <dd className="tabular-nums">
                              {order.shippingFee === 0
                                ? 'Free'
                                : formatCurrency(order.shippingFee)}
                            </dd>
                          </div>
                          <div className="flex justify-between text-[#5C493D]">
                            <dt>GST (5%)</dt>
                            <dd className="tabular-nums">{formatCurrency(order.taxAmount)}</dd>
                          </div>
                          <div className="flex justify-between pt-1.5 text-sm font-semibold text-[#1B3B2B]">
                            <dt>Total</dt>
                            <dd className="tabular-nums">{formatCurrency(order.totalAmount)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
