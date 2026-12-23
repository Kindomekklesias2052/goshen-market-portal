import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  CheckCircle2,
  Globe2,
  PackageCheck,
  QrCode,
  Scale,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { IssuedGraduationCertificate } from '../domain/academy';
import { getExpectedCheckpointKeysMap, getMinStudySecondsMap } from '../domain/academyI18n';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import type {
  BarterProposal,
  CourierDispatchRecord,
  OrderTransitStage,
} from '../domain/operationsStore';
import { loadEncryptedAcademyVault } from '../crypto/academyCrypto';
import type { CovenantOrder, LocalHouse, MarketplaceListing } from '../storage/localDb';

interface MemberBarterDashboardViewProps {
  listings: MarketplaceListing[];
  orders: CovenantOrder[];
  houses: LocalHouse[];
  currency: CurrencyCode;
  barterProposals: BarterProposal[];
  dispatches: Record<string, CourierDispatchRecord>;
  onCreateBarterProposal: (input: Omit<BarterProposal, 'id' | 'status' | 'createdAtIso'>) => void;
  onConfirmOrderQrReceipt: (order: CovenantOrder) => void;
  onOpenOrderConciliation: (order: CovenantOrder) => void;
  onVerifyQrToken: (token: string) => void;
  onOpenAcademy: () => void;
}

const BARTER_OFFER_PRESETS = [
  'Organic Produce / Grain',
  'Solar / Electrical Labor',
  'Courier / Van Transport',
  'Raw Honey / Botanicals',
  'Carpentry / Eco-Building',
  'Accounting / Software Tech',
];

const STAGE_LABELS: Record<OrderTransitStage, string> = {
  ORDER_SEALED: '1. Order Sealed in Local Vault',
  DISPATCHED_COURIER: '2. Sovereign Courier Dispatched',
  ARRIVED_HOUSE_HUB: '3. Arrived at Receiving Local House Hub',
  QR_RECEIPT_CONFIRMED: '4. House-Head QR Delivery Confirmed ✓',
};

export function MemberBarterDashboardView({
  listings,
  orders,
  houses,
  currency,
  barterProposals,
  dispatches,
  onCreateBarterProposal,
  onConfirmOrderQrReceipt,
  onOpenOrderConciliation,
  onVerifyQrToken,
  onOpenAcademy,
}: MemberBarterDashboardViewProps) {
  const [earnedCerts, setEarnedCerts] = useState<IssuedGraduationCertificate[]>([]);
  const [haveKeyword, setHaveKeyword] = useState('Organic Produce / Grain');
  const [proposerName, setProposerName] = useState('Caleb M.');
  const [proposerHouse, setProposerHouse] = useState(
    houses[0]?.name ?? 'Bethany Valley House',
  );
  const [offeredQtyNote, setOfferedQtyNote] = useState(
    '3 sacks heirloom grain or equivalent skilled service hours',
  );
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadEncryptedAcademyVault(getMinStudySecondsMap(), getExpectedCheckpointKeysMap()).then(
      (v) => {
        if (active) setEarnedCerts(v.graduations);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const kwTokens = haveKeyword
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);

  const barterMatches = listings
    .filter((l) => l.kind === 'OFFER' && l.settlementModes.includes('COMMODITY_BARTER'))
    .map((l) => {
      const wishText = (l.barterWishlist ?? []).join(' ').toLowerCase();
      const score = kwTokens.reduce(
        (acc, tk) => acc + (wishText.includes(tk) ? 2 : l.description.toLowerCase().includes(tk) ? 1 : 0),
        0,
      );
      return { listing: l, score };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
          <ArrowLeftRight className="h-3.5 w-3.5" />
          Member Dashboard, Order Tracking &amp; Smart Barter Matchmaker
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
          Your QR Credentials, Order Delivery Receipts &amp;{' '}
          <span className="text-[#f4d08a]">Direct Commodity / Skill Barter</span>
        </h2>
        <p className="mt-1 max-w-3xl text-xs text-slate-200 sm:text-sm">
          Track Sovereign Courier deliveries, confirm House-Head QR receipts on Diaspora
          &ldquo;Bless Back Home&rdquo; gifts, and match your harvest or skills directly with
          consecrated merchants—100% debt-free.
        </p>
      </section>

      {sentBanner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {sentBanner}
          </span>
          <button onClick={() => setSentBanner(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. EARNED ENCRYPTED QR CREDENTIALS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
            <Award className="h-5 w-5 text-[#c8963e]" />
            My Encrypted Commissioning QR Credentials ({earnedCerts.length})
          </div>
          <button
            type="button"
            onClick={onOpenAcademy}
            className="rounded-xl bg-[#13315c] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
          >
            Earn Additional Track Credential →
          </button>
        </div>

        {earnedCerts.length === 0 ? (
          <p className="mt-2 text-xs text-slate-600">
            No personal Graduation QR Certificates stored on this device yet. Complete Track A, B,
            or C in the Prequalification Academy (or receive a Steward-Granted physical attendance
            certificate).
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {earnedCerts.map((c) => (
              <div
                key={c.certId}
                className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-[#13315c]">
                    Track {c.trackId}: {c.graduateName}
                  </div>
                  <div className="font-mono text-[10px] text-slate-600">
                    {c.certId} • Exp: {c.expiresAtIso}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onVerifyQrToken(c.qrToken)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-800 px-2.5 py-1.5 text-[11px] font-bold text-white"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. SMART BARTER MATCHMAKER */}
      <section className="rounded-2xl border border-[#c8963e]/45 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
          <Sparkles className="h-5 w-5 text-[#c8963e]" />
          Smart Commodity &amp; Skill Barter Matchmaker (Zero Cash Needed)
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Select or type what goods, harvest surplus, or professional skill you have to offer—we
          automatically match consecrated shops whose barter wishlists align.
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {BARTER_OFFER_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setHaveKeyword(preset)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                haveKeyword === preset
                  ? 'bg-[#13315c] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 rounded-2xl bg-[#fbf8f1] p-4 sm:grid-cols-4">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              What I Have to Trade
            </label>
            <input
              value={haveKeyword}
              onChange={(e) => setHaveKeyword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Quantity / Trade Value
            </label>
            <input
              value={offeredQtyNote}
              onChange={(e) => setOfferedQtyNote(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">My Name</label>
            <input
              value={proposerName}
              onChange={(e) => setProposerName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              My Local House
            </label>
            <select
              value={proposerHouse}
              onChange={(e) => setProposerHouse(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {houses.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {barterMatches.slice(0, 4).map(({ listing, score }) => (
            <div
              key={listing.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#13315c]">{listing.title}</span>
                  {score > 0 && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                      Direct Wishlist Match
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-slate-600">
                  Shop: <strong>{listing.merchantName}</strong> • Ref Value:{' '}
                  <strong>{formatMoney(listing.unitPriceUsd, currency)}</strong>
                </div>
                {listing.barterWishlist && listing.barterWishlist.length > 0 && (
                  <div className="mt-1.5 text-[11px] text-[#8a5d14]">
                    Merchant Accepts: <strong>{listing.barterWishlist.join(' • ')}</strong>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onCreateBarterProposal({
                    targetListingId: listing.id,
                    targetListingTitle: listing.title,
                    targetMerchantName: listing.merchantName,
                    proposerName: proposerName.trim() || 'Covenant Member',
                    proposerHouse,
                    offeredItemOrSkill: haveKeyword.trim(),
                    offeredQuantityAndValue: offeredQtyNote.trim(),
                  });
                  setSentBanner(
                    `Sent Direct Barter Proposal ("${haveKeyword}") to ${listing.merchantName}!`,
                  );
                }}
                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#13315c] py-2 font-extrabold text-white hover:bg-[#1b4378]"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-[#f4d08a]" />
                Send Barter Proposal to {listing.merchantName}
              </button>
            </div>
          ))}
        </div>

        {barterProposals.length > 0 && (
          <div className="mt-4 border-t border-slate-200 pt-3 text-xs">
            <div className="font-extrabold text-slate-600">
              Active Barter Exchange Ledger ({barterProposals.length})
            </div>
            <div className="mt-2 space-y-1.5">
              {barterProposals.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2"
                >
                  <span>
                    <strong>{b.proposerName}</strong> offered <em>{b.offeredItemOrSkill}</em> →{' '}
                    <strong>{b.targetMerchantName}</strong>
                  </span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. COVENANT ORDER DELIVERY TRACKER & DIASPORA QR RECEIPT CONFIRMATION */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
          <Truck className="h-5 w-5 text-[#c8963e]" />
          My Covenant Orders &amp; House-Head QR Delivery Confirmation ({orders.length})
        </div>
        {orders.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            No orders placed on this device yet. Place a P2P, Barter, or Diaspora &ldquo;Bless Back
            Home&rdquo; order in your Covenant Basket to track Sovereign Courier delivery here.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {orders.map((ord) => {
              const disp = dispatches[ord.id];
              const stage: OrderTransitStage = disp?.stage ?? 'ORDER_SEALED';
              const confirmed = stage === 'QR_RECEIPT_CONFIRMED';
              return (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-[#13315c]">
                        {ord.id}
                      </span>
                      <span className="rounded-full bg-[#13315c]/10 px-2.5 py-0.5 font-bold text-[#13315c]">
                        {ord.settlementMode.replace(/_/g, ' ')}
                      </span>
                      {ord.diasporaRecipient && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-extrabold text-[#8a5d14]">
                          <Globe2 className="h-3 w-3" />
                          Diaspora Blessing → {ord.diasporaRecipient.recipientName} (
                          {ord.diasporaRecipient.destinationChapter})
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-extrabold text-[#13315c]">
                      {formatMoney(ord.finalPayableUsd, currency)}
                    </span>
                  </div>

                  <div className="mt-2 text-slate-600">
                    Route: <strong>{ord.courierRoute}</strong> • Destination House:{' '}
                    <strong>{ord.deliveryHouse}</strong>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                    <div>
                      <div className="font-extrabold text-emerald-800">{STAGE_LABELS[stage]}</div>
                      {disp?.houseHeadQrSeal && (
                        <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                          House-Head QR Delivery Seal: {disp.houseHeadQrSeal}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {!confirmed && (
                        <button
                          type="button"
                          onClick={() => {
                            onConfirmOrderQrReceipt(ord);
                            setSentBanner(
                              `Confirmed House-Head QR Delivery Receipt for ${ord.id}!`,
                            );
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 font-extrabold text-white hover:bg-emerald-800"
                        >
                          <PackageCheck className="h-3.5 w-3.5" />
                          Confirm QR Delivery Receipt
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenOrderConciliation(ord)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-bold text-[#8a5d14] hover:bg-slate-50"
                      >
                        <Scale className="h-3.5 w-3.5" />
                        Matt 18 Conciliation
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
