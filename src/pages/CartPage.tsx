import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CustomerDetails } from '../types/boutique';
import { FREE_SHIPPING_THRESHOLD, formatPKR } from '../utils/pricing';
import { formatWhatsAppDisplay, isValidPakistanOrIntlPhone } from '../utils/whatsapp';
import { CrownLogo, ProductVisual, RibbonBowDivider } from '../components/BoutiqueMotifs';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    cartShipping,
    cartTotal,
    getProductById,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
    routeHref,
    savedCustomerInfo,
    saveCustomerInfo,
    openWhatsAppOrder,
    recordOrder,
    showToast,
    whatsappNumber,
  } = useStore();

  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: savedCustomerInfo?.fullName || '',
    phone: savedCustomerInfo?.phone || '',
    whatsappNumber: savedCustomerInfo?.whatsappNumber || savedCustomerInfo?.phone || '',
    city: savedCustomerInfo?.city || '',
    address: savedCustomerInfo?.address || '',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  const resolvedItems = cart
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const validateCustomer = (): boolean => {
    if (!customer.fullName.trim() || customer.fullName.trim().length < 3) {
      setFormError('Please enter your full name (at least 3 letters).');
      return false;
    }
    if (!isValidPakistanOrIntlPhone(customer.phone)) {
      setFormError('Please enter a valid mobile number (e.g. 0300-1234567).');
      return false;
    }
    const waValue = (customer.whatsappNumber || customer.phone).trim();
    if (!isValidPakistanOrIntlPhone(waValue)) {
      setFormError('Please enter a valid WhatsApp number (e.g. 0316-8665762).');
      return false;
    }
    if (!customer.city.trim() || customer.city.trim().length < 2) {
      setFormError('Please enter your delivery city.');
      return false;
    }
    const cleanAddress = customer.address.trim();
    if (cleanAddress.length < 10 || cleanAddress.split(/\s+/).filter(Boolean).length < 2) {
      setFormError('Please enter your complete home delivery address (house, street, block/sector).');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleOpenWhatsAppCheckout = () => {
    setFormError('');
    openWhatsAppOrder({
      mode: 'cart',
      prefillCustomer: {
        ...customer,
        whatsappNumber: customer.whatsappNumber?.trim() || customer.phone.trim(),
      },
    });
  };

  const handleDirectCheckout = () => {
    if (!validateCustomer()) return;
    const normalizedCustomer: CustomerDetails = {
      ...customer,
      fullName: customer.fullName.trim(),
      phone: customer.phone.trim(),
      whatsappNumber: (customer.whatsappNumber || customer.phone).trim(),
      city: customer.city.trim(),
      address: customer.address.trim(),
      notes: customer.notes?.trim() || '',
    };
    saveCustomerInfo(normalizedCustomer);
    const created = recordOrder({
      items: resolvedItems.map((entry) => ({
        name: entry.product.name,
        quantity: entry.quantity,
        unitPrice: entry.product.price,
        variant: entry.selectedVariant,
        size: entry.selectedSize,
      })),
      subtotal: cartSubtotal,
      shipping: cartShipping,
      total: cartTotal,
      channel: 'Boutique Checkout',
      customerName: normalizedCustomer.fullName,
      customerCity: normalizedCustomer.city,
    });
    clearCart();
    setPlacedOrderId(created.id);
    showToast(`Order ${created.id} confirmed!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4" />
          <span>Boutique Shopping Bag</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A]">
          Your Shopping Cart ({cartCount})
        </h1>
        <RibbonBowDivider className="pt-1" />
      </div>

      {placedOrderId && resolvedItems.length === 0 ? (
        <div className="max-w-lg mx-auto text-center py-14 px-6 bg-[#FFF2F6] rounded-3xl border border-[#F3D5E0] space-y-4">
          <div className="w-16 h-16 rounded-full bg-white border border-[#F3D5E0] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#D62872]" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A]">
            Order {placedOrderId} Confirmed
          </h2>
          <p className="text-sm text-[#5A3041]">
            Thank you, {customer.fullName}! Track your order anytime in your Account salon or message our WhatsApp concierge.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate({ name: 'account' })}
              className="bg-[#D62872] text-white text-sm font-semibold px-6 py-2.5 rounded-full cursor-pointer"
            >
              View Order Tracking
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'shop' })}
              className="bg-white border border-[#E5B8C9] text-[#3D1C2A] text-sm font-semibold px-6 py-2.5 rounded-full cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      ) : resolvedItems.length === 0 ? (
        <div className="max-w-lg mx-auto text-center py-14 px-6 bg-[#FFF2F6] rounded-3xl border border-[#F3D5E0]">
          <div className="w-16 h-16 rounded-full bg-white border border-[#F3D5E0] flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7 text-[#D62872]" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A] mb-2">
            Your shopping bag is currently empty
          </h2>
          <p className="text-sm text-[#6E4455] mb-6">
            Add dresses, rose skincare, perfumes, or plush teddy bears to unlock complimentary delivery above {formatPKR(FREE_SHIPPING_THRESHOLD)}.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'shop' })}
            className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold px-7 py-3 rounded-full cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Itemized Bag */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between pb-2">
              <a
                href={routeHref({ name: 'shop' })}
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ name: 'shop' });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D62872] hover:text-[#9E2157]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Continue Shopping</span>
              </a>

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-[#8E5B6F] hover:text-[#D62872] cursor-pointer"
              >
                Clear Cart
              </button>
            </div>

            {resolvedItems.map((entry) => (
              <div
                key={entry.key}
                className="bg-white rounded-2xl border border-[#F3D5E0] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <a
                  href={routeHref({ name: 'product', slug: entry.product.slug })}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate({ name: 'product', slug: entry.product.slug });
                  }}
                  className="w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-[#F6E2EA]"
                >
                  <ProductVisual product={entry.product} />
                </a>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#8E5B6F]">{entry.product.categoryLabel}</p>
                  <a
                    href={routeHref({ name: 'product', slug: entry.product.slug })}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate({ name: 'product', slug: entry.product.slug });
                    }}
                    className="font-serif text-lg font-semibold text-[#3D1C2A] hover:text-[#D62872] transition-colors"
                  >
                    {entry.product.name}
                  </a>

                  {(entry.selectedVariant || entry.selectedSize) && (
                    <p className="text-xs text-[#7D5263] mt-0.5">
                      {[entry.selectedVariant, entry.selectedSize].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  <p className="text-xs text-[#7D5263] mt-1 tabular-nums">
                    Unit Price: {formatPKR(entry.product.price)}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                  <div className="inline-flex items-center border border-[#E5B8C9] rounded-full bg-[#FFF9FB]">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(entry.key, entry.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-2 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold tabular-nums text-[#3D1C2A]">
                      {entry.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(entry.key, entry.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-[#D62872] tabular-nums">
                      {formatPKR(entry.product.price * entry.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(entry.key)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="p-1.5 text-[#9B6B7D] hover:text-[#D62872] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Delivery & Checkout */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-7 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A]">
              Checkout &amp; Delivery Details
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">Full Name</label>
                <input
                  type="text"
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={customer.whatsappNumber ?? ''}
                    onChange={(e) =>
                      setCustomer({ ...customer, whatsappNumber: e.target.value })
                    }
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">City</label>
                <input
                  type="text"
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  placeholder="Lahore, Karachi, Islamabad..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  placeholder="House, street, sector / block..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                  Payment Preference
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Cash on Delivery', 'Bank Transfer'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setCustomer({ ...customer, paymentMethod: method })}
                      className={`py-2 px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        customer.paymentMethod === method
                          ? 'bg-[#FCE6EE] border-[#D62872] text-[#9E2157]'
                          : 'bg-white border-[#E8C4D2] text-[#5A3041]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                  Gift Ribbon Note (Optional)
                </label>
                <input
                  type="text"
                  value={customer.notes}
                  onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                  placeholder="Add a sweet card message..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#F3D5E0] space-y-2 text-sm">
              <div className="flex justify-between text-[#5A3041]">
                <span>Bag Subtotal</span>
                <span className="font-medium tabular-nums">{formatPKR(cartSubtotal)}</span>
              </div>
              {cartSavings > 0 && (
                <div className="flex justify-between text-[#D62872]">
                  <span>Discount Savings</span>
                  <span className="font-medium tabular-nums">-{formatPKR(cartSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A3041]">
                <span>Nationwide Delivery</span>
                <span className="font-medium tabular-nums">
                  {cartShipping === 0 ? 'Complimentary (Free)' : formatPKR(cartShipping)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-[#3D1C2A] pt-3 border-t border-[#F3D5E0]">
                <span>Grand Total</span>
                <span className="tabular-nums text-[#D62872]">{formatPKR(cartTotal)}</span>
              </div>
            </div>

            {formError && <p className="text-xs font-medium text-[#D62872]">{formError}</p>}

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleOpenWhatsAppCheckout}
                className="w-full bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold py-3.5 px-5 rounded-full flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp ({formatWhatsAppDisplay(whatsappNumber)})</span>
              </button>

              <button
                type="button"
                onClick={handleDirectCheckout}
                className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold py-3 px-5 rounded-full cursor-pointer transition-colors"
              >
                Confirm Boutique COD Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
