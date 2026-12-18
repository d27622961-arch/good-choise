import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import {
  AccountProfile,
  CartItem,
  CategorySlug,
  CustomerDetails,
  DressCollectionSlug,
  OrderRecord,
  OrderStatus,
  Product,
  RouteView,
  WhatsAppOrderLaunch,
} from '../types/boutique';
import { calculateShipping } from '../utils/pricing';
import { DEFAULT_WHATSAPP_NUMBER } from '../utils/whatsapp';

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  route: RouteView;
  navigate: (nextRoute: RouteView) => void;
  routeHref: (nextRoute: RouteView) => string;

  products: Product[];
  getProductBySlug: (slug: string) => Product | undefined;
  getProductById: (id: string) => Product | undefined;
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  whatsappNumber: string;
  setWhatsappNumber: (nextNumber: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartSavings: number;
  cartShipping: number;
  cartTotal: number;
  addToCart: (
    product: Product,
    quantity?: number,
    variant?: string,
    size?: string,
    openDrawer?: boolean
  ) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  wishlist: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => void;

  profile: AccountProfile;
  updateProfile: (next: Partial<AccountProfile>) => void;
  subscribeNewsletter: (email: string) => void;

  orders: OrderRecord[];
  recordOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  whatsappOrderModal: WhatsAppOrderLaunch | null;
  openWhatsAppOrder: (launch: WhatsAppOrderLaunch) => void;
  closeWhatsAppOrder: () => void;
  savedCustomerInfo: CustomerDetails | null;
  saveCustomerInfo: (details: CustomerDetails) => void;
  toast: ToastState | null;
  showToast: (message: string) => void;
}

const STORAGE_PRODUCTS = 'hc_boutique_products_v8';
const STORAGE_CART = 'hc_boutique_cart_v1';
const STORAGE_WISHLIST = 'hc_boutique_wishlist_v1';
const STORAGE_PROFILE = 'hc_boutique_profile_v1';
const STORAGE_CUSTOMER_INFO = 'hc_boutique_customer_info_v1';
const STORAGE_ORDERS = 'hc_boutique_orders_v1';
const STORAGE_WHATSAPP = 'hc_boutique_whatsapp_v1';

const DEFAULT_PROFILE: AccountProfile = {
  fullName: 'Aisha Khan',
  email: 'aisha.khan@example.com',
  phone: '0300-1234567',
  city: 'Lahore',
  address: 'House 24, Rose Avenue, Gulberg III',
  newsletterSubscribed: false,
};

const CATEGORY_SLUGS: CategorySlug[] = [
  'fashion',
  'beauty',
  'skincare',
  'bags',
  'jewellery',
  'watches',
  'accessories',
  'perfumes',
  'lifestyle',
  'teddy-bears',
];

export function routeToHash(route: RouteView): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'shop':
      return '#/shop';
    case 'category':
      if (route.subCategory === 'dresses' && route.dressCollection && route.dressCollection !== 'all') {
        return `#/category/${route.category}/dresses/${route.dressCollection}`;
      }
      return route.subCategory
        ? `#/category/${route.category}/${route.subCategory}`
        : `#/category/${route.category}`;
    case 'product':
      return `#/product/${route.slug}`;
    case 'wishlist':
      return '#/wishlist';
    case 'cart':
      return '#/cart';
    case 'account':
      return '#/account';
    case 'admin':
      return '#/admin';
    case 'contact':
      return '#/contact';
    case 'about':
      return '#/about';
    case 'privacy-policy':
      return '#/privacy-policy';
    case 'return-policy':
      return '#/return-policy';
    case 'shipping-policy':
      return '#/shipping-policy';
  }
}

function parseHashToRoute(hash: string): RouteView {
  const clean = hash.replace(/^#/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { name: 'home' };
  const head = parts[0].toLowerCase();

  if (head === 'shop') return { name: 'shop' };
  if (head === 'category' && parts[1] && CATEGORY_SLUGS.includes(parts[1] as CategorySlug)) {
    const category = parts[1] as CategorySlug;
    const rawSub = parts[2]?.toLowerCase();
    const subCategory =
      category === 'fashion' && (rawSub === 'black-dresses' || rawSub === 'dresses')
        ? rawSub
        : undefined;
    const dressCollection =
      subCategory === 'dresses' && parts[3]
        ? (parts[3].toLowerCase() as DressCollectionSlug)
        : undefined;
    return { name: 'category', category, subCategory, dressCollection };
  }
  if (head === 'product' && parts[1]) {
    return { name: 'product', slug: parts[1] };
  }
  if (head === 'wishlist') return { name: 'wishlist' };
  if (head === 'cart') return { name: 'cart' };
  if (head === 'account') return { name: 'account' };
  if (head === 'admin') return { name: 'admin' };
  if (head === 'contact') return { name: 'contact' };
  if (head === 'about') return { name: 'about' };
  if (head === 'privacy-policy') return { name: 'privacy-policy' };
  if (head === 'return-policy') return { name: 'return-policy' };
  if (head === 'shipping-policy') return { name: 'shipping-policy' };

  return { name: 'home' };
}

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadBoutiqueProducts(): Product[] {
  const saved = safeReadStorage<Product[] | null>(STORAGE_PRODUCTS, null);
  if (!Array.isArray(saved) || saved.length === 0) {
    return INITIAL_PRODUCTS;
  }

  const defaultById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
  const repaired = saved.map((item) => {
    const base = defaultById.get(item.id);
    const mergedImage = !item.image || !item.image.trim() ? base?.image || '' : item.image;
    return {
      ...item,
      image: mergedImage,
      subCategory: item.subCategory ?? base?.subCategory,
      dressCollections: item.dressCollections ?? base?.dressCollections,
      fabric: item.fabric ?? base?.fabric,
    };
  });

  const existingIds = new Set(repaired.map((p) => p.id));
  const missingDefaults = INITIAL_PRODUCTS.filter((p) => !existingIds.has(p.id));
  return missingDefaults.length > 0 ? [...repaired, ...missingDefaults] : repaired;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteView>(() => parseHashToRoute(window.location.hash));
  const [products, setProducts] = useState<Product[]>(loadBoutiqueProducts);
  const [whatsappNumber, setWhatsappNumberState] = useState<string>(() =>
    safeReadStorage<string>(STORAGE_WHATSAPP, DEFAULT_WHATSAPP_NUMBER)
  );
  const [cart, setCart] = useState<CartItem[]>(() => safeReadStorage<CartItem[]>(STORAGE_CART, []));
  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeReadStorage<string[]>(STORAGE_WISHLIST, [])
  );
  const [profile, setProfile] = useState<AccountProfile>(() =>
    safeReadStorage<AccountProfile>(STORAGE_PROFILE, DEFAULT_PROFILE)
  );
  const [savedCustomerInfo, setSavedCustomerInfo] = useState<CustomerDetails | null>(() =>
    safeReadStorage<CustomerDetails | null>(STORAGE_CUSTOMER_INFO, null)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    safeReadStorage<OrderRecord[]>(STORAGE_ORDERS, [])
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [whatsappOrderModal, setWhatsappOrderModal] = useState<WhatsAppOrderLaunch | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WHATSAPP, JSON.stringify(whatsappNumber));
    } catch {
      // ignore
    }
  }, [whatsappNumber]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROFILE, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    if (!savedCustomerInfo) return;
    try {
      window.localStorage.setItem(STORAGE_CUSTOMER_INFO, JSON.stringify(savedCustomerInfo));
    } catch {
      // ignore
    }
  }, [savedCustomerInfo]);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  }, []);

  const navigate = useCallback((nextRoute: RouteView) => {
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setIsSearchOpen(false);
  }, []);

  const openWhatsAppOrder = useCallback((launch: WhatsAppOrderLaunch) => {
    setIsCartOpen(false);
    setIsSearchOpen(false);
    setWhatsappOrderModal(launch);
  }, []);

  const closeWhatsAppOrder = useCallback(() => {
    setWhatsappOrderModal(null);
  }, []);

  const saveCustomerInfo = useCallback((details: CustomerDetails) => {
    setSavedCustomerInfo(details);
  }, []);

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const addProduct = useCallback(
    (productData: Omit<Product, 'id'>) => {
      const id = `hc-custom-${Date.now()}`;
      setProducts((prev) => [{ ...productData, id }, ...prev]);
      showToast(`Added "${productData.name}" to catalog`);
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      showToast('Product updated');
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((item) => item.productId !== id));
      setWishlist((prev) => prev.filter((wId) => wId !== id));
      showToast('Product removed from catalog');
    },
    [showToast]
  );

  const setWhatsappNumber = useCallback(
    (nextNumber: string) => {
      const cleaned = nextNumber.trim();
      if (!cleaned) return;
      setWhatsappNumberState(cleaned);
      showToast('WhatsApp Business number updated');
    },
    [showToast]
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1, variant?: string, size?: string, openDrawer = true) => {
      const resolvedVariant = variant || product.variants?.[0];
      const resolvedSize = size || product.sizes?.[0];
      const itemKey = `${product.id}__${resolvedVariant || 'default'}__${resolvedSize || 'default'}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === itemKey);
        if (existing) {
          return prev.map((item) =>
            item.key === itemKey ? { ...item, quantity: item.quantity + Math.max(1, quantity) } : item
          );
        }
        return [
          ...prev,
          {
            key: itemKey,
            productId: product.id,
            quantity: Math.max(1, quantity),
            selectedVariant: resolvedVariant,
            selectedSize: resolvedSize,
          },
        ];
      });

      if (openDrawer) {
        setIsCartOpen(true);
      } else {
        showToast(`${product.name} added to your bag`);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, quantity } : item)));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const toggleWishlist = useCallback(
    (product: Product) => {
      setWishlist((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          showToast(`Removed ${product.name} from wishlist`);
          return prev.filter((id) => id !== product.id);
        }
        showToast(`Saved ${product.name} to wishlist`);
        return [product.id, ...prev];
      });
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (next: Partial<AccountProfile>) => {
      setProfile((prev) => ({ ...prev, ...next }));
      showToast('Account details updated');
    },
    [showToast]
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      setProfile((prev) => ({
        ...prev,
        email: email.trim() || prev.email,
        newsletterSubscribed: true,
      }));
      showToast('Welcome to the HER CHOICE Girl Gang!');
    },
    [showToast]
  );

  const recordOrder = useCallback(
    (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>): OrderRecord => {
      const newOrder: OrderRecord = {
        ...order,
        id: `HC-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toLocaleDateString('en-PK', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        status: 'Sent to WhatsApp Concierge',
      };
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    },
    []
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast(`Order ${orderId} updated to ${status}`);
    },
    [showToast]
  );

  const { cartCount, cartSubtotal, cartSavings, cartShipping, cartTotal } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let savings = 0;

    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      count += item.quantity;
      subtotal += product.price * item.quantity;
      if (product.originalPrice && product.originalPrice > product.price) {
        savings += (product.originalPrice - product.price) * item.quantity;
      }
    }

    const shipping = calculateShipping(subtotal);
    return {
      cartCount: count,
      cartSubtotal: subtotal,
      cartSavings: savings,
      cartShipping: shipping,
      cartTotal: subtotal + shipping,
    };
  }, [cart, products]);

  const value: StoreContextValue = {
    route,
    navigate,
    routeHref: routeToHash,
    products,
    getProductBySlug,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    whatsappNumber,
    setWhatsappNumber,
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    cartShipping,
    cartTotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    wishlist,
    isWishlisted,
    toggleWishlist,
    profile,
    updateProfile,
    subscribeNewsletter,
    orders,
    recordOrder,
    updateOrderStatus,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    whatsappOrderModal,
    openWhatsAppOrder,
    closeWhatsAppOrder,
    savedCustomerInfo,
    saveCustomerInfo,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
