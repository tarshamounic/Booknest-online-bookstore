export type AppView = 'home' | 'catalog' | 'orders' | 'profile' | 'checkout';

export type OrderStatus =
  | 'PLACED'
  | 'PREPARING'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'CARD_DEMO';

export interface BookCategory {
  id: string;
  name: string;
  description: string;
}

export type BookOrigin =
  | 'India'
  | 'United States'
  | 'United Kingdom'
  | 'Japan'
  | 'South Korea'
  | 'International';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  origin: BookOrigin;
  price: number;
  stock: number;
  isbn: string;
  pages: number;
  binding: 'Hardcover' | 'Paperback' | 'Linen Hardcover';
  publisher: string;
  publishedYear: number;
  language: string;
  featured: boolean;
  synopsis: string;
  coverImage?: string;
  clothTone: 'forest' | 'walnut' | 'cream' | 'moss' | 'espresso' | 'oat';
  coverMotif: 'botanical' | 'compass' | 'arch' | 'waves' | 'sun' | 'grid';
}

export interface CartItem {
  userId: string;
  bookId: string;
  title: string;
  author: string;
  category: string;
  unitPrice: number;
  quantity: number;
  coverImage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
  country: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  id?: string;
  orderId: string;
  userId: string;
  bookId: string;
  title: string;
  author: string;
  category: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
  country: string;
  deliveryNotes: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  totalAmount: number;
  itemCount: number;
  trackingCode: string;
  estimatedDelivery: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  createdAtMs?: number;
  items?: OrderItem[];
}

export interface CheckoutFormData {
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode: string;
  country: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
}
