import React from 'react';
import { Heart, MessageCircle, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/pricing';
import { CrownLogo, ProductVisual, RibbonBowDivider } from '../components/BoutiqueMotifs';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const {
    products,
    wishlist,
    getProductById,
    toggleWishlist,
    addToCart,
    navigate,
    routeHref,
    openWhatsAppOrder,
  } = useStore();

  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const recommended = products
    .filter((p) => !wishlist.includes(p.id) && (p.trending || p.isBestSeller || p.isGiftIdea))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4" />
          <span>Saved Keepsakes</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A]">
          Your Boutique Wishlist ({savedProducts.length})
        </h1>
        <p className="text-sm text-[#6E4455]">
          Your favorite dresses, beauty compacts, perfumes, and teddy bears saved for effortless ordering.
        </p>
        <RibbonBowDivider className="pt-1" />
      </div>

      {savedProducts.length === 0 ? (
        <div className="max-w-lg mx-auto text-center py-14 px-6 bg-[#FFF2F6] rounded-3xl border border-[#F3D5E0]">
          <div className="w-16 h-16 rounded-full bg-white border border-[#F3D5E0] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7 text-[#D62872]" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A] mb-2">
            Your wishlist is still blank
          </h2>
          <p className="text-sm text-[#6E4455] mb-6">
            Tap the heart icon on any HER CHOICE treasure to save it here for later.
          </p>
          <button
            type="button"
            onClick={() => navigate({ name: 'shop' })}
            className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold px-7 py-3 rounded-full cursor-pointer"
          >
            Explore the Boutique
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {savedProducts.map((product) => {
            return (
              <article
                key={product.id}
                className="bg-white rounded-2xl border border-[#F3D5E0] overflow-hidden flex flex-col"
              >
                <a
                  href={routeHref({ name: 'product', slug: product.slug })}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate({ name: 'product', slug: product.slug });
                  }}
                  className="aspect-square w-full overflow-hidden bg-[#FFF5F8] border-b border-[#F6E2EA] block group"
                >
                  <ProductVisual product={product} />
                </a>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#8E5B6F] font-medium">{product.categoryLabel}</p>
                      <a
                        href={routeHref({ name: 'product', slug: product.slug })}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate({ name: 'product', slug: product.slug });
                        }}
                        className="font-serif text-lg font-semibold text-[#3D1C2A] hover:text-[#D62872] transition-colors"
                      >
                        {product.name}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-2 text-[#9B6B7D] hover:text-[#D62872] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[#6E4455] mt-1.5 flex-1">{product.shortDescription}</p>

                  <div className="mt-4 pt-3 border-t border-[#F8E7EE] flex items-baseline gap-2.5">
                    <span className="text-base font-bold text-[#D62872] tabular-nums">
                      {formatPKR(product.price)}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-[#9E7585] line-through tabular-nums">
                        {formatPKR(product.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(product, 1, product.variants?.[0], product.sizes?.[0], true)
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#FCE6EE] hover:bg-[#F8D0DF] text-[#9E2157] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>Move to Cart</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openWhatsAppOrder({
                          mode: 'product',
                          product,
                          quantity: 1,
                          selectedVariant: product.variants?.[0],
                          selectedSize: product.sizes?.[0],
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#D62872] hover:bg-[#B81E60] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Order Now</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {recommended.length > 0 && (
        <section className="mt-14 pt-10 border-t border-[#F3D5E0]">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3D1C2A]">
              You May Also Like
            </h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'shop' })}
              className="text-xs sm:text-sm font-semibold text-[#D62872] hover:text-[#9E2157] cursor-pointer"
            >
              Shop All {products.length} Products →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {recommended.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
