import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  FileCheck2,
  HandHeart,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { getPillarById } from '../domain/pillars';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { getShopMedia } from '../domain/shopMedia';
import type { MarketplaceListing } from '../storage/localDb';

interface ProductDetailModalProps {
  listing: MarketplaceListing | null;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (listingId: string, quantity: number) => void;
  onVerifyToken: (token: string) => void;
  onOpenConciliation: (listing: MarketplaceListing) => void;
}

export function ProductDetailModal({
  listing,
  currency,
  onClose,
  onAddToCart,
  onVerifyToken,
  onOpenConciliation,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);

  if (!listing) return null;

  const shopMedia = getShopMedia(listing.merchantName);
  const galleryPhotos =
    shopMedia && shopMedia.photos.length > 0 ? shopMedia.photos : [listing.imageUrl];
  const displayImageUrl = galleryPhotos[selectedPhotoIdx] ?? listing.imageUrl;

  const pillar = getPillarById(listing.pillarId);
  const qualifiesBulk = Boolean(listing.bulkPriceUsd && listing.bulkMinQty && qty >= listing.bulkMinQty);
  const activeUnitPrice = qualifiesBulk && listing.bulkPriceUsd ? listing.bulkPriceUsd : listing.unitPriceUsd;
  const lineTotal = activeUnitPrice * qty;
  const storehouseAmt = (lineTotal * listing.storehouseAllocationPct) / 100;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f3b]/70 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-slate-700 shadow-sm transition hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-12">
          {/* Left: Studio Image & Seller Trust Card */}
          <div className="space-y-4 md:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img
                src={displayImageUrl}
                alt={listing.title}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[#13315c]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                  {listing.category === 'PRODUCT' ? 'PRODUCT' : 'SERVICE'}
                </span>
                <span className="rounded-full bg-[#c8963e] px-2.5 py-1 text-[11px] font-bold text-white">
                  Consecrated Seller
                </span>
              </div>
            </div>

            {galleryPhotos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {galleryPhotos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPhotoIdx(idx)}
                    className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                      selectedPhotoIdx === idx ? 'border-[#c8963e]' : 'border-slate-200'
                    }`}
                  >
                    <img src={src} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {shopMedia && shopMedia.documents.length > 0 && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-extrabold text-emerald-900">
                  <FileCheck2 className="h-4 w-4 text-emerald-700" />
                  Verified Licenses, Permits &amp; Certificates ({shopMedia.documents.length})
                </div>
                <div className="mt-2 space-y-1.5">
                  {shopMedia.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-emerald-200/80"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-[#13315c]">{doc.title}</div>
                        <div className="truncate font-mono text-[10px] text-slate-500">
                          {doc.issuerOrNumber} • SHA-256: {doc.sha256Digest.slice(0, 12)}…
                        </div>
                      </div>
                      {doc.previewDataUrl && (
                        <img
                          src={doc.previewDataUrl}
                          alt={doc.title}
                          className="h-9 w-9 shrink-0 rounded border border-slate-200 object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Seller & Spiritual Legislation Card */}
            <div className="rounded-xl border border-[#c8963e]/35 bg-[#f8f6f1] p-4 text-xs">
              <div className="flex items-center gap-2 font-bold text-[#13315c]">
                <Award className="h-4 w-4 text-[#c8963e]" />
                <span>{listing.merchantName}</span>
              </div>
              <p className="mt-0.5 font-semibold text-slate-700">
                Owner / Steward: {listing.ownerName}
              </p>
              <p className="mt-1 text-slate-600">
                Vouched by <span className="font-semibold text-[#8a5d14]">{listing.houseName}</span>{' '}
                • {listing.mountain} Mountain
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Spiritual Legislation, Decrees &amp; Declarations sealed on{' '}
                <span className="font-semibold text-slate-700">{listing.consecratedDate}</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {listing.certToken && (
                  <button
                    onClick={() => {
                      onClose();
                      onVerifyToken(listing.certToken!);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#13315c] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1b4378]"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Verify Offline Ed25519 QR
                  </button>
                )}
                <button
                  onClick={() => {
                    onClose();
                    onOpenConciliation(listing);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Scale className="h-3.5 w-3.5 text-[#c8963e]" />
                  Matt 18 Protection
                </button>
              </div>
            </div>
          </div>

          {/* Right: Details, Dual Guarantee, Bulk Pricing & Add to Cart */}
          <div className="flex flex-col justify-between space-y-4 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md bg-[#13315c]/10 px-2 py-0.5 font-bold text-[#13315c]">
                  Pillar {pillar.id}: {pillar.name}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  {listing.rating.toFixed(1)}
                </span>
                <span className="text-slate-500">
                  ({listing.reviewCount} verified reviews • {listing.ordersFulfilled}+ fulfilled)
                </span>
              </div>

              <h2 className="mt-2 text-xl font-extrabold leading-snug text-[#13315c] sm:text-2xl">
                {listing.title}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">{listing.description}</p>

              {/* Price & Wholesale Tier Box */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl font-extrabold text-[#13315c]">
                    {formatMoney(activeUnitPrice, currency)}
                  </span>
                  <span className="text-xs font-medium text-slate-500">/ {listing.unitLabel}</span>
                  {listing.originalPriceUsd && (
                    <span className="text-sm text-slate-400 line-through">
                      {formatMoney(listing.originalPriceUsd, currency)}
                    </span>
                  )}
                  {qualifiesBulk && (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      House Bulk Price Applied!
                    </span>
                  )}
                </div>

                {listing.bulkPriceUsd && listing.bulkMinQty && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                    <span className="rounded bg-[#f4e6c8] px-2 py-0.5 font-bold text-[#8a5d14]">
                      House Bulk Tier
                    </span>
                    <span>
                      Order <strong>{listing.bulkMinQty}+</strong> units for{' '}
                      <strong className="text-emerald-700">
                        {formatMoney(listing.bulkPriceUsd, currency)}/unit
                      </strong>{' '}
                      (save {formatMoney(listing.unitPriceUsd - listing.bulkPriceUsd, currency)} each)
                    </span>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5 text-[#c8963e]" />
                    {listing.courierRoute ?? 'Sovereign Logistics Available'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {listing.region}
                  </span>
                </div>
              </div>

              {/* Dual Quality Guarantee: Legal + Higher Kingdom Standards */}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#13315c]">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Legal &amp; Civil Quality Guarantee
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                    {listing.legalStandards.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#c8963e]/40 bg-[#f8f6f1] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#8a5d14]">
                    <Award className="h-4 w-4 text-[#c8963e]" />
                    Sons of God Higher Standard
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                    {listing.kingdomStandards.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8963e]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Qty:</span>
                <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2.2rem] text-center text-sm font-bold text-[#13315c]">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-2.5 py-1.5 text-slate-700 hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <HandHeart className="h-3.5 w-3.5" />
                  {formatMoney(storehouseAmt, currency, true)} to Storehouse
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(listing.id, qty);
                  onClose();
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#c8963e] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#b08030] sm:flex-initial"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Basket • {formatMoney(lineTotal, currency)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
