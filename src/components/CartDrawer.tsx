import React from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatPKR } from '../utils/pricing';
import { ProductVisual } from './BoutiqueMotifs';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartSavings,
    cartShipping,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    navigate,
    getProductById,
    openWhatsAppOrder,
  } = useStore();

  if (!isCartOpen) return null;

  const resolvedItems = cart
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPercent = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleOpenCartWhatsAppOrder = () => {
    if (resolvedItems.length === 0) return;
    openWhatsAppOrder({ mode: 'cart' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#3D1C2A]/40 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="relative w-full max-w-md bg-[#FFF9FB] h-full shadow-2xl border-l border-[#F3D5E0] flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F3D5E0] bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D62872]" />
            <h2 className="font-serif text-xl font-semibold text-[#3D1C2A]">
              Your Shopping Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#7D5263] hover:text-[#3D1C2A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-[#FFF2F6] border-b border-[#F3D5E0]">
          <p className="text-xs font-medium text-[#5A3041] mb-1.5">
            {remainingForFreeShipping === 0
              ? 'You unlocked Complimentary Nationwide Delivery & Satin Gift Wrap!'
              : `Add ${formatPKR(remainingForFreeShipping)} more for Complimentary Nationwide Delivery`}
          </p>
          <div className="w-full h-1.5 bg-[#F6DAE4] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D62872] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#FCEAF0] flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#D62872]" />
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#3D1C2A] mb-2">
                Your bag is awaiting its first treasure
              </h3>
              <p className="text-sm text-[#7D5263] max-w-xs mb-6">
                Explore blush silk dresses, velvet beauty suites, perfumes, and plush teddy bears.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate({ name: 'shop' });
                }}
                className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-medium px-6 py-2.5 rounded-full cursor-pointer"
              >
                Explore Shop All
              </button>
            </div>
          ) : (
            resolvedItems.map((entry) => (
              <div
                key={entry.key}
                className="flex gap-3.5 p-3 rounded-xl bg-white border border-[#F3D5E0]"
              >
                <a
                  href={`#/product/${entry.product.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setIsCartOpen(false);
                    navigate({ name: 'product', slug: entry.product.slug });
                  }}
                  className="w-20 h-20 rounded-lg overflow-hidden shrink-0 border border-[#F6E2EA]"
                >
                  <ProductVisual product={entry.product} />
                </a>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={`#/product/${entry.product.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        setIsCartOpen(false);
                        navigate({ name: 'product', slug: entry.product.slug });
                      }}
                      className="text-sm font-semibold text-[#3D1C2A] hover:text-[#D62872] transition-colors line-clamp-1"
                    >
                      {entry.product.name}
                    </a>
                    <button
                      type="button"
                      onClick={() => removeFromCart(entry.key)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="text-[#9B6B7D] hover:text-[#D62872] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {(entry.selectedVariant || entry.selectedSize) && (
                    <p className="text-xs text-[#7D5263] mt-0.5">
                      {[entry.selectedVariant, entry.selectedSize].filter(Boolean).join(' · ')}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#EBC6D4] rounded-lg bg-[#FFF9FB]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(entry.key, entry.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums text-[#3D1C2A]">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(entry.key, entry.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#3D1C2A] tabular-nums">
                      {formatPKR(entry.product.price * entry.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="p-6 border-t border-[#F3D5E0] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5A3041]">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{formatPKR(cartSubtotal)}</span>
              </div>
              {cartSavings > 0 && (
                <div className="flex justify-between text-[#D62872]">
                  <span>Boutique Savings</span>
                  <span className="font-medium tabular-nums">-{formatPKR(cartSavings)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A3041]">
                <span>Nationwide Delivery</span>
                <span className="font-medium tabular-nums">
                  {cartShipping === 0 ? 'Complimentary' : formatPKR(cartShipping)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#3D1C2A] pt-2 border-t border-[#F3D5E0]">
                <span>Total</span>
                <span className="tabular-nums">{formatPKR(cartTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleOpenCartWhatsAppOrder}
                className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold py-3 px-4 rounded-full flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate({ name: 'cart' });
                }}
                className="w-full py-2.5 px-4 rounded-full border border-[#E5B8C9] text-[#5A3041] hover:bg-[#FFF2F6] text-sm font-medium transition-colors cursor-pointer"
              >
                Review Full Cart &amp; Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
