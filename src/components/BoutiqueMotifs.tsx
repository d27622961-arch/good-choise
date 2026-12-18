import React, { useEffect, useState } from 'react';
import { CategorySlug, Product } from '../types/boutique';

const CATEGORY_FALLBACK_IMAGES: Record<CategorySlug, string> = {
  fashion: '/src/assets/images/catalog/fas_01_tulle_party_gown.webp',
  beauty: '/src/assets/images/catalog/bea_01_lip_gloss_trio.webp',
  skincare: '/src/assets/images/catalog/ski_01_4step_pouch_kit.webp',
  bags: '/src/assets/images/catalog/bag_03_sculpted_bow_bag.webp',
  jewellery: '/src/assets/images/catalog/jew_01_butterfly_necklace.webp',
  watches: '/src/assets/images/catalog/wat_03_pink_rosegold_link.webp',
  accessories: '/src/assets/images/catalog/acc_01_butterfly_clips.webp',
  perfumes: '/src/assets/images/catalog/per_01_crystal_quartz_edp.webp',
  lifestyle: '/src/assets/images/catalog/lif_01_heart_ceramic_mug.webp',
  'teddy-bears': '/src/assets/images/catalog/ted_01_strawberry_gingham.webp',
};

export const CrownLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 44 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M7 24L3.5 11.5L12.5 16.5L17 9L22 5.5L27 9L31.5 16.5L40.5 11.5L37 24C30 26 14 26 7 24Z"
      fill="url(#crownGrad)"
      stroke="#DF206F"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M8.5 26.5C15.5 28.5 28.5 28.5 35.5 26.5"
      stroke="#DF206F"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <ellipse cx="22" cy="17.5" rx="2.3" ry="3.2" fill="#F99BC0" stroke="#DF206F" strokeWidth="1.1" />
    <circle cx="13.5" cy="19" r="1.4" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <circle cx="30.5" cy="19" r="1.4" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <circle cx="22" cy="3.8" r="1.6" fill="#F99BC0" stroke="#DF206F" strokeWidth="1" />
    <circle cx="3.2" cy="10.2" r="1.4" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <circle cx="40.8" cy="10.2" r="1.4" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <circle cx="16.5" cy="7.5" r="1.2" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <circle cx="27.5" cy="7.5" r="1.2" fill="#FCD5E5" stroke="#DF206F" strokeWidth="1" />
    <defs>
      <linearGradient id="crownGrad" x1="3.5" y1="5.5" x2="40.5" y2="25" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFEBF3" />
        <stop offset="0.5" stopColor="#FBC3D9" />
        <stop offset="1" stopColor="#F7A7C7" />
      </linearGradient>
    </defs>
  </svg>
);

export const HeartFlourishDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center ${className}`} aria-hidden="true">
    <svg viewBox="0 0 260 28" className="w-52 sm:w-64 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 18C44 10 78 11 112 15"
        stroke="#DF206F"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M148 15C182 11 216 10 248 18"
        stroke="#DF206F"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M130 23.5C130 23.5 119 16.5 119 10.5C119 7.2 121.6 5 124.7 5C126.9 5 128.8 6.2 130 8C131.2 6.2 133.1 5 135.3 5C138.4 5 141 7.2 141 10.5C141 16.5 130 23.5 130 23.5Z"
        fill="#FFF5F9"
        stroke="#DF206F"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const RibbonBowDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
    <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#E3AFC2]" />
    <svg viewBox="0 0 64 28" className="w-12 h-6 shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M32 14C26 7 15 4 11 9.5C7.5 14.5 15 20.5 29 15.5"
        fill="#FCE6EE"
        stroke="#C84B78"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M32 14C38 7 49 4 53 9.5C56.5 14.5 49 20.5 35 15.5"
        fill="#FCE6EE"
        stroke="#C84B78"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="M29 16L21 25M35 16L43 25" stroke="#C98A7B" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="32" cy="14" r="3.4" fill="#E57BA1" stroke="#A83A63" strokeWidth="1.2" />
    </svg>
    <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#E3AFC2]" />
  </div>
);

export const ProductVisual: React.FC<{
  product: Product;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}> = ({ product, className = '', imgClassName = 'object-cover', priority = false }) => {
  const fallbackSrc = CATEGORY_FALLBACK_IMAGES[product.category] || CATEGORY_FALLBACK_IMAGES.fashion;
  const initialSrc = product.image?.trim() ? product.image : fallbackSrc;
  const [src, setSrc] = useState(initialSrc);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setSrc(product.image?.trim() ? product.image : fallbackSrc);
    setAttempt(0);
  }, [product.image, fallbackSrc]);

  const handleError = () => {
    if (attempt === 0 && src !== fallbackSrc) {
      setAttempt(1);
      setSrc(fallbackSrc);
    }
  };

  return (
    <div className={`w-full h-full bg-[#FFF5F8] overflow-hidden relative ${className}`}>
      <img
        src={src}
        alt={product.name}
        width={600}
        height={600}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onError={handleError}
        className={`w-full h-full ${imgClassName} transition-transform duration-500 ease-out group-hover:scale-105`}
      />
    </div>
  );
};

