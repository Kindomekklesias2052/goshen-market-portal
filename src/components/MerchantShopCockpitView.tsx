import { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  CheckCircle2,
  HandHeart,
  ImagePlus,
  PackagePlus,
  QrCode,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import { EIGHT_PILLARS, getPillarById, type PillarId } from '../domain/pillars';
import { compressImageFileToDataUrl, getShopMedia, saveShopMedia } from '../domain/shopMedia';
import type { BarterProposal, BarterProposalStatus } from '../domain/operationsStore';
import type { CovenantOrder, ListingCategory, MarketplaceListing } from '../storage/localDb';
import { CameraCaptureModal } from './MediaCaptureModal';

interface MerchantShopCockpitViewProps {
  listings: MarketplaceListing[];
  orders: CovenantOrder[];
  barterProposals: BarterProposal[];
  currency: CurrencyCode;
  onAddListing: (input: Omit<MarketplaceListing, 'id' | 'createdAt'>) => void;
  onUpdateListingPrice: (
    listingId: string,
    unitPriceUsd: number,
    bulkPriceUsd?: number,
    bulkMinQty?: number,
  ) => void;
  onUpdateBarterStatus: (proposalId: string, nextStatus: BarterProposalStatus) => void;
  onOpenSellerGate: () => void;
  onVerifyQrToken: (token: string) => void;
}

export function MerchantShopCockpitView({
  listings,
  orders,
  barterProposals,
  currency,
  onAddListing,
  onUpdateListingPrice,
  onUpdateBarterStatus,
  onOpenSellerGate,
  onVerifyQrToken,
}: MerchantShopCockpitViewProps) {
  const merchantNames = Array.from(
    new Set(listings.filter((l) => l.kind === 'OFFER').map((l) => l.merchantName)),
  );
  const [selectedMerchant, setSelectedMerchant] = useState<string>(merchantNames[0] ?? '');

  // New Product / Service quick publisher inside active shop
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ListingCategory>('PRODUCT');
  const [newPriceUsd, setNewPriceUsd] = useState(40);
  const [newBulkPriceUsd, setNewBulkPriceUsd] = useState(34);
  const [newBulkMinQty, setNewBulkMinQty] = useState(5);
  const [newUnitLabel, setNewUnitLabel] = useState('Unit');
  const [newBarterTags, setNewBarterTags] = useState('Organic Grain, Solar Labor, Courier Credits');
  const [newDesc, setNewDesc] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Inline price editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUnit, setEditUnit] = useState<number>(0);
  const [editBulk, setEditBulk] = useState<number>(0);

  const shopListings = listings.filter((l) => l.merchantName === selectedMerchant);
  const primaryShopItem = shopListings[0];
  const shopMedia = selectedMerchant ? getShopMedia(selectedMerchant) : null;

  const shopOrderLines = orders.flatMap((ord) =>
    ord.items
      .filter((it) => it.merchantName === selectedMerchant)
      .map((it) => ({ orderId: ord.id, createdAt: ord.createdAt, ...it })),
  );
  const shopGrossUsd = shopOrderLines.reduce((s, x) => s + x.qty * x.unitPrice, 0);
  const storehousePct = primaryShopItem?.storehouseAllocationPct ?? 10;
  const shopStorehouseUsd = (shopGrossUsd * storehousePct) / 100;
  const shopBarters = barterProposals.filter((b) => b.targetMerchantName === selectedMerchant);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFileToDataUrl(file, 880, 0.82);
    setNewPhotoUrl(dataUrl);
    e.target.value = '';
  }

  function handleAddShopOffering(e: React.FormEvent) {
    e.preventDefault();
    if (!primaryShopItem || !newTitle.trim()) return;
    const pillar = getPillarById(primaryShopItem.pillarId as PillarId);
    const chosenImage = newPhotoUrl || primaryShopItem.imageUrl;

    if (newPhotoUrl) {
      const existing = getShopMedia(selectedMerchant);
      saveShopMedia({
        merchantName: selectedMerchant,
        photos: [newPhotoUrl, ...(existing?.photos ?? [])].slice(0, 6),
        documents: existing?.documents ?? [],
        updatedAtIso: new Date().toISOString(),
      });
    }

    onAddListing({
      kind: 'OFFER',
      category: newCategory,
      title: newTitle.trim(),
      merchantName: primaryShopItem.merchantName,
      ownerName: primaryShopItem.ownerName,
      houseName: primaryShopItem.houseName,
      region: primaryShopItem.region,
      pillarId: primaryShopItem.pillarId,
      mountain: primaryShopItem.mountain,
      badges: primaryShopItem.badges.length
        ? primaryShopItem.badges
        : ['HOUSE_VOUCHED', pillar.badgeCode],
      imageUrl: chosenImage,
      unitPriceUsd: Math.max(1, newPriceUsd),
      bulkPriceUsd: Math.max(1, newBulkPriceUsd),
      bulkMinQty: Math.max(2, newBulkMinQty),
      groupBuyJoined: 1,
      barterWishlist: newBarterTags
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      priceDisplay: `$${newPriceUsd} / ${newUnitLabel}`,
      unitLabel: newUnitLabel.trim() || 'Unit',
      rating: 5.0,
      reviewCount: 1,
      ordersFulfilled: 0,
      consecratedDate: new Date().toISOString().slice(0, 10),
      legalStandards: primaryShopItem.legalStandards,
      kingdomStandards: primaryShopItem.kingdomStandards,
      settlementModes: primaryShopItem.settlementModes,
      storehouseAllocationPct: primaryShopItem.storehouseAllocationPct,
      courierRoute: primaryShopItem.courierRoute,
      description:
        newDesc.trim() ||
        `Consecrated ${newTitle.trim()} offered by ${primaryShopItem.merchantName} under Dual Legal & Kingdom Quality Guarantee.`,
      certToken: primaryShopItem.certToken,
      featured: false,
    });

    setNotice(`Published "${newTitle.trim()}" directly into ${selectedMerchant}!`);
    setNewTitle('');
    setNewDesc('');
    setNewPhotoUrl('');
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Store className="h-3.5 w-3.5" />
              Merchant &ldquo;My Shop &amp; Inventory&rdquo; Cockpit
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Manage Offerings, Prices, Barter Proposals &amp;{' '}
              <span className="text-[#f4d08a]">Fulfilled Orders</span>
            </h2>
            <p className="max-w-2xl text-xs text-slate-200 sm:text-sm">
              Add new consecrated products or services with live camera photos, adjust House Bulk
              cooperative pricing, and accept direct commodity barter offers.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl bg-white/10 p-3.5 text-xs ring-1 ring-white/15">
            <label className="block font-bold text-[#f4d08a]">Active Shop Cockpit:</label>
            <select
              value={selectedMerchant}
              onChange={(e) => setSelectedMerchant(e.target.value)}
              className="w-full min-w-[220px] rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-[#13315c]"
            >
              {merchantNames.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onOpenSellerGate}
              className="w-full rounded-lg bg-[#c8963e] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#b08030]"
            >
              + Consecrate Another New Shop
            </button>
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {notice}
          </span>
          <button onClick={() => setNotice(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* SHOP KPIS */}
      {primaryShopItem && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">
              Active Shop Offerings
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#13315c]">{shopListings.length}</div>
            <div className="text-[11px] text-slate-500">
              Steward: {primaryShopItem.ownerName} •{' '}
              {EIGHT_PILLARS.find((p) => p.id === primaryShopItem.pillarId)?.name}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-extrabold uppercase text-slate-500">
              Covenant Orders Revenue
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#13315c]">
              {formatMoney(shopGrossUsd, currency)}
            </div>
            <div className="text-[11px] text-slate-500">
              {shopOrderLines.length} recent portal order line(s)
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-4">
            <div className="flex items-center gap-1 text-[11px] font-extrabold uppercase text-emerald-800">
              <HandHeart className="h-3.5 w-3.5" />
              Storehouse Firstfruits ({storehousePct}%)
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-800">
              {formatMoney(shopStorehouseUsd, currency, true)}
            </div>
            <div className="text-[11px] text-slate-500">
              Sealed Docs: {shopMedia?.documents.length ?? 0}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-white p-4">
            <div className="text-[11px] font-extrabold uppercase text-[#8a5d14]">
              Incoming Barter Offers
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#8a5d14]">{shopBarters.length}</div>
            <div className="text-[11px] text-slate-500">
              {shopBarters.filter((b) => b.status === 'PENDING').length} awaiting response
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ADD NEW PRODUCT / SERVICE TO THIS SHOP */}
        <form
          onSubmit={handleAddShopOffering}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-base font-extrabold text-[#13315c]">
            <PackagePlus className="h-5 w-5 text-[#c8963e]" />
            Add Product or Service to {selectedMerchant}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500">
              Offering Title
            </label>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Cold-Pressed Sesame & Moringa Oil (2L)"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">Type</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ListingCategory)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-xs"
              >
                <option value="PRODUCT">Product</option>
                <option value="SERVICE">Service</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Unit ($)
              </label>
              <input
                type="number"
                min={1}
                value={newPriceUsd}
                onChange={(e) => setNewPriceUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Unit Label
              </label>
              <input
                value={newUnitLabel}
                onChange={(e) => setNewUnitLabel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                House Bulk Price ($)
              </label>
              <input
                type="number"
                min={1}
                value={newBulkPriceUsd}
                onChange={(e) => setNewBulkPriceUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Bulk Min Qty
              </label>
              <input
                type="number"
                min={2}
                value={newBulkMinQty}
                onChange={(e) => setNewBulkMinQty(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Accepted Direct Barter Items (Comma-Separated)
            </label>
            <input
              value={newBarterTags}
              onChange={(e) => setNewBarterTags(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Description &amp; Purity Notes
            </label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Harvest batch details, warranty, or service deliverables..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          {/* Photo Capture / Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="text-xs font-bold text-[#13315c]">Product / Batch Photo</div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#13315c] hover:bg-slate-100"
              >
                <ImagePlus className="h-3.5 w-3.5 text-[#c8963e]" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => setCameraOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#13315c] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
              >
                <Camera className="h-3.5 w-3.5 text-[#f4d08a]" />
                Take Photo
              </button>
              {newPhotoUrl && (
                <img
                  src={newPhotoUrl}
                  alt="New offering preview"
                  className="h-10 w-10 rounded-lg border border-emerald-300 object-cover"
                />
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#c8963e] py-2.5 text-xs font-extrabold text-white shadow-xs hover:bg-[#b08030]"
          >
            Publish Offering to {selectedMerchant}
          </button>
        </form>

        {/* RIGHT: INVENTORY LIST + INCOMING BARTER & ORDERS */}
        <div className="space-y-5 lg:col-span-7">
          {/* Active Shop Inventory */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-[#13315c]">
              Active Catalog &amp; Quick Price / Bulk Editor ({shopListings.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {shopListings.map((item) => {
                const isEditing = editingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-12 w-12 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <div className="truncate font-extrabold text-[#13315c]">{item.title}</div>
                        <div className="text-[11px] text-slate-600">
                          Unit: <strong>{formatMoney(item.unitPriceUsd, currency)}</strong>
                          {item.bulkPriceUsd
                            ? ` • House Bulk (${item.bulkMinQty}+): ${formatMoney(item.bulkPriceUsd, currency)}`
                            : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.certToken && (
                        <button
                          type="button"
                          onClick={() => onVerifyQrToken(item.certToken!)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#13315c]"
                        >
                          <QrCode className="h-3 w-3 text-[#c8963e]" />
                          QR Seal
                        </button>
                      )}
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditUnit(item.unitPriceUsd);
                            setEditBulk(item.bulkPriceUsd ?? Math.round(item.unitPriceUsd * 0.85));
                          }}
                          className="rounded-lg bg-[#13315c] px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Edit Price
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={editUnit}
                            onChange={(e) => setEditUnit(Number(e.target.value))}
                            className="w-16 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
                            title="Unit USD"
                          />
                          <input
                            type="number"
                            min={1}
                            value={editBulk}
                            onChange={(e) => setEditBulk(Number(e.target.value))}
                            className="w-16 rounded border border-slate-300 bg-white px-1.5 py-1 text-xs"
                            title="Bulk USD"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateListingPrice(
                                item.id,
                                Math.max(1, editUnit),
                                Math.max(1, editBulk),
                                item.bulkMinQty ?? 5,
                              );
                              setEditingId(null);
                              setNotice(`Updated pricing for "${item.title}".`);
                            }}
                            className="rounded bg-emerald-700 px-2 py-1 text-[11px] font-bold text-white"
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Incoming Barter Offers */}
          <div className="rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#13315c]">
              <ArrowLeftRight className="h-4 w-4 text-[#c8963e]" />
              Incoming Commodity &amp; Skill Barter Proposals ({shopBarters.length})
            </div>
            {shopBarters.length === 0 ? (
              <p className="mt-2 text-xs text-slate-600">
                No direct barter offers yet for {selectedMerchant}. Buyers can send barter matches
                from the Member &amp; Barter Dashboard.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {shopBarters.map((bp) => (
                  <div
                    key={bp.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                  >
                    <div>
                      <div className="font-extrabold text-[#13315c]">
                        {bp.proposerName} ({bp.proposerHouse}) → {bp.targetListingTitle}
                      </div>
                      <div className="mt-0.5 text-slate-700">
                        Offering: <strong>{bp.offeredItemOrSkill}</strong> (
                        {bp.offeredQuantityAndValue})
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          bp.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-900'
                            : bp.status === 'ACCEPTED'
                              ? 'bg-sky-100 text-sky-900'
                              : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {bp.status}
                      </span>
                      {bp.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => onUpdateBarterStatus(bp.id, 'ACCEPTED')}
                          className="rounded-lg bg-[#13315c] px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Accept Barter
                        </button>
                      )}
                      {bp.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => onUpdateBarterStatus(bp.id, 'COMPLETED')}
                          className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Mark Settled
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Incoming Shop Orders */}
          {shopOrderLines.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#13315c]">
                <ShoppingBag className="h-4 w-4 text-[#c8963e]" />
                Fulfilled &amp; Queued Covenant Orders ({shopOrderLines.length})
              </div>
              <div className="mt-2.5 space-y-2">
                {shopOrderLines.slice(0, 6).map((line, i) => (
                  <div
                    key={`${line.orderId}-${i}`}
                    className="flex justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <span>
                      <strong className="font-mono">{line.orderId}</strong> — {line.qty}×{' '}
                      {line.title}
                    </span>
                    <span className="font-extrabold text-[#13315c]">
                      {formatMoney(line.qty * line.unitPrice, currency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <CameraCaptureModal
        open={cameraOpen}
        title="Snap Product or Service Photo"
        subtitle="Compressed locally on your device for instant offline catalog speed."
        onClose={() => setCameraOpen(false)}
        onCaptureDataUrl={(url) => setNewPhotoUrl(url)}
      />
    </div>
  );
}
