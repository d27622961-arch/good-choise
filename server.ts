import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_PRODUCTS } from './src/data/products.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize GoogleGenAI client on server side
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const productSummary = INITIAL_PRODUCTS.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    originalPrice: p.originalPrice,
    shortDescription: p.shortDescription,
  }));

  const systemInstruction = `
You are "HER CHOICE AI Assistant ♡", a friendly, polite, and helpful AI shopping assistant for the "HER CHOICE" boutique (a feminine pink princess ecommerce store for fashion, beauty, skincare, bags, jewellery, watches, accessories, perfumes, lifestyle, and teddy bears).

Boutique Policies & Information:
- Store Name: HER CHOICE
- Currency: Pakistani Rupees (PKR / Rs.)
- Delivery: Standard delivery charges Rs. 200 all over Pakistan (Karachi, Lahore, Islamabad, Faisalabad, Rawalpindi, Peshawar, Quetta, etc.). Free delivery on orders over Rs. 3,000. Delivery takes 2-4 working days.
- Payment: Cash on Delivery (COD) available all over Pakistan, plus WhatsApp ordering concierge.
- Returns: 7-day easy return and exchange policy for unused items in original packaging.
- Human Support WhatsApp: 03168665762.

Product Catalog Data:
${JSON.stringify(productSummary, null, 2)}

Instructions:
1. Understand natural English and Roman Urdu (and Urdu if used). Reply in the customer's language (English or Roman Urdu) with warmth, politeness, and pink heart emojis (♡, 💗, ✨).
2. Help customers find products, suggest gifts based on budget and preferences, explain shipping, orders, payments, and return policies.
3. If recommending products, look at the product catalog above and include their exact product IDs in the 'recommendedProductIds' array, and mention their names and prices in your reply.
4. Never invent prices, products, or discounts. If you don't know something or if a product isn't available, politely state so and offer human support via WhatsApp at 03168665762.
`;

  app.post('/api/chat', async (req, res) => {
    try {
      const { messages = [], userInput } = req.body;
      if (!userInput || typeof userInput !== 'string') {
        return res.status(400).json({ error: 'Missing userInput' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          reply: "Oops! ♡ My AI connection key is currently missing. Please connect with our human support on WhatsApp at 03168665762!",
          recommendedProductIds: [],
        });
      }

      let promptInput = userInput;
      if (messages.length > 0) {
        const historyText = messages
          .map((m: any) => `${m.role === 'user' ? 'Customer' : 'AI'}: ${m.text}`)
          .join('\n');
        promptInput = `Previous conversation:\n${historyText}\n\nCustomer: ${userInput}`;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptInput,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: {
                type: 'string',
                description: 'Friendly, helpful response in English or Roman Urdu with pink emojis.',
              },
              recommendedProductIds: {
                type: 'array',
                items: { type: 'string' },
                description: 'Array of exact product IDs from the catalog matching the query or budget.',
              },
            },
            required: ['reply', 'recommendedProductIds'],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim() || '{}';
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText, recommendedProductIds: [] };
      }

      res.json(parsed);
    } catch (err: any) {
      console.error('Gemini chat API error:', err);
      res.status(500).json({
        reply: "Aww, I encountered a temporary hiccup while thinking! ♡ You can instantly chat with our human support team on WhatsApp at 03168665762.",
        recommendedProductIds: [],
      });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
