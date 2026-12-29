import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  Book,
  CartItem,
  CheckoutFormData,
  Order,
  OrderItem,
  OrderStatus,
  UserProfile,
} from '../types';
import {
  calculateCartTotals,
  formatEstimatedDelivery,
  generateOrderNumber,
  generateTrackingCode,
  roundMoney,
} from '../utils/pricing';

function safeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function toMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as Timestamp).toMillis();
  }
  return 0;
}

export async function ensureUserProfile(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
}): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const newProfile: UserProfile = {
      uid: user.uid,
      fullName: safeString(user.displayName || 'BookNest Reader', 100) || 'BookNest Reader',
      email: safeString(user.email || 'reader@booknest.local', 160),
      phone: '',
      addressLine: '',
      city: '',
      postalCode: '',
      country: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    const createdSnap = await getDoc(ref);
    return (createdSnap.data() as UserProfile) || newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Pick<
    UserProfile,
    'fullName' | 'phone' | 'addressLine' | 'city' | 'postalCode' | 'country'
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      fullName: safeString(updates.fullName, 100),
      phone: safeString(updates.phone, 32),
      addressLine: safeString(updates.addressLine, 200),
      city: safeString(updates.city, 80),
      postalCode: safeString(updates.postalCode, 24),
      country: safeString(updates.country, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCartItems(uid: string): Promise<CartItem[]> {
  const path = `carts/${uid}/items`;
  try {
    const q = query(collection(db, 'carts', uid, 'items'), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CartItem);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addOrIncrementCartItem(
  uid: string,
  book: Book,
  quantityToAdd: number
): Promise<CartItem[]> {
  const safeQty = Math.max(1, Math.min(25, Math.floor(quantityToAdd)));
  const path = `carts/${uid}/items/${book.id}`;
  try {
    const ref = doc(db, 'carts', uid, 'items', book.id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data() as CartItem;
      const nextQty = Math.min(25, Math.min(book.stock, existing.quantity + safeQty));
      await updateDoc(ref, {
        quantity: nextQty,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        bookId: book.id,
        title: safeString(book.title, 140),
        author: safeString(book.author, 100),
        category: safeString(book.category, 60),
        unitPrice: roundMoney(book.price),
        quantity: Math.min(book.stock, safeQty),
        coverImage: safeString(book.coverImage || '', 240),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return fetchCartItems(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCartItemQuantity(
  uid: string,
  bookId: string,
  quantity: number
): Promise<CartItem[]> {
  const path = `carts/${uid}/items/${bookId}`;
  try {
    const ref = doc(db, 'carts', uid, 'items', bookId);
    if (quantity <= 0) {
      await deleteDoc(ref);
    } else {
      const safeQty = Math.max(1, Math.min(25, Math.floor(quantity)));
      await updateDoc(ref, {
        quantity: safeQty,
        updatedAt: serverTimestamp(),
      });
    }
    return fetchCartItems(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeCartItem(uid: string, bookId: string): Promise<CartItem[]> {
  const path = `carts/${uid}/items/${bookId}`;
  try {
    await deleteDoc(doc(db, 'carts', uid, 'items', bookId));
    return fetchCartItems(uid);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function placeCustomerOrder(
  uid: string,
  cartItems: CartItem[],
  form: CheckoutFormData
): Promise<Order> {
  if (cartItems.length === 0) {
    throw new Error('Your shopping cart is empty.');
  }
  const totals = calculateCartTotals(cartItems);
  const orderRef = doc(collection(db, 'orders'));
  const orderId = orderRef.id;
  const orderNumber = generateOrderNumber();
  const trackingCode = generateTrackingCode();
  const estimatedDelivery = formatEstimatedDelivery();
  const path = `orders/${orderId}`;

  try {
    const batch = writeBatch(db);
    const orderPayload = {
      orderNumber,
      userId: uid,
      status: 'PLACED' as OrderStatus,
      paymentMethod: form.paymentMethod,
      recipientName: safeString(form.recipientName, 100),
      phone: safeString(form.phone, 32),
      addressLine: safeString(form.addressLine, 200),
      city: safeString(form.city, 80),
      postalCode: safeString(form.postalCode, 24),
      country: safeString(form.country, 80),
      deliveryNotes: safeString(form.deliveryNotes, 300),
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      itemCount: totals.itemCount,
      trackingCode,
      estimatedDelivery,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(orderRef, orderPayload);

    const createdItems: OrderItem[] = [];
    for (const item of cartItems) {
      const itemRef = doc(db, 'orders', orderId, 'items', item.bookId);
      const lineTotal = roundMoney(item.unitPrice * item.quantity);
      const itemDoc: OrderItem = {
        orderId,
        userId: uid,
        bookId: item.bookId,
        title: safeString(item.title, 140),
        author: safeString(item.author, 100),
        category: safeString(item.category, 60),
        unitPrice: roundMoney(item.unitPrice),
        quantity: item.quantity,
        lineTotal,
      };
      batch.set(itemRef, itemDoc);
      createdItems.push({ ...itemDoc, id: item.bookId });

      const cartDocRef = doc(db, 'carts', uid, 'items', item.bookId);
      batch.delete(cartDocRef);
    }

    await batch.commit();

    return {
      ...orderPayload,
      id: orderId,
      createdAtMs: Date.now(),
      items: createdItems,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCustomerOrders(uid: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Omit<Order, 'id'>;
      return {
        ...data,
        id: d.id,
        createdAtMs: toMs(data.createdAt),
      };
    });
  } catch (error) {
    // Fallback query without composite index if Firestore index is still building
    try {
      const fallbackQuery = query(
        collection(db, 'orders'),
        where('userId', '==', uid),
        limit(30)
      );
      const snap = await getDocs(fallbackQuery);
      return snap.docs
        .map((d) => {
          const data = d.data() as Omit<Order, 'id'>;
          return {
            ...data,
            id: d.id,
            createdAtMs: toMs(data.createdAt),
          };
        })
        .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    } catch (innerError) {
      handleFirestoreError(innerError, OperationType.LIST, path);
    }
  }
}

export async function fetchOrderItems(uid: string, orderId: string): Promise<OrderItem[]> {
  const path = `orders/${orderId}/items`;
  try {
    const q = query(
      collection(db, 'orders', orderId, 'items'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      ...(d.data() as OrderItem),
      id: d.id,
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  PLACED: 'PREPARING',
  PREPARING: 'SHIPPED',
  SHIPPED: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
};

export async function advanceOrderStatusDemo(
  orderId: string,
  currentStatus: OrderStatus
): Promise<OrderStatus | null> {
  const nextStatus = NEXT_STATUS_MAP[currentStatus];
  if (!nextStatus) return null;
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    return nextStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
