import type {
  BulkCategoryId,
  BulkProduct,
  GarmentSize,
  GsmWeight,
  RetailCategoryId,
  RetailProduct,
  StoreProduct,
} from '../data/catalog';

export interface CartItem {
  key: string;
  kind: 'retail' | 'bulk';
  productId: string;
  name: string;
  image: string;
  gsm: GsmWeight;
  color: string;
  size: GarmentSize;
  quantity: number;
  unitPrice: number;
}

export interface CheckoutFormInput {
  fullName: string;
  email: string;
  country: 'USA' | 'International';
  address: string;
  postalCode: string;
  paymentMethod: 'Card' | 'Bank Transfer' | 'Cash on Delivery';
}

export interface CustomQuoteInput {
  name: string;
  email: string;
  productType: string;
  gsm: GsmWeight;
  quantity: string;
  notes: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function getBulkDiscountRate(quantity: number): number {
  if (quantity >= 50) return 0.2;
  if (quantity >= 10) return 0.1;
  return 0;
}

export function calculateUnitPrice(
  product: StoreProduct,
  gsm: GsmWeight,
  quantity: number
): number {
  if (product.kind === 'retail') {
    return product.price;
  }

  const { minPrice, maxPrice, gsmOptions } = product;
  let basePrice = minPrice;

  if (gsmOptions.length > 1) {
    const sorted = [...gsmOptions].sort((a, b) => a - b);
    const idx = sorted.indexOf(gsm);
    const ratio = idx === -1 ? 0 : idx / (sorted.length - 1);
    basePrice = minPrice + (maxPrice - minPrice) * ratio;
  } else if (gsm === 400 && maxPrice > minPrice) {
    basePrice = maxPrice;
  }

  const discount = getBulkDiscountRate(quantity);
  return Number((basePrice * (1 - discount)).toFixed(2));
}

export function filterRetailProducts(
  products: RetailProduct[],
  options: {
    category: RetailCategoryId;
    query: string;
    sizes?: GarmentSize[];
    colors?: string[];
  }
): RetailProduct[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const sizes = options.sizes ?? [];
  const colors = options.colors ?? [];

  return products.filter((product) => {
    if (options.category !== 'all' && product.garmentType !== options.category) {
      return false;
    }
    if (sizes.length > 0 && !product.sizes.some((s) => sizes.includes(s))) {
      return false;
    }
    if (
      colors.length > 0 &&
      !product.colors.some((c) => colors.includes(c.name))
    ) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = `${product.name} ${product.characterSeries} ${product.garmentLabel} ${product.description}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function filterBulkProducts(
  products: BulkProduct[],
  options: {
    category: BulkCategoryId;
    gsm: GsmWeight | 'all';
    query: string;
    sizes?: GarmentSize[];
    colors?: string[];
  }
): BulkProduct[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const sizes = options.sizes ?? [];
  const colors = options.colors ?? [];

  return products.filter((product) => {
    if (options.category !== 'all' && product.category !== options.category) {
      return false;
    }
    if (options.gsm !== 'all' && !product.gsmOptions.includes(options.gsm)) {
      return false;
    }
    if (sizes.length > 0 && !product.sizes.some((s) => sizes.includes(s))) {
      return false;
    }
    if (
      colors.length > 0 &&
      !product.colors.some((c) => colors.includes(c.name))
    ) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const searchable = `${product.name} ${product.categoryLabel} ${product.description}`.toLowerCase();
      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

const SIZE_ORDER: GarmentSize[] = ['S', 'M', 'L', 'XL', '2XL'];

export function collectAvailableFacets(products: StoreProduct[]): {
  sizes: GarmentSize[];
  colors: { name: string; hex: string }[];
} {
  const sizeSet = new Set<GarmentSize>();
  const colorMap = new Map<string, string>();

  for (const product of products) {
    for (const s of product.sizes) {
      sizeSet.add(s);
    }
    for (const c of product.colors) {
      if (!colorMap.has(c.name)) {
        colorMap.set(c.name, c.hex);
      }
    }
  }

  const sizes = SIZE_ORDER.filter((s) => sizeSet.has(s));
  const colors = Array.from(colorMap.entries()).map(([name, hex]) => ({
    name,
    hex,
  }));

  return { sizes, colors };
}

export interface PaginatedSlice<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
}

export function paginateProducts<T>(
  items: T[],
  requestedPage: number,
  pageSize: number
): PaginatedSlice<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), totalPages);
  const startIdx = (page - 1) * safeSize;
  const pagedItems = items.slice(startIdx, startIdx + safeSize);

  return {
    items: pagedItems,
    page,
    pageSize: safeSize,
    totalPages,
    totalItems,
    startItem: totalItems === 0 ? 0 : startIdx + 1,
    endItem: totalItems === 0 ? 0 : startIdx + pagedItems.length,
  };
}

export function buildPaginationTokens(
  currentPage: number,
  totalPages: number
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) {
    tokens.push('ellipsis');
  }

  for (let p = left; p <= right; p += 1) {
    tokens.push(p);
  }

  if (right < totalPages - 1) {
    tokens.push('ellipsis');
  }

  tokens.push(totalPages);
  return tokens;
}

export function buildCartItemKey(
  kind: 'retail' | 'bulk',
  productId: string,
  gsm: GsmWeight,
  color: string,
  size: GarmentSize
): string {
  return `${kind}::${productId}::${gsm}::${color}::${size}`;
}

export function addOrUpdateCartItem(
  items: CartItem[],
  product: StoreProduct,
  selection: {
    gsm: GsmWeight;
    color: string;
    size: GarmentSize;
    quantity: number;
  }
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(selection.quantity));
  const key = buildCartItemKey(
    product.kind,
    product.id,
    selection.gsm,
    selection.color,
    selection.size
  );
  const existing = items.find((item) => item.key === key);

  if (existing) {
    const nextQty = existing.quantity + safeQty;
    const nextUnitPrice = calculateUnitPrice(product, selection.gsm, nextQty);
    return items.map((item) =>
      item.key === key ? { ...item, quantity: nextQty, unitPrice: nextUnitPrice } : item
    );
  }

  const unitPrice = calculateUnitPrice(product, selection.gsm, safeQty);
  return [
    ...items,
    {
      key,
      kind: product.kind,
      productId: product.id,
      name: product.name,
      image: product.image,
      gsm: selection.gsm,
      color: selection.color,
      size: selection.size,
      quantity: safeQty,
      unitPrice,
    },
  ];
}

export function updateCartQuantity(
  items: CartItem[],
  products: StoreProduct[],
  key: string,
  delta: number
): CartItem[] {
  const target = items.find((item) => item.key === key);
  if (!target) return items;

  const nextQty = target.quantity + delta;
  if (nextQty <= 0) {
    return items.filter((item) => item.key !== key);
  }

  const product = products.find((p) => p.id === target.productId);
  const nextUnitPrice = product
    ? calculateUnitPrice(product, target.gsm, nextQty)
    : target.unitPrice;

  return items.map((item) =>
    item.key === key ? { ...item, quantity: nextQty, unitPrice: nextUnitPrice } : item
  );
}

export function cartHasBulkItems(items: CartItem[]): boolean {
  return items.some((item) => item.kind === 'bulk');
}

export function calculateCartSummary(
  items: CartItem[],
  country: 'USA' | 'International'
): {
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  hasBulk: boolean;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)
  );
  const hasBulk = cartHasBulkItems(items);
  // Retail anime items always include free shipping; bulk international orders incur $18 flat carrier rate.
  const shipping = itemCount === 0 || !hasBulk || country === 'USA' ? 0 : 18;
  const total = Number((subtotal + shipping).toFixed(2));
  return { itemCount, subtotal, shipping, total, hasBulk };
}

export function validateCheckoutForm(input: CheckoutFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.address.trim().length < 5) {
    errors.address = 'Please enter a complete delivery address.';
  }
  if (input.postalCode.trim().length < 3) {
    errors.postalCode = 'Please enter a postal or ZIP code.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateCustomQuoteForm(input: CustomQuoteInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Please enter your name or brand name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid contact email.';
  }
  const parsedQty = Number(input.quantity);
  if (!Number.isFinite(parsedQty) || parsedQty < 10) {
    errors.quantity = 'Minimum custom manufacturing order is 10 units.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const STORE_ORDER_EMAIL = 'business.beyondimmersion@gmail.com';

export interface OrderEmailContent {
  to: string;
  from: string;
  subject: string;
  body: string;
}

export function buildOrderEmailContent(params: {
  orderCode: string;
  customer: CheckoutFormInput;
  items: CartItem[];
  summary: {
    itemCount: number;
    subtotal: number;
    shipping: number;
    total: number;
    hasBulk: boolean;
  };
  senderEmail?: string | null;
}): OrderEmailContent {
  const fromAddress = (params.senderEmail || params.customer.email).trim();
  const itemLines = params.items.map((item, idx) => {
    const tierLabel = item.kind === 'retail' ? 'Retail Anime Drop' : `Bulk (${item.gsm} GSM)`;
    const lineTotal = (item.unitPrice * item.quantity).toFixed(2);
    return `${idx + 1}. ${item.name} — ${tierLabel} | Color: ${item.color} | Size: ${item.size} | Qty: ${item.quantity} x $${item.unitPrice.toFixed(2)} = $${lineTotal}`;
  });

  const shippingLabel =
    params.summary.shipping === 0
      ? 'Free Shipping'
      : `$${params.summary.shipping.toFixed(2)}`;

  const subject = `Beyond Immersion Order Request ${params.orderCode} - ${params.customer.fullName.trim()}`;
  const body = [
    'Hello Beyond Immersion Team,',
    '',
    `I would like to place the following order (${params.orderCode}) from ${fromAddress}:`,
    '',
    'ORDER ITEMS:',
    ...itemLines,
    '',
    `Total Units: ${params.summary.itemCount}`,
    `Subtotal: $${params.summary.subtotal.toFixed(2)}`,
    `Shipping (${params.customer.country}): ${shippingLabel}`,
    `Order Total: $${params.summary.total.toFixed(2)}`,
    '',
    'CUSTOMER & SHIPPING DETAILS:',
    `Name: ${params.customer.fullName.trim()}`,
    `Customer Email: ${fromAddress}`,
    `Region: ${params.customer.country}`,
    `Delivery Address: ${params.customer.address.trim()}`,
    `Postal / ZIP Code: ${params.customer.postalCode.trim()}`,
    `Preferred Payment Method: ${params.customer.paymentMethod}`,
    '',
    'Please reply to confirm order processing and dispatch.',
    '',
    'Thank you,',
    params.customer.fullName.trim(),
  ].join('\n');

  return {
    to: STORE_ORDER_EMAIL,
    from: fromAddress,
    subject,
    body,
  };
}

export function buildOrderMailtoHref(email: OrderEmailContent): string {
  const subject = encodeURIComponent(email.subject);
  const body = encodeURIComponent(email.body);
  return `mailto:${email.to}?subject=${subject}&body=${body}`;
}

export function encodeMimeEmailBase64Url(params: {
  to: string;
  replyTo: string;
  subject: string;
  body: string;
}): string {
  const mime = [
    `To: ${params.to}`,
    `Reply-To: ${params.replyTo}`,
    `Subject: ${params.subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.body,
  ].join('\r\n');

  const bytes = new TextEncoder().encode(mime);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
