import { Check, Lock, LogIn, Minus, Plus, Shirt, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  GSM_DESCRIPTIONS,
  type GarmentSize,
  type GsmWeight,
  type StoreProduct,
} from '../data/catalog';
import { calculateUnitPrice, getBulkDiscountRate } from '../utils/store';

interface ProductModalProps {
  product: StoreProduct | null;
  preferredColor?: string;
  preferredSize?: GarmentSize;
  isSignedIn: boolean;
  authBusy: boolean;
  onSignIn: () => void;
  onClose: () => void;
  onAddToBag: (
    product: StoreProduct,
    selection: {
      gsm: GsmWeight;
      color: string;
      size: GarmentSize;
      quantity: number;
    }
  ) => void;
}

export function ProductModal({
  product,
  preferredColor,
  preferredSize,
  isSignedIn,
  authBusy,
  onSignIn,
  onClose,
  onAddToBag,
}: ProductModalProps) {
  const [selectedGsm, setSelectedGsm] = useState<GsmWeight>(400);
  const [selectedColor, setSelectedColor] = useState<string>('Black');
  const [selectedSize, setSelectedSize] = useState<GarmentSize>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [imgError, setImgError] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (!product) return;
    if (product.kind === 'retail') {
      setSelectedGsm(product.gsm);
      setQuantity(1);
    } else {
      setSelectedGsm(product.gsmOptions[Math.min(1, product.gsmOptions.length - 1)]);
      setQuantity(10);
    }
    const matchingColor =
      preferredColor && product.colors.some((c) => c.name === preferredColor)
        ? preferredColor
        : product.colors[0].name;
    const matchingSize =
      preferredSize && product.sizes.includes(preferredSize)
        ? preferredSize
        : product.sizes.includes('L')
          ? 'L'
          : product.sizes[0];
    setSelectedColor(matchingColor);
    setSelectedSize(matchingSize);
    setImgError(false);
    setZoomed(false);
  }, [product, preferredColor, preferredSize]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const isBulk = product.kind === 'bulk';
  const requiresLogin = isBulk && !isSignedIn;
  const unitPrice = calculateUnitPrice(product, selectedGsm, quantity);
  const discountRate = isBulk ? getBulkDiscountRate(quantity) : 0;
  const lineTotal = (unitPrice * quantity).toFixed(2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-sm border border-[#C8CCD4]/20 bg-[#121215] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C8CCD4]/20 bg-[#09090B]/90 text-[#F2F4F8] hover:border-[#FF1E2D] hover:text-[#FF1E2D] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF1E2D]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Image Column with Hover-to-Zoom */}
        <div
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => {
            setZoomed(false);
            setZoomOrigin({ x: 50, y: 50 });
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            setZoomOrigin({
              x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
              y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)),
            });
          }}
          className="relative overflow-hidden bg-[#18181D] md:h-full cursor-zoom-in"
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomed ? 'scale(1.5)' : 'scale(1)',
              }}
              className="h-72 w-full object-cover transition-transform duration-200 ease-out motion-reduce:transition-none md:h-full"
            />
          ) : (
            <div className="flex h-72 w-full flex-col items-center justify-center gap-2 text-[#B4BAC4] md:h-full">
              <Shirt className="h-10 w-10 stroke-[1.5]" aria-hidden="true" />
              <span className="text-sm">{product.name}</span>
            </div>
          )}
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#9BA3B0]">
              {product.kind === 'retail' ? (
                <>
                  <span>Retail Anime Drop</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.garmentLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#FF1E2D]">Free Shipping</span>
                </>
              ) : (
                <>
                  <span>{product.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.subCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#FF1E2D]">Bulk Wholesale</span>
                </>
              )}
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F2F4F8]"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span
                data-testid="modal-unit-price"
                className="font-mono text-xl font-semibold tabular-nums text-[#FF1E2D]"
              >
                ${unitPrice.toFixed(2)}
              </span>
              <span className="text-xs text-[#B4BAC4]">
                {product.kind === 'retail'
                  ? '400 GSM heavyweight · Free shipping'
                  : `per unit ${discountRate > 0 ? `(${Math.round(discountRate * 100)}% bulk savings)` : ''}`}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#B4BAC4]">
              {product.description}
            </p>

            {/* GSM Fabric Weight Selector (Bulk only) */}
            {product.kind === 'bulk' && (
              <div className="mt-6">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#F2F4F8] whitespace-nowrap">
                    Fabric Weight
                  </span>
                  <span className="font-mono text-[#FF1E2D] whitespace-nowrap">
                    {selectedGsm} GSM Selected
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {product.gsmOptions.map((gsm) => {
                    const active = selectedGsm === gsm;
                    return (
                      <button
                        key={gsm}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedGsm(gsm)}
                        className={`min-h-10 rounded-sm border px-3 py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-[#FF1E2D] bg-[#FF1E2D] text-[#09090B]'
                            : 'border-[#C8CCD4]/20 bg-[#18181D] text-[#E5E7EB] hover:border-[#C8CCD4]/50'
                        }`}
                      >
                        {gsm} GSM
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9BA3B0]">
                  {GSM_DESCRIPTIONS[selectedGsm].summary}
                </p>
              </div>
            )}

            {/* Color Selector */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F2F4F8]">Color</span>
                <span className="text-[#B4BAC4]">{selectedColor}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  const isLightSwatch =
                    color.name === 'White' ||
                    color.name === 'Cream' ||
                    color.name === 'Bone White';
                  return (
                    <button
                      key={color.name}
                      type="button"
                      aria-label={`Color ${color.name}`}
                      aria-pressed={active}
                      onClick={() => setSelectedColor(color.name)}
                      className={`relative flex h-9 w-9 items-center justify-center rounded-sm border transition-transform cursor-pointer ${
                        active
                          ? 'border-[#FF1E2D] ring-2 ring-[#FF1E2D] ring-offset-2 ring-offset-[#121215]'
                          : 'border-[#C8CCD4]/35 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {active && (
                        <Check
                          className={`h-3.5 w-3.5 ${
                            isLightSwatch ? 'text-[#09090B]' : 'text-white'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-5">
              <span className="text-xs font-semibold text-[#F2F4F8]">Size</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedSize(size)}
                      className={`min-h-10 min-w-12 rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#FF1E2D] bg-[#FF1E2D] text-[#09090B]'
                          : 'border-[#C8CCD4]/20 bg-[#18181D] text-[#E5E7EB] hover:border-[#C8CCD4]/50'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity & Primary CTA (or Login Gate for Bulk) */}
          <div className="mt-7 border-t border-[#C8CCD4]/15 pt-5">
            {requiresLogin ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#C8CCD4]">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#FF1E2D]" aria-hidden="true" />
                  <span>Wholesale login is required before adding bulk items to your bag.</span>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignIn}
                  className="flex min-h-11 w-full items-center justify-center gap-2 rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{authBusy ? 'Signing in...' : 'Sign in with Google for Bulk Order'}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center rounded-sm border border-[#C8CCD4]/20 bg-[#18181D]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="inline-flex h-11 w-10 items-center justify-center text-[#F2F4F8] hover:bg-[#232329] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      data-testid="modal-quantity"
                      className="w-10 text-center font-mono text-sm font-medium tabular-nums text-[#F2F4F8]"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="inline-flex h-11 w-10 items-center justify-center text-[#F2F4F8] hover:bg-[#232329] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onAddToBag(product, {
                        gsm: selectedGsm,
                        color: selectedColor,
                        size: selectedSize,
                        quantity,
                      })
                    }
                    className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] cursor-pointer"
                  >
                    <span>Add to Bag</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">${lineTotal}</span>
                  </button>
                </div>
                <p className="mt-2.5 text-xs text-[#9BA3B0]">
                  {product.kind === 'retail'
                    ? 'Retail anime drops ship free worldwide with no minimum order.'
                    : 'Order 10+ pieces for 10% wholesale discount or 50+ for 20% off.'}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
