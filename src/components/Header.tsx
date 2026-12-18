import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { RouteView } from '../types/boutique';
import { formatPKR } from '../utils/pricing';
import { buildConciergeWhatsAppUrl, formatWhatsAppDisplay } from '../utils/whatsapp';
import { CrownLogo } from './BoutiqueMotifs';

interface NavEntry {
  label: string;
  route: RouteView;
  hasChevron?: boolean;
}

const PRIMARY_NAV: NavEntry[] = [
  { label: 'Home', route: { name: 'home' }, hasChevron: true },
  { label: 'Shop All', route: { name: 'shop' }, hasChevron: true },
  { label: 'Beauty', route: { name: 'category', category: 'beauty' }, hasChevron: true },
  { label: 'Accessories', route: { name: 'category', category: 'accessories' }, hasChevron: true },
  { label: 'Watches', route: { name: 'category', category: 'watches' }, hasChevron: true },
  { label: 'Lifestyle', route: { name: 'category', category: 'lifestyle' }, hasChevron: true },
  { label: 'Teddy Bears', route: { name: 'category', category: 'teddy-bears' } },
  { label: 'Perfumes', route: { name: 'category', category: 'perfumes' } },
  { label: 'Bags', route: { name: 'category', category: 'bags' } },
];

const SECONDARY_NAV: NavEntry[] = [
  { label: 'Skincare', route: { name: 'category', category: 'skincare' } },
  { label: 'Jewellery', route: { name: 'category', category: 'jewellery' } },
  { label: 'Wishlist', route: { name: 'wishlist' } },
  { label: 'Shopping Cart', route: { name: 'cart' } },
  { label: 'Account & Orders', route: { name: 'account' } },
  { label: 'Admin Dashboard', route: { name: 'admin' } },
  { label: 'About Us', route: { name: 'about' } },
  { label: 'Contact Us', route: { name: 'contact' } },
  { label: 'Shipping Policy', route: { name: 'shipping-policy' } },
  { label: 'Return & Exchange Policy', route: { name: 'return-policy' } },
  { label: 'Privacy Policy', route: { name: 'privacy-policy' } },
];

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    routeHref,
    products,
    cartCount,
    wishlist,
    whatsappNumber,
    setIsCartOpen,
    setIsSearchOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [inlineQuery, setInlineQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const inlineResults = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [inlineQuery, products]);

  const isNavActive = (target: RouteView): boolean => {
    if (route.name !== target.name) return false;
    if (route.name === 'category' && target.name === 'category') {
      return route.category === target.category;
    }
    return true;
  };

  const handleNavClick = (e: React.MouseEvent, target: RouteView) => {
    e.preventDefault();
    navigate(target);
    setMobileMenuOpen(false);
    setCatMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inlineResults.length > 0) {
      navigate({ name: 'product', slug: inlineResults[0].slug });
      setInlineQuery('');
      setSearchFocused(false);
    } else {
      setIsSearchOpen(true);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 shadow-xs">
        {/* 1. Top Vibrant Pink Announcement Bar */}
        <div className="bg-gradient-to-r from-[#D81D6D] via-[#DF206F] to-[#E83A84] text-white text-[11px] sm:text-xs">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
            <p className="truncate font-medium">
              Free Shipping on Orders Above Rs. 3,000 <span className="mx-1.5 opacity-75">|</span> Easy Returns{' '}
              <span className="mx-1.5 opacity-75">|</span>{' '}
              <a
                href={routeHref({ name: 'shop' })}
                onClick={(e) => handleNavClick(e, { name: 'shop' })}
                className="underline decoration-white/85 underline-offset-2 hover:text-[#FCE6EE]"
              >
                Shop Now ♥
              </a>
            </p>
            <a
              href={routeHref({ name: 'account' })}
              onClick={(e) => handleNavClick(e, { name: 'account' })}
              aria-label="Track order or view account"
              className="hidden sm:inline-flex items-center justify-center p-1 text-white/95 hover:text-[#FCE6EE] transition-colors shrink-0"
            >
              <User className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* 2. Main Header Row: Crown HER CHOICE + Pill Search Bar + Account/Wishlist/Cart */}
        <div className="bg-gradient-to-r from-[#FFEAF2] via-[#FCE1EC] to-[#FFDCEB] border-b border-[#F4CFE0]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 lg:gap-6">
            {/* Brand Zone */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 -ml-2 text-[#3D1C2A] hover:text-[#DF206F] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <a
                href={routeHref({ name: 'home' })}
                onClick={(e) => handleNavClick(e, { name: 'home' })}
                className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
              >
                <CrownLogo className="w-10 h-8 transition-transform duration-300 group-hover:-translate-y-0.5" />
                <div className="leading-none">
                  <span className="font-serif text-xl sm:text-[26px] font-bold tracking-wider text-[#DF206F] block">
                    HER CHOICE
                  </span>
                  <span className="hidden sm:block font-serif italic text-[10px] sm:text-[11px] text-[#C83474] tracking-wide mt-0.5">
                    Your World. Your Style. Your Choice.
                  </span>
                </div>
              </a>
            </div>

            {/* Pill Search Bar */}
            <div className="hidden md:block flex-1 max-w-xl relative">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-white rounded-full border border-[#F1C7D8] p-0.5 shadow-2xs focus-within:border-[#DF206F]"
              >
                <input
                  type="search"
                  value={inlineQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setInlineQuery(e.target.value)}
                  placeholder="Search for your favourite product..."
                  aria-label="Search for your favourite product"
                  className="w-full pl-5 pr-3 py-1.5 text-xs sm:text-sm bg-transparent text-[#3D1C2A] placeholder:text-[#9D7887] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="bg-[#DF206F] hover:bg-[#C61B62] text-white w-11 h-8.5 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {searchFocused && inlineQuery.trim() !== '' && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#F3D5E0] shadow-xl p-2 z-50">
                  {inlineResults.length === 0 ? (
                    <p className="text-xs text-[#7D5263] px-3 py-2.5">
                      No products matched “{inlineQuery}”.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {inlineResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            navigate({ name: 'product', slug: item.slug });
                            setInlineQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#FFF2F6] text-left cursor-pointer"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover shrink-0 border border-[#F3D5E0]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#3D1C2A] truncate">{item.name}</p>
                            <p className="text-[11px] text-[#D62872] tabular-nums">
                              {item.categoryLabel} · {formatPKR(item.price)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Icons: Account, Wishlist, Cart */}
            <div className="flex items-center gap-4 sm:gap-5 shrink-0 text-[13px] font-medium text-[#3D1C2A]">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open product search"
                className="md:hidden p-2 text-[#3D1C2A] hover:text-[#DF206F] cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>

              <a
                href={routeHref({ name: 'account' })}
                onClick={(e) => handleNavClick(e, { name: 'account' })}
                className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#DF206F] transition-colors whitespace-nowrap"
              >
                <User className="w-4 h-4 text-[#DF206F]" />
                <span>Account</span>
              </a>

              <a
                href={routeHref({ name: 'wishlist' })}
                onClick={(e) => handleNavClick(e, { name: 'wishlist' })}
                className="relative inline-flex items-center gap-1.5 hover:text-[#DF206F] transition-colors whitespace-nowrap"
              >
                <span className="relative">
                  <Heart className="w-4 h-4 text-[#DF206F]" />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DF206F] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {wishlist.length}
                    </span>
                  )}
                </span>
                <span className="hidden sm:inline">Wishlist</span>
              </a>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="relative inline-flex items-center gap-1.5 hover:text-[#DF206F] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="relative">
                  <ShoppingBag className="w-4 h-4 text-[#DF206F]" />
                  <span className="absolute -top-2 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DF206F] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                </span>
                <span className="hidden sm:inline">Cart</span>
              </button>
            </div>
          </div>

          {/* 3. Navigation Bar Row: All Categories Button + Nav Menu */}
          <div className="hidden lg:block bg-gradient-to-r from-[#FFF8FB] via-[#FFF6FA] to-[#FFF0F6] border-t border-[#F6D7E5]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-6">
              {/* All Categories Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCatMenuOpen((prev) => !prev)}
                  className="bg-[#DF206F] hover:bg-[#C61B62] text-white text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shadow-xs"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>All Categories</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {catMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setCatMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl border border-[#F3D5E0] shadow-xl py-2 z-40">
                      <a
                        href={routeHref({ name: 'category', category: 'fashion', subCategory: 'dresses' })}
                        onClick={(e) =>
                          handleNavClick(e, { name: 'category', category: 'fashion', subCategory: 'dresses' })
                        }
                        className="flex items-center justify-between px-4 py-2 text-xs font-semibold text-[#DF206F] bg-[#FFF5F9] hover:bg-[#FCE6EE] border-b border-[#F6E2EA]"
                      >
                        <span>Luxury Dresses Collection</span>
                        <span className="text-[10px] text-[#AD3863]">15 Styles ♡</span>
                      </a>
                      {CATEGORIES.map((cat) => (
                        <a
                          key={cat.slug}
                          href={routeHref({ name: 'category', category: cat.slug })}
                          onClick={(e) => handleNavClick(e, { name: 'category', category: cat.slug })}
                          className="flex items-center justify-between px-4 py-2 text-xs font-medium text-[#3D1C2A] hover:bg-[#FFF2F6] hover:text-[#DF206F]"
                        >
                          <span>{cat.name}</span>
                          <span className="text-[10px] text-[#9E7585]">{cat.tagline}</span>
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Navigation Links */}
              <nav aria-label="Primary Boutique Navigation" className="flex items-center gap-4 xl:gap-5">
                {PRIMARY_NAV.map((item) => {
                  const active = isNavActive(item.route);
                  return (
                    <a
                      key={item.label}
                      href={routeHref(item.route)}
                      onClick={(e) => handleNavClick(e, item.route)}
                      className={`text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1 transition-colors ${
                        active
                          ? 'text-[#DF206F] font-semibold'
                          : 'text-[#3D1C2A] hover:text-[#DF206F]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.hasChevron && <ChevronDown className="w-3 h-3 opacity-65" />}
                    </a>
                  );
                })}
              </nav>

              <a
                href={routeHref({ name: 'admin' })}
                onClick={(e) => handleNavClick(e, { name: 'admin' })}
                className={`text-xs font-medium whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full border inline-flex items-center gap-1 transition-colors ${
                  route.name === 'admin'
                    ? 'bg-[#DF206F] border-[#DF206F] text-white'
                    : 'bg-white border-[#E9C7D6] text-[#3D1C2A] hover:border-[#DF206F] hover:text-[#DF206F]'
                }`}
              >
                <span>Admin</span>
                <ChevronDown className="w-3 h-3 opacity-65" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#3D1C2A]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-full max-w-xs bg-[#FFF9FB] h-full shadow-2xl border-r border-[#F3D5E0] flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3D5E0]">
              <div className="flex items-center gap-2">
                <CrownLogo className="w-6 h-5" />
                <span className="font-serif text-lg font-bold tracking-wider text-[#9E2157]">
                  HER CHOICE
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="p-2 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-6 flex-1">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B6B7D] mb-2">
                  Shop Categories
                </p>
                <div className="flex flex-col space-y-1">
                  <a
                    href={routeHref({ name: 'category', category: 'fashion', subCategory: 'dresses' })}
                    onClick={(e) =>
                      handleNavClick(e, { name: 'category', category: 'fashion', subCategory: 'dresses' })
                    }
                    className="px-3 py-2 rounded-lg text-sm font-semibold text-[#DF206F] bg-[#FFF2F6]"
                  >
                    Luxury Dresses Collection ♡
                  </a>
                  {PRIMARY_NAV.map((item) => (
                    <a
                      key={item.label}
                      href={routeHref(item.route)}
                      onClick={(e) => handleNavClick(e, item.route)}
                      className="px-3 py-2 rounded-lg text-sm font-medium text-[#3D1C2A] hover:bg-[#FFF2F6] hover:text-[#D62872]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#F3D5E0] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9B6B7D] mb-2">
                  More &amp; Client Care
                </p>
                <div className="flex flex-col space-y-1">
                  {SECONDARY_NAV.map((item) => (
                    <a
                      key={item.label}
                      href={routeHref(item.route)}
                      onClick={(e) => handleNavClick(e, item.route)}
                      className="px-3 py-2 rounded-lg text-sm text-[#5A3041] hover:bg-[#FFF2F6] hover:text-[#D62872]"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-[#F3D5E0] bg-[#FFF2F6]">
              <a
                href={buildConciergeWhatsAppUrl(undefined, whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full rose-satin-gradient text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm"
              >
                <span>WhatsApp · {formatWhatsAppDisplay(whatsappNumber)}</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
