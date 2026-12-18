import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  X, 
  Send, 
  Sparkles, 
  Crown, 
  ShoppingBag, 
  Gift, 
  Clock, 
  Package, 
  Phone, 
  ExternalLink,
  Plus,
  Eye,
  Loader2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/boutique';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  recommendedProductIds?: string[];
}

export const AIChatbot: React.FC = () => {
  const { products, navigate, addToCart, whatsappNumber } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasOpenedBefore, setHasOpenedBefore] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'model',
      text: "Assalam-o-Alaikum! ♡ Welcome to HER CHOICE. I am your 24/7 AI shopping assistant. How can I help you find your dream dress, cute gifts, watches, or teddy bears today?",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setHasOpenedBefore(true);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, loading]);

  const quickOptions = [
    { label: '🛍️ Browse Products', query: 'What products do you have available?' },
    { label: '💗 Find Cute Gifts', query: 'Suggest an affordable gift for my special someone.' },
    { label: '⌚ Watches Collection', query: 'Show me cute pink watches and prices.' },
    { label: '🧸 Teddy Bears', query: 'Do you have teddy bears and plushies?' },
    { label: '📦 Order & Delivery', query: 'How can I place an order and do you deliver to Karachi?' },
    { label: '💬 Talk on WhatsApp', query: 'I want to talk on WhatsApp support.' },
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: query.trim(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map((m) => ({ role: m.role, text: m.text })),
          userInput: query.trim(),
        }),
      });

      const data = await res.json();
      
      const modelMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply || "I'm here to help! ♡ Let me know if you need any assistance.",
        recommendedProductIds: data.recommendedProductIds || [],
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        text: "Aww, my connection took a little pause! ♡ You can instantly reach our human support team on WhatsApp at 03168665762.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const getProductObject = (id: string): Product | undefined => {
    return products.find((p) => p.id === id);
  };

  const openWhatsAppDirect = () => {
    const url = `https://wa.me/92${whatsappNumber.replace(/^0/, '')}?text=Hi%20HER%20CHOICE,%20I%20chatted%20with%20your%20AI%20Assistant%20and%20need%20human%20support.`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed bottom-2 right-2 sm:bottom-2.5 sm:right-3 z-50 flex flex-col items-end">
      {/* Chatbot Window */}
      {isOpen && (
        <div className="mb-4 w-[92vw] sm:w-[420px] h-[540px] max-h-[82vh] bg-white rounded-3xl shadow-2xl border border-[#F49ABB]/40 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#F49ABB] via-[#E06D98] to-[#D15582] p-4 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/40 shadow-inner">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold text-base tracking-wide">
                  <span>HER CHOICE AI Assistant</span>
                  <span className="text-xs">♡</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-white/90">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  <span>Online 24/7 • Ready to help</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors text-white"
              aria-label="Close Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-[#FFF8FB] to-white">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'bg-[#3D1C2A] text-white rounded-tr-none'
                      : 'bg-white text-[#3D1C2A] border border-[#F49ABB]/30 rounded-tl-none font-normal'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>

                {/* Recommended Product Cards */}
                {m.recommendedProductIds && m.recommendedProductIds.length > 0 && (
                  <div className="mt-3 w-full space-y-2.5">
                    <div className="text-xs font-semibold text-[#7D5263] flex items-center gap-1 px-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#E06D98]" />
                      <span>Recommended Products for You:</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {m.recommendedProductIds.map((pId) => {
                        const product = getProductObject(pId);
                        if (!product) return null;
                        return (
                          <div
                            key={product.id}
                            className="bg-white rounded-xl p-2.5 border border-[#F49ABB]/40 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-14 h-14 object-cover rounded-lg bg-[#FFF8FB] border border-[#F49ABB]/20 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-xs text-[#3D1C2A] truncate">
                                {product.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-bold text-xs text-[#E06D98]">
                                  Rs. {product.price.toLocaleString()}
                                </span>
                                {product.originalPrice && product.originalPrice > product.price && (
                                  <span className="text-[10px] text-gray-400 line-through">
                                    Rs. {product.originalPrice.toLocaleString()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => navigate({ name: 'product', slug: product.slug })}
                                title="View Product"
                                className="w-7 h-7 rounded-lg bg-[#FFF8FB] hover:bg-[#F49ABB]/20 text-[#3D1C2A] flex items-center justify-center transition-colors border border-[#F49ABB]/30"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => addToCart(product, 1)}
                                title="Add to Bag"
                                className="w-7 h-7 rounded-lg bg-[#E06D98] hover:bg-[#D15582] text-white flex items-center justify-center transition-colors shadow-sm"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 bg-white text-[#7D5263] p-3 rounded-2xl rounded-tl-none border border-[#F49ABB]/30 w-fit shadow-sm">
                <Loader2 className="w-4 h-4 animate-spin text-[#E06D98]" />
                <span className="text-xs font-medium">HER CHOICE AI is thinking... ♡</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Reply Pills */}
          <div className="px-3 py-2 bg-[#FFF8FB] border-t border-[#F49ABB]/20 flex gap-1.5 overflow-x-auto scrollbar-none">
            {quickOptions.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(opt.query)}
                className="whitespace-nowrap text-[11px] bg-white hover:bg-[#F49ABB]/15 text-[#3D1C2A] border border-[#F49ABB]/40 px-3 py-1 rounded-full font-medium transition-all shadow-xs shrink-0"
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white border-t border-[#F49ABB]/35 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about products, gifts, orders, or delivery..."
              className="flex-1 bg-[#FFF8FB] border border-[#F49ABB]/40 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#3D1C2A] focus:outline-none focus:ring-2 focus:ring-[#E06D98]/50 placeholder-gray-400"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="w-10 h-10 rounded-xl bg-[#E06D98] hover:bg-[#D15582] disabled:opacity-50 text-white flex items-center justify-center transition-colors shadow-md shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Human WhatsApp Bar */}
          <div className="bg-[#FFF8FB] px-3 py-1.5 border-t border-[#F49ABB]/20 flex items-center justify-between text-[11px] text-[#7D5263]">
            <span>Need human support?</span>
            <button
              onClick={openWhatsAppDirect}
              className="text-[#25D366] font-semibold flex items-center gap-1 hover:underline"
            >
              <Phone className="w-3 h-3 fill-current" />
              <span>Chat on WhatsApp (03168665762)</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-gradient-to-tr from-[#E06D98] via-[#F49ABB] to-[#FFAEC9] text-white shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center border-2 border-white focus:outline-none cursor-pointer"
        aria-label="Toggle AI Customer Support Chat"
      >
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="relative inline-flex rounded-full h-4 w-4 bg-[#DF206F] text-[8px] font-bold items-center justify-center text-white">AI</span>
        </span>
        {isOpen ? (
          <X className="w-5 h-5 transition-transform rotate-0 hover:rotate-90" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-6 h-6 text-white fill-white/20" />
            <Sparkles className="w-3 h-3 text-yellow-200 absolute -bottom-1 -right-1" />
          </div>
        )}
      </button>
    </div>
  );
};
