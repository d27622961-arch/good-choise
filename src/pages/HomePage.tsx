import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Headphones,
  Heart,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Truck,
  CheckCircle,
} from 'lucide-react';
import { CATEGORIES, DRESS_COLLECTIONS, HERO_SLIDES, PROMO_VANITY_IMAGE } from '../data/products';
import { useStore } from '../context/StoreContext';
import { useHeroMotion, useScrollRevealGrid } from '../utils/useBoutiqueMotion';
import { CrownLogo, HeartFlourishDivider, RibbonBowDivider } from '../components/BoutiqueMotifs';
import { ProductCard } from '../components/ProductCard';
import { DressCard } from '../components/DressCard';
import { TypewriterText } from '../components/TypewriterText';
import { VideoGallery } from '../components/VideoGallery';

const CUSTOMER_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Aisha Khan',
    city: 'Lahore',
    rating: 5,
    text: '“Ordered the Petal Lace Evening Gown and matching rose-gold watch for my engagement. The satin packaging was breathtaking and delivery took only 2 days! Truly pink princess luxury.”',
    product: 'Petal Lace & Tulle Evening Gown',
  },
  {
    id: 'rev-2',
    name: 'Fatima Noor',
    city: 'Karachi',
    rating: 5,
    text: '“The Giant 100cm Teddy Bear is the softest cutest thing ever! My best friend cried tears of joy when it arrived with the pink ribbon bow. 10/10 recommendation!”',
    product: 'Giant 100cm Blush Satin-Bow Teddy Bear',
  },
  {
    id: 'rev-3',
    name: 'Zainab Malik',
    city: 'Islamabad',
    rating: 5,
    text: '“I love the Crystal Shimmer Lip Gloss Trio and the AI chatbot helped me pick the right gift instantly. Cash on delivery was super smooth.”',
    product: 'Crystal Shimmer Lip Gloss Trio Collection',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, routeHref, products, cart, openWhatsAppOrder } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const heroRef = useHeroMotion(true);
  const gridScopeRef = useScrollRevealGrid(`home-final-${products.length}`);

  const activeSlide = HERO_SLIDES[slideIdx] || HERO_SLIDES[0];

  const heroTopDuration = Math.max(0.32, activeSlide.headlineTop.length / 26);
  const heroBottomDuration = Math.max(0.32, activeSlide.headlineBottom.length / 26);
  const heroScriptDuration = Math.max(0.45, activeSlide.headlineScript.length / 28);
  const heroSubtitleDuration = Math.min(1.55, Math.max(0.7, activeSlide.subtitle.length / 56));
  const heroBottomDelay = 0.05 + heroTopDuration + 0.04;
  const heroScriptDelay = heroBottomDelay + heroBottomDuration + 0.08;
  const heroSubtitleDelay = heroScriptDelay + heroScriptDuration + 0.08;

  // Section collections
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 8);
  const teddyCollection = products.filter((p) => p.category === 'teddy-bears').slice(0, 8);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 8);
  const trendingFashionAndBeauty = products
    .filter((p) => p.category === 'fashion' || p.category === 'beauty' || p.category === 'skincare' || p.category === 'watches')
    .filter((p) => p.trending || p.isBestSeller)
    .slice(0, 8);
  const signatureDresses = products.filter((p) => p.id.startsWith('hc-drs-')).slice(0, 8);
  const specialOffers = products.filter((p) => p.isSpecialOffer || p.originalPrice).slice(0, 8);

  const promoBanners = [
    {
      kicker: 'Beauty Essentials',
      title: 'Up to 50% OFF',
      cta: 'Shop Beauty',
      dark: false,
      image: '/src/assets/images/catalog/bea_01_lip_gloss_trio.webp',
      route: { name: 'category', category: 'beauty' } as const,
    },
    {
      kicker: 'Luxury Collection',
      title: 'Premium Picks for You ♡',
      cta: 'Shop Luxury',
      dark: true,
      image: '/src/assets/images/catalog/bag_03_sculpted_bow_bag.webp',
      route: { name: 'category', category: 'bags' } as const,
    },
    {
      kicker: 'Teddy Bears & Gifts',
      title: 'Cuddle Bears & Bow Sets ♡',
      cta: 'Shop Teddy Bears',
      dark: false,
      image: '/src/assets/images/catalog/ted_04_petal_teddy_box.webp',
      route: { name: 'category', category: 'teddy-bears' } as const,
    },
  ];

  const handlePrevSlide = () => {
    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <div ref={gridScopeRef} className="bg-[#FFF8FB]">
      {/* 1. Full-Width Luxury Pink Boutique Hero Banner */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden bg-[#FADBE8] border-b border-[#F3CFE0]"
      >
        <div className="relative w-full min-h-[540px] sm:min-h-[480px] lg:min-h-[540px] xl:min-h-[580px] flex flex-col sm:flex-row sm:items-center sm:justify-end">
          <img
            data-hero-media
            src={activeSlide.image}
            alt={activeSlide.alt}
            width={1376}
            height={768}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-[300px] sm:h-full sm:absolute sm:inset-0 object-cover object-[28%_10%] sm:object-[22%_top] lg:object-center transition-opacity duration-500"
          />

          {/* Subtle luminous right-side scrim so text stays crisp over chandeliers while preserving boutique glow */}
          <div
            className="hidden sm:block absolute inset-0 bg-gradient-to-l from-[#FFF2F7]/85 via-[#FCE6EF]/45 to-transparent sm:w-[62%] lg:w-[54%] sm:left-auto pointer-events-none"
            aria-hidden="true"
          />

          {/* Left & Right Carousel Arrows */}
          <button
            type="button"
            onClick={handlePrevSlide}
            aria-label="Previous hero slide"
            className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/95 hover:bg-white text-[#3D1C2A] items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNextSlide}
            aria-label="Next hero slide"
            className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-white/95 hover:bg-white text-[#3D1C2A] items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-105"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Right-Side Centered Hero Copy, Pills, CTAs & Indicators */}
          <div className="relative z-10 w-full sm:w-[56%] lg:w-[49%] bg-gradient-to-b from-[#FCE6EF] to-[#FFF2F7] sm:bg-none px-5 sm:px-8 lg:px-12 py-7 sm:py-10 text-center flex flex-col items-center justify-center">
            <div className="space-y-0.5 w-full">
              <h1 className="font-serif text-[34px] sm:text-[44px] lg:text-[52px] xl:text-[56px] font-bold text-[#4A192C] leading-[1.06] tracking-tight">
                <TypewriterText
                  as="span"
                  block
                  triggerOnScroll={false}
                  resetKey={activeSlide.id}
                  text={activeSlide.headlineTop}
                  delay={0.05}
                  duration={heroTopDuration}
                />
                <TypewriterText
                  as="span"
                  block
                  triggerOnScroll={false}
                  resetKey={activeSlide.id}
                  text={activeSlide.headlineBottom}
                  delay={heroBottomDelay}
                  duration={heroBottomDuration}
                />
              </h1>
              <TypewriterText
                as="p"
                block
                triggerOnScroll={false}
                resetKey={activeSlide.id}
                text={activeSlide.headlineScript}
                delay={heroScriptDelay}
                duration={heroScriptDuration}
                className="font-script text-[38px] sm:text-[48px] lg:text-[56px] xl:text-[62px] text-[#DF206F] leading-[1.12] pt-0.5"
              />
            </div>

            <HeartFlourishDivider className="my-2" />

            <TypewriterText
              as="p"
              block
              triggerOnScroll={false}
              resetKey={activeSlide.id}
              text={activeSlide.subtitle}
              delay={heroSubtitleDelay}
              duration={heroSubtitleDuration}
              keepCursor
              className="text-xs sm:text-[13px] lg:text-[15px] text-[#3D1C2A] font-medium leading-relaxed max-w-[420px] mx-auto"
            />

            {/* Category Quick Pills */}
            <div
              data-hero-reveal
              className="flex flex-wrap items-center justify-center gap-2 pt-3.5"
            >
              {['Fashion', 'Beauty', 'Watches', 'Teddy Bears', 'Perfumes'].map((catName) => {
                const slug = catName.toLowerCase().replace(/\s+/g, '-');
                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => navigate({ name: 'category', category: slug as any })}
                    className="text-[11px] sm:text-xs font-medium bg-white/95 hover:bg-white text-[#3D1C2A] hover:text-[#DF206F] px-3.5 py-1.5 rounded-full border border-[#F1C9DA] shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {catName}
                  </button>
                );
              })}
            </div>

            {/* Primary & Secondary Action Buttons */}
            <div
              data-hero-reveal
              className="flex flex-wrap items-center justify-center gap-3 pt-4"
            >
              <a
                href={routeHref({ name: 'shop' })}
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ name: 'shop' });
                }}
                className="bg-[#DF206F] hover:bg-[#C61B62] text-white text-xs sm:text-sm font-semibold px-7 py-3 rounded-full inline-flex items-center gap-2 shadow-md transition-transform active:scale-[0.98] whitespace-nowrap"
              >
                <span>{activeSlide.primaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={routeHref({ name: 'category', category: 'teddy-bears' })}
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ name: 'category', category: 'teddy-bears' });
                }}
                className="bg-white/95 hover:bg-white border border-[#ECC2D4] text-[#3D1C2A] hover:text-[#DF206F] text-xs sm:text-sm font-semibold px-7 py-3 rounded-full inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap"
              >
                <span>{activeSlide.secondaryLabel}</span>
                <Heart className="w-4 h-4 text-[#DF206F]" />
              </a>
            </div>

            {/* Carousel Indicators */}
            <div className="flex items-center justify-center gap-2 pt-5">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx
                      ? 'w-7 bg-[#DF206F]'
                      : 'w-2 bg-[#DF206F]/30 hover:bg-[#DF206F]/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop By Category */}
      <section data-reveal-group className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="text-center max-w-xl mx-auto mb-6 space-y-1.5">
          <TypewriterText
            as="p"
            block
            text="Curated Collections"
            speed={48}
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
          />
          <TypewriterText
            as="h2"
            block
            text="Shop By Category ♡"
            delay={0.18}
            speed={34}
            className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
          />
          <RibbonBowDivider className="pt-1" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-4 sm:gap-2.5">
          {CATEGORIES.map((category, idx) => {
            const catProduct = products.find((p) => p.category === category.slug);
            const thumb = catProduct?.image || category.image;
            return (
              <a
                key={category.slug}
                data-reveal-card
                href={routeHref({ name: 'category', category: category.slug })}
                onClick={(e) => {
                  e.preventDefault();
                  navigate({ name: 'category', category: category.slug });
                }}
                className="group flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full p-1 bg-gradient-to-br from-[#F9D0DF] via-[#E885AA] to-[#F4B4CB] shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:shadow-md">
                  <div className="w-full h-full rounded-full overflow-hidden bg-white border-2 border-white">
                    <img
                      src={thumb}
                      alt={category.name}
                      width={160}
                      height={160}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                </div>
                <TypewriterText
                  as="span"
                  text={category.name}
                  delay={0.08 + idx * 0.04}
                  duration={0.36}
                  className="mt-2 font-serif text-xs sm:text-sm font-bold text-[#3D1C2A] group-hover:text-[#D62872] transition-colors"
                />
                <span className="text-[10px] text-[#8D526A] leading-tight hidden sm:block">
                  {category.tagline}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Promotional Banners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {promoBanners.map((banner, idx) => (
            <a
              key={banner.kicker}
              data-reveal-banner
              href={routeHref(banner.route)}
              onClick={(e) => {
                e.preventDefault();
                navigate(banner.route);
              }}
              className={`group relative rounded-2xl overflow-hidden border p-5 min-h-[155px] flex items-center justify-between shadow-xs hover:shadow-md transition-all ${
                banner.dark
                  ? 'border-[#6E344B] bg-gradient-to-r from-[#4A2031] via-[#6D324A] to-[#4A2031] text-white'
                  : 'border-[#F2CAD9] bg-gradient-to-r from-[#FFF0F6] to-[#FAD8E6] text-[#3D1C2A]'
              }`}
            >
              <div className="relative z-10 max-w-[60%] space-y-2">
                <TypewriterText
                  as="p"
                  block
                  text={banner.kicker}
                  delay={idx * 0.1}
                  speed={36}
                  cursorVariant={banner.dark ? 'gold' : 'luxury'}
                  className={`font-serif text-lg sm:text-xl font-bold leading-tight ${
                    banner.dark ? 'text-[#FAD6E3]' : 'text-[#3D1C2A]'
                  }`}
                />
                <TypewriterText
                  as="p"
                  block
                  text={banner.title}
                  delay={0.26 + idx * 0.1}
                  speed={40}
                  cursorVariant={banner.dark ? 'gold' : 'luxury'}
                  className={`text-xs sm:text-sm font-medium ${
                    banner.dark ? 'text-white/90' : 'text-[#D62872] font-semibold'
                  }`}
                />
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3.5 py-1.5 rounded-full bg-[#D62872] text-white group-hover:bg-[#B81E60] transition-colors">
                  <span>{banner.cta}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden shrink-0 border border-white/40 shadow-sm">
                <img
                  src={banner.image}
                  alt={banner.kicker}
                  width={256}
                  height={256}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. Best Sellers */}
      <section data-reveal-group className="bg-white/75 border-y border-[#F4DCE5] py-9 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <TypewriterText
                as="p"
                block
                text="Most Loved By HER CHOICE Girls"
                speed={52}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
              />
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A] inline-flex items-center gap-2">
                <TypewriterText as="span" text="Best Sellers" delay={0.22} speed={34} />
                <Sparkles className="w-5 h-5 text-[#D62872]" />
              </h2>
            </div>
            <a
              href={routeHref({ name: 'shop' })}
              onClick={(e) => {
                e.preventDefault();
                navigate({ name: 'shop' });
              }}
              className="text-xs sm:text-sm font-semibold text-[#D62872] hover:text-[#9E2157] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>View All ({products.length})</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Cute Teddy Bears Collection */}
      <section data-reveal-group className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-10">
        <div
          data-reveal-banner
          className="rounded-3xl bg-gradient-to-r from-[#FCE1EC] via-[#FFEFF6] to-[#FAD4E4] border border-[#F2C9DA] p-5 sm:p-6 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
        >
          <div className="space-y-1 text-center sm:text-left">
            <TypewriterText
              as="p"
              block
              text="Signature Plush Boutique"
              speed={50}
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
            />
            <TypewriterText
              as="h2"
              block
              text="Cute Teddy Bears Collection ♡"
              delay={0.2}
              speed={36}
              className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
            />
            <TypewriterText
              as="p"
              block
              text="Pink, Snow White, Caramel Brown, Pastel & Giant 100cm Bears wrapped with satin bows."
              delay={0.58}
              speed={58}
              className="text-xs sm:text-sm text-[#5A3041]"
            />
          </div>
          <a
            href={routeHref({ name: 'category', category: 'teddy-bears' })}
            onClick={(e) => {
              e.preventDefault();
              navigate({ name: 'category', category: 'teddy-bears' });
            }}
            className="bg-[#D62872] hover:bg-[#B81E60] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-full inline-flex items-center gap-1.5 shrink-0 transition-colors shadow-xs"
          >
            <span>Explore Teddy Bears</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {teddyCollection.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section data-reveal-group className="bg-white/75 border-y border-[#F4DCE5] py-9 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <TypewriterText
                as="p"
                block
                text="Fresh In Boutique"
                speed={48}
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
              />
              <TypewriterText
                as="h2"
                block
                text="New Arrivals"
                delay={0.18}
                speed={34}
                className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
              />
            </div>
            <a
              href={routeHref({ name: 'shop' })}
              onClick={(e) => {
                e.preventDefault();
                navigate({ name: 'shop' });
              }}
              className="text-xs sm:text-sm font-semibold text-[#D62872] hover:text-[#9E2157] inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Shop All New</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Trending Fashion & Beauty */}
      <section data-reveal-group className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-10">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <TypewriterText
              as="p"
              block
              text="Curated Style & Glow"
              speed={48}
              className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
            />
            <TypewriterText
              as="h2"
              block
              text="Trending Fashion & Beauty"
              delay={0.18}
              speed={36}
              className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
            />
          </div>
          <a
            href={routeHref({ name: 'shop' })}
            onClick={(e) => {
              e.preventDefault();
              navigate({ name: 'shop' });
            }}
            className="text-xs sm:text-sm font-semibold text-[#D62872] hover:text-[#9E2157] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Browse All</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {trendingFashionAndBeauty.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6B. Luxury Dresses & Princess Gowns Collection */}
      {signatureDresses.length > 0 && (
        <section
          data-reveal-group
          className="bg-gradient-to-b from-[#FFF3F8] via-[#FCEAF2] to-[#FFF8FB] border-y border-[#F4DCE5] py-9 sm:py-11"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
                  <Crown className="w-3.5 h-3.5 text-[#D62872]" />
                  <TypewriterText
                    as="span"
                    text="Signature Couture & Ball Gowns"
                    speed={48}
                  />
                </div>
                <TypewriterText
                  as="h2"
                  block
                  text="Luxury Dresses Collection ♡"
                  delay={0.2}
                  speed={34}
                  className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
                />
                <TypewriterText
                  as="p"
                  block
                  text="Black starlight glitter gowns, pink princess tulle, royal red satin, champagne sequins, bridal lace & Korean chic in XS–XL."
                  delay={0.55}
                  speed={58}
                  className="text-xs sm:text-sm text-[#5A3041] mt-1 max-w-2xl"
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
                className="bg-[#D62872] hover:bg-[#B81E60] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-full inline-flex items-center gap-1.5 shrink-0 transition-colors shadow-xs self-start sm:self-auto"
              >
                <span>Explore All 15 Collections</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Quick Links to All 15 Dress Categories */}
            <div className="flex flex-wrap gap-2 mb-6">
              {DRESS_COLLECTIONS.filter((c) => c.slug !== 'all').map((col) => (
                <a
                  key={col.slug}
                  href={routeHref({
                    name: 'category',
                    category: 'fashion',
                    subCategory: 'dresses',
                    dressCollection: col.slug,
                  })}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate({
                      name: 'category',
                      category: 'fashion',
                      subCategory: 'dresses',
                      dressCollection: col.slug,
                    });
                  }}
                  className="px-3 py-1.5 rounded-full bg-white/95 hover:bg-[#FCE6EE] border border-[#F2C9DA] hover:border-[#D62872] text-[11px] font-semibold text-[#5A3041] hover:text-[#9E2157] transition-colors shadow-2xs whitespace-nowrap"
                >
                  {col.name}
                </a>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {signatureDresses.map((dress) => (
                <DressCard key={dress.id} product={dress} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Video Gallery Showcase */}
      <VideoGallery />

      {/* 7. Special Offers */}
      <section data-reveal-group className="bg-white/75 border-y border-[#F4DCE5] py-9 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863] inline-flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 shrink-0" />
                <TypewriterText
                  as="span"
                  text="Ribbon-Wrapped Surprises & Boutique Savings"
                  speed={56}
                />
              </p>
              <TypewriterText
                as="h2"
                block
                text="Special Offers & Gifts"
                delay={0.28}
                speed={36}
                className="font-serif text-2xl sm:text-3xl font-bold text-[#3D1C2A]"
              />
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCE6EE] text-[#9E2157] text-xs font-semibold shadow-2xs">
              <Tag className="w-3.5 h-3.5" />
              <span>Save up to 30% Today</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {specialOffers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Customer Reviews */}
      <section data-reveal-group className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <TypewriterText
            as="p"
            block
            text="Real Love From HER CHOICE Girls"
            speed={50}
            className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#AD3863]"
          />
          <TypewriterText
            as="h2"
            block
            text="Customer Reviews ♡"
            delay={0.22}
            speed={36}
            className="font-serif text-3xl sm:text-4xl font-bold text-[#3D1C2A]"
          />
          <RibbonBowDivider className="pt-1" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CUSTOMER_REVIEWS.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-3xl border border-[#F2C9DA] p-6 shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-[#5A3041] leading-relaxed italic">
                  {review.text}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F8E7EE] flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#3D1C2A]">{review.name}</h3>
                  <p className="text-[11px] text-[#8D526A]">{review.city} · Verified Customer</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF0F6] text-[#9E2157] border border-[#F4B4CB]">
                  <CheckCircle className="w-3 h-3 text-[#D62872]" />
                  <span>{review.product}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Service Information Strip */}
      <section className="bg-white/90 border-t border-[#F3D5E0] py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-center text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              <Truck className="w-6 h-6 text-[#D62872] shrink-0" />
              <div>
                <p className="font-serif text-sm font-bold text-[#3D1C2A]">Free Shipping</p>
                <p className="text-[11px] text-[#7D5263]">Across Pakistan</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <RefreshCw className="w-6 h-6 text-[#D62872] shrink-0" />
              <div>
                <p className="font-serif text-sm font-bold text-[#3D1C2A]">Easy Returns</p>
                <p className="text-[11px] text-[#7D5263]">Hassle Free ✓</p>
              </div>
            </div>

            <div className="hidden lg:flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-1.5">
                <CrownLogo className="w-5 h-4" />
                <span className="font-serif text-base font-bold tracking-wider text-[#9E2157]">
                  HER CHOICE
                </span>
              </div>
              <p className="text-[10px] italic text-[#8D526A]">
                Your World. Your Style. Your Choice.
              </p>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <ShieldCheck className="w-6 h-6 text-[#D62872] shrink-0" />
              <div>
                <p className="font-serif text-sm font-bold text-[#3D1C2A]">Secure Payments</p>
                <p className="text-[11px] text-[#7D5263]">Shop with Confidence</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3">
              <Headphones className="w-6 h-6 text-[#D62872] shrink-0" />
              <div>
                <p className="font-serif text-sm font-bold text-[#3D1C2A]">24/7 Support</p>
                <p className="text-[11px] text-[#7D5263]">Always Here ♡</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
