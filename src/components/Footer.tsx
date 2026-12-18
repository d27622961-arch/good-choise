import React, { useState } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RouteView } from '../types/boutique';
import { buildConciergeWhatsAppUrl, formatWhatsAppDisplay } from '../utils/whatsapp';
import { CrownLogo } from './BoutiqueMotifs';
import { TypewriterText } from './TypewriterText';

export const Footer: React.FC = () => {
  const { navigate, routeHref, profile, subscribeNewsletter, whatsappNumber } = useStore();
  const [emailInput, setEmailInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLink = (e: React.MouseEvent, target: RouteView) => {
    e.preventDefault();
    navigate(target);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    setErrorMsg('');
    subscribeNewsletter(cleaned);
    setEmailInput('');
  };

  return (
    <footer className="bg-gradient-to-r from-[#FDEBF2] via-[#FCE1EC] to-[#F9D3E3] border-t border-[#F0C8D7] text-[#4A2233]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Brand & WhatsApp */}
          <div className="lg:col-span-3 space-y-3">
            <a
              href={routeHref({ name: 'home' })}
              onClick={(e) => handleLink(e, { name: 'home' })}
              className="inline-flex items-center gap-2.5"
            >
              <CrownLogo className="w-7 h-6" />
              <TypewriterText
                as="span"
                text="HER CHOICE"
                speed={34}
                className="font-serif text-2xl font-bold tracking-wider text-[#9E2157]"
              />
            </a>
            <TypewriterText
              as="p"
              block
              text="Your World. Your Style. Your Choice."
              delay={0.22}
              speed={48}
              className="text-xs italic text-[#7D445A]"
            />
            <p className="text-xs leading-relaxed text-[#6E4455]">
              A premium pink boutique destination for fashion, beauty, skincare, handbags, watches, jewellery, perfumes, and teddy bear gifts.
            </p>
            <a
              href={buildConciergeWhatsAppUrl(undefined, whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#D62872] hover:text-[#9E2157] pt-1"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Business: {formatWhatsAppDisplay(whatsappNumber)}</span>
            </a>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <TypewriterText
              as="h3"
              block
              text="Quick Links"
              delay={0.08}
              speed={36}
              className="font-serif text-base font-semibold text-[#3D1C2A] mb-3"
            />
            <ul className="space-y-2 text-xs text-[#5A3041]">
              {[
                { label: 'About Us', route: { name: 'about' } as RouteView },
                { label: 'Contact Us', route: { name: 'contact' } as RouteView },
                { label: 'Watches Collection', route: { name: 'category', category: 'watches' } as RouteView },
                { label: 'Teddy Bears', route: { name: 'category', category: 'teddy-bears' } as RouteView },
                { label: 'Track Order', route: { name: 'account' } as RouteView },
                { label: 'Admin Dashboard', route: { name: 'admin' } as RouteView },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={routeHref(link.route)}
                    onClick={(e) => handleLink(e, link.route)}
                    className="hover:text-[#D62872] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Policies */}
          <div className="lg:col-span-2">
            <TypewriterText
              as="h3"
              block
              text="Policies"
              delay={0.14}
              speed={36}
              className="font-serif text-base font-semibold text-[#3D1C2A] mb-3"
            />
            <ul className="space-y-2 text-xs text-[#5A3041]">
              {[
                { label: 'Shipping Policy', route: { name: 'shipping-policy' } as RouteView },
                { label: 'Return & Exchange Policy', route: { name: 'return-policy' } as RouteView },
                { label: 'Privacy Policy', route: { name: 'privacy-policy' } as RouteView },
                { label: 'Wishlist', route: { name: 'wishlist' } as RouteView },
                { label: 'Shopping Cart', route: { name: 'cart' } as RouteView },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={routeHref(link.route)}
                    onClick={(e) => handleLink(e, link.route)}
                    className="hover:text-[#D62872] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Join Our Girl Gang */}
          <div className="lg:col-span-3 space-y-3">
            <TypewriterText
              as="h3"
              block
              text="Join Our Girl Gang ♥"
              delay={0.2}
              speed={36}
              className="font-serif text-base font-semibold text-[#3D1C2A]"
            />
            <p className="text-xs text-[#6E4455]">
              Get exclusive offers and latest trends!
            </p>
            {profile.newsletterSubscribed ? (
              <div className="p-3 rounded-xl bg-white/90 border border-[#EBC6D4] flex items-center gap-2 text-xs text-[#3D1C2A]">
                <Check className="w-4 h-4 text-[#D62872] shrink-0" />
                <span>Subscribed with {profile.email}</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="space-y-2" noValidate>
                <div className="flex bg-white rounded-full border border-[#E8C4D2] overflow-hidden focus-within:border-[#D62872]">
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Enter your email address"
                    aria-label="Email address for newsletter"
                    className="w-full px-4 py-2 text-xs bg-transparent text-[#3D1C2A] placeholder:text-[#9E7585] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#D62872] hover:bg-[#B81E60] text-white text-xs font-semibold px-4 py-2 cursor-pointer shrink-0 transition-colors"
                  >
                    Subscribe
                  </button>
                </div>
                {errorMsg && <p className="text-[11px] text-[#AD3863]">{errorMsg}</p>}
              </form>
            )}
          </div>

          {/* Column 5: Decorative Shop Dream Repeat Crest */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-white/55 border border-[#F0C8D7]">
            <p className="font-serif italic text-xl font-semibold text-[#B82867] leading-tight">
              <TypewriterText as="span" block text="Shop" delay={0.12} duration={0.28} />
              <TypewriterText as="span" block text="Dream" delay={0.34} duration={0.28} />
              <TypewriterText as="span" block text="Repeat" delay={0.56} duration={0.32} />
            </p>
            <TypewriterText
              as="span"
              text="HER CHOICE Boutique"
              delay={0.78}
              speed={44}
              className="mt-2 text-[11px] text-[#8D526A]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Magenta Bar */}
      <div className="bg-gradient-to-r from-[#D9367B] via-[#C82368] to-[#D9367B] text-white py-2.5 px-4 text-center text-[11px] font-medium">
        © {new Date().getFullYear()} HER CHOICE. All Rights Reserved. | Made with ♥ for every girl!
      </div>
    </footer>
  );
};
