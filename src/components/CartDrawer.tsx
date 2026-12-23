import { useState } from 'react';
import {
  CheckCircle2,
  Globe2,
  HandHeart,
  Minus,
  Plus,
  Scale,
  ShoppingBag,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { REGIONAL_CHAPTERS } from '../domain/i18n';
import type {
  CartItem,
  CovenantOrder,
  MarketplaceListing,
  SettlementMode,
  WelfareSubsidyVoucher,
} from '../storage/localDb';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  listings: MarketplaceListing[];
  orders: CovenantOrder[];
  currency: CurrencyCode;
  deliveryHouse: string;
  activeWelfareVoucher: WelfareSubsidyVoucher | null;
  onClose: () => void;
  onUpdateQty: (listingId: string, qty: number) => void;
  onPlaceOrder: (input: {
    settlementMode: SettlementMode;
    courierRoute: string;
    deliveryHouse: string;
    diasporaRecipient?: {
      recipientName: string;
      destinationChapter: string;
      blessingNote: string;
    };
  }) => void;
  onOpenOrderConciliation: (order: CovenantOrder) => void;
  onOpenGovernance?: (doc: 'terms' | 'privacy') => void;
}

const COURIER_OPTIONS = [
  'Route #4 — Bethany Valley Cold-Chain Van (Group House Delivery)',
  'Route #1 — Covenant Express Courier Network (Door-to-Door)',
  'Route #2 — Sovereign Flatbed Regional Hub Pickup',
  'Direct Farmstead / Merchant Pickup (Zero Freight)',
];

const SETTLEMENT_OPTIONS: { id: SettlementMode; label: string; desc: string }[] = [
  {
    id: 'P2P_DIRECT',
    label: 'P2P Direct Settlement',
    desc: 'Direct buyer-to-merchant transfer (100% non-custodial)',
  },
  {
    id: 'COMMODITY_BARTER',
    label: 'Direct Commodity Barter',
    desc: 'Exchange produce, labor, or goods directly with the merchant',
  },
  {
    id: 'COVENANT_TRUST',
    label: 'Covenant Trust Clearing',
    desc: '0% debt-free clearing via your Local House / family trust',
  },
  {
    id: 'MUTUAL_CREDIT',
    label: 'Local House Mutual Credit',
    desc: 'Peer-to-peer mutual credit ledger among vouched members',
  },
];

export function CartDrawer({
  open,
  cart,
  listings,
  orders,
  currency,
  deliveryHouse,
  activeWelfareVoucher,
  onClose,
  onUpdateQty,
  onPlaceOrder,
  onOpenOrderConciliation,
  onOpenGovernance,
}: CartDrawerProps) {
  const [settlementMode, setSettlementMode] = useState<SettlementMode>('P2P_DIRECT');
  const [courierRoute, setCourierRoute] = useState(COURIER_OPTIONS[0]);
  const [isDiasporaGift, setIsDiasporaGift] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [destinationChapter, setDestinationChapter] = useState('Goshen East Africa');
  const [blessingNote, setBlessingNote] = useState('');
  const [orderPlacedBanner, setOrderPlacedBanner] = useState(false);

  if (!open) return null;

  const detailedItems = cart
    .map((ci) => {
      const listing = listings.find((l) => l.id === ci.listingId);
      if (!listing) return null;
      const isBulk = Boolean(
        listing.bulkPriceUsd && listing.bulkMinQty && ci.quantity >= listing.bulkMinQty,
      );
      const unitPrice = isBulk && listing.bulkPriceUsd ? listing.bulkPriceUsd : listing.unitPriceUsd;
      const lineTotal = unitPrice * ci.quantity;
      const storehouse = (lineTotal * listing.storehouseAllocationPct) / 100;
      return { ci, listing, isBulk, unitPrice, lineTotal, storehouse };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce((sum, x) => sum + x.lineTotal, 0);
  const storehouseTotal = detailedItems.reduce((sum, x) => sum + x.storehouse, 0);
  const welfareSubsidyUsd = activeWelfareVoucher
    ? (subtotal * activeWelfareVoucher.coveragePct) / 100
    : 0;
  const finalPayableUsd = Math.max(0, subtotal - welfareSubsidyUsd);

  function handleCheckout() {
    if (detailedItems.length === 0) return;
    onPlaceOrder({
      settlementMode,
      courierRoute,
      deliveryHouse,
      diasporaRecipient:
        isDiasporaGift && recipientName.trim()
          ? {
              recipientName: recipientName.trim(),
              destinationChapter,
              blessingNote: blessingNote.trim() || 'Delivered with love from the Diaspora.',
            }
          : undefined,
    });
    setRecipientName('');
    setBlessingNote('');
    setIsDiasporaGift(false);
    setOrderPlacedBanner(true);
    setTimeout(() => setOrderPlacedBanner(false), 5000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0b1f3b]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#13315c] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#e4b862]" />
            <div>
              <h2 className="text-base font-bold">Covenant Basket &amp; Checkout</h2>
              <p className="text-[11px] text-slate-300">
                Deliver to: {deliveryHouse} • Non-Custodial P2P
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close basket"
            className="rounded-full p-1.5 text-slate-200 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {orderPlacedBanner && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-bold">Covenant Order Sealed &amp; Queued!</p>
                <p className="mt-0.5">
                  Recorded offline in your local vault and anchored to the SHA-256 WORM audit
                  chain.
                </p>
              </div>
            </div>
          )}

          {detailedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#f8f6f1] p-6 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm font-bold text-[#13315c]">Your Covenant Basket is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Add verified products or skilled services from the marketplace to bundle House
                bulk savings and Sovereign Courier delivery.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {detailedItems.map(({ ci, listing, isBulk, unitPrice, lineTotal }) => (
                  <div
                    key={listing.id}
                    className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3"
                  >
                    <img
                      src={listing.imageUrl}
                      alt={listing.title}
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-xs font-bold text-[#13315c]">{listing.title}</h4>
                      <p className="text-[11px] text-slate-500">{listing.merchantName}</p>
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center rounded-md border border-slate-200">
                          <button
                            onClick={() => onUpdateQty(listing.id, ci.quantity - 1)}
                            className="px-2 py-0.5 text-slate-600 hover:bg-slate-100"
                          >
                            {ci.quantity === 1 ? (
                              <Trash2 className="h-3 w-3 text-rose-600" />
                            ) : (
                              <Minus className="h-3 w-3" />
                            )}
                          </button>
                          <span className="px-2 text-xs font-bold">{ci.quantity}</span>
                          <button
                            onClick={() => onUpdateQty(listing.id, ci.quantity + 1)}
                            className="px-2 py-0.5 text-slate-600 hover:bg-slate-100"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-extrabold text-[#13315c]">
                            {formatMoney(lineTotal, currency)}
                          </div>
                          {isBulk && (
                            <div className="text-[10px] font-semibold text-emerald-700">
                              Bulk {formatMoney(unitPrice, currency)}/ea
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Diaspora "Bless Family / Ekklesia Back Home" Delivery Option */}
              <div className="space-y-2 rounded-xl border border-[#c8963e]/40 bg-[#fbf8f1] p-3.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#13315c]">
                  <input
                    type="checkbox"
                    checked={isDiasporaGift}
                    onChange={(e) => setIsDiasporaGift(e.target.checked)}
                    className="h-4 w-4 accent-[#13315c]"
                  />
                  <Globe2 className="h-4 w-4 text-[#c8963e]" />
                  Diaspora Order: Bless Family or Ekklesia Back Home
                </label>
                {isDiasporaGift && (
                  <div className="mt-2 space-y-2">
                    <input
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Recipient Family / Widow / Ekklesia Name"
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <select
                      value={destinationChapter}
                      onChange={(e) => setDestinationChapter(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {REGIONAL_CHAPTERS.filter((r) => r.id !== 'GLOBAL').map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name} ({r.hubCity})
                        </option>
                      ))}
                    </select>
                    <input
                      value={blessingNote}
                      onChange={(e) => setBlessingNote(e.target.value)}
                      placeholder="Personal blessing note for QR delivery receipt..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                )}
              </div>

              {/* Pillar 6 Sovereign Logistics */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-[#f8f6f1] p-3.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#13315c]">
                  <Truck className="h-4 w-4 text-[#c8963e]" />
                  Pillar 6: Sovereign Logistics Dispatch
                </label>
                <select
                  value={courierRoute}
                  onChange={(e) => setCourierRoute(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {COURIER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pillar 7 Economic Sovereignty Settlement */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-[#f8f6f1] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#13315c]">
                  <Wallet className="h-4 w-4 text-[#c8963e]" />
                  Pillar 7: Autonomous P2P / Barter Settlement
                </div>
                <div className="space-y-1.5">
                  {SETTLEMENT_OPTIONS.map((opt) => (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-xs ${
                        settlementMode === opt.id
                          ? 'border-[#13315c] bg-white'
                          : 'border-transparent hover:bg-white/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name="settlement"
                        checked={settlementMode === opt.id}
                        onChange={() => setSettlementMode(opt.id)}
                        className="mt-0.5 accent-[#13315c]"
                      />
                      <div>
                        <div className="font-bold text-[#13315c]">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Recent Covenant Orders */}
          {orders.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Recent Covenant Orders ({orders.length})
              </h3>
              <div className="mt-2 space-y-2">
                {orders.slice(0, 4).map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs"
                  >
                    <div className="flex justify-between font-bold text-[#13315c]">
                      <span className="font-mono">{ord.id}</span>
                      <span>{formatMoney(ord.finalPayableUsd, currency)}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-600">
                      {ord.items.length} item(s) • {ord.settlementMode.replace(/_/g, ' ')}
                      {ord.diasporaRecipient
                        ? ` • Diaspora Gift → ${ord.diasporaRecipient.recipientName} (${ord.diasporaRecipient.destinationChapter})`
                        : ''}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenOrderConciliation(ord);
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#8a5d14] hover:underline"
                    >
                      <Scale className="h-3 w-3" />
                      Open Matt 18 Conciliation for {ord.id}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {detailedItems.length > 0 && (
          <div className="border-t border-slate-200 bg-white p-4">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Order Subtotal</span>
                <span className="font-bold text-[#13315c]">{formatMoney(subtotal, currency)}</span>
              </div>
              {activeWelfareVoucher && welfareSubsidyUsd > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <HandHeart className="h-3.5 w-3.5" />
                    Private Storehouse Care ({activeWelfareVoucher.coveragePct}%)
                  </span>
                  <span className="font-bold">
                    -{formatMoney(welfareSubsidyUsd, currency, true)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-emerald-700">
                <span className="inline-flex items-center gap-1">
                  <HandHeart className="h-3.5 w-3.5" />
                  Joseph Storehouse &amp; Shmita Allocation
                </span>
                <span className="font-bold">{formatMoney(storehouseTotal, currency, true)}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="mt-3 w-full rounded-xl bg-[#c8963e] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b08030]"
            >
              Confirm Covenant Order • {formatMoney(finalPayableUsd, currency)}
            </button>
            {onOpenGovernance && (
              <p className="mt-2 text-center text-[11px] text-slate-500">
                Non-custodial P2P/Barter order governed by{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGovernance('terms');
                  }}
                  className="font-bold text-[#13315c] underline"
                >
                  Terms &amp; Conditions
                </button>{' '}
                &amp;{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGovernance('privacy');
                  }}
                  className="font-bold text-[#13315c] underline"
                >
                  Privacy &amp; Soul-Protection Policy
                </button>
                .
              </p>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
