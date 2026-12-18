import React, { useState } from 'react';
import { Crown, Heart, MessageCircle, ShoppingBag, Sparkles, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/boutique';
import { calculateDiscountPercent, formatPKR } from '../utils/pricing';
import { ProductVisual } from './BoutiqueMotifs';
import { TypewriterText } from './TypewriterText';

interface DressCardProps {
  product: Product;
}

const DRESS_COLOR_SWATCHES: Record<string, string> = {
  'Obsidian Starlight': 'linear-gradient(135deg, #120F16 55%, #D8D4DF 100%)',
  'Midnight Silver Sparkle': 'linear-gradient(135deg, #1A1622 50%, #E7E3EC 100%)',
  'Jet Black & Onyx': '#141115',
  'Princess Pastel Pink': '#F8BBD0',
  'Strawberry Blush': '#F48FB1',
  'Rosewater Ivory': 'linear-gradient(135deg, #F8D7E3 55%, #FFF8F5 100%)',
  'Royal Crimson + Gold': 'linear-gradient(135deg, #9B1124 60%, #E5C16E 100%)',
  'Deep Scarlet Satin': '#8B0F20',
  'Champagne Gold': 'linear-gradient(135deg, #E8CA94 45%, #FAF0D8 100%)',
  'Soft Rose Gold': 'linear-gradient(135deg, #E2A99E 50%, #F7DFD8 100%)',
  'Dreamy Pastel Lavender': '#D7C4F0',
  'Soft Wisteria Violet': '#C5ADE8',
  'Pearl Ivory White': 'linear-gradient(135deg, #FBF8F3 60%, #EDE3D6 100%)',
  'Pure Bridal White': '#FFFFFF',
  'Obsidian Velvet + Crystal': 'linear-gradient(135deg, #141019 55%, #E3DFEB 100%)',
  'Jet Black + Champagne Trim': 'linear-gradient(135deg, #141019 55%, #E3C29B 100%)',
  'Noir + Crystal Bow': 'linear-gradient(135deg, #141115 55%, #E8E5EE 100%)',
  'Midnight Velvet': '#161119',
  'Jet Black + Pearl': 'linear-gradient(135deg, #141115 55%, #F8F1EA 100%)',
  'Charcoal Noir': '#2A242D',
  'Jet Black': '#141115',
  'Deep Espresso Noir': '#261D22',
  'Jet Black Cotton': '#18151A',
  'Soft Charcoal': '#342E38',
  'Onyx Duchess Satin': '#131015',
  'Midnight Pearl Satin': 'linear-gradient(135deg, #17131A 60%, #F5EDE4 100%)',
  'Obsidian Chantilly Lace': '#151218',
  'Noir & Nude Illusion': 'linear-gradient(135deg, #17131A 55%, #EAD0C4 100%)',
  'Blush Rose Silk': '#E8A8B3',
  'Petal Champagne': '#F2CFCB',
  'Dusty Petal Pink': '#E8A6BA',
  'Blush Champagne': '#F5D5DE',
  'Rosewater Floral': '#F7B7CA',
  'Tea Rose Print': '#E597AC',
  'Baby Pink': '#FBC2D4',
  'Peach Rose': '#F7B8AE',
  'Fairytale Blush': '#F7C2D5',
  'Strawberry Milk': '#FAD2E0',
  'Lilac Floral': '#D8C2EC',
  'Dusty Rose': '#C98A9E',
  'Warm Mauve': '#B98395',
  'Dusty Blush': '#DFB0BE',
  'Rosewater Sparkle': 'linear-gradient(135deg, #F4B9CB 50%, #FFF2F6 100%)',
  'Petal Rose': '#F1B3C5',
};

export const DressCard: React.FC<DressCardProps> = ({ product }) => {
  const {
    navigate,
    routeHref,
    addToCart,
    isWishlisted,
    toggleWishlist,
    openWhatsAppOrder,
  } = useStore();

  const [selectedColor, setSelectedColor] = useState<string>(
    product.variants?.[0] || 'Signature Shade'
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes?.[1] || product.sizes?.[0] || 'M'
  );

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  const handleOpenProduct = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate({ name: 'product', slug: product.slug });
  };

  const handleBuyNow = () => {
    addToCart(product, 1, selectedColor, selectedSize, false);
    navigate({ name: 'cart' });
  };

  const handleWhatsAppOrder = () => {
    openWhatsAppOrder({
      mode: 'product',
      product,
      quantity: 1,
      selectedVariant: selectedColor,
      selectedSize,
    });
  };

  return (
    <article
      data-reveal-card
      className="group bg-white rounded-3xl border border-[#F2C9DA] overflow-hidden flex flex-col card-3d-tilt hover:shadow-[0_18px_38px_-12px_rgba(214,40,114,0.24)]"
    >
      {/* Full Top-to-Bottom Portrait Dress Showcase */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FFF6FA] border-b border-[#F6E2EA]">
        <a
          href={routeHref({ name: 'product', slug: product.slug })}
          onClick={handleOpenProduct}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual product={product} imgClassName="object-cover object-top" />
        </a>

        {/* Discount & Crown Style Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[78%] pointer-events-none">
          {discount && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#DF206F] text-white text-[10px] font-bold shadow-xs">
              -{discount}% OFF
            </span>
          )}
          {product.editorialTag && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#F2C9DA] text-[#3D1C2A] text-[10px] font-semibold shadow-xs">
              <Crown className="w-2.5 h-2.5 text-[#DF206F]" />
              <span>{product.editorialTag}</span>
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
            wishlisted
              ? 'bg-[#D62872] text-white'
              : 'bg-white/95 text-[#3D1C2A] hover:text-[#D62872]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Dress Details, Fabric, Colours, Sizes & Dual Actions */}
      <div className="p-4 flex-1 flex flex-col">
        {product.fabric && (
          <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#AD3863] mb-1 truncate">
            <Sparkles className="w-3 h-3 shrink-0 text-[#DF206F]" />
            <span className="truncate">{product.fabric}</span>
          </div>
        )}

        <a
          href={routeHref({ name: 'product', slug: product.slug })}
          onClick={handleOpenProduct}
          className="block"
        >
          <h3 className="font-serif text-[15px] sm:text-base font-bold text-[#3D1C2A] group-hover:text-[#D62872] transition-colors leading-snug">
            <TypewriterText as="span" text={product.name} duration={0.45} truncateLine />
          </h3>
        </a>

        <p className="text-xs text-[#6E4455] mt-1 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Colour Swatches */}
        {product.variants && product.variants.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7D5263] truncate">
              Colour: <span className="text-[#3D1C2A]">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {product.variants.map((color) => {
                const active = selectedColor === color;
                const swatchBg = DRESS_COLOR_SWATCHES[color] || '#3D1C2A';
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color}
                    aria-label={`Select colour ${color}`}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#DF206F] ring-offset-1 border-white scale-105'
                        : 'border-[#D9B6C4] hover:scale-105'
                    }`}
                    style={{ background: swatchBg }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Size Buttons (XS – XL) */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="mt-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[28px] px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3D1C2A] border-[#3D1C2A] text-white'
                        : 'bg-[#FFF9FB] border-[#EAD0DC] text-[#5A3041] hover:border-[#D62872]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Price Row */}
        <div className="mt-auto pt-3 border-t border-[#F8E7EE] flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[11px] text-[#9E7585] line-through tabular-nums">
                {formatPKR(product.originalPrice)}
              </span>
            )}
            <span className="text-base font-bold text-[#D62872] tabular-nums">
              {formatPKR(product.price)}
            </span>
          </div>
          <a
            href={routeHref({ name: 'product', slug: product.slug })}
            onClick={handleOpenProduct}
            className="text-[11px] font-semibold text-[#AD3863] hover:text-[#DF206F] underline underline-offset-2"
          >
            View Details
          </a>
        </div>

        {/* Actions: Add to Cart + Buy Now + WhatsApp Order */}
        <div className="mt-3 space-y-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => addToCart(product, 1, selectedColor, selectedSize, true)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-full bg-[#FCE6EE] hover:bg-[#F8D0DF] text-[#9E2157] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-full bg-[#DF206F] hover:bg-[#C61B62] text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>Buy Now</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleWhatsAppOrder}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1EB954] text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp Order</span>
          </button>
        </div>
      </div>
    </article>
  );
};
