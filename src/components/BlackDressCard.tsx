import React, { useState } from 'react';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/boutique';
import { calculateDiscountPercent, formatPKR } from '../utils/pricing';
import { ProductVisual } from './BoutiqueMotifs';
import { TypewriterText } from './TypewriterText';

interface BlackDressCardProps {
  product: Product;
}

const COLOR_SWATCH_MAP: Record<string, string> = {
  'Jet Black': '#141115',
  'Classic Jet Black': '#141115',
  'Midnight Noir': '#1C1621',
  'Midnight Velvet': '#161119',
  'Midnight Noir + Silver Sparkle': 'linear-gradient(135deg, #141115 55%, #D7D2DB 100%)',
  'Onyx & Champagne Trim': 'linear-gradient(135deg, #141115 55%, #E3C29B 100%)',
  'Charcoal Ebony': '#2A252C',
  'Soft Charcoal Black': '#2F2A30',
  'Black & Rose-Gold Belt': 'linear-gradient(135deg, #141115 55%, #D49B8E 100%)',
  'Jet Black & Silver Crystal': 'linear-gradient(135deg, #161119 55%, #E4E1E8 100%)',
  'Obsidian & Rose-Gold': 'linear-gradient(135deg, #161119 55%, #D49B8E 100%)',
  'Jet Black + Pearl': 'linear-gradient(135deg, #141115 55%, #F8F1EA 100%)',
  'Obsidian + Gold Buttons': 'linear-gradient(135deg, #141115 55%, #DFB775 100%)',
  'Onyx Black + Silver Trim': 'linear-gradient(135deg, #141115 55%, #DFDCE6 100%)',
  'Midnight Noir + Gold Trim': 'linear-gradient(135deg, #161119 55%, #E3C29B 100%)',
  'Jet Black Satin & Lace': '#120F14',
  'Midnight Ink & Sheer Lace': '#231D28',
};

export const BlackDressCard: React.FC<BlackDressCardProps> = ({ product }) => {
  const {
    navigate,
    routeHref,
    addToCart,
    isWishlisted,
    toggleWishlist,
  } = useStore();

  const [selectedColor, setSelectedColor] = useState<string>(product.variants?.[0] || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[1] || product.sizes?.[0] || 'M');

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  const handleOpenProduct = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate({ name: 'product', slug: product.slug });
  };

  return (
    <article
      data-reveal-card
      className="group bg-white rounded-2xl border border-[#F0C8D7] overflow-hidden flex flex-col card-3d-tilt hover:shadow-[0_16px_34px_-12px_rgba(61,28,42,0.22)]"
    >
      {/* Dress Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#FFF5F8] border-b border-[#F6E2EA]">
        <a
          href={routeHref({ name: 'product', slug: product.slug })}
          onClick={handleOpenProduct}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual product={product} />
        </a>

        {(discount || product.editorialTag) && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#3D1C2A] text-white text-[10px] font-bold shadow-xs">
            {discount ? `-${discount}%` : product.editorialTag}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs ${
            wishlisted
              ? 'bg-[#D62872] text-white'
              : 'bg-white/95 text-[#3D1C2A] hover:text-[#D62872]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Details & Selectors */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#8D526A] mb-0.5">
          <span>{product.editorialTag || 'Black Dress'}</span>
          <span className="text-[#9E7585]">Fashion</span>
        </div>

        <a
          href={routeHref({ name: 'product', slug: product.slug })}
          onClick={handleOpenProduct}
          className="block"
        >
          <h3 className="font-serif text-[15px] sm:text-base font-bold text-[#3D1C2A] group-hover:text-[#D62872] transition-colors leading-snug">
            <TypewriterText
              as="span"
              text={product.name}
              duration={0.45}
              truncateLine
            />
          </h3>
        </a>

        <p className="text-xs text-[#6E4455] mt-1 line-clamp-2 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Color Options */}
        {product.variants && product.variants.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7D5263] truncate">
              Color: <span className="text-[#3D1C2A]">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {product.variants.map((color) => {
                const active = selectedColor === color;
                const swatchBg = COLOR_SWATCH_MAP[color] || '#18141A';
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color}
                    aria-label={`Select color ${color}`}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#D62872] ring-offset-1 border-white scale-105'
                        : 'border-[#D9B6C4] hover:scale-105'
                    }`}
                    style={{ background: swatchBg }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Size Options */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="mt-2.5 space-y-1">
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
        <div className="mt-auto pt-3 border-t border-[#F8E7EE] flex items-baseline gap-2">
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-[#9E7585] line-through tabular-nums">
              {formatPKR(product.originalPrice)}
            </span>
          )}
          <span className="text-sm sm:text-base font-bold text-[#D62872] tabular-nums">
            {formatPKR(product.price)}
          </span>
        </div>

        {/* Functional View Product & Add to Cart Buttons */}
        <div className="mt-3 flex items-center gap-2">
          <a
            href={routeHref({ name: 'product', slug: product.slug })}
            onClick={handleOpenProduct}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-[#E6C0D0] bg-white hover:bg-[#FFF2F6] text-[#3D1C2A] hover:text-[#D62872] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>View Product</span>
          </a>

          <button
            type="button"
            onClick={() => addToCart(product, 1, selectedColor, selectedSize, true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#D62872] hover:bg-[#B81E60] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
};
