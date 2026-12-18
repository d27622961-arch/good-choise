import { CustomerDetails, Product } from '../types/boutique';
import { calculateShipping, formatPKR } from './pricing';

export const DEFAULT_WHATSAPP_NUMBER = '03168665762';

export function formatWhatsAppDisplay(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('03')) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }
  return raw || DEFAULT_WHATSAPP_NUMBER;
}

export function normalizeWhatsAppIntl(raw: string): string {
  const digits = (raw || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
  if (!digits) return '923168665762';
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('92')) {
    return digits;
  }
  return digits;
}

function encodeWhatsAppText(message: string, whatsappNumber?: string): string {
  const intl = normalizeWhatsAppIntl(whatsappNumber || DEFAULT_WHATSAPP_NUMBER);
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(
  product: Product,
  quantity: number,
  selectedVariant?: string,
  selectedSize?: string,
  whatsappNumber?: string
): string {
  const safeQty = Math.max(1, quantity);
  const total = product.price * safeQty;
  const lines = [
    'Hello HER CHOICE Boutique!',
    'I would like to order:',
    '',
    `*Product:* ${product.name}`,
    `*SKU:* ${product.sku}`,
    `*Category:* ${product.categoryLabel}`,
  ];

  if (selectedVariant) {
    lines.push(`*Style / Color:* ${selectedVariant}`);
  }
  if (selectedSize) {
    lines.push(`*Size:* ${selectedSize}`);
  }
  if (product.originalPrice && product.originalPrice > product.price) {
    lines.push(`*Original Price:* ${formatPKR(product.originalPrice)}`);
  }

  lines.push(`*Unit Price:* ${formatPKR(product.price)}`);
  lines.push(`*Quantity:* ${safeQty}`);
  lines.push(`*Order Total:* ${formatPKR(total)}`);
  lines.push('');
  lines.push(`*Details:* ${product.shortDescription}`);
  lines.push('');
  lines.push('Please confirm delivery and payment details.');

  return encodeWhatsAppText(lines.join('\n'), whatsappNumber);
}

export interface CartOrderItem {
  product: Product;
  quantity: number;
  selectedVariant?: string;
  selectedSize?: string;
}

export function buildCartWhatsAppUrl(
  items: CartOrderItem[],
  customer?: Partial<CustomerDetails>,
  whatsappNumber?: string
): string {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = calculateShipping(subtotal);
  const grandTotal = subtotal + shipping;

  const lines = [
    'Hello HER CHOICE Boutique!',
    'I would like to place an order for my cart:',
    '',
  ];

  items.forEach((item, index) => {
    const lineTotal = item.product.price * item.quantity;
    const attrs = [item.selectedVariant, item.selectedSize].filter(Boolean).join(' · ');
    lines.push(
      `${index + 1}. *${item.product.name}*${attrs ? ` (${attrs})` : ''} — Qty: ${item.quantity} × ${formatPKR(item.product.price)} = *${formatPKR(lineTotal)}*`
    );
  });

  lines.push('');
  lines.push(`*Subtotal:* ${formatPKR(subtotal)}`);
  lines.push(`*Shipping:* ${shipping === 0 ? 'Complimentary (Free)' : formatPKR(shipping)}`);
  lines.push(`*Cart Total:* ${formatPKR(grandTotal)}`);

  if (customer && (customer.fullName || customer.phone || customer.city || customer.address)) {
    lines.push('');
    lines.push('*Customer Order Details:*');
    if (customer.fullName) lines.push(`Name: ${customer.fullName}`);
    if (customer.phone) lines.push(`Phone: ${customer.phone}`);
    if (customer.city) lines.push(`City: ${customer.city}`);
    if (customer.address) lines.push(`Address: ${customer.address}`);
    if (customer.paymentMethod) lines.push(`Payment: ${customer.paymentMethod}`);
    if (customer.notes) lines.push(`Note: ${customer.notes}`);
  }

  lines.push('');
  lines.push('Thank you!');
  return encodeWhatsAppText(lines.join('\n'), whatsappNumber);
}

export function buildContactWhatsAppUrl(
  name: string,
  email: string,
  subject: string,
  message: string,
  whatsappNumber?: string
): string {
  const lines = [
    'Hello HER CHOICE Concierge!',
    `*Inquiry:* ${subject || 'Boutique Support'}`,
    `*Name:* ${name}`,
    email ? `*Email:* ${email}` : '',
    '',
    message,
  ].filter(Boolean);

  return encodeWhatsAppText(lines.join('\n'), whatsappNumber);
}

export function buildConciergeWhatsAppUrl(topic?: string, whatsappNumber?: string): string {
  const text = topic
    ? `Hello HER CHOICE Boutique! I would love assistance with: ${topic}`
    : 'Hello HER CHOICE Boutique! I would love styling & order assistance.';
  return encodeWhatsAppText(text, whatsappNumber);
}

export function isValidPakistanOrIntlPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  // Reject invalid characters (allow digits, spaces, dashes, parentheses, optional leading +)
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  // Standard Pakistan local mobile: 03XXXXXXXXX (11 digits) or 923XXXXXXXXX (12 digits)
  if (digits.startsWith('03')) {
    return digits.length === 11;
  }
  if (digits.startsWith('923')) {
    return digits.length === 12;
  }
  // General valid phone range (10-15 digits)
  return digits.length >= 10 && digits.length <= 15;
}

export interface CompleteOrderWhatsAppInput {
  items: CartOrderItem[];
  customer: {
    fullName: string;
    mobileNumber: string;
    whatsappNumber: string;
    city: string;
    address: string;
    notes?: string;
  };
  subtotal: number;
  shipping: number;
  total: number;
}

export function buildCompleteOrderWhatsAppMessage(input: CompleteOrderWhatsAppInput): string {
  const lines: string[] = [
    '*HER CHOICE — NEW ORDER*',
    '',
    '*Customer Information:*',
    `• Full Name: ${input.customer.fullName.trim()}`,
    `• Mobile Number: ${input.customer.mobileNumber.trim()}`,
    `• WhatsApp Number: ${input.customer.whatsappNumber.trim()}`,
    `• City: ${input.customer.city.trim()}`,
    `• Delivery Address: ${input.customer.address.trim()}`,
    '',
    '*Ordered Products:*',
  ];

  input.items.forEach((item, index) => {
    const safeQty = Math.max(1, item.quantity);
    const lineTotal = item.product.price * safeQty;
    const attrs = [item.selectedVariant, item.selectedSize].filter(Boolean).join(' · ');
    lines.push(
      `${index + 1}. *${item.product.name}*${attrs ? ` (${attrs})` : ''}`
    );
    lines.push(
      `   Qty: ${safeQty} × ${formatPKR(item.product.price)} = *${formatPKR(lineTotal)}*`
    );
  });

  lines.push('');
  lines.push('*Order Summary:*');
  lines.push(`• Subtotal: ${formatPKR(input.subtotal)}`);
  lines.push(
    `• Nationwide Delivery: ${input.shipping === 0 ? 'Complimentary (Free)' : formatPKR(input.shipping)}`
  );
  lines.push(`• *Total Order Amount:* *${formatPKR(input.total)}*`);

  if (input.customer.notes && input.customer.notes.trim()) {
    lines.push('');
    lines.push(`*Additional Instructions:* ${input.customer.notes.trim()}`);
  }

  lines.push('');
  lines.push('Please confirm my order. Thank you!');

  return lines.join('\n');
}

export function buildCompleteOrderWhatsAppUrl(
  input: CompleteOrderWhatsAppInput,
  storeWhatsappNumber?: string
): string {
  const message = buildCompleteOrderWhatsAppMessage(input);
  return encodeWhatsAppText(message, storeWhatsappNumber);
}

