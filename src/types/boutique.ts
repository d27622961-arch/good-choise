export type CategorySlug =
  | 'fashion'
  | 'beauty'
  | 'skincare'
  | 'bags'
  | 'jewellery'
  | 'watches'
  | 'accessories'
  | 'perfumes'
  | 'lifestyle'
  | 'teddy-bears';

export type FashionSubCategory = 'black-dresses' | 'dresses';

export type DressCollectionSlug =
  | 'all'
  | 'ball-gowns'
  | 'black-glitter'
  | 'sparkly-party'
  | 'evening-gowns'
  | 'royal-wedding'
  | 'birthday-dresses'
  | 'pink-princess'
  | 'long-maxi'
  | 'a-line'
  | 'floral-dresses'
  | 'sequin-dresses'
  | 'korean-style'
  | 'cute-casual'
  | 'elegant-formal'
  | 'luxury-black';

export type RouteView =
  | { name: 'home' }
  | { name: 'shop' }
  | {
      name: 'category';
      category: CategorySlug;
      subCategory?: FashionSubCategory;
      dressCollection?: DressCollectionSlug;
    }
  | { name: 'product'; slug: string }
  | { name: 'wishlist' }
  | { name: 'cart' }
  | { name: 'account' }
  | { name: 'admin' }
  | { name: 'contact' }
  | { name: 'about' }
  | { name: 'privacy-policy' }
  | { name: 'return-policy' }
  | { name: 'shipping-policy' };

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: CategorySlug;
  subCategory?: FashionSubCategory;
  dressCollections?: DressCollectionSlug[];
  fabric?: string;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  shortDescription: string;
  description: string;
  details: string[];
  variants?: string[];
  sizes?: string[];
  image: string;
  trending?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isGiftIdea?: boolean;
  isSpecialOffer?: boolean;
  editorialTag?: string;
}

export interface CartItem {
  key: string;
  productId: string;
  quantity: number;
  selectedVariant?: string;
  selectedSize?: string;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  whatsappNumber?: string;
  city: string;
  address: string;
  paymentMethod: 'Cash on Delivery' | 'Bank Transfer';
  notes?: string;
}

export type WhatsAppOrderLaunch =
  | {
      mode: 'product';
      product: Product;
      quantity?: number;
      selectedVariant?: string;
      selectedSize?: string;
    }
  | {
      mode: 'cart';
      prefillCustomer?: Partial<CustomerDetails>;
    }
  | {
      mode: 'concierge';
    };

export type OrderStatus =
  | 'Sent to WhatsApp Concierge'
  | 'Confirmed'
  | 'Packing with Ribbon'
  | 'Shipped'
  | 'Delivered';

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    variant?: string;
    size?: string;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  channel: 'WhatsApp Direct' | 'Cart WhatsApp Checkout' | 'Boutique Checkout';
  status: OrderStatus;
  customerName?: string;
  customerCity?: string;
}

export interface AccountProfile {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  newsletterSubscribed: boolean;
}
