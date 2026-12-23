import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronRight,
  Search,
  Star,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { getPillarById } from '../domain/pillars';
import type { MarketplaceListing } from '../storage/localDb';

export interface BusinessDirectoryEntry {
  merchantName: string;
  ownerName: string;
  houseName: string;
  region: string;
  pillarId: MarketplaceListing['pillarId'];
  mountain: MarketplaceListing['mountain'];
  imageUrl: string;
  rating: number;
  consecratedDate: string;
  offerings: MarketplaceListing[];
}

export function buildBusinessDirectory(listings: MarketplaceListing[]): BusinessDirectoryEntry[] {
  const map = new Map<string, BusinessDirectoryEntry>();
  for (const item of listings) {
    if (item.kind !== 'OFFER') continue;
    const existing = map.get(item.merchantName);
    if (existing) {
      existing.offerings.push(item);
    } else {
      map.set(item.merchantName, {
        merchantName: item.merchantName,
        ownerName: item.ownerName,
        houseName: item.houseName,
        region: item.region,
        pillarId: item.pillarId,
        mountain: item.mountain,
        imageUrl: item.imageUrl,
        rating: item.rating,
        consecratedDate: item.consecratedDate,
        offerings: [item],
      });
    }
  }
  return Array.from(map.values());
}

interface BusinessDirectoryStripProps {
  listings: MarketplaceListing[];
  activeShopFilter: string | null;
  onSelectShop: (merchantName: string | null) => void;
  onInspectListing: (listing: MarketplaceListing) => void;
}

export function BusinessDirectoryStrip({
  listings,
  activeShopFilter,
  onSelectShop,
  onInspectListing,
}: BusinessDirectoryStripProps) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [dirSearch, setDirSearch] = useState('');

  const businesses = buildBusinessDirectory(listings);
  const filteredDir = businesses.filter((b) => {
    const q = dirSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      b.merchantName.toLowerCase().includes(q) ||
      b.ownerName.toLowerCase().includes(q) ||
      b.houseName.toLowerCase().includes(q) ||
      b.offerings.some((o) => o.title.toLowerCase().includes(q))
    );
  });

  return (
    <section className="rounded-3xl border border-[#13315c]/15 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#8a5d14]">
            <Building2 className="h-3.5 w-3.5" />
            Quick-Scroll Consecrated Business &amp; Owner Holder
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-[#13315c] sm:text-xl">
            Verified Businesses, Owners &amp; What They Offer ({businesses.length} Active Shops)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {activeShopFilter && (
            <button
              onClick={() => onSelectShop(null)}
              className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
            >
              Viewing: {activeShopFilter} ×
            </button>
          )}
          <button
            onClick={() => setDirectoryOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#13315c]/20 bg-[#f8f6f1] px-3.5 py-2 text-xs font-bold text-[#13315c] transition hover:bg-[#f4e6c8]"
          >
            View Full Directory
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Quick-Scroll Holder */}
      <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
        {businesses.map((biz) => {
          const pillar = getPillarById(biz.pillarId);
          const isSelected = activeShopFilter === biz.merchantName;
          return (
            <div
              key={biz.merchantName}
              className={`flex w-72 shrink-0 flex-col justify-between rounded-2xl border p-4 transition ${
                isSelected
                  ? 'border-[#c8963e] bg-[#f8f6f1] ring-2 ring-[#c8963e]/40'
                  : 'border-slate-200 bg-[#fbfaf7] hover:border-[#c8963e]/70 hover:bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-3">
                  <img
                    src={biz.imageUrl}
                    alt={biz.merchantName}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-extrabold text-[#13315c]">
                      {biz.merchantName}
                    </div>
                    <div className="flex items-center gap-1 truncate text-xs font-semibold text-[#8a5d14]">
                      <UserCheck className="h-3 w-3 shrink-0" />
                      <span>Owner: {biz.ownerName}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                  <span className="rounded bg-[#13315c]/10 px-2 py-0.5 font-bold text-[#13315c]">
                    Pillar {pillar.id} • {biz.houseName}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                    {biz.rating.toFixed(1)}
                  </span>
                </div>

                <div className="mt-2.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    What They Offer:
                  </div>
                  {biz.offerings.map((off) => (
                    <button
                      key={off.id}
                      onClick={() => onInspectListing(off)}
                      className="flex w-full items-start gap-1.5 rounded-lg bg-white px-2 py-1.5 text-left text-xs text-slate-700 ring-1 ring-slate-200/80 transition hover:text-[#13315c] hover:ring-[#c8963e]"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span className="line-clamp-2 leading-snug">
                        <strong className="text-[#13315c]">${off.unitPriceUsd}</strong> —{' '}
                        {off.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => onSelectShop(isSelected ? null : biz.merchantName)}
                className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                  isSelected
                    ? 'bg-[#c8963e] text-white'
                    : 'bg-[#13315c] text-white hover:bg-[#1b4378]'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                {isSelected ? 'Showing This Shop (Clear)' : 'Visit Shop'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Full Searchable Directory Modal */}
      {directoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f3b]/70 p-4 backdrop-blur-xs"
          onClick={() => setDirectoryOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#13315c] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#f4d08a]" />
                <div>
                  <h3 className="text-base font-extrabold">
                    Goshen Consecrated Business &amp; Owner Directory
                  </h3>
                  <p className="text-xs text-slate-300">
                    Every listed owner has completed Spiritual Legislation &amp; Dual Quality
                    Guarantees
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDirectoryOpen(false)}
                className="rounded-full p-1.5 text-slate-200 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="border-b border-slate-200 bg-slate-50 p-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  value={dirSearch}
                  onChange={(e) => setDirSearch(e.target.value)}
                  placeholder="Filter by business name, owner name, Local House, or product/service..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-4 text-xs focus:border-[#c8963e] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="flex-1 divide-y divide-slate-200 overflow-y-auto p-4">
              {filteredDir.map((biz) => {
                const pillar = getPillarById(biz.pillarId);
                return (
                  <div
                    key={biz.merchantName}
                    className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={biz.imageUrl}
                        alt={biz.merchantName}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-extrabold text-[#13315c]">
                            {biz.merchantName}
                          </h4>
                          <span className="rounded-full bg-[#f4e6c8] px-2 py-0.5 text-[10px] font-bold text-[#8a5d14]">
                            {pillar.badgeLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-semibold text-slate-700">
                          Owner / Steward: {biz.ownerName} • {biz.houseName} ({biz.region})
                        </p>
                        <ul className="mt-1.5 space-y-0.5 text-xs text-slate-600">
                          {biz.offerings.map((o) => (
                            <li key={o.id}>
                              • <strong>{o.title}</strong> ({o.priceDisplay})
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onSelectShop(biz.merchantName);
                        setDirectoryOpen(false);
                      }}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#13315c] px-4 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
                    >
                      <Store className="h-3.5 w-3.5" />
                      Visit Shop
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
