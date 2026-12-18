import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Gift,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent, formatPKR } from '../utils/pricing';
import { formatWhatsAppDisplay } from '../utils/whatsapp';
import { ProductVisual, RibbonBowDivider } from '../components/BoutiqueMotifs';
import { ProductCard } from '../components/ProductCard';
import { TypewriterText } from '../components/TypewriterText';

interface ProductDetailPageProps {
  slug: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug }) => {
  const {
    navigate,
    routeHref,
    products,
    getProductBySlug,
    addToCart,
    isWishlisted,
    toggleWishlist,
    openWhatsAppOrder,
    whatsappNumber,
  } = useStore();

  const product = getProductBySlug(slug);

  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(product?.variants?.[0]);
  const [selectedSize, setSelectedSize] = useState<string | undefined>(product?.sizes?.[0]);

  useEffect(() => {
    setQuantity(1);
    setSelectedVariant(product?.variants?.[0]);
    setSelectedSize(product?.sizes?.[0]);
  }, [slug, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#3D1C2A] mb-3">
          This piece could not be found
        </h1>
        <p className="text-sm text-[#6E4455] mb-6">
          Explore our curated boutique collections to discover available dresses, beauty, teddy bears, and keepsakes.
        </p>
        <button
          type="button"
          onClick={() => navigate({ name: 'shop' })}
          className="bg-[#D62872] text-white text-sm font-semibold px-6 py-3 rounded-full cursor-pointer"
        >
          Return to Shop All
        </button>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const isDressProduct = Boolean(product.dressCollections && product.dressCollections.length > 0);

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.trending || p.isBestSeller))
    .slice(0, 4);

  const handleOrderNow = () => {
    openWhatsAppOrder({
      mode: 'product',
      product,
      quantity,
      selectedVariant,
      selectedSize,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#7D5263] mb-6 flex-wrap">
        <a
          href={routeHref({ name: 'home' })}
          onClick={(e) => {
            e.preventDefault();
            navigate({ name: 'home' });
          }}
          className="hover:text-[#D62872] transition-colors inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Home</span>
        </a>
        <span aria-hidden="true">/</span>
        <a
          href={routeHref({ name: 'category', category: product.category })}
          onClick={(e) => {
            e.preventDefault();
            navigate({ name: 'category', category: product.category });
          }}
          className="hover:text-[#D62872] transition-colors"
        >
          {product.subCategory === 'black-dresses' ? 'Fashion' : product.categoryLabel}
        </a>
        {product.subCategory === 'black-dresses' && (
          <>
            <span aria-hidden="true">/</span>
            <a
              href={routeHref({ name: 'category', category: 'fashion', subCategory: 'black-dresses' })}
              onClick={(e) => {
                e.preventDefault();
                navigate({ name: 'category', category: 'fashion', subCategory: 'black-dresses' });
              }}
              className="hover:text-[#D62872] transition-colors"
            >
              Black Dresses
            </a>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-[#3D1C2A] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div
            className={`relative ${
              isDressProduct ? 'aspect-[3/4]' : 'aspect-square'
            } w-full rounded-3xl overflow-hidden border border-[#F3D5E0] bg-white shadow-sm`}
          >
            <ProductVisual
              product={product}
              imgClassName={isDressProduct ? 'object-cover object-top' : 'object-cover'}
            />
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                wishlisted
                  ? 'bg-[#D62872] text-white'
                  : 'bg-white/95 text-[#5A3041] hover:text-[#D62872]'
              }`}
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Right Purchase Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#8E5B6F] font-medium mb-2">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>SKU {product.sku}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#D62872]">In Stock · Ready to Ship</span>
            </div>

            <TypewriterText
              as="h1"
              block
              triggerOnScroll={false}
              resetKey={product.id}
              text={product.name}
              speed={38}
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A] leading-tight"
            />

            <div className="mt-4 flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-bold text-[#D62872] tabular-nums">
                {formatPKR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#9E7585] line-through tabular-nums">
                    {formatPKR(product.originalPrice)}
                  </span>
                  {discount && (
                    <span className="text-xs font-semibold text-[#D62872] bg-[#FCE6EE] px-2.5 py-1 rounded-full">
                      Save {discount}%
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {product.fabric && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF2F6] border border-[#F3D5E0] text-xs font-semibold text-[#9E2157]">
              <Sparkles className="w-3.5 h-3.5 text-[#D62872]" />
              <span>Fabric: {product.fabric}</span>
            </div>
          )}

          <p className="text-sm sm:text-base text-[#5A3041] leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7D5263]">
                Color / Style: <span className="text-[#3D1C2A]">{selectedVariant}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FCE6EE] border-[#D62872] text-[#9E2157]'
                          : 'bg-white border-[#E8C4D2] text-[#5A3041] hover:border-[#D62872]'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7D5263]">
                Select Size: <span className="text-[#3D1C2A]">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#D62872] border-[#D62872] text-white'
                          : 'bg-white border-[#E8C4D2] text-[#5A3041] hover:border-[#D62872]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7D5263]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#E5B8C9] rounded-full bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums text-[#3D1C2A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#5A3041] hover:text-[#D62872] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-[#7D5263] tabular-nums">
                Total: <strong className="text-[#3D1C2A]">{formatPKR(product.price * quantity)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => addToCart(product, quantity, selectedVariant, selectedSize, true)}
                className="w-full py-3.5 px-4 rounded-full border-2 border-[#D62872] text-[#D62872] hover:bg-[#FFF2F6] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, quantity, selectedVariant, selectedSize, false);
                  navigate({ name: 'cart' });
                }}
                className="w-full py-3.5 px-4 rounded-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>Buy Now</span>
              </button>

              <button
                type="button"
                onClick={handleOrderNow}
                className="w-full py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp Order</span>
              </button>
            </div>

            <p className="text-xs text-[#7D5263]">
              Official WhatsApp Business ({formatWhatsAppDisplay(whatsappNumber)}) · Instant Cash on Delivery confirmation.
            </p>
          </div>

          {/* Craftsmanship Details */}
          <div className="bg-[#FFF2F6] rounded-2xl p-5 border border-[#F3D5E0] space-y-3">
            <TypewriterText
              as="h2"
              block
              text="Product Highlights"
              speed={36}
              className="font-serif text-lg font-semibold text-[#3D1C2A]"
            />
            <ul className="space-y-2">
              {product.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5 text-sm text-[#5A3041]">
                  <Check className="w-4 h-4 text-[#D62872] shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#5A3041]">
            <div className="p-3.5 rounded-xl bg-white border border-[#F3D5E0] flex items-center gap-2.5">
              <Gift className="w-4 h-4 text-[#D62872] shrink-0" />
              <span>Ribbon-Tied Gift Packaging</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#F3D5E0] flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#D62872] shrink-0" />
              <span>Free Delivery Rs. 3,000+</span>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-[#F3D5E0] flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#D62872] shrink-0" />
              <span>7-Day Easy Exchange</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-16 pt-12 border-t border-[#F3D5E0]">
        <div className="text-center mb-10">
          <TypewriterText
            as="h2"
            block
            text="You May Also Love"
            speed={36}
            className="font-serif text-2xl sm:text-3xl font-semibold text-[#3D1C2A]"
          />
          <RibbonBowDivider className="mt-3" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
};
