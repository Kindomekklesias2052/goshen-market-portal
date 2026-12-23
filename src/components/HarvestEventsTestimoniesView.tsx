import { useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  ImagePlus,
  MessageSquareHeart,
  Sprout,
  Star,
  Tent,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { compressImageFileToDataUrl } from '../domain/shopMedia';
import type {
  HarvestPreOrderBatch,
  MarketDaySummit,
  VerifiedBuyerTestimony,
} from '../domain/operationsStore';
import type { LocalHouse, MarketplaceListing } from '../storage/localDb';
import { CameraCaptureModal } from './MediaCaptureModal';

type SubSection = 'harvest' | 'events' | 'testimonies';

interface HarvestEventsTestimoniesViewProps {
  harvestBatches: HarvestPreOrderBatch[];
  marketDays: MarketDaySummit[];
  testimonies: VerifiedBuyerTestimony[];
  listings: MarketplaceListing[];
  houses: LocalHouse[];
  currency: CurrencyCode;
  onReserveHarvestUnits: (batchId: string, qty: number) => void;
  onAddHarvestBatch: (input: Omit<HarvestPreOrderBatch, 'id' | 'unitsReserved'>) => void;
  onRsvpMarketDay: (eventId: string, reserveBooth: boolean) => void;
  onAddTestimony: (input: Omit<VerifiedBuyerTestimony, 'id' | 'createdAtIso'>) => void;
}

export function HarvestEventsTestimoniesView({
  harvestBatches,
  marketDays,
  testimonies,
  listings,
  houses,
  currency,
  onReserveHarvestUnits,
  onAddHarvestBatch,
  onRsvpMarketDay,
  onAddTestimony,
}: HarvestEventsTestimoniesViewProps) {
  const [sub, setSub] = useState<SubSection>('harvest');
  const [banner, setBanner] = useState<string | null>(null);

  // New Harvest Forecast form
  const [cropTitle, setCropTitle] = useState('');
  const [farmName, setFarmName] = useState(
    listings[0]?.merchantName ?? 'Goshen Heritage Seed & Mill',
  );
  const [harvestDate, setHarvestDate] = useState('2027-03-20');
  const [unitLabel, setUnitLabel] = useState('25kg Sack');
  const [prePrice, setPrePrice] = useState(34);
  const [retPrice, setRetPrice] = useState(45);
  const [totalUnits, setTotalUnits] = useState(100);

  // New Testimony form + photo
  const [tstAuthor, setTstAuthor] = useState('');
  const [tstHouse, setTstHouse] = useState(houses[0]?.name ?? 'Bethany Valley House');
  const [tstMerchant, setTstMerchant] = useState(listings[0]?.merchantName ?? '');
  const [tstProduct, setTstProduct] = useState('');
  const [tstText, setTstText] = useState('');
  const [tstPhoto, setTstPhoto] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const photoRef = useRef<HTMLInputElement | null>(null);

  const merchants = Array.from(new Set(listings.map((l) => l.merchantName)));

  function handlePostHarvest(e: React.FormEvent) {
    e.preventDefault();
    if (!cropTitle.trim()) return;
    onAddHarvestBatch({
      cropOrProductTitle: cropTitle.trim(),
      farmMerchantName: farmName,
      houseName: houses[0]?.name ?? 'Bethany Valley House',
      region: 'Goshen East Africa',
      expectedHarvestDate: harvestDate,
      unitLabel: unitLabel.trim() || 'Unit',
      preOrderPriceUsd: Math.max(1, prePrice),
      retailPriceUsd: Math.max(prePrice, retPrice),
      totalUnitsAvailable: Math.max(5, totalUnits),
      consecrationNote: 'Consecrated non-GMO seed bank, zero synthetic chemicals.',
    });
    setBanner(`Published upcoming harvest "${cropTitle.trim()}" for Local House pre-orders!`);
    setCropTitle('');
  }

  async function handleTestimonyFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await compressImageFileToDataUrl(file, 820, 0.8);
    setTstPhoto(url);
    e.target.value = '';
  }

  function handlePostTestimony(e: React.FormEvent) {
    e.preventDefault();
    if (!tstAuthor.trim() || !tstText.trim()) return;
    onAddTestimony({
      authorName: tstAuthor.trim(),
      houseName: tstHouse,
      merchantName: tstMerchant || merchants[0] || 'Goshen Market',
      productTitle: tstProduct.trim() || 'Verified Consecrated Order',
      rating: 5,
      testimonyText: tstText.trim(),
      photoDataUrl: tstPhoto || undefined,
    });
    setBanner('Published your verified buyer testimony & praise report!');
    setTstAuthor('');
    setTstProduct('');
    setTstText('');
    setTstPhoto('');
  }

  return (
    <div className="space-y-6">
      {/* HERO */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
          <Sprout className="h-3.5 w-3.5" />
          Harvest Calendar, Regional Market Days &amp; Praise Testimonies
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
          Pre-Order Upcoming Harvests, Gather at Market Days &amp;{' '}
          <span className="text-[#f4d08a]">Share Verified Testimonies</span>
        </h2>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            {
              id: 'harvest' as const,
              label: `1. Harvest Pre-Order Calendar (${harvestBatches.length})`,
              icon: Sprout,
            },
            {
              id: 'events' as const,
              label: `2. Goshen Market Days & Summits (${marketDays.length})`,
              icon: Tent,
            },
            {
              id: 'testimonies' as const,
              label: `3. Verified Buyer Testimonies (${testimonies.length})`,
              icon: MessageSquareHeart,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = sub === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSub(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? 'bg-[#c8963e] text-white shadow-xs'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {banner && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {banner}
          </span>
          <button onClick={() => setBanner(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* 1. SEASONAL HARVEST PRE-ORDER CALENDAR */}
      {sub === 'harvest' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {harvestBatches.map((hb) => {
              const pct = Math.min(
                100,
                Math.round((hb.unitsReserved / hb.totalUnitsAvailable) * 100),
              );
              const remaining = Math.max(0, hb.totalUnitsAvailable - hb.unitsReserved);
              return (
                <div
                  key={hb.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-900">
                      <Calendar className="h-3.5 w-3.5" />
                      Expected Harvest: {hb.expectedHarvestDate}
                    </span>
                    <span className="font-bold text-[#8a5d14]">{hb.region}</span>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-[#13315c]">
                    {hb.cropOrProductTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Producer: <strong>{hb.farmMerchantName}</strong> ({hb.houseName})
                  </p>
                  <p className="mt-1 text-xs italic text-slate-600">{hb.consecrationNote}</p>

                  <div className="mt-3 flex flex-wrap items-baseline gap-3">
                    <span className="text-lg font-extrabold text-emerald-800">
                      {formatMoney(hb.preOrderPriceUsd, currency)}
                    </span>
                    <span className="text-xs text-slate-500">/ {hb.unitLabel} Pre-Order</span>
                    <span className="text-xs text-slate-400 line-through">
                      {formatMoney(hb.retailPriceUsd, currency)} retail
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-bold text-slate-600">
                      <span>
                        Reserved: {hb.unitsReserved} / {hb.totalUnitsAvailable} ({pct}%)
                      </span>
                      <span>{remaining} Shares Left</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full bg-emerald-600" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={remaining === 0}
                      onClick={() => {
                        onReserveHarvestUnits(hb.id, 1);
                        setBanner(`Reserved 1 ${hb.unitLabel} share of "${hb.cropOrProductTitle}"!`);
                      }}
                      className="rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1b4378] disabled:opacity-40"
                    >
                      Reserve 1 Family Share
                    </button>
                    <button
                      type="button"
                      disabled={remaining < 5}
                      onClick={() => {
                        onReserveHarvestUnits(hb.id, 5);
                        setBanner(
                          `Reserved 5-Family Local House Pool of "${hb.cropOrProductTitle}"!`,
                        );
                      }}
                      className="rounded-xl bg-[#c8963e] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#b08030] disabled:opacity-40"
                    >
                      Reserve 5-Family House Pool
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handlePostHarvest}
            className="space-y-3.5 rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-5 lg:col-span-5"
          >
            <h3 className="text-base font-extrabold text-[#13315c]">
              Post Upcoming Consecrated Harvest (Farmers &amp; Producers)
            </h3>
            <input
              required
              value={cropTitle}
              onChange={(e) => setCropTitle(e.target.value)}
              placeholder="Crop / Batch Title (e.g., Organic Macadamia & Sesame Harvest)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <select
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {merchants.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="Unit (e.g. 25kg Sack)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={prePrice}
                onChange={(e) => setPrePrice(Number(e.target.value))}
                placeholder="Pre-Order $"
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min={1}
                value={retPrice}
                onChange={(e) => setRetPrice(Number(e.target.value))}
                placeholder="Retail $"
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min={5}
                value={totalUnits}
                onChange={(e) => setTotalUnits(Number(e.target.value))}
                placeholder="Qty"
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#c8963e] py-2.5 text-xs font-extrabold text-white"
            >
              Publish Harvest Pre-Order Batch
            </button>
          </form>
        </div>
      )}

      {/* 2. REGIONAL MARKET DAYS & 7-MOUNTAIN SUMMITS */}
      {sub === 'events' && (
        <div className="grid gap-4 md:grid-cols-2">
          {marketDays.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#8a5d14]">
                  {ev.dateDisplay}
                </span>
                <h3 className="mt-2 text-lg font-extrabold text-[#13315c]">{ev.title}</h3>
                <p className="mt-1 text-xs font-semibold text-slate-700">{ev.chapterRegion}</p>
                <p className="mt-0.5 text-xs text-slate-600">{ev.venueOrMode}</p>
                <p className="mt-2 text-xs text-[#8a5d14]">
                  Focus Mountains: <strong>{ev.focusMountains}</strong>
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs">
                <span className="font-bold text-slate-600">
                  {ev.rsvpCount} Attending • {ev.boothsRemaining} Merchant Booths Left
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onRsvpMarketDay(ev.id, false);
                      setBanner(`Confirmed your attendance RSVP for "${ev.title}"!`);
                    }}
                    className="rounded-xl bg-[#13315c] px-3 py-1.5 font-bold text-white"
                  >
                    RSVP Attendance
                  </button>
                  <button
                    type="button"
                    disabled={ev.boothsRemaining <= 0}
                    onClick={() => {
                      onRsvpMarketDay(ev.id, true);
                      setBanner(`Reserved a Consecrated Merchant Booth at "${ev.title}"!`);
                    }}
                    className="rounded-xl bg-[#c8963e] px-3 py-1.5 font-bold text-white disabled:opacity-40"
                  >
                    Book Shop Booth
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. VERIFIED BUYER PHOTO REVIEWS & PRAISE TESTIMONIES */}
      {sub === 'testimonies' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {testimonies.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-extrabold text-[#13315c]">{t.authorName}</span>
                    <span className="ml-2 text-xs text-slate-500">({t.houseName})</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                    ))}
                  </div>
                </div>
                <div className="mt-1 text-xs font-bold text-[#8a5d14]">
                  {t.productTitle} • {t.merchantName}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  &ldquo;{t.testimonyText}&rdquo;
                </p>
                {t.photoDataUrl && (
                  <img
                    src={t.photoDataUrl}
                    alt="Verified delivery"
                    className="mt-3 max-h-48 rounded-xl border border-slate-200 object-cover"
                  />
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handlePostTestimony}
            className="space-y-3.5 rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-5 lg:col-span-5"
          >
            <h3 className="text-base font-extrabold text-[#13315c]">
              Share Verified Buyer Testimony &amp; Delivery Photo
            </h3>
            <input
              required
              value={tstAuthor}
              onChange={(e) => setTstAuthor(e.target.value)}
              placeholder="Your Name"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <select
              value={tstHouse}
              onChange={(e) => setTstHouse(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {houses.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
            <select
              value={tstMerchant}
              onChange={(e) => setTstMerchant(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {merchants.map((m) => (
                <option key={m} value={m}>
                  Shop: {m}
                </option>
              ))}
            </select>
            <input
              value={tstProduct}
              onChange={(e) => setTstProduct(e.target.value)}
              placeholder="Product or Service Received"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={3}
              value={tstText}
              onChange={(e) => setTstText(e.target.value)}
              placeholder="Share quality, honest weights, or family blessing testimony..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            />

            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              onChange={handleTestimonyFile}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => photoRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#13315c]"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#c8963e]" />
                Attach Photo
              </button>
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#13315c] px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <Camera className="h-3.5 w-3.5 text-[#f4d08a]" />
                Take Photo
              </button>
              {tstPhoto && (
                <img
                  src={tstPhoto}
                  alt="Preview"
                  className="h-10 w-10 rounded-lg border border-emerald-300 object-cover"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#c8963e] py-2.5 text-xs font-extrabold text-white"
            >
              Publish Verified Testimony
            </button>
          </form>
        </div>
      )}

      <CameraCaptureModal
        open={cameraOpen}
        title="Snap Delivery or Harvest Testimony Photo"
        subtitle="Captured locally with zero tracking."
        onClose={() => setCameraOpen(false)}
        onCaptureDataUrl={(url) => setTstPhoto(url)}
      />
    </div>
  );
}
