import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  HandHeart,
  Landmark,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import type { ChamaLedgerEntry, ChamaTxKind } from '../domain/operationsStore';
import type { FellowshipGroup, LocalHouse } from '../storage/localDb';

interface ChamaInvestmentLedgerViewProps {
  entries: ChamaLedgerEntry[];
  fellowshipGroups: FellowshipGroup[];
  houses: LocalHouse[];
  currency: CurrencyCode;
  onAddChamaEntry: (input: Omit<ChamaLedgerEntry, 'id' | 'createdAtIso'>) => void;
}

const TX_META: Record<ChamaTxKind, { label: string; pillClass: string; sign: '+' | '-' | '★' }> = {
  SAVINGS_CONTRIBUTION: {
    label: 'Member Equity / Savings Share',
    pillClass: 'bg-emerald-100 text-emerald-900',
    sign: '+',
  },
  ZERO_USURY_PAYOUT: {
    label: '0%-Usury Rotational / Venture Payout',
    pillClass: 'bg-amber-100 text-amber-900',
    sign: '-',
  },
  REPAYMENT: {
    label: 'Zero-Interest Return to Pool',
    pillClass: 'bg-sky-100 text-sky-900',
    sign: '+',
  },
  SHMITA_RELEASE: {
    label: 'Shmita 7th-Cycle Debt Release',
    pillClass: 'bg-purple-100 text-purple-900',
    sign: '★',
  },
};

export function ChamaInvestmentLedgerView({
  entries,
  fellowshipGroups,
  houses,
  currency,
  onAddChamaEntry,
}: ChamaInvestmentLedgerViewProps) {
  const chamaAndCircleNames = Array.from(
    new Set([
      ...entries.map((e) => e.poolName),
      ...fellowshipGroups
        .filter((g) => g.kind === 'TABLE_BANKING' || g.kind === 'INVESTMENT_CIRCLE')
        .map((g) => g.name),
    ]),
  );

  const [selectedPool, setSelectedPool] = useState<string>(
    chamaAndCircleNames[0] ?? 'Bethany Zero-Usury Table Banking Chama',
  );
  const [memberName, setMemberName] = useState('');
  const [houseName, setHouseName] = useState(houses[0]?.name ?? 'Bethany Valley House');
  const [txKind, setTxKind] = useState<ChamaTxKind>('SAVINGS_CONTRIBUTION');
  const [amountUsd, setAmountUsd] = useState(150);
  const [projectOrNote, setProjectOrNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const poolEntries = entries.filter((e) => e.poolName === selectedPool);
  const totalContributed = poolEntries
    .filter((e) => e.kind === 'SAVINGS_CONTRIBUTION')
    .reduce((s, e) => s + e.amountUsd, 0);
  const totalDisbursed = poolEntries
    .filter((e) => e.kind === 'ZERO_USURY_PAYOUT')
    .reduce((s, e) => s + e.amountUsd, 0);
  const totalRepaid = poolEntries
    .filter((e) => e.kind === 'REPAYMENT')
    .reduce((s, e) => s + e.amountUsd, 0);
  const totalShmita = poolEntries
    .filter((e) => e.kind === 'SHMITA_RELEASE')
    .reduce((s, e) => s + e.amountUsd, 0);

  const availablePoolLiquidity = Math.max(
    0,
    totalContributed + totalRepaid - totalDisbursed,
  );

  function handleRecordTx(e: React.FormEvent) {
    e.preventDefault();
    if (!memberName.trim() || amountUsd <= 0) return;
    onAddChamaEntry({
      poolName: selectedPool,
      memberName: memberName.trim(),
      houseName,
      kind: txKind,
      amountUsd,
      projectOrNote:
        projectOrNote.trim() || TX_META[txKind].label,
    });
    setFeedback(
      `Recorded ${TX_META[txKind].label} (${formatMoney(amountUsd, currency)}) for ${memberName.trim()} in ${selectedPool}.`,
    );
    setMemberName('');
    setProjectOrNote('');
  }

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Landmark className="h-3.5 w-3.5" />
              Zero-Usury Chama &amp; Covenant Investment Ledger (Pillar 7)
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Member-Owned Table Banking, Kinship Capital &amp;{' '}
              <span className="text-[#f4d08a]">Shmita Release Ledger</span>
            </h2>
            <p className="text-xs text-slate-200 sm:text-sm">
              Genesis 47:13–26 Guardrail: Funds remain 100% owned and governed by participating
              Local House members—never held on a central custodial bank balance sheet and always at{' '}
              <strong>0.0% usury</strong>.
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 p-3.5 text-xs ring-1 ring-white/15">
            <label className="block font-bold text-[#f4d08a]">Select Active Chama / Circle:</label>
            <select
              value={selectedPool}
              onChange={(e) => setSelectedPool(e.target.value)}
              className="mt-1.5 w-full min-w-[240px] rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#13315c]"
            >
              {chamaAndCircleNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {feedback}
          </span>
          <button onClick={() => setFeedback(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* POOL FINANCIAL SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-emerald-800">
            <Coins className="h-3.5 w-3.5" />
            Member-Owned Pool Liquidity
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#13315c]">
            {formatMoney(availablePoolLiquidity, currency)}
          </div>
          <div className="text-[11px] text-slate-500">
            Total Shares In: {formatMoney(totalContributed, currency)}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-4">
          <div className="text-[11px] font-extrabold uppercase text-[#8a5d14]">
            0%-Usury Capital Deployed
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#8a5d14]">
            {formatMoney(totalDisbursed, currency)}
          </div>
          <div className="text-[11px] text-slate-500">0.0% Interest (Exodus 22:25)</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-[#13315c]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            Returned to Rotational Pool
          </div>
          <div className="mt-1 text-2xl font-extrabold text-[#13315c]">
            {formatMoney(totalRepaid, currency)}
          </div>
          <div className="text-[11px] text-slate-500">Recirculating across families</div>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-white p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase text-purple-800">
            <HandHeart className="h-3.5 w-3.5" />
            Shmita Release Grants
          </div>
          <div className="mt-1 text-2xl font-extrabold text-purple-900">
            {formatMoney(totalShmita, currency)}
          </div>
          <div className="text-[11px] text-slate-500">Exodus 23:10–11 debt forgiveness</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* RECORD MEMBER SHARE / PAYOUT / REPAYMENT / SHMITA */}
        <form
          onSubmit={handleRecordTx}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
            <Users className="h-5 w-5 text-[#c8963e]" />
            Record Pool Entry ({selectedPool})
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">Entry Type</label>
            <select
              value={txKind}
              onChange={(e) => setTxKind(e.target.value as ChamaTxKind)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
            >
              {(Object.keys(TX_META) as ChamaTxKind[]).map((k) => (
                <option key={k} value={k}>
                  {TX_META[k].label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Member Name
              </label>
              <input
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="e.g., Naomi K."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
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
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">Local House</label>
            <select
              value={houseName}
              onChange={(e) => setHouseName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {houses.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Tool / Mill / Enterprise Purpose Note
            </label>
            <input
              value={projectOrNote}
              onChange={(e) => setProjectOrNote(e.target.value)}
              placeholder="e.g., Solar grain dryer co-ownership share..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#c8963e] py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#b08030]"
          >
            Seal Chama / Investment Ledger Entry
          </button>
        </form>

        {/* TRANSPARENT POOL LEDGER TABLE */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <h3 className="text-base font-extrabold text-[#13315c]">
            Member-Verified Rotational Ledger ({poolEntries.length} Entries)
          </h3>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-[#0b1f3b] text-[11px] uppercase text-[#f4e6c8]">
                <tr>
                  <th className="px-3 py-2.5 font-extrabold">Member &amp; House</th>
                  <th className="px-3 py-2.5 font-extrabold">Type &amp; Purpose</th>
                  <th className="px-3 py-2.5 text-right font-extrabold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {poolEntries.map((entry) => {
                  const meta = TX_META[entry.kind];
                  return (
                    <tr key={entry.id} className="align-top hover:bg-slate-50">
                      <td className="px-3 py-2.5">
                        <div className="font-extrabold text-[#13315c]">{entry.memberName}</div>
                        <div className="text-[11px] text-slate-500">
                          {entry.houseName} • {entry.createdAtIso}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.pillClass}`}
                        >
                          {meta.label}
                        </span>
                        <div className="mt-1 text-slate-700">{entry.projectOrNote}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-extrabold text-[#13315c]">
                        {meta.sign}
                        {formatMoney(entry.amountUsd, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
