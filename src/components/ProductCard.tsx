import React from 'react';
import { Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/boutique';
import { calculateDiscountPercent, formatPKR } from '../utils/pricing';
import { ProductVisual } from './BoutiqueMotifs';
import { TypewriterText } from './TypewriterText';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    navigate,
    routeHref,
    addToCart,
    isWishlisted,
    toggleWishlist,
    openWhatsAppOrder,
  } = useStore();

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  const handleOpenProduct = (e: React.MouseEvent) => {
    e.preventDefault();
    navigate({ name: 'product', slug: product.slug });
  };

  const handleOrderNowClick = () => {
    openWhatsAppOrder({
      mode: 'product',
      product,
      quantity: 1,
      selectedVariant: product.variants?.[0],
      selectedSize: product.sizes?.[0],
    });
  };

  return (
    <article
      data-reveal-card
      className="group bg-white rounded-2xl border border-[#F3D5E0] overflow-hidden flex flex-col card-3d-tilt hover:shadow-[0_14px_30px_-10px_rgba(214,40,114,0.2)]"
    >
      {/* Product Image Slot */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#FFF5F8] border-b border-[#F6E2EA]">
        <a
          href={routeHref({ name: 'product', slug: product.slug })}
          onClick={handleOpenProduct}
          className="block w-full h-full"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual product={product} />
        </a>

        {/* Discount or New Tag matching screenshot */}
        {(discount || product.editorialTag) && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#D62872] text-white text-[10px] font-bold shadow-xs">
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
              : 'bg-white/95 text-[#5A3041] hover:text-[#D62872]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Copy & Pricing */}
      <div className="p-4 flex-1 flex flex-col">
        <span className="text-[11px] font-medium text-[#8D526A] mb-0.5">
          {product.categoryLabel}
        </span>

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

        <p className="text-xs text-[#6E4455] mt-1 line-clamp-2 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        {/* Price Row */}
        <div className="mt-3 pt-2.5 border-t border-[#F8E7EE] flex items-baseline gap-2">
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-[#9E7585] line-through tabular-nums">
              {formatPKR(product.originalPrice)}
            </span>
          )}
          <span className="text-sm sm:text-base font-bold text-[#D62872] tabular-nums">
            {formatPKR(product.price)}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => addToCart(product, 1, product.variants?.[0], product.sizes?.[0], true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#FCE6EE] hover:bg-[#F8D0DF] text-[#9E2157] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span>Add to Cart</span>
          </button>

          <button
            type="button"
            onClick={handleOrderNowClick}
            title="Order Now on WhatsApp"
            aria-label={`Order ${product.name} Now on WhatsApp`}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-full bg-[#D62872] hover:bg-[#B81E60] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </article>
  );
};
