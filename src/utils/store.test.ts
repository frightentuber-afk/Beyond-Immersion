import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PRODUCTS, BULK_PRODUCTS, RETAIL_PRODUCTS } from '../data/catalog';
import {
  addOrUpdateCartItem,
  buildOrderEmailContent,
  buildOrderMailtoHref,
  buildPaginationTokens,
  calculateCartSummary,
  calculateUnitPrice,
  cartHasBulkItems,
  collectAvailableFacets,
  encodeMimeEmailBase64Url,
  filterBulkProducts,
  filterRetailProducts,
  paginateProducts,
  STORE_ORDER_EMAIL,
  updateCartQuantity,
  validateCheckoutForm,
  validateCustomQuoteForm,
} from './store';

test('retail products include 50 unique hoodies and 50 unique sweatshirts at $50 flat with free shipping', () => {
  assert.equal(RETAIL_PRODUCTS.length, 100);
  const uniqueIds = new Set(RETAIL_PRODUCTS.map((item) => item.id));
  const uniqueNames = new Set(RETAIL_PRODUCTS.map((item) => item.name));
  assert.equal(uniqueIds.size, 100);
  assert.equal(uniqueNames.size, 100);

  for (const item of RETAIL_PRODUCTS) {
    assert.equal(item.price, 50);
    assert.equal(item.freeShipping, true);
    assert.deepEqual(
      item.colors.map((c) => c.name),
      ['Black', 'Navy', 'Cream', 'White']
    );
    assert.equal(calculateUnitPrice(item, 400, 1), 50);
    assert.equal(calculateUnitPrice(item, 400, 20), 50);
  }
});

test('bulk calculateUnitPrice scales with GSM weight and bulk quantity discounts', () => {
  const hoodie = BULK_PRODUCTS.find((p) => p.id === 'heavyweight-oversized-hoodie')!;
  assert.equal(calculateUnitPrice(hoodie, 280, 1), 10);
  assert.equal(calculateUnitPrice(hoodie, 350, 1), 12);
  assert.equal(calculateUnitPrice(hoodie, 400, 1), 14);
  assert.equal(calculateUnitPrice(hoodie, 400, 10), 12.6);
  assert.equal(calculateUnitPrice(hoodie, 400, 50), 11.2);
});

test('retail and bulk filters isolate garments by category, size, color, and query', () => {
  const hoodies = filterRetailProducts(RETAIL_PRODUCTS, { category: 'hoodie', query: '' });
  assert.equal(hoodies.length, 50);
  const sweatshirts = filterRetailProducts(RETAIL_PRODUCTS, { category: 'sweatshirt', query: '' });
  assert.equal(sweatshirts.length, 50);
  const ronin = filterRetailProducts(RETAIL_PRODUCTS, { category: 'all', query: 'shadow ronin' });
  assert.equal(ronin.length, 1);

  const navyRetail = filterRetailProducts(RETAIL_PRODUCTS, {
    category: 'all',
    query: '',
    colors: ['Navy'],
    sizes: ['XL'],
  });
  assert.equal(navyRetail.length, 100);

  const bulkHoodies = filterBulkProducts(BULK_PRODUCTS, {
    category: 'winter',
    gsm: 'all',
    query: 'hoodie',
  });
  assert.equal(bulkHoodies.length, 2);
  assert.ok(bulkHoodies.every((p) => p.name.startsWith('Heavy Weight')));
  assert.equal(
    BULK_PRODUCTS.some((p) => p.id === 'premium-pullover-hoodie'),
    false
  );
  assert.equal(
    BULK_PRODUCTS.some((p) => p.subCategory === 'Headwear'),
    false
  );

  const retailFacets = collectAvailableFacets(RETAIL_PRODUCTS);
  assert.deepEqual(retailFacets.sizes, ['S', 'M', 'L', 'XL', '2XL']);
  assert.deepEqual(
    retailFacets.colors.map((c) => c.name),
    ['Black', 'Navy', 'Cream', 'White']
  );

  const bulkFacets = collectAvailableFacets(BULK_PRODUCTS);
  assert.deepEqual(bulkFacets.sizes, ['S', 'M', 'L', 'XL', '2XL']);

  const polos = filterBulkProducts(BULK_PRODUCTS, { category: 'all', gsm: 'all', query: 'polo' });
  assert.equal(polos.length, 1);
});

test('retail cart has free international shipping while bulk cart charges $18 international', () => {
  const retailItem = RETAIL_PRODUCTS[0];
  let retailCart = addOrUpdateCartItem([], retailItem, {
    gsm: 400,
    color: 'Navy',
    size: 'L',
    quantity: 2,
  });
  assert.equal(cartHasBulkItems(retailCart), false);
  const retailSummary = calculateCartSummary(retailCart, 'International');
  assert.equal(retailSummary.subtotal, 100);
  assert.equal(retailSummary.shipping, 0);
  assert.equal(retailSummary.total, 100);

  const bulkHoodie = BULK_PRODUCTS[0];
  let mixedCart = addOrUpdateCartItem(retailCart, bulkHoodie, {
    gsm: 350,
    color: 'Obsidian Black',
    size: 'L',
    quantity: 10,
  });
  assert.equal(cartHasBulkItems(mixedCart), true);
  const intlMixed = calculateCartSummary(mixedCart, 'International');
  assert.equal(intlMixed.shipping, 18);
  assert.equal(intlMixed.total, 100 + 108 + 18);

  mixedCart = updateCartQuantity(mixedCart, ALL_PRODUCTS, mixedCart[1].key, -10);
  assert.equal(cartHasBulkItems(mixedCart), false);
});

test('form validations enforce required fields and minimum custom quote order', () => {
  const badCheckout = validateCheckoutForm({
    fullName: 'A',
    email: 'not-an-email',
    country: 'USA',
    address: '12',
    postalCode: '',
    paymentMethod: 'Card',
  });
  assert.equal(badCheckout.valid, false);
  assert.ok(badCheckout.errors.fullName);

  const badQuote = validateCustomQuoteForm({
    name: 'Studio',
    email: 'team@studio.com',
    productType: 'Hoodies',
    gsm: 400,
    quantity: '5',
    notes: '',
  });
  assert.equal(badQuote.valid, false);
  assert.ok(badQuote.errors.quantity);
});

test('order confirmation email targets business.beyondimmersion@gmail.com with mailto and base64url MIME', () => {
  const items = addOrUpdateCartItem([], RETAIL_PRODUCTS[0], {
    gsm: 400,
    color: 'Black',
    size: 'L',
    quantity: 1,
  });
  const customer = {
    fullName: 'Alex Mercer',
    email: 'alex@example.com',
    country: 'USA' as const,
    address: '742 Evergreen Terrace',
    postalCode: '10001',
    paymentMethod: 'Card' as const,
  };
  const summary = calculateCartSummary(items, 'USA');
  const email = buildOrderEmailContent({
    orderCode: 'BI-2026',
    customer,
    items,
    summary,
  });

  assert.equal(email.to, STORE_ORDER_EMAIL);
  assert.equal(email.from, 'alex@example.com');
  assert.ok(email.subject.includes('BI-2026'));
  assert.ok(email.body.includes('I would like to place the following order'));
  assert.ok(email.body.includes('Shadow Ronin Anime Hoodie'));
  assert.ok(email.body.includes('$50.00'));

  const href = buildOrderMailtoHref(email);
  assert.ok(href.startsWith('mailto:business.beyondimmersion@gmail.com?subject='));
  assert.ok(href.includes('BI-2026'));

  const encoded = encodeMimeEmailBase64Url({
    to: email.to,
    replyTo: email.from,
    subject: email.subject,
    body: email.body,
  });
  assert.equal(/[+/=]/.test(encoded), false);
});

test('paginateProducts and buildPaginationTokens slice 100 retail items across 9 pages', () => {
  const p1 = paginateProducts(RETAIL_PRODUCTS, 1, 12);
  assert.equal(p1.page, 1);
  assert.equal(p1.totalPages, 9);
  assert.equal(p1.items.length, 12);
  assert.equal(p1.startItem, 1);
  assert.equal(p1.endItem, 12);

  const p9 = paginateProducts(RETAIL_PRODUCTS, 9, 12);
  assert.equal(p9.page, 9);
  assert.equal(p9.items.length, 4);
  assert.equal(p9.startItem, 97);
  assert.equal(p9.endItem, 100);

  const clamped = paginateProducts(RETAIL_PRODUCTS, 99, 12);
  assert.equal(clamped.page, 9);

  assert.deepEqual(buildPaginationTokens(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(buildPaginationTokens(1, 9), [1, 2, 'ellipsis', 9]);
  assert.deepEqual(buildPaginationTokens(5, 9), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 9]);
});
