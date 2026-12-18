import React, { useState } from 'react';
import { Check, Gift, Heart, Mail, MapPin, MessageCircle, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { HERO_SLIDES } from '../data/products';
import { useStore } from '../context/StoreContext';
import {
  buildConciergeWhatsAppUrl,
  buildContactWhatsAppUrl,
  formatWhatsAppDisplay,
} from '../utils/whatsapp';
import { CrownLogo, RibbonBowDivider } from '../components/BoutiqueMotifs';
import { TypewriterText } from '../components/TypewriterText';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl princess-blush-gradient border border-[#F3D5E0] p-6 sm:p-10">
        <div className="lg:col-span-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
            <CrownLogo className="w-5 h-4 shrink-0" />
            <TypewriterText as="span" triggerOnScroll={false} text="Our Story" speed={44} />
          </div>
          <TypewriterText
            as="h1"
            block
            triggerOnScroll={false}
            text="Everything She Loves. All in One Place."
            delay={0.2}
            speed={36}
            className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#3D1C2A] leading-tight"
          />
          <TypewriterText
            as="p"
            block
            triggerOnScroll={false}
            text="HER CHOICE was created as a feminine pink boutique destination celebrating blush fashion, velvet beauty, rose skincare, luxury handbags, pearl jewellery, floral perfumes, and adorable plush teddy bears—all priced transparently in Pakistani Rupees."
            delay={0.78}
            speed={66}
            className="text-sm sm:text-base text-[#5A3041] leading-relaxed"
          />
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ name: 'shop' })}
              className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold px-6 py-3 rounded-full cursor-pointer transition-colors"
            >
              Explore Our Collection
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'contact' })}
              className="bg-white border border-[#E5B8C9] text-[#3D1C2A] text-sm font-semibold px-6 py-3 rounded-full cursor-pointer hover:border-[#D62872]"
            >
              Speak With Concierge
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#F0CEDB] shadow-md">
            <img
              src={HERO_SLIDES[0].image}
              alt={HERO_SLIDES[0].alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-left"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: Heart,
            title: 'Feminine Craftsmanship',
            desc: 'From lustrous blush satins to cuddly ribbon-wrapped teddy bears, each item is inspected before dispatch.',
          },
          {
            icon: Sparkles,
            title: 'Skin-First Beauty',
            desc: 'Gentle botanical rose formulations and finely milled velvet pigments chosen for luminous everyday comfort.',
          },
          {
            icon: Gift,
            title: 'Signature Unboxing',
            desc: 'Every parcel arrives cushioned in blush tissue and satin ribbon so opening your order feels like a celebration.',
          },
        ].map((pillar, idx) => (
          <div key={pillar.title} className="bg-white rounded-2xl border border-[#F3D5E0] p-6 space-y-3">
            <pillar.icon className="w-6 h-6 text-[#D62872]" />
            <TypewriterText
              as="h2"
              block
              text={pillar.title}
              delay={idx * 0.12}
              speed={36}
              className="font-serif text-xl font-semibold text-[#3D1C2A]"
            />
            <p className="text-sm text-[#6E4455] leading-relaxed">{pillar.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { whatsappNumber } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Sizing & Styling Question');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const whatsappContactUrl = buildContactWhatsAppUrl(
    name || 'Boutique Guest',
    email,
    subject,
    message || 'Hello! I would like assistance from the HER CHOICE team.',
    whatsappNumber
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4 shrink-0" />
          <TypewriterText as="span" triggerOnScroll={false} text="Boutique Concierge" speed={46} />
        </div>
        <TypewriterText
          as="h1"
          block
          triggerOnScroll={false}
          text="Contact HER CHOICE"
          delay={0.22}
          speed={34}
          className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A]"
        />
        <TypewriterText
          as="p"
          block
          triggerOnScroll={false}
          text="Need sizing guidance, teddy bear gift wrapping, or shade matching? Message us directly on WhatsApp or send a note below."
          delay={0.58}
          speed={60}
          className="text-sm text-[#6E4455]"
        />
        <RibbonBowDivider className="pt-1" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FFF2F6] rounded-3xl border border-[#F3D5E0] p-6 space-y-5">
            <TypewriterText
              as="h2"
              block
              text="Direct Channels"
              speed={34}
              className="font-serif text-2xl font-semibold text-[#3D1C2A]"
            />

            <div className="space-y-4 text-sm text-[#5A3041]">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#D62872] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3D1C2A]">WhatsApp Business &amp; Orders</p>
                  <p>{formatWhatsAppDisplay(whatsappNumber)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#D62872] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3D1C2A]">Client Care Email</p>
                  <p>concierge@herchoiceboutique.pk</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D62872] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3D1C2A]">Atelier Studio</p>
                  <p>Gulberg III, Lahore · Nationwide Courier Across Pakistan</p>
                </div>
              </div>
            </div>

            <a
              href={buildConciergeWhatsAppUrl(undefined, whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold py-3 px-4 rounded-full flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp Now</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#FCE6EE] flex items-center justify-center mx-auto">
                <Check className="w-7 h-7 text-[#D62872]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#3D1C2A]">
                Thank You, {name}
              </h2>
              <p className="text-sm text-[#6E4455] max-w-md mx-auto">
                Your inquiry is ready. For the fastest reply, forward it straight to our WhatsApp stylist.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={whatsappContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold px-6 py-2.5 rounded-full inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#E5B8C9] text-sm font-medium text-[#5A3041] cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <TypewriterText
                as="h2"
                block
                text="Send a Boutique Note"
                delay={0.14}
                speed={36}
                className="font-serif text-2xl font-semibold text-[#3D1C2A]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] bg-white focus:outline-none focus:border-[#D62872]"
                >
                  <option>Sizing &amp; Styling Question</option>
                  <option>Teddy Bear Gift Wrapping Request</option>
                  <option>Order &amp; Delivery Status</option>
                  <option>Return or Exchange Assistance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our boutique team assist you today?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold px-6 py-3 rounded-full cursor-pointer shadow-xs transition-colors"
                >
                  Submit Inquiry
                </button>
                <a
                  href={whatsappContactUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-full border border-[#E5B8C9] text-sm font-semibold text-[#5A3041] hover:border-[#D62872] inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Send Directly on WhatsApp</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface PolicySection {
  heading: string;
  body: string;
}

const PolicyLayout: React.FC<{
  kicker: string;
  title: string;
  subtitle: string;
  sections: PolicySection[];
}> = ({ kicker, title, subtitle, sections }) => {
  const { whatsappNumber } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4 shrink-0" />
          <TypewriterText as="span" triggerOnScroll={false} resetKey={kicker} text={kicker} speed={46} />
        </div>
        <TypewriterText
          as="h1"
          block
          triggerOnScroll={false}
          resetKey={title}
          text={title}
          delay={0.2}
          speed={34}
          className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A]"
        />
        <TypewriterText
          as="p"
          block
          triggerOnScroll={false}
          resetKey={subtitle}
          text={subtitle}
          delay={0.55}
          speed={58}
          className="text-sm text-[#6E4455]"
        />
        <RibbonBowDivider className="pt-1" />
      </div>

      <div className="bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-10 space-y-7">
        {sections.map((section) => (
          <section
            key={section.heading}
            className="space-y-2 pb-5 border-b border-[#F8E7EE] last:border-b-0 last:pb-0"
          >
            <h2 className="font-serif text-xl font-semibold text-[#3D1C2A]">{section.heading}</h2>
            <p className="text-sm sm:text-[15px] text-[#5A3041] leading-relaxed">{section.body}</p>
          </section>
        ))}

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 bg-[#FFF2F6] rounded-2xl p-5 border border-[#F3D5E0]">
          <div className="flex items-center gap-3 text-sm text-[#3D1C2A]">
            <ShieldCheck className="w-5 h-5 text-[#D62872] shrink-0" />
            <span>Questions about this policy? Chat directly with our concierge.</span>
          </div>
          <a
            href={buildConciergeWhatsAppUrl(`Question regarding ${title}`, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#1EB954] text-white text-xs font-semibold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>WhatsApp {formatWhatsAppDisplay(whatsappNumber)}</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <PolicyLayout
    kicker="Client Trust"
    title="Privacy Policy"
    subtitle="How HER CHOICE safeguards your personal contact and delivery information."
    sections={[
      {
        heading: '1. Information We Collect',
        body: 'When you browse HER CHOICE, update your Account salon profile, or prepare a WhatsApp order, we only store your name, phone number, city, delivery address, and saved wishlist/cart items locally in your browser so your bag stays intact between visits.',
      },
      {
        heading: '2. WhatsApp Business Orders',
        body: 'Orders sent through WhatsApp share only the product selection and delivery instructions you choose to send. We never sell or share your phone number or address with third-party advertisers.',
      },
      {
        heading: '3. Girl Gang Newsletter',
        body: 'Your email is used solely for lookbooks, seasonal launches, and boutique updates. You may update your preferences anytime on your Account page.',
      },
    ]}
  />
);

export const ReturnPolicyPage: React.FC = () => (
  <PolicyLayout
    kicker="Care & Exchanges"
    title="Return & Exchange Policy"
    subtitle="Simple, transparent 7-day exchanges designed around your peace of mind."
    sections={[
      {
        heading: '1. 7-Day Boutique Exchange Window',
        body: 'Unworn fashion pieces, bags, and unopened teddy bear gift sets with original tags and packaging intact may be exchanged within 7 days of delivery.',
      },
      {
        heading: '2. Beauty, Skincare & Hygiene Standards',
        body: 'Opened or tested lipsticks, blushes, serums, and earrings cannot be returned unless damaged or incorrect upon arrival. Send a photo on WhatsApp within 48 hours for an immediate complimentary replacement.',
      },
      {
        heading: '3. How to Initiate an Exchange',
        body: 'Message our WhatsApp concierge with your Order ID and preferred replacement so our team can arrange swift courier exchange.',
      },
    ]}
  />
);

export const ShippingPolicyPage: React.FC = () => (
  <PolicyLayout
    kicker="Nationwide Delivery"
    title="Shipping Policy"
    subtitle="Ribbon-wrapped parcels dispatched across Pakistan with Cash on Delivery."
    sections={[
      {
        heading: '1. Complimentary & Standard Shipping Rates',
        body: 'Orders of Rs. 3,000 or above qualify for Complimentary Nationwide Delivery across Pakistan. Orders below Rs. 3,000 carry a flat standard courier fee of Rs. 250.',
      },
      {
        heading: '2. Dispatch & Delivery Timelines',
        body: 'Confirmed orders are ribbon-wrapped and dispatched within 24 hours. Major cities typically arrive within 2–3 business days; all other regions arrive within 3–5 business days.',
      },
      {
        heading: '3. Cash on Delivery & Gift Parcels',
        body: 'Cash on Delivery (COD) is available nationwide. Sending a teddy bear or hamper as a gift? Choose Bank Transfer at checkout and include a custom ribbon card note.',
      },
    ]}
  />
);
