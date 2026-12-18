import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatWhatsAppDisplay } from '../utils/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const { whatsappNumber, route, cart, getProductBySlug, openWhatsAppOrder } = useStore();

  const handleOpenFloatingOrder = () => {
    if (route.name === 'product') {
      const currentProduct = getProductBySlug(route.slug);
      if (currentProduct) {
        openWhatsAppOrder({
          mode: 'product',
          product: currentProduct,
          quantity: 1,
          selectedVariant: currentProduct.variants?.[0],
          selectedSize: currentProduct.sizes?.[0],
        });
        return;
      }
    }

    if (cart.length > 0) {
      openWhatsAppOrder({ mode: 'cart' });
      return;
    }

    openWhatsAppOrder({ mode: 'concierge' });
  };

  return (
    <button
      type="button"
      onClick={handleOpenFloatingOrder}
      aria-label={`Order with HER CHOICE on WhatsApp (${formatWhatsAppDisplay(whatsappNumber)})`}
      className="fixed bottom-16 right-3 sm:bottom-16 sm:right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1EB954] text-white shadow-xl hover:shadow-2xl transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D1C2A] cursor-pointer"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-xs font-semibold whitespace-nowrap">
        WhatsApp Order
      </span>
    </button>
  );
};
