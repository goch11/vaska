export interface ProductSize {
  id: string;
  name: string;
  price: number;
  servings: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  images: string[];
  sizes: ProductSize[];
  category: 'traditional' | 'special';
  isPromo?: boolean;
  promoPrice?: number;
  promoDescription?: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  productName: string;
  sizeId: string;
  sizeName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Cart {
  items: CartItem[];
  couponCode: string | null;
  discount: number;
  discountType: 'percentage' | 'fixed' | null;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  stamps: number;
  freeTartClaimed: boolean;
  registeredAt: string;
  ordersCount: number;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  discountType: 'percentage' | 'fixed';
  minPurchase: number;
  validFrom: string;
  validUntil: string;
  usageLimit: number;
  usageCount: number;
  active: boolean;
}

export interface Invoice {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  paymentMethod: 'cash' | 'card' | 'transfer';
  notes?: string;
  source?: 'web' | 'mobile';
  createdAt: string;
  updatedAt: string;
}

export interface SiteConfig {
  deliveryEnabled: boolean;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  businessName?: string;
  description?: string;
  logo?: string;
  phone?: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl?: string;
  websiteUrl?: string;
  address: string;
  businessHours: string;
}

export interface PromoBanner {
  id: string;
  message: string;
  active: boolean;
  bgColor: string;
  textColor: string;
  imageUrl?: string;
  useImage?: boolean;
}
