import type { User } from 'firebase/auth';
import {
  collection,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import { Lock, LogIn, LogOut, Package, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface BulkOrderRecord {
  id: string;
  orderCode: string;
  itemCount: number;
  itemsSummary: string;
  total: number;
  country: string;
  status: string;
  createdAtMs: number;
}

interface BulkQuoteRecord {
  id: string;
  quoteCode: string;
  productType: string;
  gsm: number;
  quantity: number;
  status: string;
  createdAtMs: number;
}

interface BulkAccountPageProps {
  authReady: boolean;
  user: User | null;
  authBusy: boolean;
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onGoToBulk: () => void;
}

function getTimestampMs(value: unknown): number {
  if (
    value &&
    typeof value === 'object' &&
    'toMillis' in value &&
    typeof (value as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export function BulkAccountPage({
  authReady,
  user,
  authBusy,
  authError,
  onSignIn,
  onSignOut,
  onGoToBulk,
}: BulkAccountPageProps) {
  const [orders, setOrders] = useState<BulkOrderRecord[]>([]);
  const [quotes, setQuotes] = useState<BulkQuoteRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAccountHistory = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    try {
      const ordersQuery = query(
        collection(db, 'bulkOrders'),
        where('userId', '==', user.uid),
        limit(50)
      );
      const ordersSnap = await getDocs(ordersQuery);
      const loadedOrders = ordersSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderCode: String(data.orderCode ?? ''),
          itemCount: Number(data.itemCount ?? 0),
          itemsSummary: String(data.itemsSummary ?? ''),
          total: Number(data.total ?? 0),
          country: String(data.country ?? 'USA'),
          status: String(data.status ?? 'confirmed'),
          createdAtMs: getTimestampMs(data.createdAt),
        };
      });
      loadedOrders.sort((a, b) => b.createdAtMs - a.createdAtMs);
      setOrders(loadedOrders);
    } catch (error) {
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'bulkOrders');
    }

    try {
      const quotesQuery = query(
        collection(db, 'bulkQuotes'),
        where('userId', '==', user.uid),
        limit(50)
      );
      const quotesSnap = await getDocs(quotesQuery);
      const loadedQuotes = quotesSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          quoteCode: String(data.quoteCode ?? ''),
          productType: String(data.productType ?? ''),
          gsm: Number(data.gsm ?? 350),
          quantity: Number(data.quantity ?? 0),
          status: String(data.status ?? 'submitted'),
          createdAtMs: getTimestampMs(data.createdAt),
        };
      });
      loadedQuotes.sort((a, b) => b.createdAtMs - a.createdAtMs);
      setQuotes(loadedQuotes);
    } catch (error) {
      setLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'bulkQuotes');
    }

    setLoading(false);
  }, [authReady, user]);

  useEffect(() => {
    if (authReady && user) {
      void loadAccountHistory();
    } else {
      setOrders([]);
      setQuotes([]);
    }
  }, [authReady, user, loadAccountHistory]);

  return (
    <section
      aria-labelledby="account-heading"
      className="mx-auto min-h-[75vh] max-w-[1280px] px-6 py-12 sm:py-16 lg:px-10 lg:py-20"
    >
      <div className="border-b border-[#C8CCD4]/15 pb-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#FF1E2D] uppercase">
          Wholesale Portal
        </p>
        <h1
          id="account-heading"
          className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F2F4F8] sm:text-4xl"
        >
          Bulk Buyer Account & Orders
        </h1>
      </div>

      {!authReady ? (
        <div className="mt-10 rounded-sm border border-[#C8CCD4]/15 bg-[#141417] p-8 text-sm text-[#B4BAC4]">
          Checking wholesale session...
        </div>
      ) : !user ? (
        <div className="mt-10 max-w-xl rounded-sm border border-[#C8CCD4]/15 bg-[#141417] p-8">
          <Lock className="h-8 w-8 text-[#FF1E2D]" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-bold text-[#F2F4F8]">
            Sign in for Bulk Purchases
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#B4BAC4]">
            Wholesale orders and custom manufacturing quotes require an authenticated buyer account. Retail anime drops on the Home page remain open for guest checkout.
          </p>
          {authError && (
            <p className="mt-3 text-xs text-[#FF4D58]">{authError}</p>
          )}
          <button
            type="button"
            disabled={authBusy}
            onClick={onSignIn}
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm bg-[#FF1E2D] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#FF424F] disabled:opacity-60 cursor-pointer"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{authBusy ? 'Signing in...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {/* Buyer Profile Bar */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-sm border border-[#C8CCD4]/15 bg-[#141417] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-[#9BA3B0]">Authenticated Wholesale Buyer</p>
              <p className="mt-1 font-display text-lg font-bold text-[#F2F4F8]">
                {user.displayName || 'Wholesale Partner'}
              </p>
              <p className="text-xs text-[#B4BAC4]">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadAccountHistory()}
                disabled={loading}
                className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#C8CCD4]/20 px-4 py-2 text-xs font-semibold text-[#F2F4F8] hover:border-[#C8CCD4]/45 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex min-h-10 items-center gap-2 rounded-sm border border-[#C8CCD4]/20 px-4 py-2 text-xs font-semibold text-[#F2F4F8] hover:border-[#FF1E2D] hover:text-[#FF1E2D] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Orders & Quotes Grids */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#141417] p-6">
              <h2 className="font-display text-xl font-bold text-[#F2F4F8]">
                Bulk Orders
              </h2>
              {loading ? (
                <p className="mt-4 text-sm text-[#9BA3B0]">Loading bulk orders...</p>
              ) : orders.length === 0 ? (
                <div className="mt-6 py-6 text-center">
                  <Package className="mx-auto h-8 w-8 text-[#7E8592]" aria-hidden="true" />
                  <p className="mt-3 text-sm text-[#B4BAC4]">No bulk orders placed yet.</p>
                  <button
                    type="button"
                    onClick={onGoToBulk}
                    className="mt-4 rounded-sm bg-[#FF1E2D] px-5 py-2 text-xs font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
                  >
                    Browse Bulk Apparel
                  </button>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#C8CCD4]/12">
                  {orders.map((order) => (
                    <li key={order.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-semibold text-[#FF1E2D]">
                          {order.orderCode}
                        </span>
                        <span className="font-mono text-sm font-semibold tabular-nums text-[#F2F4F8]">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#B4BAC4]">{order.itemsSummary}</p>
                      <p className="mt-1 text-[11px] text-[#9BA3B0]">
                        {order.itemCount} units · {order.country} · Status: {order.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-sm border border-[#C8CCD4]/15 bg-[#141417] p-6">
              <h2 className="font-display text-xl font-bold text-[#F2F4F8]">
                Custom Quote Requests
              </h2>
              {loading ? (
                <p className="mt-4 text-sm text-[#9BA3B0]">Loading custom quotes...</p>
              ) : quotes.length === 0 ? (
                <div className="mt-6 py-6 text-center">
                  <p className="text-sm text-[#B4BAC4]">
                    No custom manufacturing quotes submitted yet.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#C8CCD4]/12">
                  {quotes.map((q) => (
                    <li key={q.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-semibold text-[#FF1E2D]">
                          {q.quoteCode}
                        </span>
                        <span className="font-mono text-xs text-[#F2F4F8] tabular-nums">
                          {q.quantity} units · {q.gsm} GSM
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-[#F2F4F8]">
                        {q.productType}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#9BA3B0]">
                        Status: {q.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
