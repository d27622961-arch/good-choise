import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Home,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/boutique';
import { calculateShipping, formatPKR } from '../utils/pricing';
import { prefersReducedMotion } from '../utils/useBoutiqueMotion';
import {
  buildCompleteOrderWhatsAppUrl,
  CartOrderItem,
  formatWhatsAppDisplay,
  isValidPakistanOrIntlPhone,
} from '../utils/whatsapp';
import { CrownLogo, ProductVisual } from './BoutiqueMotifs';

interface FormFields {
  fullName: string;
  mobileNumber: string;
  whatsappNumber: string;
  sameAsMobile: boolean;
  city: string;
  address: string;
  notes: string;
}

type FieldErrorKey =
  | 'items'
  | 'fullName'
  | 'mobileNumber'
  | 'whatsappNumber'
  | 'city'
  | 'address';

type FormErrors = Partial<Record<FieldErrorKey, string>>;

const POPULAR_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
  'Sargodha',
];

export const WhatsAppOrderModal: React.FC = () => {
  const {
    whatsappOrderModal,
    closeWhatsAppOrder,
    products,
    cart,
    getProductById,
    updateCartQuantity,
    savedCustomerInfo,
    saveCustomerInfo,
    recordOrder,
    showToast,
    whatsappNumber: storeWhatsappNumber,
  } = useStore();

  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const stepBodyRef = useRef<HTMLDivElement>(null);
  const fullNameInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const whatsappInputRef = useRef<HTMLInputElement>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);

  const [step, setStep] = useState<'form' | 'summary'>('form');
  const [singleProduct, setSingleProduct] = useState<Product | null>(null);
  const [singleQty, setSingleQty] = useState<number>(1);
  const [singleVariant, setSingleVariant] = useState<string | undefined>(undefined);
  const [singleSize, setSingleSize] = useState<string | undefined>(undefined);

  // For concierge / floating button when cart is empty: list of picked catalog items
  const [conciergeItems, setConciergeItems] = useState<CartOrderItem[]>([]);
  const [pickerQuery, setPickerQuery] = useState('');

  const [form, setForm] = useState<FormFields>({
    fullName: '',
    mobileNumber: '',
    whatsappNumber: '',
    sameAsMobile: true,
    city: '',
    address: '',
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // Sync modal state whenever launch payload changes
  useEffect(() => {
    if (!whatsappOrderModal) return;

    setStep('form');
    setErrors({});
    setPickerQuery('');

    const prefill =
      whatsappOrderModal.mode === 'cart' ? whatsappOrderModal.prefillCustomer : undefined;

    const initialName = prefill?.fullName?.trim() || savedCustomerInfo?.fullName || '';
    const initialMobile = prefill?.phone?.trim() || savedCustomerInfo?.phone || '';
    const initialWa =
      prefill?.whatsappNumber?.trim() ||
      savedCustomerInfo?.whatsappNumber ||
      initialMobile;
    const isSame = !initialWa || initialWa === initialMobile;

    setForm({
      fullName: initialName,
      mobileNumber: initialMobile,
      whatsappNumber: isSame ? initialMobile : initialWa,
      sameAsMobile: isSame,
      city: prefill?.city?.trim() || savedCustomerInfo?.city || '',
      address: prefill?.address?.trim() || savedCustomerInfo?.address || '',
      notes: prefill?.notes || '',
    });

    if (whatsappOrderModal.mode === 'product') {
      setSingleProduct(whatsappOrderModal.product);
      setSingleQty(Math.max(1, whatsappOrderModal.quantity ?? 1));
      setSingleVariant(
        whatsappOrderModal.selectedVariant ?? whatsappOrderModal.product.variants?.[0]
      );
      setSingleSize(whatsappOrderModal.selectedSize ?? whatsappOrderModal.product.sizes?.[0]);
      setConciergeItems([]);
    } else if (whatsappOrderModal.mode === 'concierge') {
      setSingleProduct(null);
      setConciergeItems([]);
    } else {
      setSingleProduct(null);
      setConciergeItems([]);
    }
  }, [whatsappOrderModal, savedCustomerInfo]);

  // Lock body scroll & Escape key handling while open
  useEffect(() => {
    if (!whatsappOrderModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleAnimatedClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [whatsappOrderModal]);

  // GSAP popup entrance animation
  useEffect(() => {
    if (!whatsappOrderModal || prefersReducedMotion()) return;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' }
      );
      gsap.fromTo(
        dialog,
        { opacity: 0, y: 28, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.38,
          ease: 'back.out(1.35)',
          clearProps: 'transform,opacity',
        }
      );
    });

    return () => ctx.revert();
  }, [whatsappOrderModal]);

  // GSAP step transition animation
  useEffect(() => {
    if (!whatsappOrderModal || prefersReducedMotion()) return;
    const body = stepBodyRef.current;
    if (!body) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        body,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.26, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    });

    return () => ctx.revert();
  }, [step, whatsappOrderModal]);

  const handleAnimatedClose = () => {
    if (prefersReducedMotion() || !dialogRef.current || !backdropRef.current) {
      closeWhatsAppOrder();
      return;
    }

    gsap.to(backdropRef.current, { opacity: 0, duration: 0.18, ease: 'power2.in' });
    gsap.to(dialogRef.current, {
      opacity: 0,
      y: 16,
      scale: 0.97,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: () => {
        closeWhatsAppOrder();
      },
    });
  };

  // Resolve active order items cleanly across modes
  const resolvedCartItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        return {
          key: item.key,
          product,
          quantity: item.quantity,
          selectedVariant: item.selectedVariant,
          selectedSize: item.selectedSize,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [cart, getProductById]);

  const orderItems: CartOrderItem[] = useMemo(() => {
    if (!whatsappOrderModal) return [];
    if (whatsappOrderModal.mode === 'product' && singleProduct) {
      return [
        {
          product: singleProduct,
          quantity: singleQty,
          selectedVariant: singleVariant,
          selectedSize: singleSize,
        },
      ];
    }
    if (whatsappOrderModal.mode === 'cart') {
      return resolvedCartItems.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        selectedVariant: item.selectedVariant,
        selectedSize: item.selectedSize,
      }));
    }
    return conciergeItems;
  }, [
    whatsappOrderModal,
    singleProduct,
    singleQty,
    singleVariant,
    singleSize,
    resolvedCartItems,
    conciergeItems,
  ]);

  const subtotal = useMemo(
    () => orderItems.reduce((sum, item) => sum + item.product.price * Math.max(1, item.quantity), 0),
    [orderItems]
  );
  const shipping = useMemo(() => calculateShipping(subtotal), [subtotal]);
  const totalAmount = subtotal + shipping;

  // Filtered boutique catalog for concierge product selector (zero manual name typing!)
  const pickerCatalog = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    const pool = q
      ? products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.categoryLabel.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q)
        )
      : products.filter((p) => p.trending || p.isBestSeller || p.category === 'watches' || p.category === 'teddy-bears');
    return pool.slice(0, 12);
  }, [products, pickerQuery]);

  if (!whatsappOrderModal) return null;

  const effectiveWhatsapp = form.sameAsMobile ? form.mobileNumber : form.whatsappNumber;

  const handleMobileChange = (val: string) => {
    setForm((prev) => ({
      ...prev,
      mobileNumber: val,
      whatsappNumber: prev.sameAsMobile ? val : prev.whatsappNumber,
    }));
    if (errors.mobileNumber || (form.sameAsMobile && errors.whatsappNumber)) {
      setErrors((prev) => ({
        ...prev,
        mobileNumber: undefined,
        whatsappNumber: form.sameAsMobile ? undefined : prev.whatsappNumber,
      }));
    }
  };

  const handleToggleSameAsMobile = (checked: boolean) => {
    setForm((prev) => ({
      ...prev,
      sameAsMobile: checked,
      whatsappNumber: checked ? prev.mobileNumber : prev.whatsappNumber,
    }));
    if (checked) {
      setErrors((prev) => ({ ...prev, whatsappNumber: undefined }));
    }
  };

  const handlePickConciergeProduct = (product: Product) => {
    setConciergeItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity: 1,
          selectedVariant: product.variants?.[0],
          selectedSize: product.sizes?.[0],
        },
      ];
    });
    setErrors((prev) => ({ ...prev, items: undefined }));
  };

  const updateConciergeQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setConciergeItems((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setConciergeItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: nextQty } : item))
    );
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};

    if (orderItems.length === 0) {
      nextErrors.items = 'Please select at least one HER CHOICE product from the catalog above.';
    }

    const cleanName = form.fullName.trim();
    if (!cleanName || cleanName.length < 3 || !/[a-zA-Z]/.test(cleanName)) {
      nextErrors.fullName = 'Please enter your full name (at least 3 letters).';
    }

    if (!isValidPakistanOrIntlPhone(form.mobileNumber)) {
      nextErrors.mobileNumber = 'Please enter a valid mobile number (e.g. 0300-1234567).';
    }

    const waToCheck = form.sameAsMobile ? form.mobileNumber : form.whatsappNumber;
    if (!isValidPakistanOrIntlPhone(waToCheck)) {
      nextErrors.whatsappNumber = 'Please enter a valid WhatsApp number (e.g. 0316-8665762).';
    }

    if (!form.city.trim() || form.city.trim().length < 2) {
      nextErrors.city = 'Please enter your delivery city (e.g. Lahore, Karachi, Islamabad).';
    }

    const cleanAddress = form.address.trim();
    const addressWords = cleanAddress.split(/\s+/).filter(Boolean);
    if (cleanAddress.length < 10 || addressWords.length < 2) {
      nextErrors.address =
        'Please enter your complete home delivery address (house/flat no., street, block/sector).';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.fullName) fullNameInputRef.current?.focus();
      else if (nextErrors.mobileNumber) mobileInputRef.current?.focus();
      else if (nextErrors.whatsappNumber) whatsappInputRef.current?.focus();
      else if (nextErrors.city) cityInputRef.current?.focus();
      else if (nextErrors.address) addressInputRef.current?.focus();
      return false;
    }

    return true;
  };

  const handleSubmitOrderForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setStep('summary');
  };

  const completeWhatsAppUrl = buildCompleteOrderWhatsAppUrl(
    {
      items: orderItems,
      customer: {
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim(),
        whatsappNumber: effectiveWhatsapp.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
      },
      subtotal,
      shipping,
      total: totalAmount,
    },
    storeWhatsappNumber
  );

  const handleConfirmAndContinue = () => {
    saveCustomerInfo({
      fullName: form.fullName.trim(),
      phone: form.mobileNumber.trim(),
      whatsappNumber: effectiveWhatsapp.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      paymentMethod: 'Cash on Delivery',
      notes: form.notes.trim(),
    });

    recordOrder({
      items: orderItems.map((entry) => ({
        name: entry.product.name,
        quantity: entry.quantity,
        unitPrice: entry.product.price,
        variant: entry.selectedVariant,
        size: entry.selectedSize,
      })),
      subtotal,
      shipping,
      total: totalAmount,
      channel: whatsappOrderModal.mode === 'cart' ? 'Cart WhatsApp Checkout' : 'WhatsApp Direct',
      customerName: form.fullName.trim(),
      customerCity: form.city.trim(),
    });

    showToast('Opening WhatsApp with your complete HER CHOICE order');
    closeWhatsAppOrder();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-order-modal-title"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={handleAnimatedClose}
        className="fixed inset-0 bg-[#3D1C2A]/55 backdrop-blur-xs"
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div
        ref={dialogRef}
        className="relative w-full sm:max-w-2xl max-h-[94vh] sm:max-h-[90vh] bg-[#FFF9FB] rounded-t-3xl sm:rounded-3xl border border-[#F3D5E0] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Brand Header */}
        <div className="px-5 sm:px-7 py-4 bg-gradient-to-r from-[#FFF0F6] via-[#FCE1EC] to-[#F9D3E3] border-b border-[#F3D5E0] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-white border border-[#F3D5E0] flex items-center justify-center shadow-xs shrink-0">
              <CrownLogo className="w-6 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-[#9E2157]">
                  HER CHOICE
                </span>
                <span className="text-[11px] font-medium text-[#8D526A]">
                  · {step === 'form' ? 'Step 1 of 2' : 'Step 2 of 2'}
                </span>
              </div>
              <h2
                id="whatsapp-order-modal-title"
                className="text-xs sm:text-sm font-semibold text-[#3D1C2A] truncate"
              >
                {step === 'form'
                  ? 'Customer Delivery & WhatsApp Order Form'
                  : 'Review & Confirm Your WhatsApp Order'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnimatedClose}
            aria-label="Close order form"
            className="w-10 h-10 rounded-full bg-white/85 hover:bg-white border border-[#EBC6D4] text-[#5A3041] hover:text-[#D62872] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={stepBodyRef} className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {step === 'form' ? (
            <form id="hc-whatsapp-order-form" onSubmit={handleSubmitOrderForm} noValidate className="space-y-5">
              {/* Auto-Populated Product Section */}
              <div className="rounded-2xl bg-white border border-[#F3D5E0] p-4 space-y-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E2157]">
                    <ShoppingBag className="w-4 h-4 text-[#D62872]" />
                    <span>
                      {whatsappOrderModal.mode === 'cart'
                        ? `Selected Cart Items (${orderItems.length})`
                        : 'Selected Product Details'}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#7D5263]">Auto-populated</span>
                </div>

                {/* Single Product Mode */}
                {whatsappOrderModal.mode === 'product' && singleProduct && (
                  <div className="space-y-3">
                    <div className="flex gap-3.5 items-start">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#F3D5E0] bg-[#FFF5F8] shrink-0">
                        <ProductVisual product={singleProduct} priority />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-[11px] font-medium text-[#8D526A]">
                          {singleProduct.categoryLabel} · SKU {singleProduct.sku}
                        </p>
                        <p className="font-serif text-base font-bold text-[#3D1C2A] leading-snug">
                          {singleProduct.name}
                        </p>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#D62872] tabular-nums">
                            {formatPKR(singleProduct.price)}
                          </span>
                          {singleProduct.originalPrice &&
                            singleProduct.originalPrice > singleProduct.price && (
                              <span className="text-xs text-[#9E7585] line-through tabular-nums">
                                {formatPKR(singleProduct.originalPrice)}
                              </span>
                            )}
                        </div>
                      </div>
                    </div>

                    {/* Variant & Size options if present */}
                    {((singleProduct.variants && singleProduct.variants.length > 0) ||
                      (singleProduct.sizes && singleProduct.sizes.length > 0)) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {singleProduct.variants && singleProduct.variants.length > 0 && (
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6E4455] mb-1">
                              Style / Color
                            </label>
                            <select
                              value={singleVariant || singleProduct.variants[0]}
                              onChange={(e) => setSingleVariant(e.target.value)}
                              className="w-full px-3 py-2 rounded-full border border-[#E8C4D2] bg-[#FFF9FB] text-xs font-medium text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                            >
                              {singleProduct.variants.map((v) => (
                                <option key={v} value={v}>
                                  {v}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        {singleProduct.sizes && singleProduct.sizes.length > 0 && (
                          <div>
                            <label className="block text-[11px] font-semibold text-[#6E4455] mb-1">
                              Size
                            </label>
                            <select
                              value={singleSize || singleProduct.sizes[0]}
                              onChange={(e) => setSingleSize(e.target.value)}
                              className="w-full px-3 py-2 rounded-full border border-[#E8C4D2] bg-[#FFF9FB] text-xs font-medium text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                            >
                              {singleProduct.sizes.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Product Quantity Stepper */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F8E7EE]">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold text-[#5A3041]">Product Quantity:</span>
                        <div className="inline-flex items-center border border-[#E5B8C9] rounded-full bg-[#FFF9FB]">
                          <button
                            type="button"
                            onClick={() => setSingleQty((q) => Math.max(1, q - 1))}
                            aria-label="Decrease product quantity"
                            className="w-9 h-9 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-sm font-bold tabular-nums text-[#3D1C2A]">
                            {singleQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSingleQty((q) => q + 1)}
                            aria-label="Increase product quantity"
                            className="w-9 h-9 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="text-right text-xs">
                        <span className="text-[#7D5263]">Total (incl. delivery): </span>
                        <strong className="text-sm font-bold text-[#D62872] tabular-nums">
                          {formatPKR(totalAmount)}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cart Mode */}
                {whatsappOrderModal.mode === 'cart' && (
                  <div className="space-y-2.5">
                    {resolvedCartItems.length === 0 ? (
                      <p className="text-xs text-[#7D5263] py-2">
                        Your shopping bag is currently empty.
                      </p>
                    ) : (
                      <>
                        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                          {resolvedCartItems.map((entry) => (
                            <div
                              key={entry.key}
                              className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FFF9FB] border border-[#F6E2EA]"
                            >
                              <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#F3D5E0] shrink-0">
                                <ProductVisual product={entry.product} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm font-semibold text-[#3D1C2A] truncate">
                                  {entry.product.name}
                                </p>
                                <p className="text-[11px] text-[#7D5263] tabular-nums">
                                  {formatPKR(entry.product.price)} each
                                  {entry.selectedVariant ? ` · ${entry.selectedVariant}` : ''}
                                  {entry.selectedSize ? ` · ${entry.selectedSize}` : ''}
                                </p>
                              </div>
                              <div className="inline-flex items-center border border-[#E5B8C9] rounded-full bg-white shrink-0">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(entry.key, entry.quantity - 1)}
                                  aria-label={`Decrease quantity for ${entry.product.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2 text-xs font-bold tabular-nums text-[#3D1C2A]">
                                  {entry.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(entry.key, entry.quantity + 1)}
                                  aria-label={`Increase quantity for ${entry.product.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                              <span className="text-xs sm:text-sm font-bold text-[#D62872] tabular-nums shrink-0">
                                {formatPKR(entry.product.price * entry.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F8E7EE] text-xs">
                          <span className="text-[#6E4455]">
                            Delivery:{' '}
                            <strong className="text-[#3D1C2A]">
                              {shipping === 0 ? 'Complimentary (Free)' : formatPKR(shipping)}
                            </strong>
                          </span>
                          <span className="text-sm font-bold text-[#D62872] tabular-nums">
                            Total: {formatPKR(totalAmount)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Concierge Mode (Floating WhatsApp button when cart empty & not on PDP) */}
                {whatsappOrderModal.mode === 'concierge' && (
                  <div className="space-y-3">
                    {conciergeItems.length > 0 && (
                      <div className="space-y-2">
                        {conciergeItems.map((entry) => (
                          <div
                            key={entry.product.id}
                            className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FFF5F9] border border-[#F3D5E0]"
                          >
                            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#F3D5E0] shrink-0">
                              <ProductVisual product={entry.product} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#3D1C2A] truncate">
                                {entry.product.name}
                              </p>
                              <p className="text-[11px] text-[#7D5263] tabular-nums">
                                {formatPKR(entry.product.price)} each
                              </p>
                            </div>
                            <div className="inline-flex items-center border border-[#E5B8C9] rounded-full bg-white shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  updateConciergeQty(entry.product.id, entry.quantity - 1)
                                }
                                aria-label={`Decrease quantity for ${entry.product.name}`}
                                className="w-7 h-7 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 text-xs font-bold tabular-nums text-[#3D1C2A]">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateConciergeQty(entry.product.id, entry.quantity + 1)
                                }
                                aria-label={`Increase quantity for ${entry.product.name}`}
                                className="w-7 h-7 flex items-center justify-center text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => updateConciergeQty(entry.product.id, 0)}
                              aria-label={`Remove ${entry.product.name}`}
                              className="p-1.5 text-[#9B6B7D] hover:text-[#D62872] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        <div className="flex justify-between items-center text-xs pt-1 border-t border-[#F8E7EE]">
                          <span className="text-[#6E4455]">
                            Delivery: {shipping === 0 ? 'Complimentary' : formatPKR(shipping)}
                          </span>
                          <span className="font-bold text-sm text-[#D62872] tabular-nums">
                            Total: {formatPKR(totalAmount)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Quick Catalog Picker so Product Name & Price auto-populate without typing */}
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#5A3041]">
                        Select item(s) below to auto-fill product name &amp; price:
                      </p>
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#9E7585] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={pickerQuery}
                          onChange={(e) => setPickerQuery(e.target.value)}
                          placeholder="Search dresses, watches, teddy bears, perfumes..."
                          aria-label="Search boutique products to add"
                          className="w-full pl-9 pr-4 py-2 rounded-full border border-[#E8C4D2] bg-[#FFF9FB] text-xs text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                        {pickerCatalog.map((item) => {
                          const selected = conciergeItems.some((c) => c.product.id === item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handlePickConciergeProduct(item)}
                              className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-[#FCE6EE] border-[#D62872]'
                                  : 'bg-[#FFF9FB] border-[#F3D5E0] hover:border-[#D62872]'
                              }`}
                            >
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-[#F3D5E0]">
                                <ProductVisual product={item} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#3D1C2A] truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] font-bold text-[#D62872] tabular-nums">
                                  {formatPKR(item.price)}
                                </p>
                              </div>
                              <Plus className="w-4 h-4 text-[#D62872] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {errors.items && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.items}</span>
                  </p>
                )}
              </div>

              {/* Customer Delivery Form */}
              <div className="space-y-3.5">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="hc-order-fullname"
                    className="block text-xs font-semibold text-[#4A2233] mb-1.5"
                  >
                    Full Name <span className="text-[#D62872]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#B55B7E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={fullNameInputRef}
                      id="hc-order-fullname"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => {
                        setForm({ ...form, fullName: e.target.value });
                        if (errors.fullName) setErrors({ ...errors, fullName: undefined });
                      }}
                      placeholder="Enter your full name"
                      className={`w-full pl-11 pr-4 py-2.5 rounded-full border bg-white text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:ring-2 transition-all ${
                        errors.fullName
                          ? 'border-[#D62872] focus:ring-[#F8D0DF]'
                          : 'border-[#E8C4D2] focus:border-[#D62872] focus:ring-[#FCE6EE]'
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                {/* Mobile & WhatsApp Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="hc-order-mobile"
                      className="block text-xs font-semibold text-[#4A2233] mb-1.5"
                    >
                      Mobile Number <span className="text-[#D62872]">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#B55B7E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={mobileInputRef}
                        id="hc-order-mobile"
                        type="tel"
                        inputMode="tel"
                        value={form.mobileNumber}
                        onChange={(e) => handleMobileChange(e.target.value)}
                        placeholder="03XX-XXXXXXX"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-full border bg-white text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:ring-2 transition-all ${
                          errors.mobileNumber
                            ? 'border-[#D62872] focus:ring-[#F8D0DF]'
                            : 'border-[#E8C4D2] focus:border-[#D62872] focus:ring-[#FCE6EE]'
                        }`}
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] mt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.mobileNumber}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="hc-order-whatsapp"
                        className="block text-xs font-semibold text-[#4A2233]"
                      >
                        WhatsApp Number <span className="text-[#D62872]">*</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7D5263] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.sameAsMobile}
                          onChange={(e) => handleToggleSameAsMobile(e.target.checked)}
                          className="accent-[#D62872] w-3.5 h-3.5 rounded cursor-pointer"
                        />
                        <span>Same as mobile</span>
                      </label>
                    </div>
                    <div className="relative">
                      <MessageCircle className="w-4 h-4 text-[#B55B7E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={whatsappInputRef}
                        id="hc-order-whatsapp"
                        type="tel"
                        inputMode="tel"
                        value={effectiveWhatsapp}
                        disabled={form.sameAsMobile}
                        onChange={(e) => {
                          setForm({ ...form, whatsappNumber: e.target.value });
                          if (errors.whatsappNumber) {
                            setErrors({ ...errors, whatsappNumber: undefined });
                          }
                        }}
                        placeholder="03XX-XXXXXXX"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-full border text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:ring-2 transition-all ${
                          form.sameAsMobile ? 'bg-[#FFF5F8]' : 'bg-white'
                        } ${
                          errors.whatsappNumber
                            ? 'border-[#D62872] focus:ring-[#F8D0DF]'
                            : 'border-[#E8C4D2] focus:border-[#D62872] focus:ring-[#FCE6EE]'
                        }`}
                      />
                    </div>
                    {errors.whatsappNumber && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] mt-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors.whatsappNumber}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="hc-order-city"
                    className="block text-xs font-semibold text-[#4A2233] mb-1.5"
                  >
                    City <span className="text-[#D62872]">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#B55B7E] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={cityInputRef}
                      id="hc-order-city"
                      type="text"
                      list="hc-pk-cities"
                      value={form.city}
                      onChange={(e) => {
                        setForm({ ...form, city: e.target.value });
                        if (errors.city) setErrors({ ...errors, city: undefined });
                      }}
                      placeholder="e.g. Lahore, Karachi, Islamabad, Rawalpindi"
                      className={`w-full pl-11 pr-4 py-2.5 rounded-full border bg-white text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:ring-2 transition-all ${
                        errors.city
                          ? 'border-[#D62872] focus:ring-[#F8D0DF]'
                          : 'border-[#E8C4D2] focus:border-[#D62872] focus:ring-[#FCE6EE]'
                      }`}
                    />
                    <datalist id="hc-pk-cities">
                      {POPULAR_CITIES.map((cityName) => (
                        <option key={cityName} value={cityName} />
                      ))}
                    </datalist>
                  </div>
                  {errors.city && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                {/* Complete Home Delivery Address */}
                <div>
                  <label
                    htmlFor="hc-order-address"
                    className="block text-xs font-semibold text-[#4A2233] mb-1.5"
                  >
                    Complete Home Delivery Address <span className="text-[#D62872]">*</span>
                  </label>
                  <div className="relative">
                    <Home className="w-4 h-4 text-[#B55B7E] absolute left-4 top-3.5 pointer-events-none" />
                    <textarea
                      ref={addressInputRef}
                      id="hc-order-address"
                      rows={2}
                      value={form.address}
                      onChange={(e) => {
                        setForm({ ...form, address: e.target.value });
                        if (errors.address) setErrors({ ...errors, address: undefined });
                      }}
                      placeholder="House / Flat No., Street, Sector / Block, Near Landmark"
                      className={`w-full pl-11 pr-4 py-2.5 rounded-2xl border bg-white text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:ring-2 transition-all resize-none ${
                        errors.address
                          ? 'border-[#D62872] focus:ring-[#F8D0DF]'
                          : 'border-[#E8C4D2] focus:border-[#D62872] focus:ring-[#FCE6EE]'
                      }`}
                    />
                  </div>
                  {errors.address && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#C81E5A] mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.address}</span>
                    </p>
                  )}
                </div>

                {/* Additional Instructions (Optional) */}
                <div>
                  <label
                    htmlFor="hc-order-notes"
                    className="block text-xs font-semibold text-[#4A2233] mb-1.5"
                  >
                    Additional Instructions <span className="font-normal text-[#8D526A]">(Optional)</span>
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-[#B55B7E] absolute left-4 top-3.5 pointer-events-none" />
                    <textarea
                      id="hc-order-notes"
                      rows={2}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Gift ribbon note, preferred delivery time, or special request..."
                      className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-[#E8C4D2] bg-white text-sm text-[#3D1C2A] placeholder:text-[#A98291] focus:outline-none focus:border-[#D62872] focus:ring-2 focus:ring-[#FCE6EE] transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </form>
          ) : (
            /* Step 2: Order Summary Before Opening WhatsApp */
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#FFF2F6] border border-[#F3D5E0] p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#D62872] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#3D1C2A]">
                    Your delivery details are ready!
                  </p>
                  <p className="text-xs text-[#6E4455] mt-0.5">
                    Review your order summary below and tap{' '}
                    <strong>&ldquo;Confirm &amp; Continue to WhatsApp&rdquo;</strong> to send it to HER CHOICE ({formatWhatsAppDisplay(storeWhatsappNumber)}).
                  </p>
                </div>
              </div>

              {/* Customer Summary Card */}
              <div className="rounded-2xl bg-white border border-[#F3D5E0] p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-[#F8E7EE] pb-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E2157]">
                    <User className="w-4 h-4 text-[#D62872]" />
                    <span>Customer Delivery Information</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="text-xs font-semibold text-[#D62872] hover:text-[#9E2157] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt className="text-[#8D526A]">Full Name</dt>
                    <dd className="font-semibold text-[#3D1C2A] mt-0.5">{form.fullName.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8D526A]">City</dt>
                    <dd className="font-semibold text-[#3D1C2A] mt-0.5">{form.city.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8D526A]">Mobile Number</dt>
                    <dd className="font-semibold text-[#3D1C2A] mt-0.5 tabular-nums">
                      {form.mobileNumber.trim()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8D526A]">WhatsApp Number</dt>
                    <dd className="font-semibold text-[#3D1C2A] mt-0.5 tabular-nums">
                      {effectiveWhatsapp.trim()}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[#8D526A]">Complete Delivery Address</dt>
                    <dd className="font-semibold text-[#3D1C2A] mt-0.5 leading-relaxed">
                      {form.address.trim()}
                    </dd>
                  </div>
                  {form.notes.trim() && (
                    <div className="sm:col-span-2">
                      <dt className="text-[#8D526A]">Additional Instructions</dt>
                      <dd className="font-medium text-[#5A3041] mt-0.5">{form.notes.trim()}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Order Items Summary Card */}
              <div className="rounded-2xl bg-white border border-[#F3D5E0] p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E2157] border-b border-[#F8E7EE] pb-2.5">
                  <PackageCheck className="w-4 h-4 text-[#D62872]" />
                  <span>Order Summary ({orderItems.length} {orderItems.length === 1 ? 'item' : 'items'})</span>
                </div>

                <div className="space-y-2.5">
                  {orderItems.map((entry) => (
                    <div
                      key={`${entry.product.id}-${entry.selectedVariant || ''}-${entry.selectedSize || ''}`}
                      className="flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#F3D5E0] shrink-0">
                        <ProductVisual product={entry.product} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[#3D1C2A] truncate">
                          {entry.product.name}
                        </p>
                        <p className="text-[11px] text-[#7D5263] tabular-nums">
                          Qty: {entry.quantity} × {formatPKR(entry.product.price)}
                          {entry.selectedVariant ? ` · ${entry.selectedVariant}` : ''}
                          {entry.selectedSize ? ` · ${entry.selectedSize}` : ''}
                        </p>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-[#3D1C2A] tabular-nums shrink-0">
                        {formatPKR(entry.product.price * entry.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#F3D5E0] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5A3041]">
                    <span>Subtotal</span>
                    <span className="font-semibold tabular-nums">{formatPKR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5A3041]">
                    <span>Nationwide Delivery</span>
                    <span className="font-semibold tabular-nums">
                      {shipping === 0 ? 'Complimentary (Free)' : formatPKR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline text-base font-bold text-[#3D1C2A] pt-2 border-t border-[#F8E7EE]">
                    <span>Total Order Amount</span>
                    <span className="text-lg text-[#D62872] tabular-nums">
                      {formatPKR(totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#7D5263]">
                <Sparkles className="w-3.5 h-3.5 text-[#D62872]" />
                <span>Cash on Delivery &amp; Satin Gift Packaging · Official WhatsApp {formatWhatsAppDisplay(storeWhatsappNumber)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="px-5 sm:px-7 py-4 bg-white border-t border-[#F3D5E0] shrink-0">
          {step === 'form' ? (
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleAnimatedClose}
                className="w-full sm:w-auto px-5 py-3 rounded-full border border-[#E8C4D2] text-[#5A3041] hover:bg-[#FFF2F6] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="hc-whatsapp-order-form"
                className="w-full sm:flex-1 sm:max-w-xs py-3 px-6 rounded-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <PackageCheck className="w-4 h-4 shrink-0" />
                <span>Submit Order</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="w-full sm:w-auto px-5 py-3 rounded-full border border-[#E8C4D2] text-[#5A3041] hover:bg-[#FFF2F6] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Edit Details</span>
              </button>
              <a
                href={completeWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleConfirmAndContinue}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-full bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Confirm &amp; Continue to WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
