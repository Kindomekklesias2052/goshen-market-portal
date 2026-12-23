import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Eye,
  Flame,
  GraduationCap,
  MapPin,
  MessageSquarePlus,
  RefreshCw,
  ShoppingCart,
  Sparkles,
  Store,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { getPillarById } from '../domain/pillars';
import type {
  CommunityBoardPost,
  MarketplaceListing,
  TalentPitchPost,
  TrainingWorkshop,
} from '../storage/localDb';

interface DynamicDiscoveryFeedProps {
  listings: MarketplaceListing[];
  boardPosts: CommunityBoardPost[];
  talentPitches: TalentPitchPost[];
  workshops: TrainingWorkshop[];
  currency: CurrencyCode;
  visitSeed: number;
  onInspectListing: (listing: MarketplaceListing) => void;
  onAddToCart: (listingId: string) => void;
  onVisitShop: (merchantName: string) => void;
  onOpenRequestsHub: () => void;
  onOpenTalentsHub: () => void;
}

export function DynamicDiscoveryFeed({
  listings,
  boardPosts,
  talentPitches,
  workshops,
  currency,
  visitSeed,
  onInspectListing,
  onAddToCart,
  onVisitShop,
  onOpenRequestsHub,
  onOpenTalentsHub,
}: DynamicDiscoveryFeedProps) {
  const [shuffleOffset, setShuffleOffset] = useState(0);
  const rotation = visitSeed + shuffleOffset;

  const offers = useMemo(() => listings.filter((l) => l.kind === 'OFFER'), [listings]);

  // Rotate the Spotlight Product/Service on every login/visit or shuffle click
  const spotlight = offers.length > 0 ? offers[rotation % offers.length] : null;
  const secondaryProduct =
    offers.length > 1 ? offers[(rotation + 1) % offers.length] : offers[0] ?? null;
  const featuredRequest =
    boardPosts.length > 0 ? boardPosts[rotation % boardPosts.length] : null;
  const featuredPitch =
    talentPitches.length > 0 ? talentPitches[rotation % talentPitches.length] : null;
  const featuredWorkshop =
    workshops.length > 0 ? workshops[rotation % workshops.length] : null;

  if (!spotlight) return null;

  const spotlightPillar = getPillarById(spotlight.pillarId);

  return (
    <section className="space-y-4 rounded-3xl border border-[#c8963e]/40 bg-white p-5 shadow-xs sm:p-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-900">
            <Flame className="h-3.5 w-3.5 text-[#c8963e]" />
            Fresh Kingdom Discovery Feed • Visit #{visitSeed}
          </span>
          <h3 className="mt-1.5 text-lg font-extrabold text-[#13315c] sm:text-xl">
            Dynamic Highlights: New Products, Sources, Descriptions &amp; Community Posts
          </h3>
          <p className="text-xs text-slate-600">
            Rotates fresh consecrated products, farm sources, member requests, and pitches every
            time you visit—with zero behavioral tracking.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShuffleOffset((n) => n + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#1b4378]"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#f4d08a]" />
          Refresh Highlights
        </button>
      </div>

      {/* Main Dynamic Spotlight Card (Rotates Product, Source & Full Description) */}
      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-[#f8f6f1] p-4 lg:grid-cols-12">
        <div
          className="relative cursor-pointer overflow-hidden rounded-xl lg:col-span-5"
          onClick={() => onInspectListing(spotlight)}
        >
          <img
            src={spotlight.imageUrl}
            alt={spotlight.title}
            className="aspect-[4/3] h-full w-full object-cover"
          />
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#c8963e] px-2.5 py-1 text-[10px] font-extrabold uppercase text-white shadow-xs">
            <Sparkles className="h-3 w-3" />
            Today&apos;s Highlighted Source
          </span>
        </div>

        <div className="flex flex-col justify-between space-y-3 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-[#13315c] px-2 py-0.5 text-[10px] font-bold text-white">
                Pillar {spotlightPillar.id}: {spotlightPillar.name}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-[#8a5d14]">
                <MapPin className="h-3.5 w-3.5" />
                Source: {spotlight.merchantName} ({spotlight.houseName} • {spotlight.region})
              </span>
            </div>

            <h4 className="mt-2 text-lg font-extrabold text-[#13315c] sm:text-xl">
              {spotlight.title}
            </h4>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Owner / Steward: {spotlight.ownerName} • Consecrated {spotlight.consecratedDate}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{spotlight.description}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3">
            <div>
              <span className="text-xl font-extrabold text-[#13315c]">
                {formatMoney(spotlight.unitPriceUsd, currency)}
              </span>{' '}
              <span className="text-xs text-slate-500">/ {spotlight.unitLabel}</span>
              {spotlight.bulkPriceUsd && spotlight.bulkMinQty && (
                <div className="text-[11px] font-bold text-emerald-700">
                  House Bulk ({spotlight.bulkMinQty}+):{' '}
                  {formatMoney(spotlight.bulkPriceUsd, currency)}/ea
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onAddToCart(spotlight.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8963e] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#b08030]"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                Add to Basket
              </button>
              <button
                onClick={() => onInspectListing(spotlight)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Full Specs &amp; Guarantee
              </button>
              <button
                onClick={() => onVisitShop(spotlight.merchantName)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#c8963e]/40 bg-white px-3 py-2 text-xs font-bold text-[#8a5d14] hover:bg-[#f4e6c8]"
              >
                <Store className="h-3.5 w-3.5" />
                Shop
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Mixed Stream Row (Product + Request + Talent Pitch + Workshop) */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {secondaryProduct && (
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-xs">
            <div>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                Also Highlighted • {secondaryProduct.category}
              </span>
              <h5 className="mt-2 font-extrabold text-[#13315c] line-clamp-2">
                {secondaryProduct.title}
              </h5>
              <p className="mt-1 text-[11px] font-semibold text-[#8a5d14]">
                Source: {secondaryProduct.merchantName}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                {secondaryProduct.description}
              </p>
            </div>
            <button
              onClick={() => onInspectListing(secondaryProduct)}
              className="mt-3 inline-flex items-center gap-1 font-bold text-[#13315c] hover:text-[#c8963e]"
            >
              Inspect ({formatMoney(secondaryProduct.unitPriceUsd, currency)})
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}

        {featuredRequest && (
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-xs">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                <MessageSquarePlus className="h-3 w-3" />
                Community Question
              </span>
              <h5 className="mt-2 font-extrabold text-[#13315c] line-clamp-2">
                {featuredRequest.title}
              </h5>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                {featuredRequest.body}
              </p>
            </div>
            <button
              onClick={onOpenRequestsHub}
              className="mt-3 inline-flex items-center gap-1 font-bold text-[#13315c] hover:text-[#c8963e]"
            >
              View Thread &amp; Referrals
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}

        {featuredPitch && (
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-xs">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-[#f4e6c8] px-2 py-0.5 text-[10px] font-bold text-[#8a5d14]">
                <Briefcase className="h-3 w-3" />
                Talent / Pitch Spotlight
              </span>
              <h5 className="mt-2 font-extrabold text-[#13315c] line-clamp-2">
                {featuredPitch.title}
              </h5>
              <p className="mt-1 text-[11px] font-semibold text-slate-500">
                {featuredPitch.personName} • {featuredPitch.houseName}
              </p>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                {featuredPitch.summary}
              </p>
            </div>
            <button
              onClick={onOpenTalentsHub}
              className="mt-3 inline-flex items-center gap-1 font-bold text-[#13315c] hover:text-[#c8963e]"
            >
              Connect &amp; View Pitch
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}

        {featuredWorkshop && (
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 text-xs">
            <div>
              <span className="inline-flex items-center gap-1 rounded bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-900">
                <GraduationCap className="h-3 w-3" />
                Demo Farm Workshop
              </span>
              <h5 className="mt-2 font-extrabold text-[#13315c] line-clamp-2">
                {featuredWorkshop.title}
              </h5>
              <p className="mt-1 text-[11px] font-semibold text-[#8a5d14]">
                {featuredWorkshop.hostFarmOrCenter}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">{featuredWorkshop.schedule}</p>
            </div>
            <button
              onClick={onOpenTalentsHub}
              className="mt-3 inline-flex items-center gap-1 font-bold text-[#13315c] hover:text-[#c8963e]"
            >
              Reserve Seat ({Math.max(0, featuredWorkshop.seatsTotal - featuredWorkshop.seatsTaken)}{' '}
              left)
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
