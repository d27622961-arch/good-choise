import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/pricing';
import { ProductVisual } from './BoutiqueMotifs';

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, navigate, routeHref, products } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setQuery('');
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return products.filter((p) => p.trending).slice(0, 4);
    }
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.categoryLabel.toLowerCase().includes(trimmed) ||
        p.shortDescription.toLowerCase().includes(trimmed) ||
        p.sku.toLowerCase().includes(trimmed)
    );
  }, [query, products]);

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-[#3D1C2A]/45 backdrop-blur-xs"
        onClick={() => setIsSearchOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search HER CHOICE Boutique"
        className="relative w-full max-w-2xl bg-[#FFF9FB] border border-[#F3D5E0] rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#F3D5E0] bg-white">
          <Search className="w-5 h-5 text-[#D62872] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dresses, teddy bears, beauty, bags, perfumes..."
            className="w-full bg-transparent text-[#3D1C2A] placeholder:text-[#9E7585] text-sm sm:text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#7D5263] hover:text-[#3D1C2A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#7D5263] mr-1">Categories:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => navigate({ name: 'category', category: cat.slug })}
                className="px-3 py-1.5 text-xs font-medium rounded-full bg-[#FCEAF0] text-[#5A3041] hover:bg-[#F8D0DF] hover:text-[#D62872] transition-colors cursor-pointer whitespace-nowrap"
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9B6B7D] mb-3">
              {query.trim() ? `Matching Treasures (${results.length})` : 'Trending Highlights'}
            </p>

            {results.length === 0 ? (
              <div className="text-center py-8 px-4 bg-[#FFF2F6] rounded-xl border border-[#F3D5E0]">
                <p className="text-sm text-[#5A3041] mb-3">
                  No pieces matched “{query}”. Explore our full collection instead.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ name: 'shop' })}
                  className="bg-[#D62872] text-white text-xs font-medium px-4 py-2 rounded-full cursor-pointer"
                >
                  Browse Shop All
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.slice(0, 6).map((product) => (
                  <a
                    key={product.id}
                    href={routeHref({ name: 'product', slug: product.slug })}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate({ name: 'product', slug: product.slug });
                    }}
                    className="flex items-center gap-3.5 p-2.5 rounded-xl bg-white border border-[#F3D5E0] hover:border-[#D62872] transition-colors group"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-[#F6E2EA]">
                      <ProductVisual product={product} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-[#9B6B7D] uppercase tracking-wider">
                        {product.categoryLabel}
                      </p>
                      <p className="text-sm font-semibold text-[#3D1C2A] truncate group-hover:text-[#D62872] transition-colors">
                        {product.name}
                      </p>
                      <p className="text-xs font-semibold text-[#D62872] tabular-nums mt-0.5">
                        {formatPKR(product.price)}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#D62872] shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
