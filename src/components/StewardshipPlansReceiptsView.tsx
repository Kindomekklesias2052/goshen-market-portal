import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Printer,
  Receipt,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import type {
  StewardshipFeeKind,
  StewardshipFeeReceipt,
} from '../domain/operationsStore';
import { sha256Hex } from '../crypto/trust';
import type { LocalHouse, MarketplaceListing } from '../storage/localDb';

interface StewardshipPlansReceiptsViewProps {
  receipts: StewardshipFeeReceipt[];
  listings: MarketplaceListing[];
  houses: LocalHouse[];
  currency: CurrencyCode;
  onIssueFeeReceipt: (receipt: StewardshipFeeReceipt) => void;
}

const SHOP_PLANS: {
  id: string;
  title: string;
  monthlyUsd: number;
  feeKind: StewardshipFeeKind;
  highlights: string[];
}[] = [
  {
    id: 'seedling',
    title: 'Seedling Artisan & Homestead Shop',
    monthlyUsd: 10,
    feeKind: 'MONTHLY_SHOP_DUES',
    highlights: [
      'Up to 10 consecrated product or service listings',
      'Offline Ed25519 QR storefront verification badge',
      'Direct P2P & Commodity Barter order routing',
    ],
  },
  {
    id: 'established',
    title: 'Established Goshen Merchant',
    monthlyUsd: 20,
    feeKind: 'MONTHLY_SHOP_DUES',
    highlights: [
      'Unlimited listings + Dynamic Kingdom Discovery spotlight',
      '5–15 Family House Bulk pool & Direct Buying Request (RFQ) leads',
      'Multi-photo gallery & SHA-256 sealed license/permit showcase',
    ],
  },
  {
    id: 'cooperative',
    title: 'Regional Co-op, Mill or Demonstration Farm',
    monthlyUsd: 45,
    feeKind: 'MONTHLY_SHOP_DUES',
    highlights: [
      'Seasonal Harvest Pre-Order Calendar & Vocational Workshop hosting',
      'Priority Diaspora "Bless Back Home" fulfillment routing',
      '6-Up printable batch QR sticker sheets & multi-steward access',
    ],
  },
];

const SERVICE_FEE_OPTIONS: {
  label: string;
  feeKind: StewardshipFeeKind;
  defaultUsd: number;
}[] = [
  {
    label: 'Seedling Artisan Shop Stewardship Dues (Monthly)',
    feeKind: 'MONTHLY_SHOP_DUES',
    defaultUsd: 10,
  },
  {
    label: 'Established Goshen Merchant Plan (Monthly)',
    feeKind: 'MONTHLY_SHOP_DUES',
    defaultUsd: 20,
  },
  {
    label: 'Regional Co-op / Demonstration Farm Plan (Monthly)',
    feeKind: 'MONTHLY_SHOP_DUES',
    defaultUsd: 45,
  },
  {
    label: 'Track B / Track C Certification & Annual QR Renewal',
    feeKind: 'TRACK_BC_CERTIFICATION',
    defaultUsd: 25,
  },
  {
    label: 'Peer Quality Audit & 6-Up Ed25519 QR Batch Seal Sheet',
    feeKind: 'QR_BATCH_INSPECTION',
    defaultUsd: 30,
  },
  {
    label: 'Regional Ministry / Ekklesia Chapter Annual Charter License',
    feeKind: 'CHAPTER_CHARTER_LICENSE',
    defaultUsd: 250,
  },
];

export function StewardshipPlansReceiptsView({
  receipts,
  listings,
  houses,
  currency,
  onIssueFeeReceipt,
}: StewardshipPlansReceiptsViewProps) {
  const merchants = Array.from(new Set(listings.map((l) => l.merchantName)));
  const [payerName, setPayerName] = useState(merchants[0] ?? '');
  const [houseOrChapter, setHouseOrChapter] = useState(
    houses[0]?.name ?? 'Bethany Valley House',
  );
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(1);
  const [amountUsd, setAmountUsd] = useState(SERVICE_FEE_OPTIONS[1].defaultUsd);
  const [paymentRail, setPaymentRail] =
    useState<StewardshipFeeReceipt['paymentRail']>('P2P_DIRECT');
  const [referenceCode, setReferenceCode] = useState('');
  const [latestReceipt, setLatestReceipt] = useState<StewardshipFeeReceipt | null>(
    receipts[0] ?? null,
  );

  const totalCollectedUsd = receipts.reduce((s, r) => s + r.amountUsd, 0);

  function handleSelectPlanCard(title: string, usd: number) {
    const idx = SERVICE_FEE_OPTIONS.findIndex((o) => o.defaultUsd === usd);
    if (idx >= 0) setSelectedServiceIdx(idx);
    setAmountUsd(usd);
    if (!payerName && merchants[0]) setPayerName(merchants[0]);
    if (title) {
      window.scrollTo({ top: 420, behavior: 'smooth' });
    }
  }

  function handleGenerateReceipt(e: React.FormEvent) {
    e.preventDefault();
    if (!payerName.trim() || amountUsd <= 0) return;
    const svc = SERVICE_FEE_OPTIONS[selectedServiceIdx] ?? SERVICE_FEE_OPTIONS[0];
    const nowIso = new Date().toISOString().slice(0, 10);
    const receiptId = `GSH-RCP-${new Date().getFullYear()}-${String(
      receipts.length + 101,
    ).padStart(4, '0')}`;
    const ref =
      referenceCode.trim() ||
      `${paymentRail.slice(0, 3)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const seal = sha256Hex(`${receiptId}|${payerName.trim()}|${amountUsd}|${ref}|${nowIso}`);

    const minted: StewardshipFeeReceipt = {
      receiptId,
      payerName: payerName.trim(),
      houseOrChapter,
      feeKind: svc.feeKind,
      planOrItemLabel: svc.label,
      amountUsd,
      paymentRail,
      referenceCode: ref,
      sha256ReceiptSeal: seal.slice(0, 32),
      issuedAtIso: nowIso,
    };

    onIssueFeeReceipt(minted);
    setLatestReceipt(minted);
    setReferenceCode('');
  }

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Coins className="h-3.5 w-3.5" />
              Stewardship Plans, Certification Fees &amp; Official Receipts
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Zero-Ad, Zero-Usury Platform Sustenance &amp;{' '}
              <span className="text-[#f4d08a]">Provider Stewardship Tiers</span>
            </h2>
            <p className="text-xs text-slate-200 sm:text-sm">
              Because Goshen never sells community data or runs behavioral ads, providers and
              regional chapters sustain infrastructure, peer QR inspections, and ministry outreach
              through transparent stewardship plans.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 text-xs ring-1 ring-white/15">
            <div className="font-bold text-[#f4d08a]">Recorded Stewardship Receipts</div>
            <div className="mt-1 text-2xl font-extrabold text-white">
              {formatMoney(totalCollectedUsd, currency)}
            </div>
            <div className="text-[11px] text-slate-300">{receipts.length} SHA-256 sealed receipts</div>
          </div>
        </div>
      </section>

      {/* 3 STOREFRONT STEWARDSHIP TIERS */}
      <div className="grid gap-4 md:grid-cols-3">
        {SHOP_PLANS.map((plan, idx) => (
          <div
            key={plan.id}
            className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs ${
              idx === 1 ? 'border-2 border-[#c8963e]' : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-[#8a5d14]">
                  <Store className="h-3.5 w-3.5 text-[#c8963e]" />
                  Tier {idx + 1}
                </span>
                {idx === 1 && (
                  <span className="rounded-full bg-[#c8963e] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                    Most Chosen
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-extrabold text-[#13315c]">{plan.title}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-[#13315c]">
                  {formatMoney(plan.monthlyUsd, currency)}
                </span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {plan.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlanCard(plan.title, plan.monthlyUsd)}
              className="mt-4 w-full rounded-xl bg-[#13315c] py-2.5 text-xs font-extrabold text-white hover:bg-[#1b4378]"
            >
              Select {formatMoney(plan.monthlyUsd, currency)}/mo Plan
            </button>
          </div>
        ))}
      </div>

      {/* ACTIVATE PLAN / ISSUE SHA-256 STEWARDSHIP RECEIPT */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGenerateReceipt}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
            <Receipt className="h-5 w-5 text-[#c8963e]" />
            Activate Plan / Record Certification or Audit Fee
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Shop, Provider, or Regional Chapter Name
            </label>
            <input
              required
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="e.g., Shiloh Organic Apiary"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Stewardship Plan or Certification Service
            </label>
            <select
              value={selectedServiceIdx}
              onChange={(e) => {
                const i = Number(e.target.value);
                setSelectedServiceIdx(i);
                setAmountUsd(SERVICE_FEE_OPTIONS[i]?.defaultUsd ?? 20);
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
            >
              {SERVICE_FEE_OPTIONS.map((opt, idx) => (
                <option key={opt.label} value={idx}>
                  {opt.label} ({formatMoney(opt.defaultUsd, currency)})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Amount (USD Base)
              </label>
              <input
                type="number"
                min={1}
                value={amountUsd}
                onChange={(e) => setAmountUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Local House / Chapter
              </label>
              <select
                value={houseOrChapter}
                onChange={(e) => setHouseOrChapter(e.target.value)}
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Non-Custodial Settlement Rail
              </label>
              <select
                value={paymentRail}
                onChange={(e) =>
                  setPaymentRail(e.target.value as StewardshipFeeReceipt['paymentRail'])
                }
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="P2P_DIRECT">P2P Direct Stewardship Transfer</option>
                <option value="MOBILE_OR_BANK_REF">Mobile Money / Direct Bank Ref</option>
                <option value="BARTER_SERVICE_OFFSET">Approved Produce / Service Barter</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Transfer / Barter Reference
              </label>
              <input
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                placeholder="Optional TX / Barter ref"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#c8963e] py-3 text-xs font-extrabold text-white shadow-xs hover:bg-[#b08030]"
          >
            Confirm &amp; Mint Official SHA-256 Stewardship Receipt
          </button>
        </form>

        {/* PRINTABLE OFFICIAL RECEIPT & LEDGER */}
        <div className="space-y-4 lg:col-span-6">
          {latestReceipt && (
            <div className="rounded-3xl border-2 border-[#13315c] bg-[#fdfbf7] p-5 shadow-xs">
              <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a5d14]">
                    Goshen Stewardship &amp; Standards Office
                  </div>
                  <h4 className="text-base font-extrabold text-[#13315c]">
                    OFFICIAL STEWARDSHIP RECEIPT ({latestReceipt.receiptId})
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#13315c] print:hidden"
                >
                  <Printer className="h-3.5 w-3.5 text-[#c8963e]" />
                  Print
                </button>
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-slate-800">
                <div>
                  Received From: <strong>{latestReceipt.payerName}</strong> (
                  {latestReceipt.houseOrChapter})
                </div>
                <div>
                  Service / Tier: <strong>{latestReceipt.planOrItemLabel}</strong>
                </div>
                <div>
                  Amount Settled:{' '}
                  <strong className="text-sm text-emerald-800">
                    {formatMoney(latestReceipt.amountUsd, currency)}
                  </strong>{' '}
                  via {latestReceipt.paymentRail.replace(/_/g, ' ')} (Ref:{' '}
                  <span className="font-mono">{latestReceipt.referenceCode}</span>)
                </div>
                <div className="mt-2 rounded-xl bg-[#0b1f3b] p-2.5 font-mono text-[10px] text-slate-200">
                  Date: {latestReceipt.issuedAtIso} | SHA-256 Seal:{' '}
                  {latestReceipt.sha256ReceiptSeal}
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-[#13315c]">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Recent Sealed Stewardship Receipts ({receipts.length})
            </div>
            <div className="mt-2.5 space-y-1.5">
              {receipts.slice(0, 6).map((r) => (
                <button
                  key={r.receiptId}
                  type="button"
                  onClick={() => setLatestReceipt(r)}
                  className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-left text-xs hover:bg-slate-100"
                >
                  <span>
                    <strong className="font-mono text-[#13315c]">{r.receiptId}</strong> •{' '}
                    {r.payerName} ({r.feeKind.replace(/_/g, ' ')})
                  </span>
                  <span className="font-extrabold text-emerald-800">
                    {formatMoney(r.amountUsd, currency)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
