import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { StoreProvider, routeToHash, useStore } from './context/StoreContext';
import { usePageTransitionMotion } from './utils/useBoutiqueMotion';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { AIChatbot } from './components/AIChatbot';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import {
  AboutPage,
  ContactPage,
  PrivacyPolicyPage,
  ReturnPolicyPage,
  ShippingPolicyPage,
} from './pages/BrandPages';

const BoutiqueShell: React.FC = () => {
  const { route, toast } = useStore();
  const routeKey = routeToHash(route);
  const pageMotionRef = usePageTransitionMotion(routeKey);

  const renderPage = () => {
    switch (route.name) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <CatalogPage />;
      case 'category':
        return (
          <CatalogPage
            activeCategory={route.category}
            activeSubCategory={route.subCategory}
            activeDressCollection={route.dressCollection}
          />
        );
      case 'product':
        return <ProductDetailPage slug={route.slug} />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartPage />;
      case 'account':
        return <AccountPage />;
      case 'admin':
        return <AdminPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy-policy':
        return <PrivacyPolicyPage />;
      case 'return-policy':
        return <ReturnPolicyPage />;
      case 'shipping-policy':
        return <ShippingPolicyPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8FB] text-[#3D1C2A]">
      <Header />

      <main ref={pageMotionRef} key={routeKey} className="flex-1">
        {renderPage()}
      </main>

      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <WhatsAppOrderModal />
      <FloatingWhatsApp />
      <AIChatbot />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50 bg-[#3D1C2A] text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 max-w-xs sm:max-w-sm border border-[#7D5263]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F49ABB] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <BoutiqueShell />
    </StoreProvider>
  );
}
