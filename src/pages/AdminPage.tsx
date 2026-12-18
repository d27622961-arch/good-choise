import React, { useState } from 'react';
import {
  Check,
  Image as ImageIcon,
  MessageCircle,
  Package,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  Lock,
  KeyRound,
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { CategorySlug, OrderStatus } from '../types/boutique';
import { formatPKR } from '../utils/pricing';
import { buildConciergeWhatsAppUrl, formatWhatsAppDisplay } from '../utils/whatsapp';
import { CrownLogo, RibbonBowDivider } from '../components/BoutiqueMotifs';

const STUDIO_GALLERY = [
  {
    label: 'Strawberry Gingham Teddy Bear',
    url: '/src/assets/images/catalog/ted_01_strawberry_gingham.webp',
  },
  {
    label: 'Floppy-Ear Cream Bunny Plushie',
    url: '/src/assets/images/catalog/ted_02_cream_bunny_plush.webp',
  },
  {
    label: 'Rose-Petal Teddy Gift Box',
    url: '/src/assets/images/catalog/ted_04_petal_teddy_box.webp',
  },
  {
    label: 'Royal Princess Pink Gift Hamper',
    url: '/src/assets/images/catalog/ted_05_princess_tulle_hamper.webp',
  },
  {
    label: 'Petal Lace & Tulle Evening Gown',
    url: '/src/assets/images/catalog/fas_01_tulle_party_gown.webp',
  },
  {
    label: 'Blush Tweed 2-Piece Co-Ord Set',
    url: '/src/assets/images/catalog/fas_03_tweed_coord_set.webp',
  },
  {
    label: 'Coquette Sculpted Pink Bow Bag',
    url: '/src/assets/images/catalog/bag_03_sculpted_bow_bag.webp',
  },
  {
    label: 'Crystal Lip Gloss Trio',
    url: '/src/assets/images/catalog/bea_01_lip_gloss_trio.webp',
  },
  {
    label: 'Rose Quartz Crystal Parfum',
    url: '/src/assets/images/catalog/per_01_crystal_quartz_edp.webp',
  },
  {
    label: 'Rose-Gold Slim Mesh Watch',
    url: '/src/assets/images/catalog/wat_01_rosegold_mesh_blush.webp',
  },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Sent to WhatsApp Concierge',
  'Confirmed',
  'Packing with Ribbon',
  'Shipped',
  'Delivered',
];

export const AdminPage: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    orders,
    updateOrderStatus,
    whatsappNumber,
    setWhatsappNumber,
  } = useStore();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => window.sessionStorage.getItem('hc_admin_auth') === 'true'
  );
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(false);

  const [tab, setTab] = useState<'products' | 'categories' | 'orders' | 'whatsapp'>('products');
  const [waInput, setWaInput] = useState(whatsappNumber);

  // Add Product Form State
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<CategorySlug>('teddy-bears');
  const [newPrice, setNewPrice] = useState('1299');
  const [newOriginalPrice, setNewOriginalPrice] = useState('1699');
  const [newDesc, setNewDesc] = useState('');
  const [newImage, setNewImage] = useState(STUDIO_GALLERY[0].url);
  const [newTrending, setNewTrending] = useState(true);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === 'herchoice2026') {
      setIsAuthenticated(true);
      window.sessionStorage.setItem('hc_admin_auth', 'true');
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(100, Number(newPrice) || 1299);
    const numericOrig = Number(newOriginalPrice) || 0;
    const catMeta = CATEGORIES.find((c) => c.slug === newCategory) || CATEGORIES[0];
    const cleanName = newName.trim();
    if (!cleanName) return;

    const slug = `${cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    addProduct({
      slug,
      sku: `HC-${catMeta.slug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      name: cleanName,
      category: newCategory,
      categoryLabel: catMeta.name,
      price: numericPrice,
      originalPrice: numericOrig > numericPrice ? numericOrig : undefined,
      shortDescription: newDesc.trim() || `Curated ${catMeta.name} treasure from HER CHOICE.`,
      description:
        newDesc.trim() ||
        `Curated ${catMeta.name} piece crafted in HER CHOICE's signature pink princess boutique aesthetic.`,
      details: ['Boutique quality checked', 'Signature pink ribbon packaging included'],
      image: newImage.trim() || STUDIO_GALLERY[0].url,
      trending: newTrending,
      editorialTag: newTrending ? 'Trending' : 'New',
    });

    setNewName('');
    setNewDesc('');
  };

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setWhatsappNumber(waInput);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <div className="bg-white rounded-3xl border border-[#F2C9DA] shadow-xl p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#FCE1EC] text-[#D62872] flex items-center justify-center mx-auto border-2 border-white shadow-inner">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
              <CrownLogo className="w-4 h-3.5" />
              <span>Admin Authentication</span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#3D1C2A]">
              HER CHOICE Secure Admin
            </h1>
            <p className="text-xs text-[#6E4455]">
              Please enter the admin passcode to access product inventory, customer orders, and store settings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D62872]" />
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter Passcode (herchoice2026)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E8C4D2] text-sm focus:outline-none focus:border-[#D62872]"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-red-500">
                Incorrect passcode. Hint: Use <code className="bg-red-50 px-1 py-0.5 rounded">herchoice2026</code>
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold py-3 rounded-full shadow-md transition-colors cursor-pointer"
            >
              Unlock Admin Dashboard
            </button>
          </form>

          <p className="text-[11px] text-gray-400">
            Default Passcode: <code className="font-mono text-[#D62872] bg-[#FFF2F6] px-1.5 py-0.5 rounded">herchoice2026</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#AD3863]">
          <CrownLogo className="w-5 h-4" />
          <span>Boutique Management</span>
        </div>
        <div className="flex items-center justify-center gap-3">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3D1C2A]">
            HER CHOICE Admin Dashboard
          </h1>
          <button
            type="button"
            onClick={() => {
              setIsAuthenticated(false);
              window.sessionStorage.removeItem('hc_admin_auth');
            }}
            className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FCE1EC] text-[#9E2157] hover:bg-[#F8C6DB] transition-colors"
          >
            Lock Out
          </button>
        </div>
        <p className="text-sm text-[#6E4455]">
          Manage products, categories, studio photography, customer orders, and your WhatsApp Business number.
        </p>
        <RibbonBowDivider className="pt-1" />
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        {[
          { id: 'products', label: `Products (${products.length})`, icon: Sparkles },
          { id: 'categories', label: `Categories (${CATEGORIES.length})`, icon: ImageIcon },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
          { id: 'whatsapp', label: 'WhatsApp Business', icon: Settings },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
              tab === item.id
                ? 'bg-[#D62872] border-[#D62872] text-white shadow-xs'
                : 'bg-white border-[#E8C4D2] text-[#4B2335] hover:border-[#D62872]'
            }`}
          >
            <item.icon className="w-4 h-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Add New Product Form */}
          <form
            onSubmit={handleCreateProduct}
            className="lg:col-span-4 bg-white rounded-3xl border border-[#F3D5E0] p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-[#F8E7EE]">
              <Plus className="w-5 h-5 text-[#D62872]" />
              <h2 className="font-serif text-xl font-semibold text-[#3D1C2A]">Add New Product</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Blush Velvet Teddy Gift Set"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-sm focus:outline-none focus:border-[#D62872]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CategorySlug)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-sm bg-white focus:outline-none focus:border-[#D62872]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                  Price (Rs.)
                </label>
                <input
                  type="number"
                  min={50}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8C4D2] text-sm tabular-nums focus:outline-none focus:border-[#D62872]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                  Original (Rs.)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newOriginalPrice}
                  onChange={(e) => setNewOriginalPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E8C4D2] text-sm tabular-nums focus:outline-none focus:border-[#D62872]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                Product Photo Preset or URL
              </label>
              <select
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-xs bg-white mb-2 focus:outline-none focus:border-[#D62872]"
              >
                {STUDIO_GALLERY.map((g) => (
                  <option key={g.url} value={g.url}>
                    {g.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="/src/assets/images/..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-xs focus:outline-none focus:border-[#D62872]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                Short Description
              </label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Attractive boutique summary..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E8C4D2] text-xs focus:outline-none focus:border-[#D62872]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#5A3041] cursor-pointer">
              <input
                type="checkbox"
                checked={newTrending}
                onChange={(e) => setNewTrending(e.target.checked)}
                className="accent-[#D62872] w-4 h-4"
              />
              <span>Display in Trending Now on Homepage</span>
            </label>

            <button
              type="submit"
              className="w-full bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold py-2.5 rounded-full cursor-pointer transition-colors shadow-sm"
            >
              Add Product to Store
            </button>
          </form>

          {/* Product Inventory List */}
          <div className="lg:col-span-8 space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#F3D5E0] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-[#F3D5E0] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E2157]">
                      {product.categoryLabel} · {product.sku}
                    </p>
                    <h3 className="font-serif text-base font-bold text-[#3D1C2A] truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs font-semibold text-[#D62872] tabular-nums">
                      {formatPKR(product.price)}
                      {product.originalPrice && (
                        <span className="text-[#9E7585] line-through ml-2">
                          {formatPKR(product.originalPrice)}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => updateProduct(product.id, { trending: !product.trending })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      product.trending
                        ? 'bg-[#FCE6EE] border-[#D62872] text-[#9E2157]'
                        : 'bg-white border-[#E8C4D2] text-[#7D5263]'
                    }`}
                  >
                    {product.trending ? 'Trending ✓' : 'Set Trending'}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProduct(product.id)}
                    aria-label={`Delete ${product.name}`}
                    className="p-2 text-[#8D526A] hover:text-[#D62872] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <div
                key={cat.slug}
                className="bg-white rounded-2xl border border-[#F3D5E0] p-5 flex items-center gap-4 shadow-xs"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#F4B4CB] shrink-0"
                />
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#3D1C2A]">{cat.name}</h3>
                  <p className="text-xs text-[#8D526A]">{cat.tagline}</p>
                  <p className="text-xs font-semibold text-[#D62872] mt-1 tabular-nums">
                    {count} Active Products
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="bg-white rounded-3xl border border-[#F3D5E0] p-6 space-y-4 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-[#3D1C2A]">
            Customer Orders &amp; Tracking
          </h2>

          {orders.length === 0 ? (
            <p className="text-sm text-[#6E4455] py-8 text-center">
              No orders recorded yet. Orders placed through Product Details, Shopping Cart, or WhatsApp appear here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl bg-[#FFF9FB] border border-[#F3D5E0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-[#3D1C2A] tabular-nums">{order.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#7D5263]">{order.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#D62872] font-semibold">{order.channel}</span>
                    </div>
                    <p className="text-xs text-[#5A3041]">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                    </p>
                    <p className="text-sm font-bold text-[#3D1C2A] tabular-nums">
                      Total: {formatPKR(order.total)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label className="text-xs font-semibold text-[#5A3041]">Status:</label>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                      className="px-3 py-1.5 rounded-xl border border-[#E8C4D2] bg-white text-xs font-semibold text-[#3D1C2A] focus:outline-none focus:border-[#D62872]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* WHATSAPP BUSINESS SETTINGS TAB */}
      {tab === 'whatsapp' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#F3D5E0] p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6 text-[#25D366]" />
            <h2 className="font-serif text-2xl font-bold text-[#3D1C2A]">
              WhatsApp Business Integration
            </h2>
          </div>

          <p className="text-sm text-[#5A3041] leading-relaxed">
            Configure your official WhatsApp Business number below. All product order buttons, cart checkouts, and the floating WhatsApp widget use official <code className="text-xs bg-[#FFF2F6] px-1.5 py-0.5 rounded">wa.me</code> click-to-chat links routed straight to this number.
          </p>

          <form onSubmit={handleSaveWhatsApp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#5A3041] mb-1">
                Active WhatsApp Business Number
              </label>
              <input
                type="tel"
                required
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                placeholder="e.g. 03168665762 or 923XXXXXXXXX"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8C4D2] text-sm tabular-nums focus:outline-none focus:border-[#D62872]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="bg-[#D62872] hover:bg-[#B81E60] text-white text-sm font-semibold px-6 py-2.5 rounded-full inline-flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Check className="w-4 h-4" />
                <span>Save Number</span>
              </button>

              <a
                href={buildConciergeWhatsAppUrl('Testing HER CHOICE WhatsApp Business link.', waInput)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#25D366] hover:bg-[#1EB954] text-white text-sm font-semibold px-5 py-2.5 rounded-full inline-flex items-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Test Link ({formatWhatsAppDisplay(waInput)})</span>
              </a>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
