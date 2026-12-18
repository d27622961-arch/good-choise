import React, { useMemo, useState } from 'react';
import { ArrowRight, Crown, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import {
  BLACK_DRESSES_META,
  CATEGORIES,
  DRESS_COLLECTIONS,
  DRESSES_COLLECTION_META,
  getCategoryMeta,
} from '../data/products';
import { CategorySlug, DressCollectionSlug, FashionSubCategory } from '../types/boutique';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent } from '../utils/pricing';
import { useScrollRevealGrid } from '../utils/useBoutiqueMotion';
import { CrownLogo, RibbonBowDivider } from '../components/BoutiqueMotifs';
import { ProductCard } from '../components/ProductCard';
import { BlackDressCard } from '../components/BlackDressCard';
import { DressCard } from '../components/DressCard';
import { TypewriterText } from '../components/TypewriterText';

interface CatalogPageProps {
  activeCategory?: CategorySlug;
  activeSubCategory?: FashionSubCategory;
  activeDressCollection?: DressCollectionSlug;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';
type CollectionFilter = 'all' | 'new' | 'bestsellers' | 'gifts' | 'offers';

export const CatalogPage: React.FC<CatalogPageProps> = ({
  activeCategory,
  activeSubCategory,
  activeDressCollection,
}) => {
  const { navigate, routeHref, products } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all');

  const isBlackDressesView = activeCategory === 'fashion' && activeSubCategory === 'black-dresses';
  const isDressesView = activeCategory === 'fashion' && activeSubCategory === 'dresses';
  const currentDressCollection: DressCollectionSlug = activeDressCollection || 'all';
  const activeDressMeta =
    DRESS_COLLECTIONS.find((c) => c.slug === currentDressCollection) || DRESS_COLLECTIONS[0];

  const categoryMeta = activeCategory ? getCategoryMeta(activeCategory, products) : null;
  const gridScopeRef = useScrollRevealGrid(
    `${activeCategory || 'all'}-${activeSubCategory || 'none'}-${currentDressCollection}-${sortBy}-${collectionFilter}`
  );

  const blackDresses = useMemo(
    () => products.filter((p) => p.category === 'fashion' && p.subCategory === 'black-dresses'),
    [products]
  );

  const allDresses = useMemo(() => {
    const matches = products.filter(
      (p) => p.category === 'fashion' && p.dressCollections && p.dressCollections.length > 0
    );
    return [...matches].sort((a, b) => {
      const aCouture = a.id.startsWith('hc-drs-') ? 0 : 1;
      const bCouture = b.id.startsWith('hc-drs-') ? 0 : 1;
      return aCouture - bCouture;
    });
  }, [products]);

  const coutureHighlightDresses = useMemo(
    () => allDresses.filter((p) => p.id.startsWith('hc-drs-')).slice(0, 8),
    [allDresses]
  );

  const fashionAllCount = useMemo(
    () => products.filter((p) => p.category === 'fashion').length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (activeCategory && product.category !== activeCategory) return false;
      if (isBlackDressesView && product.subCategory !== 'black-dresses') return false;
      if (isDressesView) {
        if (!product.dressCollections || product.dressCollections.length === 0) return false;
        if (
          currentDressCollection !== 'all' &&
          !product.dressCollections.includes(currentDressCollection)
        ) {
          return false;
        }
      }
      if (collectionFilter === 'new' && !product.isNewArrival) return false;
      if (collectionFilter === 'bestsellers' && !product.isBestSeller) return false;
      if (collectionFilter === 'gifts' && !product.isGiftIdea) return false;
      if (
        collectionFilter === 'offers' &&
        !product.isSpecialOffer &&
        (!product.originalPrice || product.originalPrice <= product.price)
      ) {
        return false;
      }

      if (q) {
        const matches =
          product.name.toLowerCase().includes(q) ||
          product.shortDescription.toLowerCase().includes(q) ||
          product.categoryLabel.toLowerCase().includes(q) ||
          (product.fabric && product.fabric.toLowerCase().includes(q)) ||
          product.sku.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'discount') {
        const da = calculateDiscountPercent(a.price, a.originalPrice) || 0;
        const db = calculateDiscountPercent(b.price, b.originalPrice) || 0;
        return db - da;
      }
      if (isDressesView) {
        const aCouture = a.id.startsWith('hc-drs-') ? 1 : 0;
        const bCouture = b.id.startsWith('hc-drs-') ? 1 : 0;
        if (aCouture !== bCouture) return bCouture - aCouture;
      }
      return Number(Boolean(b.trending)) - Number(Boolean(a.trending));
    });
  }, [
    activeCategory,
    isBlackDressesView,
    isDressesView,
    currentDressCollection,
    searchQuery,
    sortBy,
    collectionFilter,
    products,
  ]);

  // Fill remaining space on single-category views with curated complementary picks
  const youMayAlsoLike = useMemo(() => {
    if (!activeCategory) return [];
    return products
      .filter((p) => p.category !== activeCategory && (p.trending || p.isBestSeller || p.isGiftIdea))
      .slice(0, 4);
  }, [activeCategory, products]);

  const showShopAllDressesShowcase =
    !activeCategory &&
    collectionFilter === 'all' &&
    searchQuery.trim() === '' &&
    coutureHighlightDresses.length > 0;

  const showShopAllBlackDressesSection =
    !activeCategory && collectionFilter === 'all' && searchQuery.trim() === '' && blackDresses.length > 0;

  return (
    <div ref={gridScopeRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Page Banner */}
      <div
        className={`rounded-3xl border p-6 sm:p-8 mb-7 ${
          isBlackDressesView || isDressesView
            ? 'bg-gradient-to-r from-[#2D131F] via-[#4A1C32] to-[#2D131F] border-[#6E344B] text-white'
            : 'princess-blush-gradient border-[#F3D5E0]'
        }`}
      >
        {isDressesView ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAD6E3]">
                <CrownLogo className="w-5 h-4 shrink-0" />
                <TypewriterText
                  as="span"
                  triggerOnScroll={false}
                  resetKey={`dresses-kicker-${currentDressCollection}`}
                  text={`HER CHOICE · ${activeDressMeta.badge}`}
                  speed={48}
                  cursorVariant="gold"
                />
              </div>
              <TypewriterText
                as="h1"
                block
                triggerOnScroll={false}
                resetKey={`dresses-title-${currentDressCollection}`}
                text={
                  currentDressCollection === 'all'
                    ? DRESSES_COLLECTION_META.title
                    : activeDressMeta.name
                }
                delay={0.22}
                speed={32}
                cursorVariant="gold"
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white"
              />
              <TypewriterText
                as="p"
                block
                triggerOnScroll={false}
                resetKey={`dresses-desc-${currentDressCollection}`}
                text={
                  currentDressCollection === 'all'
                    ? DRESSES_COLLECTION_META.description
                    : activeDressMeta.description
                }
                delay={0.6}
                speed={60}
                cursorVariant="gold"
                className="text-sm sm:text-base text-[#F7DCE6] leading-relaxed max-w-2xl"
              />
            </div>
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="aspect-[3/4] w-56 sm:w-64 rounded-2xl overflow-hidden border border-white/25 bg-[#1B0D14] shadow-xl">
                <img
                  src={DRESSES_COLLECTION_META.image}
                  alt={DRESSES_COLLECTION_META.title}
                  width={600}
                  height={800}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        ) : isBlackDressesView ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAD6E3]">
                <CrownLogo className="w-5 h-4 shrink-0" />
                <TypewriterText
                  as="span"
                  triggerOnScroll={false}
                  resetKey="black-dresses-kicker"
                  text={`HER CHOICE · ${BLACK_DRESSES_META.subtitle}`}
                  speed={48}
                  cursorVariant="gold"
                />
              </div>
              <TypewriterText
                as="h1"
                block
                triggerOnScroll={false}
                resetKey="black-dresses-title"
                text={BLACK_DRESSES_META.title}
                delay={0.22}
                speed={32}
                cursorVariant="gold"
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white"
              />
              <TypewriterText
                as="p"
                block
                triggerOnScroll={false}
                resetKey="black-dresses-desc"
                text={BLACK_DRESSES_META.description}
                delay={0.62}
                speed={60}
                cursorVariant="gold"
                className="text-sm sm:text-base text-[#F7DCE6] leading-relaxed max-w-2xl"
              />
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-white/20 bg-[#1B0D14] shadow-md">
                <img
                  src={BLACK_DRESSES_META.image}
                  alt={BLACK_DRESSES_META.title}
                  width={800}
                  height={500}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        ) : categoryMeta ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
                <CrownLogo className="w-5 h-4 shrink-0" />
                <TypewriterText
                  as="span"
                  triggerOnScroll={false}
                  resetKey={`cat-kicker-${categoryMeta.slug}`}
                  text={`HER CHOICE · ${categoryMeta.name}`}
                  speed={48}
                />
              </div>
              <TypewriterText
                as="h1"
                block
                triggerOnScroll={false}
                resetKey={`cat-title-${categoryMeta.slug}`}
                text={`${categoryMeta.name} Collection`}
                delay={0.2}
                speed={32}
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3D1C2A]"
              />
              <TypewriterText
                as="p"
                block
                triggerOnScroll={false}
                resetKey={`cat-desc-${categoryMeta.slug}`}
                text={categoryMeta.description}
                delay={0.58}
                speed={60}
                className="text-sm sm:text-base text-[#5A3041] leading-relaxed max-w-2xl"
              />
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#EFCBD8] bg-white shadow-sm">
                <img
                  src={categoryMeta.image}
                  alt={categoryMeta.name}
                  width={800}
                  height={500}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
              <CrownLogo className="w-5 h-4 shrink-0" />
              <TypewriterText
                as="span"
                triggerOnScroll={false}
                resetKey="shop-all-kicker"
                text={`Complete Boutique Directory · ${products.length} Curated Items`}
                speed={52}
              />
            </div>
            <TypewriterText
              as="h1"
              block
              triggerOnScroll={false}
              resetKey="shop-all-title"
              text="Shop All HER CHOICE Treasures"
              delay={0.24}
              speed={34}
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3D1C2A]"
            />
            <TypewriterText
              as="p"
              block
              triggerOnScroll={false}
              resetKey="shop-all-desc"
              text="Browse dresses, black evening & party gowns, beauty kits, skincare, bags, jewellery, accessories, perfumes, lifestyle gifts, and cuddly teddy bears."
              delay={0.75}
              speed={62}
              className="text-sm sm:text-base text-[#5A3041] leading-relaxed"
            />
            <RibbonBowDivider className="pt-1" />
          </div>
        )}
      </div>

      {/* Category Filter Tabs & Controls */}
      <div className="space-y-3 pb-5 mb-7 border-b border-[#F3D5E0]">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FCEAF0] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setCollectionFilter('all');
              navigate({ name: 'shop' });
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              !activeCategory
                ? 'bg-white text-[#D62872] shadow-xs'
                : 'text-[#5A3041] hover:text-[#3D1C2A]'
            }`}
          >
            All ({products.length})
          </button>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.slug;
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setCollectionFilter('all');
                  navigate({ name: 'category', category: cat.slug });
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#D62872] shadow-xs'
                    : 'text-[#5A3041] hover:text-[#3D1C2A]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>

        {/* Dedicated Dresses & Black Dresses Sub-Category Bar under Fashion */}
        {activeCategory === 'fashion' && (
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8D526A] mr-1">
                Fashion Categories:
              </span>
              <button
                type="button"
                onClick={() => navigate({ name: 'category', category: 'fashion' })}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  !isBlackDressesView && !isDressesView
                    ? 'bg-[#D62872] border-[#D62872] text-white shadow-xs'
                    : 'bg-white border-[#E8C4D2] text-[#3D1C2A] hover:border-[#D62872]'
                }`}
              >
                All Fashion ({fashionAllCount})
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    name: 'category',
                    category: 'fashion',
                    subCategory: 'dresses',
                    dressCollection: 'all',
                  })
                }
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  isDressesView
                    ? 'bg-[#DF206F] border-[#DF206F] text-white shadow-xs'
                    : 'bg-[#FFF0F6] border-[#F1B4CA] text-[#9E2157] hover:bg-[#DF206F] hover:text-white'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Dresses Collection ({allDresses.length})</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate({ name: 'category', category: 'fashion', subCategory: 'black-dresses' })
                }
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                  isBlackDressesView
                    ? 'bg-[#3D1C2A] border-[#3D1C2A] text-white shadow-xs'
                    : 'bg-[#FFF5F8] border-[#3D1C2A]/25 text-[#3D1C2A] hover:bg-[#3D1C2A] hover:text-white'
                }`}
              >
                <span>Black Dresses ({blackDresses.length})</span>
              </button>
            </div>

            {/* 15 Interactive Dress Collection Filters */}
            {isDressesView && (
              <div className="p-3.5 rounded-2xl bg-[#FFF4F8] border border-[#F2C9DA] space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#AD3863]">
                  Explore 15 Luxury Dress Collections
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {DRESS_COLLECTIONS.map((col) => {
                    const count =
                      col.slug === 'all'
                        ? allDresses.length
                        : allDresses.filter((d) => d.dressCollections?.includes(col.slug)).length;
                    const active = currentDressCollection === col.slug;
                    return (
                      <button
                        key={col.slug}
                        type="button"
                        onClick={() =>
                          navigate({
                            name: 'category',
                            category: 'fashion',
                            subCategory: 'dresses',
                            dressCollection: col.slug,
                          })
                        }
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#DF206F] border-[#DF206F] text-white shadow-xs'
                            : 'bg-white border-[#ECC6D5] text-[#4A2233] hover:border-[#DF206F] hover:text-[#DF206F]'
                        }`}
                      >
                        {col.name} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Curated Collection Quick Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Picks' },
              { id: 'new', label: 'New Arrivals' },
              { id: 'bestsellers', label: 'Best Sellers' },
              { id: 'gifts', label: 'Gift Ideas' },
              { id: 'offers', label: 'Special Offers' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCollectionFilter(pill.id as CollectionFilter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  collectionFilter === pill.id
                    ? 'bg-[#D62872] border-[#D62872] text-white'
                    : 'bg-white border-[#E8C4D2] text-[#5A3041] hover:border-[#D62872]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center bg-white border border-[#E8C4D2] rounded-xl px-3 py-2 flex-1 sm:flex-initial sm:w-52 focus-within:border-[#D62872]">
              <Search className="w-4 h-4 text-[#9B6B7D] shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter items..."
                aria-label="Filter items in catalog"
                className="w-full pl-2 text-xs sm:text-sm bg-transparent text-[#3D1C2A] placeholder:text-[#9E7585] focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 bg-white border border-[#E8C4D2] rounded-xl px-3 py-2 text-xs text-[#5A3041]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#D62872]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="bg-transparent font-medium text-[#3D1C2A] focus:outline-none cursor-pointer"
              >
                <option value="featured">Curated Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Dedicated Luxury Princess & Couture Dresses Collection Showcase on Shop All Page */}
      {showShopAllDressesShowcase && (
        <section
          aria-labelledby="shop-all-luxury-dresses-heading"
          className="mb-12 rounded-3xl bg-gradient-to-b from-[#FFF1F7] via-[#FFF9FB] to-white border border-[#F0C8D7] p-5 sm:p-7 shadow-xs"
        >
          <div className="rounded-2xl bg-gradient-to-r from-[#2D131F] via-[#511D35] to-[#2D131F] text-white p-5 sm:p-6 mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-[#6E344B]">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAD6E3]">
                <Crown className="w-3.5 h-3.5 text-[#F6D496]" />
                <TypewriterText
                  as="span"
                  text="HER CHOICE · Royal Princess Couture"
                  speed={48}
                  cursorVariant="gold"
                />
              </div>
              <h2
                id="shop-all-luxury-dresses-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-white"
              >
                <TypewriterText
                  as="span"
                  text="Luxury Princess & Glitter Dresses Collection"
                  delay={0.22}
                  speed={34}
                  cursorVariant="gold"
                />
              </h2>
              <TypewriterText
                as="p"
                block
                text="Ball gowns, black glitter dresses, pink layered tulle, royal red & champagne sequins, ivory wedding lace, lavender & velvet evening gowns."
                delay={0.58}
                speed={58}
                cursorVariant="gold"
                className="text-xs sm:text-sm text-[#F6DCE6] max-w-2xl"
              />
            </div>
            <a
              href={routeHref({
                name: 'category',
                category: 'fashion',
                subCategory: 'dresses',
                dressCollection: 'all',
              })}
              onClick={(e) => {
                e.preventDefault();
                navigate({
                  name: 'category',
                  category: 'fashion',
                  subCategory: 'dresses',
                  dressCollection: 'all',
                });
              }}
              className="bg-[#DF206F] hover:bg-[#C61B62] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 shrink-0 transition-colors shadow-sm whitespace-nowrap self-start lg:self-center"
            >
              <span>Explore All {allDresses.length} Dresses</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {DRESS_COLLECTIONS.filter((c) => c.slug !== 'all').map((col) => (
              <button
                key={col.slug}
                type="button"
                onClick={() =>
                  navigate({
                    name: 'category',
                    category: 'fashion',
                    subCategory: 'dresses',
                    dressCollection: col.slug,
                  })
                }
                className="px-3 py-1 rounded-full bg-white border border-[#ECC6D5] hover:border-[#DF206F] text-[11px] font-semibold text-[#4A2233] hover:text-[#DF206F] transition-colors cursor-pointer"
              >
                {col.name}
              </button>
            ))}
          </div>

          <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {coutureHighlightDresses.map((dress) => (
              <DressCard key={dress.id} product={dress} />
            ))}
          </div>
        </section>
      )}

      {/* Dedicated Black Dresses Collection Showcase Section on Shop All Page */}
      {showShopAllBlackDressesSection && (
        <section
          aria-labelledby="shop-all-black-dresses-heading"
          className="mb-12 rounded-3xl bg-gradient-to-b from-[#FFF2F6] via-[#FFF9FB] to-white border border-[#F0C8D7] p-5 sm:p-7 shadow-xs"
        >
          <div className="rounded-2xl bg-gradient-to-r from-[#2D131F] via-[#4A2033] to-[#2D131F] text-white p-5 sm:p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#6E344B]">
            <div className="space-y-1.5">
              <TypewriterText
                as="p"
                block
                text="Fashion · Signature Noir Edit"
                speed={48}
                cursorVariant="gold"
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAD6E3]"
              />
              <h2
                id="shop-all-black-dresses-heading"
                className="font-serif text-2xl sm:text-3xl font-bold text-white"
              >
                <TypewriterText
                  as="span"
                  text="Black Dresses Collection"
                  delay={0.22}
                  speed={34}
                  cursorVariant="gold"
                />
              </h2>
              <TypewriterText
                as="p"
                block
                text="Party dresses, flowing maxis, velvet evening gowns, tailored formals, casual midis, luxury cocktail & silk satin lace dresses."
                delay={0.62}
                speed={58}
                cursorVariant="gold"
                className="text-xs sm:text-sm text-[#F6DCE6] max-w-2xl"
              />
            </div>
            <a
              href={routeHref({ name: 'category', category: 'fashion', subCategory: 'black-dresses' })}
              onClick={(e) => {
                e.preventDefault();
                navigate({ name: 'category', category: 'fashion', subCategory: 'black-dresses' });
              }}
              className="bg-[#DF206F] hover:bg-[#C61B62] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 shrink-0 transition-colors shadow-sm whitespace-nowrap self-start md:self-center"
            >
              <span>Explore Black Dresses</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {blackDresses.map((dress) => (
              <BlackDressCard key={dress.id} product={dress} />
            ))}
          </div>
        </section>
      )}

      {/* Responsive 4-Column Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-14 px-4 bg-[#FFF2F6] rounded-3xl border border-[#F3D5E0]">
          <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A] mb-2">
            No treasures matched your filter
          </h2>
          <p className="text-sm text-[#6E4455] mb-6">
            Try clearing your search or viewing our complete boutique collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCollectionFilter('all');
              navigate({ name: 'shop' });
            }}
            className="bg-[#D62872] text-white text-sm font-semibold px-6 py-2.5 rounded-full cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div data-reveal-group className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) =>
            isDressesView || product.id.startsWith('hc-drs-') ? (
              <DressCard key={product.id} product={product} />
            ) : product.subCategory === 'black-dresses' ? (
              <BlackDressCard key={product.id} product={product} />
            ) : (
              <ProductCard key={product.id} product={product} />
            )
          )}
        </div>
      )}

      {/* You May Also Like Strip for Category Views */}
      {youMayAlsoLike.length > 0 && (
        <section data-reveal-group className="mt-12 pt-9 border-t border-[#F3D5E0]">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3D1C2A] inline-flex items-center gap-2">
              <TypewriterText as="span" text="You May Also Like" speed={34} />
              <Sparkles className="w-5 h-5 text-[#D62872]" />
            </h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'shop' })}
              className="text-xs sm:text-sm font-semibold text-[#D62872] hover:text-[#9E2157] cursor-pointer"
            >
              View All {products.length} Products →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {youMayAlsoLike.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

