import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  addOrIncrementCartItem,
  advanceOrderStatusDemo,
  ensureUserProfile,
  fetchCartItems,
  fetchCustomerOrders,
  fetchOrderItems,
  placeCustomerOrder,
  removeCartItem,
  updateCartItemQuantity,
  updateUserProfile,
} from './services/bookstoreService';
import type {
  AppView,
  Book,
  BookOrigin,
  CartItem,
  CheckoutFormData,
  Order,
  OrderStatus,
  UserProfile,
} from './types';
import { calculateCartTotals } from './utils/pricing';
import { AuthPromptModal } from './components/AuthPromptModal';
import { BookDetailModal } from './components/BookDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { Navbar } from './components/Navbar';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';

const GUEST_CART_STORAGE_KEY = 'booknest_guest_cart_v1';

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]): void {
  try {
    localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedOrigin, setSelectedOrigin] = useState<BookOrigin | 'All'>('All');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [focusedOrderId, setFocusedOrderId] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>(() => readGuestCart());
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  // Load auth state and sync guest cart -> Firestore on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setProfile(null);
        setOrders([]);
        setCartItems(readGuestCart());
        return;
      }

      try {
        const userProfile = await ensureUserProfile(user);
        setProfile(userProfile);

        let syncedCart = await fetchCartItems(user.uid);
        const guestItems = readGuestCart();
        if (guestItems.length > 0) {
          for (const g of guestItems) {
            syncedCart = await addOrIncrementCartItem(
              user.uid,
              {
                id: g.bookId,
                title: g.title,
                author: g.author,
                category: g.category,
                origin: 'International',
                price: g.unitPrice,
                stock: 25,
                isbn: '',
                pages: 0,
                binding: 'Hardcover',
                publisher: '',
                publishedYear: 2025,
                language: 'English',
                featured: false,
                synopsis: '',
                coverImage: g.coverImage,
                clothTone: 'forest',
                coverMotif: 'botanical',
              },
              g.quantity
            );
          }
          writeGuestCart([]);
        }
        setCartItems(syncedCart);

        setOrdersLoading(true);
        const customerOrders = await fetchCustomerOrders(user.uid);
        setOrders(customerOrders);
      } catch (err) {
        console.error('Failed to initialize customer session data:', err);
        showToast('Could not sync your account right now.');
      } finally {
        setOrdersLoading(false);
      }
    });
    return unsubscribe;
  }, [showToast]);

  const navigate = useCallback((view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBrowseCatalog = useCallback(
    (category = 'All', origin: BookOrigin | 'All' = 'All') => {
      setSelectedCategory(category);
      setSelectedOrigin(origin);
      navigate('catalog');
    },
    [navigate]
  );

  const handleSignInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
    showToast('Signed in to BookNest.');
  }, [showToast]);

  const handleLogout = useCallback(async () => {
    await signOut(auth);
    showToast('You have signed out safely.');
    navigate('home');
  }, [navigate, showToast]);

  const handleAddToCart = useCallback(
    async (book: Book, quantity = 1) => {
      const safeQty = Math.max(1, Math.min(book.stock, Math.min(25, quantity)));
      if (authUser) {
        try {
          const updated = await addOrIncrementCartItem(authUser.uid, book, safeQty);
          setCartItems(updated);
          showToast(`Added "${book.title}" to your cart.`);
          setIsCartOpen(true);
        } catch {
          showToast('Unable to update cart right now.');
        }
        return;
      }

      setCartItems((prev) => {
        const existing = prev.find((i) => i.bookId === book.id);
        const next = existing
          ? prev.map((i) =>
              i.bookId === book.id
                ? { ...i, quantity: Math.min(25, Math.min(book.stock, i.quantity + safeQty)) }
                : i
            )
          : [
              ...prev,
              {
                userId: 'guest',
                bookId: book.id,
                title: book.title,
                author: book.author,
                category: book.category,
                unitPrice: book.price,
                quantity: safeQty,
                coverImage: book.coverImage || '',
              },
            ];
        writeGuestCart(next);
        return next;
      });
      showToast(`Added "${book.title}" to your cart.`);
      setIsCartOpen(true);
    },
    [authUser, showToast]
  );

  const handleUpdateQuantity = useCallback(
    async (bookId: string, quantity: number) => {
      if (authUser) {
        try {
          const updated = await updateCartItemQuantity(authUser.uid, bookId, quantity);
          setCartItems(updated);
        } catch {
          showToast('Could not update item quantity.');
        }
        return;
      }

      setCartItems((prev) => {
        const next =
          quantity <= 0
            ? prev.filter((i) => i.bookId !== bookId)
            : prev.map((i) =>
                i.bookId === bookId
                  ? { ...i, quantity: Math.max(1, Math.min(25, quantity)) }
                  : i
              );
        writeGuestCart(next);
        return next;
      });
    },
    [authUser, showToast]
  );

  const handleRemoveCartItem = useCallback(
    async (bookId: string) => {
      if (authUser) {
        try {
          const updated = await removeCartItem(authUser.uid, bookId);
          setCartItems(updated);
          showToast('Item removed from cart.');
        } catch {
          showToast('Could not remove item.');
        }
        return;
      }

      setCartItems((prev) => {
        const next = prev.filter((i) => i.bookId !== bookId);
        writeGuestCart(next);
        return next;
      });
      showToast('Item removed from cart.');
    },
    [authUser, showToast]
  );

  const handlePlaceOrder = useCallback(
    async (form: CheckoutFormData): Promise<Order> => {
      if (!authUser) {
        throw new Error('Please sign in to place your order.');
      }
      const order = await placeCustomerOrder(authUser.uid, cartItems, form);
      setCartItems([]);
      setOrders((prev) => [order, ...prev]);
      showToast(`Order ${order.orderNumber} confirmed.`);
      return order;
    },
    [authUser, cartItems, showToast]
  );

  const handleSaveProfile = useCallback(
    async (
      updates: Pick<
        UserProfile,
        'fullName' | 'phone' | 'addressLine' | 'city' | 'postalCode' | 'country'
      >
    ) => {
      if (!authUser) return;
      await updateUserProfile(authUser.uid, updates);
      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
    },
    [authUser]
  );

  const handleLoadOrderItems = useCallback(
    async (orderId: string) => {
      if (!authUser) return [];
      return fetchOrderItems(authUser.uid, orderId);
    },
    [authUser]
  );

  const handleAdvanceOrderStatus = useCallback(
    async (orderId: string, currentStatus: OrderStatus) => {
      const nextStatus = await advanceOrderStatusDemo(orderId, currentStatus);
      if (!nextStatus) return;
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status: nextStatus } : order))
      );
      showToast('Order tracking updated.');
    },
    [showToast]
  );

  const cartTotals = calculateCartTotals(cartItems);

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#FBF8F1] text-[#2A1F18]">
        <Navbar
          activeView={activeView}
          cartCount={cartTotals.itemCount}
          onNavigate={navigate}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main className="flex-1">
          {activeView === 'home' && (
            <HomeView
              onBrowseCatalog={handleBrowseCatalog}
              onSelectBook={(book) => setSelectedBook(book)}
              onAddToCart={(book) => void handleAddToCart(book, 1)}
            />
          )}

          {activeView === 'catalog' && (
            <CatalogView
              selectedCategory={selectedCategory}
              selectedOrigin={selectedOrigin}
              onCategoryChange={setSelectedCategory}
              onOriginChange={setSelectedOrigin}
              onSelectBook={(book) => setSelectedBook(book)}
              onAddToCart={(book) => void handleAddToCart(book, 1)}
            />
          )}

          {activeView === 'checkout' && (
            <CheckoutView
              items={cartItems}
              profile={profile}
              isSignedIn={Boolean(authUser)}
              onRequestSignIn={() => setIsAuthModalOpen(true)}
              onBackToCatalog={() => navigate('catalog')}
              onPlaceOrder={handlePlaceOrder}
              onViewOrder={(orderId) => {
                setFocusedOrderId(orderId);
                navigate('orders');
              }}
            />
          )}

          {activeView === 'orders' && (
            <OrdersView
              isSignedIn={Boolean(authUser)}
              orders={orders}
              loading={ordersLoading}
              focusedOrderId={focusedOrderId}
              onRequestSignIn={() => setIsAuthModalOpen(true)}
              onBrowseCatalog={() => navigate('catalog')}
              onLoadOrderItems={handleLoadOrderItems}
              onAdvanceStatus={handleAdvanceOrderStatus}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              isSignedIn={Boolean(authUser)}
              profile={profile}
              onRequestSignIn={() => setIsAuthModalOpen(true)}
              onLogout={handleLogout}
              onSaveProfile={handleSaveProfile}
            />
          )}
        </main>

        <Footer onNavigate={navigate} />

        {/* Overlays & Drawers */}
        <BookDetailModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onAddToCart={(book, qty) => void handleAddToCart(book, qty)}
        />

        <CartDrawer
          isOpen={isCartOpen}
          items={cartItems}
          onClose={() => setIsCartOpen(false)}
          onUpdateQuantity={(bookId, qty) => void handleUpdateQuantity(bookId, qty)}
          onRemoveItem={(bookId) => void handleRemoveCartItem(bookId)}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            navigate('checkout');
          }}
          onBrowseCatalog={() => navigate('catalog')}
        />

        <AuthPromptModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSignInWithGoogle={handleSignInWithGoogle}
        />

        {/* Quiet Toast Feedback */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-[#1B3B2B] px-5 py-2.5 text-xs font-medium text-[#FBF8F1] shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
