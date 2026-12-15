import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { BulkAccountPage } from './components/BulkAccountPage';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CustomManufacturingSection } from './components/CustomManufacturingSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductModal } from './components/ProductModal';
import { RetailSection } from './components/RetailSection';
import { StoreBuilderSection } from './components/StoreBuilderSection';
import {
  ALL_PRODUCTS,
  BULK_PRODUCTS,
  RETAIL_PRODUCTS,
  type BulkCategoryId,
  type GarmentSize,
  type GsmWeight,
  type PageId,
  type RetailCategoryId,
  type StoreProduct,
} from './data/catalog';
import {
  auth,
  getGmailAccessToken,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import {
  addOrUpdateCartItem,
  filterBulkProducts,
  filterRetailProducts,
  updateCartQuantity,
  type CartItem,
} from './utils/store';

const CART_STORAGE_KEY = 'beyond_immersion_bag_v2';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function StorefrontApp() {
  const [activePage, setActivePage] = useState<PageId>('retail');
  const [retailCategory, setRetailCategory] = useState<RetailCategoryId>('all');
  const [retailSizes, setRetailSizes] = useState<GarmentSize[]>([]);
  const [retailColors, setRetailColors] = useState<string[]>([]);
  const [retailQuery, setRetailQuery] = useState('');

  const [bulkCategory, setBulkCategory] = useState<BulkCategoryId>('all');
  const [bulkGsm, setBulkGsm] = useState<GsmWeight | 'all'>('all');
  const [bulkSizes, setBulkSizes] = useState<GarmentSize[]>([]);
  const [bulkColors, setBulkColors] = useState<string[]>([]);
  const [bulkQuery, setBulkQuery] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasGmailToken, setHasGmailToken] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setHasGmailToken(Boolean(nextUser && getGmailAccessToken()));
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const filteredRetail = useMemo(
    () =>
      filterRetailProducts(RETAIL_PRODUCTS, {
        category: retailCategory,
        sizes: retailSizes,
        colors: retailColors,
        query: retailQuery,
      }),
    [retailCategory, retailSizes, retailColors, retailQuery]
  );

  const filteredBulk = useMemo(
    () =>
      filterBulkProducts(BULK_PRODUCTS, {
        category: bulkCategory,
        gsm: bulkGsm,
        sizes: bulkSizes,
        colors: bulkColors,
        query: bulkQuery,
      }),
    [bulkCategory, bulkGsm, bulkSizes, bulkColors, bulkQuery]
  );

  const totalBagCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
      setHasGmailToken(Boolean(getGmailAccessToken()));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      setAuthError(msg.includes('popup') ? 'Sign-in popup was closed. Please try again.' : msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setHasGmailToken(false);
    await signOutUser();
  };

  const handleAddToBag = (
    product: StoreProduct,
    selection: {
      gsm: GsmWeight;
      color: string;
      size: GarmentSize;
      quantity: number;
    }
  ) => {
    if (product.kind === 'bulk' && !user) {
      return;
    }
    setCartItems((prev) => addOrUpdateCartItem(prev, product, selection));
    setSelectedProduct(null);
    setCartOpen(true);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) => updateCartQuantity(prev, ALL_PRODUCTS, key, delta));
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const scrollToRetailCatalog = () => {
    const el = document.getElementById('retail-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activePreferredColor =
    selectedProduct?.kind === 'retail' ? retailColors[0] : bulkColors[0];
  const activePreferredSize =
    selectedProduct?.kind === 'retail' ? retailSizes[0] : bulkSizes[0];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F2F4F8]">
      <Header
        activePage={activePage}
        cartCount={totalBagCount}
        isSignedIn={Boolean(user)}
        onNavigate={setActivePage}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        {activePage === 'retail' && (
          <>
            <HeroSection onShopNow={scrollToRetailCatalog} />
            <RetailSection
              products={filteredRetail}
              activeCategory={retailCategory}
              selectedSizes={retailSizes}
              selectedColors={retailColors}
              searchQuery={retailQuery}
              onCategoryChange={setRetailCategory}
              onToggleSize={(size) => setRetailSizes((prev) => toggleValue(prev, size))}
              onToggleColor={(color) => setRetailColors((prev) => toggleValue(prev, color))}
              onSearchChange={setRetailQuery}
              onResetFilters={() => {
                setRetailCategory('all');
                setRetailSizes([]);
                setRetailColors([]);
                setRetailQuery('');
              }}
              onSelectProduct={setSelectedProduct}
              onGoToBulk={() => {
                setActivePage('bulk');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {activePage === 'bulk' && (
          <CatalogSection
            products={filteredBulk}
            activeCategory={bulkCategory}
            activeGsm={bulkGsm}
            selectedSizes={bulkSizes}
            selectedColors={bulkColors}
            searchQuery={bulkQuery}
            isSignedIn={Boolean(user)}
            userEmail={user?.email ?? null}
            authBusy={authBusy}
            authError={authError}
            onSignIn={() => void handleSignIn()}
            onCategoryChange={setBulkCategory}
            onGsmChange={setBulkGsm}
            onToggleSize={(size) => setBulkSizes((prev) => toggleValue(prev, size))}
            onToggleColor={(color) => setBulkColors((prev) => toggleValue(prev, color))}
            onSearchChange={setBulkQuery}
            onResetFilters={() => {
              setBulkCategory('all');
              setBulkGsm('all');
              setBulkSizes([]);
              setBulkColors([]);
              setBulkQuery('');
            }}
            onSelectProduct={setSelectedProduct}
          />
        )}

        {activePage === 'custom' && (
          <CustomManufacturingSection
            user={user}
            authBusy={authBusy}
            onSignIn={() => void handleSignIn()}
          />
        )}

        {activePage === 'builder' && <StoreBuilderSection />}

        {activePage === 'account' && (
          <BulkAccountPage
            authReady={authReady}
            user={user}
            authBusy={authBusy}
            authError={authError}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onGoToBulk={() => setActivePage('bulk')}
          />
        )}
      </main>

      <Footer
        onOpenBuilder={() => {
          setActivePage('builder');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <ProductModal
        product={selectedProduct}
        preferredColor={activePreferredColor}
        preferredSize={activePreferredSize}
        isSignedIn={Boolean(user)}
        authBusy={authBusy}
        onSignIn={() => void handleSignIn()}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
      />

      <CartDrawer
        open={cartOpen}
        items={cartItems}
        user={user}
        authBusy={authBusy}
        hasGmailToken={hasGmailToken}
        onSignIn={() => void handleSignIn()}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StorefrontApp />
    </ErrorBoundary>
  );
}
