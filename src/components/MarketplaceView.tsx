import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  HandHeart,
  Layers,
  Plus,
  QrCode,
  Repeat,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  Users,
} from 'lucide-react';
import {
  EIGHT_PILLARS,
  MOUNTAINS,
  getPillarById,
  type MountainId,
  type PillarId,
} from '../domain/pillars';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import type { LanguagePack } from '../domain/i18n';
import type {
  CommunityBoardPost,
  ListingCategory,
  ListingKind,
  MarketplaceListing,
  TalentPitchPost,
  TrainingWorkshop,
} from '../storage/localDb';
import { ProductDetailModal } from './ProductDetailModal';
import { BusinessDirectoryStrip, buildBusinessDirectory } from './BusinessDirectoryStrip';
import { DynamicDiscoveryFeed } from './DynamicDiscoveryFeed';

interface MarketplaceViewProps {
  listings: MarketplaceListing[];
  boardPosts: CommunityBoardPost[];
  talentPitches: TalentPitchPost[];
  workshops: TrainingWorkshop[];
  visitSeed: number;
  currency: CurrencyCode;
  lang: LanguagePack;
  activeChapterName: string;
  searchQuery: string;
  pillarFilter: number;
  activeShopFilter: string | null;
  externalSelectedListing: MarketplaceListing | null;
  onClearExternalListing: () => void;
  onSetPillarFilter: (pillarId: number) => void;
  onSetActiveShopFilter: (merchantName: string | null) => void;
  onAddToCart: (listingId: string, quantity?: number) => void;
  onJoinGroupBuy: (listingId: string) => void;
  onAddListing: (listing: Omit<MarketplaceListing, 'id' | 'createdAt'>) => void;
  onVerifyToken: (token: string) => void;
  onOpenConciliation: (listing: MarketplaceListing) => void;
  onStartSelling: () => void;
  onReadDeclaration: () => void;
  onOpenRequestsHub: () => void;
  onOpenTalentsHub: () => void;
}

const PILLAR_IMAGE_MAP: Record<PillarId, string> = {
  1: '/images/heirloom-grain.jpg',
  2: '/images/offgrid-solar.jpg',
  3: '/images/divine-wellness.jpg',
  4: '/images/heirloom-grain.jpg',
  5: '/images/bezalel-tech.jpg',
  6: '/images/heirloom-grain.jpg',
  7: '/images/bezalel-tech.jpg',
  8: '/images/bezalel-tech.jpg',
};

export function MarketplaceView({
  listings,
  boardPosts,
  talentPitches,
  workshops,
  visitSeed,
  currency,
  lang,
  activeChapterName,
  searchQuery,
  pillarFilter,
  activeShopFilter,
  externalSelectedListing,
  onClearExternalListing,
  onSetPillarFilter,
  onSetActiveShopFilter,
  onAddToCart,
  onJoinGroupBuy,
  onAddListing,
  onVerifyToken,
  onOpenConciliation,
  onStartSelling,
  onReadDeclaration,
  onOpenRequestsHub,
  onOpenTalentsHub,
}: MarketplaceViewProps) {
  const [categoryTab, setCategoryTab] = useState<'ALL' | 'PRODUCT' | 'SERVICE' | 'NEED'>('ALL');
  const [mountainFilter, setMountainFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'FEATURED' | 'RATING' | 'PRICE_LOW' | 'POPULAR'>('FEATURED');
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [showRfqForm, setShowRfqForm] = useState(false);

  // Quick Post Offer / RFQ form state
  const [kind, setKind] = useState<ListingKind>('NEED');
  const [category, setCategory] = useState<ListingCategory>('PRODUCT');
  const [title, setTitle] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [houseName, setHouseName] = useState('Bethany Valley House');
  const [region, setRegion] = useState('');
  const [pillarId, setPillarId] = useState<PillarId>(4);
  const [mountain, setMountain] = useState<MountainId>('Business & Finance');
  const [unitPriceUsd, setUnitPriceUsd] = useState(50);
  const [bulkPriceUsd, setBulkPriceUsd] = useState(40);
  const [storehouseAllocationPct, setStorehouseAllocationPct] = useState(10);
  const [description, setDescription] = useState('');

  const offers = listings.filter((l) => l.kind === 'OFFER');
  const needs = listings.filter((l) => l.kind === 'NEED');
  const activeShopEntry = activeShopFilter
    ? buildBusinessDirectory(listings).find((b) => b.merchantName === activeShopFilter) ?? null
    : null;

  const queryLower = searchQuery.trim().toLowerCase();

  const filteredOffers = offers
    .filter((item) => {
      if (categoryTab === 'PRODUCT' && item.category !== 'PRODUCT') return false;
      if (categoryTab === 'SERVICE' && item.category !== 'SERVICE') return false;
      if (pillarFilter !== 0 && item.pillarId !== pillarFilter) return false;
      if (activeShopFilter && item.merchantName !== activeShopFilter) return false;
      if (mountainFilter !== 'ALL' && item.mountain !== mountainFilter) return false;
      if (
        queryLower &&
        !item.title.toLowerCase().includes(queryLower) &&
        !item.merchantName.toLowerCase().includes(queryLower) &&
        !item.ownerName.toLowerCase().includes(queryLower) &&
        !item.description.toLowerCase().includes(queryLower)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'RATING') return b.rating - a.rating;
      if (sortBy === 'PRICE_LOW') return a.unitPriceUsd - b.unitPriceUsd;
      if (sortBy === 'POPULAR') return b.ordersFulfilled - a.ordersFulfilled;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });

  const filteredNeeds = needs.filter((item) => {
    if (pillarFilter !== 0 && item.pillarId !== pillarFilter) return false;
    if (mountainFilter !== 'ALL' && item.mountain !== mountainFilter) return false;
    if (
      queryLower &&
      !item.title.toLowerCase().includes(queryLower) &&
      !item.merchantName.toLowerCase().includes(queryLower) &&
      !item.description.toLowerCase().includes(queryLower)
    ) {
      return false;
    }
    return true;
  });

  function handleQuickPost(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !merchantName.trim()) return;
    const pillar = getPillarById(pillarId);
    onAddListing({
      kind,
      category,
      title: title.trim(),
      merchantName: merchantName.trim(),
      ownerName: `${merchantName.trim()} Steward`,
      houseName: houseName.trim() || 'Bethany Valley House',
      region: region.trim() || 'Local House Cluster',
      pillarId,
      mountain,
      badges: ['HOUSE_VOUCHED', pillar.badgeCode],
      imageUrl: PILLAR_IMAGE_MAP[pillarId],
      unitPriceUsd: Math.max(1, unitPriceUsd),
      bulkPriceUsd: bulkPriceUsd > 0 && bulkPriceUsd < unitPriceUsd ? bulkPriceUsd : undefined,
      bulkMinQty: bulkPriceUsd > 0 && bulkPriceUsd < unitPriceUsd ? 5 : undefined,
      priceDisplay: `$${unitPriceUsd} / unit`,
      unitLabel: category === 'PRODUCT' ? 'Unit' : 'Service Package',
      rating: 5.0,
      reviewCount: 1,
      ordersFulfilled: 0,
      consecratedDate: new Date().toISOString().slice(0, 10),
      legalStandards: [
        'Full statutory safety, honest weight & transparent pricing',
        'Written warranty & local-first order receipt',
      ],
      kingdomStandards: [
        'Consecrated under Courts of Heaven Spiritual Legislation',
        'Sons of God excellence serving believers first & all humanity',
      ],
      settlementModes: ['P2P_DIRECT', 'COMMODITY_BARTER'],
      storehouseAllocationPct,
      courierRoute: 'Sovereign Courier / House Pickup',
      description: description.trim() || 'Verified Kingdom listing on Goshen Market.',
      featured: false,
    });
    setTitle('');
    setMerchantName('');
    setDescription('');
    setShowRfqForm(false);
  }

  return (
    <div className="space-y-8">
      {/* FLAGSHIP HERO SHOWCASE (Amazon / Jumia / Alibaba Grade) */}
      {!queryLower && pillarFilter === 0 && categoryTab === 'ALL' && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1b4378] p-6 text-white shadow-lg sm:p-9">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white shadow-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  {lang.heroBadge}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#f4e6c8]">
                  {activeChapterName} • {lang.tagline}
                </span>
              </div>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                {lang.heroTitleStart}{' '}
                <span className="text-[#f4d08a]">{lang.heroTitleHighlight}</span>
              </h2>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
                Every merchant and service provider on Goshen Market passes through{' '}
                <strong className="text-white">
                  Spiritual Legislation, Decrees &amp; Declarations
                </strong>{' '}
                and backs every order with statutory legal standards, higher Sons of God service
                quality, offline-verifiable Ed25519 QR seals, and House bulk savings.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#catalog-grid"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#c8963e] px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#d6a34a]"
                >
                  {lang.exploreDeals}
                  <ArrowRight className="h-4 w-4" />
                </a>
                <button
                  onClick={onStartSelling}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Award className="h-4 w-4 text-[#f4d08a]" />
                  {lang.becomeSeller}
                </button>
                <button
                  onClick={onReadDeclaration}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#f4d08a]/50 px-4 py-3 text-sm font-bold text-[#f4e6c8] transition hover:bg-white/10"
                >
                  <ShieldCheck className="h-4 w-4 text-[#f4d08a]" />
                  {lang.readDeclaration}
                </button>
              </div>
            </div>

            {/* Right 2x2 Visual Showcase Grid */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              {[
                {
                  img: '/images/heirloom-grain.jpg',
                  label: 'Organic & Non-GMO Food',
                  tag: 'Pillar 4',
                  pid: 4,
                },
                {
                  img: '/images/offgrid-solar.jpg',
                  label: 'Off-Grid Housing & Solar',
                  tag: 'Pillar 2',
                  pid: 2,
                },
                {
                  img: '/images/divine-wellness.jpg',
                  label: 'Pharmakeia-Free Wellness',
                  tag: 'Pillar 3',
                  pid: 3,
                },
                {
                  img: '/images/bezalel-tech.jpg',
                  label: 'Bezalel Tech & Education',
                  tag: 'Pillars 5 & 8',
                  pid: 8,
                },
              ].map((tile) => (
                <button
                  key={tile.label}
                  onClick={() => onSetPillarFilter(tile.pid)}
                  className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b1f3b] text-left shadow-md transition hover:scale-[1.02] hover:border-[#f4d08a]"
                >
                  <img
                    src={tile.img}
                    alt={tile.label}
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f3b]/90 via-[#0b1f3b]/25 to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5">
                    <span className="inline-block rounded bg-[#c8963e] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                      {tile.tag}
                    </span>
                    <div className="mt-0.5 text-xs font-bold leading-tight text-white">
                      {tile.label}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 4-Column Buyer Confidence Strip */}
          <div className="mt-7 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Award,
                title: 'Consecrated Sellers',
                sub: '4-Step Spiritual Legislation & Decrees completed before listing',
              },
              {
                icon: ShieldCheck,
                title: 'Legal + Kingdom Guarantee',
                sub: 'Statutory safety compliance + higher Sons of God service excellence',
              },
              {
                icon: Layers,
                title: 'Wholesale & Barter Tiers',
                sub: 'Local House cooperative bulk pricing, P2P & commodity barter',
              },
              {
                icon: Truck,
                title: 'Sovereign Delivery & Matt 18',
                sub: 'Vetted Christian couriers, QR seals & peaceful dispute protection',
              },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="flex items-start gap-2.5 rounded-xl bg-white/8 p-3 backdrop-blur-xs"
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#f4d08a]" />
                  <div>
                    <div className="text-xs font-bold text-white">{b.title}</div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-300">{b.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* NON-SENSITIVE COVENANT COMMERCE STRIP (Joseph Storehouse figures remain private in Steward Admin) */}
      <section className="grid gap-3 rounded-2xl border border-[#c8963e]/30 bg-gradient-to-r from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-4 text-white shadow-sm sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
          <ShieldCheck className="h-6 w-6 shrink-0 text-[#f4d08a]" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#f4d08a]">
              Dual Quality Guarantee
            </div>
            <div className="text-sm font-extrabold text-white">
              Legal Compliance + Sons of God Standard
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
          <Users className="h-6 w-6 shrink-0 text-[#f4d08a]" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#f4d08a]">
              Community &amp; Stewardship
            </div>
            <div className="text-sm font-extrabold text-white">
              Ekklesias • Welfare • Table Banking
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-white/8 px-3.5 py-2.5">
          <Repeat className="h-6 w-6 shrink-0 text-[#f4d08a]" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#f4d08a]">
              Debt-Free Trade &amp; Barter
            </div>
            <div className="text-sm font-extrabold text-white">
              100% Non-Custodial • Private Storehouse
            </div>
          </div>
        </div>
      </section>

      {/* BRANDED SELLER STOREFRONT HEADER (When Visiting a Specific Shop) */}
      {activeShopEntry && (
        <section className="rounded-3xl border-2 border-[#c8963e]/50 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <img
                src={activeShopEntry.imageUrl}
                alt={activeShopEntry.merchantName}
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-[#c8963e]"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#c8963e] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    Consecrated Goshen Shop
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    Sealed {activeShopEntry.consecratedDate}
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-[#13315c]">
                  {activeShopEntry.merchantName}
                </h3>
                <p className="text-xs font-semibold text-[#8a5d14]">
                  Owner / Steward: {activeShopEntry.ownerName} • {activeShopEntry.houseName} (
                  {activeShopEntry.region})
                </p>
              </div>
            </div>
            <button
              onClick={() => onSetActiveShopFilter(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Shops
            </button>
          </div>
          {activeShopEntry.offerings[0]?.barterWishlist && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#13315c]">
                <Repeat className="h-3.5 w-3.5 text-[#c8963e]" />
                Direct Barter Wishlist:
              </span>
              {activeShopEntry.offerings[0].barterWishlist.map((w) => (
                <span
                  key={w}
                  className="rounded-full bg-[#f8f6f1] px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                >
                  {w}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* DYNAMIC KINGDOM DISCOVERY FEED (Rotates Fresh Products, Sources & Posts Every Visit) */}
      {!queryLower && !activeShopFilter && (
        <DynamicDiscoveryFeed
          listings={listings}
          boardPosts={boardPosts}
          talentPitches={talentPitches}
          workshops={workshops}
          currency={currency}
          visitSeed={visitSeed}
          onInspectListing={(item) => setSelectedListing(item)}
          onAddToCart={(id) => onAddToCart(id, 1)}
          onVisitShop={(merchantName) => onSetActiveShopFilter(merchantName)}
          onOpenRequestsHub={onOpenRequestsHub}
          onOpenTalentsHub={onOpenTalentsHub}
        />
      )}

      {/* QUICK-SCROLL BUSINESS, OWNERS & OFFERINGS HOLDER */}
      <BusinessDirectoryStrip
        listings={listings}
        activeShopFilter={activeShopFilter}
        onSelectShop={onSetActiveShopFilter}
        onInspectListing={(item) => setSelectedListing(item)}
      />

      {/* REQUESTS, VIEWS & MEMBER REFERRALS PLACEHOLDER BANNER */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#c8963e]/40 bg-gradient-to-r from-[#fbf8f1] to-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-900">
            Requests, Reviews &amp; Member Referrals
          </span>
          <h3 className="mt-1.5 text-base font-extrabold text-[#13315c] sm:text-lg">
            Need a Specific Item, Trusted Referral, or Buyer View?
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Ask where to source products or services from Goshen members. Public visitors can view
            questions and contact the <strong>Goshen Market Office</strong> for referrals, while{' '}
            <strong>Registered Members</strong> answer outright.
          </p>
        </div>
        <button
          onClick={onOpenRequestsHub}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#13315c] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#1b4378]"
        >
          Open Requests &amp; Referrals Hub
          <ArrowRight className="h-4 w-4 text-[#f4d08a]" />
        </button>
      </section>

      {/* Quick Post Offer / Buying Request (RFQ) Drawer */}
      {showRfqForm && (
        <form
          onSubmit={handleQuickPost}
          className="rounded-2xl border-2 border-[#c8963e]/50 bg-white p-6 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#13315c]">
                Post a Buying Request (RFQ) or Quick Listing
              </h3>
              <p className="text-xs text-slate-500">
                Need bulk produce, a solar engineer, or a courier? Post an RFQ so consecrated
                suppliers quote you directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRfqForm(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">Type</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as ListingKind)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="NEED">Buying Request (RFQ / Need)</option>
                <option value="OFFER">Sell Product / Service</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Product or Service
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ListingCategory)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="PRODUCT">Physical Product</option>
                <option value="SERVICE">Skilled Service</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Goshen Pillar
              </label>
              <select
                value={pillarId}
                onChange={(e) => setPillarId(Number(e.target.value) as PillarId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {EIGHT_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pillar {p.id}: {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Mountain
              </label>
              <select
                value={mountain}
                onChange={(e) => setMountain(e.target.value as MountainId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {MOUNTAINS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-slate-500">Title</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Need 500 kg Non-GMO Millet or Offer: Certified Plumbing & Solar"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Merchant / Family / House
              </label>
              <input
                required
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                placeholder="e.g., Gilead Farmstead"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Local House
              </label>
              <input
                value={houseName}
                onChange={(e) => setHouseName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Unit Price / Budget ($)
              </label>
              <input
                type="number"
                min={1}
                value={unitPriceUsd}
                onChange={(e) => setUnitPriceUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Bulk Price 5+ ($)
              </label>
              <input
                type="number"
                min={0}
                value={bulkPriceUsd}
                onChange={(e) => setBulkPriceUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Storehouse %
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={storehouseAllocationPct}
                onChange={(e) => setStorehouseAllocationPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">Region</label>
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g., East Valley"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Quality specifications, barter options, delivery schedule..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRfqForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#13315c] px-5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
            >
              Publish to Goshen Market
            </button>
          </div>
        </form>
      )}

      {/* CATALOG CONTROLS & SORT BAR */}
      <div
        id="catalog-grid"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: `All Marketplace (${offers.length})` },
            {
              id: 'PRODUCT',
              label: `Products (${offers.filter((o) => o.category === 'PRODUCT').length})`,
            },
            {
              id: 'SERVICE',
              label: `Skilled Services (${offers.filter((o) => o.category === 'SERVICE').length})`,
            },
            { id: 'NEED', label: `Buying Requests / RFQs (${needs.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCategoryTab(tab.id as typeof categoryTab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                categoryTab === tab.id
                  ? 'bg-[#13315c] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={mountainFilter}
            onChange={(e) => setMountainFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All 7 Mountains</option>
            {MOUNTAINS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="FEATURED">Sort: Featured Deals</option>
            <option value="RATING">Sort: Highest Rated</option>
            <option value="POPULAR">Sort: Most Fulfilled</option>
            <option value="PRICE_LOW">Sort: Price Low → High</option>
          </select>

          {pillarFilter !== 0 && (
            <button
              onClick={() => onSetPillarFilter(0)}
              className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200"
            >
              Clear Pillar {pillarFilter} ×
            </button>
          )}
        </div>
      </div>

      {/* PRODUCTS & SERVICES GRID (Amazon / Jumia / Alibaba Card Layout) */}
      {categoryTab !== 'NEED' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-extrabold text-[#13315c]">
              {pillarFilter === 0
                ? 'Featured Consecrated Products & Services'
                : `Pillar ${pillarFilter}: ${getPillarById(pillarFilter as PillarId).name}`}
            </h3>
            <span className="text-xs font-semibold text-slate-500">
              {filteredOffers.length} verified listing{filteredOffers.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredOffers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No products or services match your current filter. Try clearing the search or Pillar
              filter.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredOffers.map((item) => {
                const pillar = getPillarById(item.pillarId);
                const discountPct =
                  item.originalPriceUsd && item.originalPriceUsd > item.unitPriceUsd
                    ? Math.round(
                        ((item.originalPriceUsd - item.unitPriceUsd) / item.originalPriceUsd) * 100,
                      )
                    : 0;

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#c8963e] hover:shadow-md"
                  >
                    {/* Studio Image Header */}
                    <div
                      className="relative cursor-pointer overflow-hidden bg-slate-100"
                      onClick={() => setSelectedListing(item)}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-[#13315c]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          {item.category}
                        </span>
                        {discountPct > 0 && (
                          <span className="rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                            -{discountPct}% DEAL
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#13315c] shadow-xs">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          Legal + Kingdom Verified
                        </span>
                        <span className="rounded-full bg-[#c8963e] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                          Pillar {pillar.id}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#8a5d14]">{item.merchantName}</span>
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            {item.rating.toFixed(1)}
                            <span className="font-normal text-slate-400">({item.reviewCount})</span>
                          </span>
                        </div>

                        <h4
                          onClick={() => setSelectedListing(item)}
                          className="mt-1.5 cursor-pointer text-base font-extrabold leading-snug text-[#13315c] transition group-hover:text-[#c8963e]"
                        >
                          {item.title}
                        </h4>

                        {/* Pricing & Wholesale Tier */}
                        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                          <span className="text-xl font-extrabold text-[#13315c]">
                            {formatMoney(item.unitPriceUsd, currency)}
                          </span>
                          {item.originalPriceUsd && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatMoney(item.originalPriceUsd, currency)}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500">/ {item.unitLabel}</span>
                        </div>

                        {item.bulkPriceUsd && item.bulkMinQty && (
                          <div className="mt-2 rounded-xl border border-emerald-200/80 bg-[#f8f6f1] p-2.5">
                            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                              <span>
                                House Bulk ({item.bulkMinQty}+):{' '}
                                {formatMoney(item.bulkPriceUsd, currency)}/ea
                              </span>
                              <button
                                type="button"
                                onClick={() => onJoinGroupBuy(item.id)}
                                className="rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-800"
                              >
                                + Join Bulk
                              </button>
                            </div>
                            {typeof item.groupBuyJoined === 'number' && (
                              <div className="mt-1.5">
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-200">
                                  <div
                                    className="h-full rounded-full bg-emerald-600 transition-all"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        Math.round((item.groupBuyJoined / item.bulkMinQty) * 100),
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <div className="mt-1 text-[10px] font-semibold text-slate-600">
                                  {item.groupBuyJoined >= item.bulkMinQty
                                    ? `Bulk price unlocked! (${item.groupBuyJoined} families joined)`
                                    : `${item.groupBuyJoined} of ${item.bulkMinQty} families joined — ${
                                        item.bulkMinQty - item.groupBuyJoined
                                      } more to unlock bulk tier`}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Quality Badges */}
                        <div className="mt-3 flex flex-wrap gap-1">
                          {item.badges.slice(0, 2).map((b) => (
                            <span
                              key={b}
                              className="inline-flex items-center gap-1 rounded bg-[#13315c]/8 px-2 py-0.5 text-[10px] font-bold text-[#13315c]"
                            >
                              <CheckCircle2 className="h-2.5 w-2.5 text-[#c8963e]" />
                              {b.replace(/_/g, ' ')}
                            </span>
                          ))}
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            <HandHeart className="h-2.5 w-2.5" />
                            {item.storehouseAllocationPct}% Storehouse
                          </span>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                        <button
                          onClick={() => onAddToCart(item.id, 1)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#13315c] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1b4378]"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add to Basket
                        </button>
                        <button
                          onClick={() => setSelectedListing(item)}
                          title="Inspect Dual Guarantee & Details"
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        {item.certToken && (
                          <button
                            onClick={() => onVerifyToken(item.certToken!)}
                            title="Verify Offline Ed25519 QR Certificate"
                            className="rounded-xl border border-[#c8963e]/40 bg-[#f8f6f1] p-2 text-[#8a5d14] hover:bg-[#f4e6c8]"
                          >
                            <QrCode className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ALIBABA-STYLE COMMUNITY BUYING REQUESTS (RFQs / NEEDS) */}
      {(categoryTab === 'ALL' || categoryTab === 'NEED') && (
        <section className="rounded-3xl border border-[#c8963e]/35 bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                Direct Buying Request (RFQ)
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-[#13315c]">
                Verified Community Needs &amp; Bulk Buying Requests
              </h3>
              <p className="text-xs text-slate-600">
                Families, Local Houses, and Joseph Storehouses post direct needs so consecrated
                Christian providers can respond first.
              </p>
            </div>
            <button
              onClick={() => {
                setKind('NEED');
                setShowRfqForm(true);
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#c8963e] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#b08030]"
            >
              <Plus className="h-4 w-4" />
              Post a Buying Request
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {filteredNeeds.map((need) => (
              <div
                key={need.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f8f6f1] p-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#8a5d14]">{need.houseName}</span>
                    <span className="rounded bg-[#13315c] px-2 py-0.5 text-[10px] font-bold text-white">
                      Pillar {need.pillarId} • {need.region}
                    </span>
                  </div>
                  <h4 className="mt-2 text-base font-extrabold text-[#13315c]">{need.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{need.description}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
                  <span className="text-xs font-extrabold text-emerald-800">
                    {need.priceDisplay}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedListing(need)}
                      className="rounded-lg bg-[#13315c] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
                    >
                      Inspect &amp; Respond
                    </button>
                    <button
                      onClick={() => onOpenConciliation(need)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#13315c]"
                    >
                      <Scale className="h-3.5 w-3.5" />
                      Matt 18
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product / Service Detail Modal */}
      <ProductDetailModal
        listing={selectedListing ?? externalSelectedListing}
        currency={currency}
        onClose={() => {
          setSelectedListing(null);
          onClearExternalListing();
        }}
        onAddToCart={onAddToCart}
        onVerifyToken={onVerifyToken}
        onOpenConciliation={onOpenConciliation}
      />
    </div>
  );
}
