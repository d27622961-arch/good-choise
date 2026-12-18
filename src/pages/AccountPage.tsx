import React, { useState } from 'react';
import { Heart, MessageCircle, Package, Settings, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../utils/pricing';
import { buildConciergeWhatsAppUrl } from '../utils/whatsapp';
import { CrownLogo, RibbonBowDivider } from '../components/BoutiqueMotifs';

export const AccountPage: React.FC = () => {
  const { profile, updateProfile, orders, wishlist, cartCount, navigate, whatsappNumber } =
    useStore();
  const [formState, setFormState] = useState(profile);
  const [trackCode, setTrackCode] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formState);
  };

  const filteredOrders = trackCode.trim()
    ? orders.filter((o) => o.id.toLowerCase().includes(trackCode.trim().toLowerCase()))
    : orders;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4" />
          <span>HER CHOICE Client Salon</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3D1C2A]">
          Welcome, {profile.fullName || 'Guest'}
        </h1>
        <p className="text-sm text-[#6E4455]">
          Manage your delivery details, saved wishlist treasures, and order tracking history.
        </p>
        <RibbonBowDivider className="pt-1" />
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <button
          type="button"
          onClick={() => navigate({ name: 'wishlist' })}
          className="bg-white rounded-2xl border border-[#F3D5E0] p-5 text-left hover:border-[#D62872] transition-colors cursor-pointer flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#FCE6EE] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-[#D62872]" />
          </div>
          <div>
            <p className="text-xs text-[#7D5263]">Saved Wishlist</p>
            <p className="font-serif text-2xl font-semibold text-[#3D1C2A] tabular-nums">
              {wishlist.length} Items
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate({ name: 'cart' })}
          className="bg-white rounded-2xl border border-[#F3D5E0] p-5 text-left hover:border-[#D62872] transition-colors cursor-pointer flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#FCE6EE] flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5 text-[#D62872]" />
          </div>
          <div>
            <p className="text-xs text-[#7D5263]">Shopping Bag</p>
            <p className="font-serif text-2xl font-semibold text-[#3D1C2A] tabular-nums">
              {cartCount} Items
            </p>
          </div>
        </button>

        <div className="bg-white rounded-2xl border border-[#F3D5E0] p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FCE6EE] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5 text-[#D62872]" />
          </div>
          <div>
            <p className="text-xs text-[#7D5263]">Boutique Orders</p>
            <p className="font-serif text-2xl font-semibold text-[#3D1C2A] tabular-nums">
              {orders.length} Orders
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'admin' })}
          className="bg-white rounded-2xl border border-[#F3D5E0] p-5 text-left hover:border-[#D62872] transition-colors cursor-pointer flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-[#FCE6EE] flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5 text-[#D62872]" />
          </div>
          <div>
            <p className="text-xs text-[#7D5263]">Boutique Store</p>
            <p className="font-serif text-lg font-semibold text-[#D62872]">
              Admin Dashboard →
            </p>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-7 space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#F8E7EE]">
            <User className="w-5 h-5 text-[#D62872]" />
            <h2 className="font-serif text-xl font-semibold text-[#3D1C2A]">
              Profile &amp; Delivery Address
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A3041] mb-1">Full Name</label>
            <input
              type="text"
              value={formState.fullName}
              onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A3041] mb-1">Email Address</label>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => setFormState({ ...formState, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">Phone</label>
              <input
                type="tel"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">City</label>
              <input
                type="text"
                value={formState.city}
                onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A3041] mb-1">
              Street Address
            </label>
            <textarea
              rows={2}
              value={formState.address}
              onChange={(e) => setFormState({ ...formState, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8C4D2] text-sm text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#5A3041] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={formState.newsletterSubscribed}
              onChange={(e) =>
                setFormState({ ...formState, newsletterSubscribed: e.target.checked })
              }
              className="accent-[#D62872] w-4 h-4 rounded"
            />
            <span>Receive Girl Gang lookbooks &amp; exclusive offers</span>
          </label>

          <button
            type="submit"
            className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold py-3 rounded-full cursor-pointer shadow-xs transition-colors"
          >
            Save Account Details
          </button>
        </form>

        {/* Order History & Tracking */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#F8E7EE]">
            <h2 className="font-serif text-xl font-semibold text-[#3D1C2A]">
              Order History &amp; Tracking
            </h2>
            <a
              href={buildConciergeWhatsAppUrl(
                'I would like an update on my HER CHOICE order.',
                whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D62872] hover:text-[#9E2157]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Track via WhatsApp</span>
            </a>
          </div>

          <input
            type="search"
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            placeholder="Filter by Order ID (e.g. HC-123456)..."
            aria-label="Filter order history by Order ID"
            className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-xs sm:text-sm focus:outline-none focus:border-[#D62872]"
          />

          {filteredOrders.length === 0 ? (
            <div className="text-center py-10 px-4 bg-[#FFF9FB] rounded-2xl border border-[#F3D5E0]">
              <p className="text-sm text-[#6E4455] mb-4">
                When you place an order via WhatsApp or Boutique Checkout, your tracking record appears here.
              </p>
              <button
                type="button"
                onClick={() => navigate({ name: 'shop' })}
                className="px-5 py-2.5 rounded-full bg-[#FCE6EE] hover:bg-[#F8D0DF] text-[#9E2157] text-xs font-semibold cursor-pointer transition-colors"
              >
                Browse Boutique Collection
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#FFF9FB] border border-[#F3D5E0] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#3D1C2A] tabular-nums">{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#7D5263]">{order.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#D62872] font-semibold">{order.status}</span>
                    </div>
                    <span className="text-sm font-bold text-[#3D1C2A] tabular-nums">
                      {formatPKR(order.total)}
                    </span>
                  </div>
                  <ul className="text-xs text-[#5A3041] space-y-1">
                    {order.items.map((item, idx) => (
                      <li key={idx}>
                        {item.quantity} × {item.name}
                        {item.variant || item.size
                          ? ` (${[item.variant, item.size].filter(Boolean).join(', ')})`
                          : ''}{' '}
                        — <span className="tabular-nums">{formatPKR(item.unitPrice)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
