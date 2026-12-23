import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  ImagePlus,
  Lock,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { IssuedGraduationCertificate } from '../domain/academy';
import { getExpectedCheckpointKeysMap, getMinStudySecondsMap } from '../domain/academyI18n';
import { verifyCryptographicShopEligibility } from '../crypto/academyCrypto';
import type { CertifierKeyPair } from '../crypto/trust';
import {
  SHOP_DOC_CATEGORY_LABELS,
  buildDocumentFromCameraDataUrl,
  compressImageFileToDataUrl,
  processDocumentFile,
  saveShopMedia,
  type SellerApplicationDraft,
  type ShopDocCategory,
  type VerifiedShopDocument,
} from '../domain/shopMedia';
import { CameraCaptureModal } from './MediaCaptureModal';
import {
  EIGHT_PILLARS,
  MOUNTAINS,
  SPIRITUAL_LEGISLATION_STEPS,
  buildModelPrayer,
  type MountainId,
  type PillarId,
} from '../domain/pillars';
import type { ListingCategory, SpiritualLegislationRecord } from '../storage/localDb';

interface SpiritualLegislationViewProps {
  records: SpiritualLegislationRecord[];
  onCompleteLegislation: (input: {
    businessName: string;
    founderName: string;
    houseVoucherCode: string;
    pillarId: PillarId;
    mountain: MountainId;
    category: ListingCategory;
    unitPriceUsd: number;
    completedSteps: number[];
    legalGuaranteeSigned: boolean;
    kingdomExcellenceSigned: boolean;
    prayerText: string;
    storehousePledgePct: number;
    publishToMarketplace: boolean;
    offeringTitle?: string;
    description?: string;
    customImageUrl?: string;
    verifiedLegalDocs?: string[];
  }) => void;
  prefillDraft?: SellerApplicationDraft | null;
  onClearPrefill?: () => void;
  certifierKey?: CertifierKeyPair;
  revokedCertIds?: string[];
  onOpenProviderRules?: () => void;
  onOpenTrackBAcademy?: () => void;
}

export function SpiritualLegislationView({
  records,
  onCompleteLegislation,
  prefillDraft,
  onClearPrefill,
  certifierKey,
  revokedCertIds,
  onOpenProviderRules,
  onOpenTrackBAcademy,
}: SpiritualLegislationViewProps) {
  const [businessName, setBusinessName] = useState('');
  const [founderName, setFounderName] = useState('');
  const [offeringTitle, setOfferingTitle] = useState('');
  const [offeringDescription, setOfferingDescription] = useState('');
  const [houseVoucherCode, setHouseVoucherCode] = useState('BETHANY-HOUSE-2026');
  const [pillarId, setPillarId] = useState<PillarId>(4);
  const [mountain, setMountain] = useState<MountainId>('Business & Finance');
  const [category, setCategory] = useState<ListingCategory>('PRODUCT');
  const [unitPriceUsd, setUnitPriceUsd] = useState(65);
  const [completedSteps, setCompletedSteps] = useState<number[]>([1]);
  const [legalGuaranteeSigned, setLegalGuaranteeSigned] = useState(true);
  const [kingdomExcellenceSigned, setKingdomExcellenceSigned] = useState(true);
  const [providerCharterSigned, setProviderCharterSigned] = useState(true);
  const [storehousePledgePct, setStorehousePledgePct] = useState(10);
  const [customPrayer, setCustomPrayer] = useState('');
  const [publishToMarketplace, setPublishToMarketplace] = useState(true);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  // Shop Photos & Licenses / Permits / Certificates state
  const [shopPhotos, setShopPhotos] = useState<string[]>([]);
  const [shopDocs, setShopDocs] = useState<VerifiedShopDocument[]>([]);
  const [docCategory, setDocCategory] = useState<ShopDocCategory>('BUSINESS_LICENSE');
  const [docRefNumber, setDocRefNumber] = useState('');
  const [cameraTarget, setCameraTarget] = useState<'PHOTO' | 'DOCUMENT' | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!prefillDraft) return;
    setBusinessName(prefillDraft.businessName);
    setFounderName(prefillDraft.founderName);
    setOfferingTitle(prefillDraft.offeringTitle ?? '');
    setOfferingDescription(prefillDraft.description ?? '');
    setHouseVoucherCode(prefillDraft.houseVoucherCode);
    setPillarId(prefillDraft.pillarId);
    setMountain(prefillDraft.mountain);
    setCategory(prefillDraft.category);
    setUnitPriceUsd(prefillDraft.unitPriceUsd);
    setStorehousePledgePct(prefillDraft.storehousePledgePct);
    setShopPhotos(prefillDraft.photos);
    setShopDocs(prefillDraft.documents);
    onClearPrefill?.();
  }, [prefillDraft, onClearPrefill]);
  const [trackBCert, setTrackBCert] = useState<IssuedGraduationCertificate | null>(null);
  const [shopEligible, setShopEligible] = useState<boolean>(false);
  const [eligibilityReason, setEligibilityReason] = useState<string>(
    'Verifying encrypted Track B prequalification seal…',
  );
  const [verifiedLessonsCount, setVerifiedLessonsCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    verifyCryptographicShopEligibility({
      certifierKey,
      revokedCertIds,
      minSecondsByModule: getMinStudySecondsMap(),
      expectedCheckpoints: getExpectedCheckpointKeysMap(),
    }).then((res) => {
      if (!active) return;
      setShopEligible(res.eligible);
      setTrackBCert(res.trackBCert);
      setVerifiedLessonsCount(res.verifiedModulesCount);
      setEligibilityReason(res.reason ?? '');
    });
    return () => {
      active = false;
    };
  }, [certifierKey, revokedCertIds]);

  const effectivePrayer = customPrayer.trim() ? customPrayer : buildModelPrayer(businessName);
  const allStepsDone = completedSteps.length === 4;
  const guaranteesDone =
    legalGuaranteeSigned && kingdomExcellenceSigned && providerCharterSigned;

  function toggleStep(step: number) {
    setCompletedSteps((prev) =>
      prev.includes(step) ? prev.filter((s) => s !== step) : [...prev, step].sort(),
    );
  }

  async function handlePhotoFilesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const compressed: string[] = [];
    for (const f of files.slice(0, 4)) {
      const url = await compressImageFileToDataUrl(f, 880, 0.8);
      compressed.push(url);
    }
    setShopPhotos((prev) => [...prev, ...compressed].slice(0, 6));
    e.target.value = '';
  }

  async function handleDocFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const doc = await processDocumentFile({
      file,
      category: docCategory,
      issuerOrNumber: docRefNumber,
    });
    setShopDocs((prev) => [doc, ...prev]);
    setDocRefNumber('');
    e.target.value = '';
  }

  function handleCameraCaptured(jpegDataUrl: string) {
    if (cameraTarget === 'PHOTO') {
      setShopPhotos((prev) => [...prev, jpegDataUrl].slice(0, 6));
    } else if (cameraTarget === 'DOCUMENT') {
      const doc = buildDocumentFromCameraDataUrl({
        dataUrl: jpegDataUrl,
        category: docCategory,
        issuerOrNumber: docRefNumber,
      });
      setShopDocs((prev) => [doc, ...prev]);
      setDocRefNumber('');
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !shopEligible ||
      !businessName.trim() ||
      !founderName.trim() ||
      !allStepsDone ||
      !guaranteesDone
    ) {
      return;
    }
    const cleanBiz = businessName.trim();

    if (shopPhotos.length > 0 || shopDocs.length > 0) {
      saveShopMedia({
        merchantName: cleanBiz,
        photos: shopPhotos,
        documents: shopDocs,
        updatedAtIso: new Date().toISOString(),
      });
    }

    const verifiedLegalDocs = shopDocs.map(
      (d) =>
        `${d.title}${d.issuerOrNumber ? ` (${d.issuerOrNumber})` : ''} — SHA-256: ${d.sha256Digest.slice(0, 12)}`,
    );

    onCompleteLegislation({
      businessName: cleanBiz,
      founderName: founderName.trim(),
      houseVoucherCode: houseVoucherCode.trim(),
      pillarId,
      mountain,
      category,
      unitPriceUsd,
      completedSteps,
      legalGuaranteeSigned,
      kingdomExcellenceSigned,
      prayerText: effectivePrayer,
      storehousePledgePct,
      publishToMarketplace,
      offeringTitle: offeringTitle.trim() || undefined,
      description: offeringDescription.trim() || undefined,
      customImageUrl: shopPhotos[0],
      verifiedLegalDocs: verifiedLegalDocs.length > 0 ? verifiedLegalDocs : undefined,
    });
    setSubmittedNotice(
      `"${cleanBiz}" is now consecrated under Courts of Heaven Spiritual Legislation${
        shopPhotos.length > 0 || shopDocs.length > 0
          ? ` with ${shopPhotos.length} photo(s) and ${shopDocs.length} SHA-256 sealed compliance document(s)`
          : ''
      }, and live on Goshen Market.`,
    );
    setBusinessName('');
    setFounderName('');
    setOfferingTitle('');
    setOfferingDescription('');
    setShopPhotos([]);
    setShopDocs([]);
    setCustomPrayer('');
    setCompletedSteps([1]);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#13315c]/15 bg-gradient-to-r from-[#0b1f3b] to-[#13315c] p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e]/30 px-3 py-1 text-xs font-bold text-[#f4e6c8]">
            <ScrollText className="h-3.5 w-3.5" />
            Become a Consecrated Seller • Heaven&apos;s Paperwork (Hebrews 12:23)
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <Lock className="h-3.5 w-3.5 text-[#e4b862]" />
            Zone 1: Private Device-Only Vault (Never Uploaded)
          </span>
        </div>
        <h2 className="mt-3 text-2xl font-extrabold">
          Spiritual Legislation, Decrees, Declarations &amp; Dual Quality Covenant
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-200">
          Every seller and service provider on Goshen Market enters into co-partnership with Yeshua
          Hamashiach—committing to fulfill both civil/legal standards and higher Sons of God
          excellence to serve believers first, and then all humanity and creation.
        </p>
      </div>

      {shopEligible && trackBCert ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-950">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <div className="font-extrabold">
                AES-256-GCM &amp; Ed25519 Verified Track B Provider: {trackBCert.graduateName} (
                {trackBCert.certId})
              </div>
              <div className="text-emerald-900/80">
                9/9 Encrypted Lessons Sealed • Exam Score: {trackBCert.scorePct}% • Shop Creation
                Unlocked
              </div>
            </div>
          </div>
          {onOpenTrackBAcademy && (
            <button
              type="button"
              onClick={onOpenTrackBAcademy}
              className="rounded-xl bg-emerald-800 px-3 py-1.5 font-bold text-white hover:bg-emerald-900"
            >
              View QR Credential
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-400 bg-[#fbf8f1] p-4 text-xs">
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#c8963e]" />
            <div>
              <div className="font-extrabold text-[#13315c]">
                Mandatory Encrypted Prequalification Gate ({verifiedLessonsCount}/9 Lessons Sealed)
              </div>
              <p className="mt-0.5 text-slate-700">
                Shortcuts are disabled: you can prepare your shop details, photos, and permits
                below, but launching a live storefront requires reading or listening through all 9
                encrypted lessons and earning your signed Track B QR Certificate.{' '}
                {eligibilityReason && <strong className="text-[#8a5d14]">{eligibilityReason}</strong>}
              </p>
            </div>
          </div>
          {onOpenTrackBAcademy && (
            <button
              type="button"
              onClick={onOpenTrackBAcademy}
              className="rounded-xl bg-[#13315c] px-4 py-2.5 font-extrabold text-white shadow-xs hover:bg-[#1b4378]"
            >
              Complete Automated Lessons &amp; Track B Exam →
            </button>
          )}
        </div>
      )}

      {submittedNotice && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">Consecrated Storefront Published</p>
            <p className="mt-0.5">{submittedNotice}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* 1. Storefront & Jurisdiction */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#13315c]">
              1. Seller Identity, Storefront &amp; Jurisdiction (Pillars 1, 5 &amp; 7)
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Business / Service Provider Name
                </label>
                <input
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Goshen Olive Press & Orchard"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Founder / Steward Name
                </label>
                <input
                  required
                  value={founderName}
                  onChange={(e) => setFounderName(e.target.value)}
                  placeholder="e.g., Caleb M."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Local House Voucher Code (Pillar 1 Gate)
                </label>
                <input
                  required
                  value={houseVoucherCode}
                  onChange={(e) => setHouseVoucherCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Offering Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ListingCategory)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="PRODUCT">Product</option>
                    <option value="SERVICE">Service</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Starting Price ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={unitPriceUsd}
                    onChange={(e) => setUnitPriceUsd(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Primary Goshen Pillar
                </label>
                <select
                  value={pillarId}
                  onChange={(e) => setPillarId(Number(e.target.value) as PillarId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {EIGHT_PILLARS.map((p) => (
                    <option key={p.id} value={p.id}>
                      Pillar {p.id}: {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    7-Mountain Tag
                  </label>
                  <select
                    value={mountain}
                    onChange={(e) => setMountain(e.target.value as MountainId)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                  >
                    {MOUNTAINS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Storehouse %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={storehousePledgePct}
                    onChange={(e) => setStorehousePledgePct(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Flagship Product / Service Title &amp; Summary (Optional)
                </label>
                <div className="mt-1 grid gap-2 sm:grid-cols-2">
                  <input
                    value={offeringTitle}
                    onChange={(e) => setOfferingTitle(e.target.value)}
                    placeholder="e.g., Cold-Pressed Extra Virgin Olive Oil (5L)"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                  <input
                    value={offeringDescription}
                    onChange={(e) => setOfferingDescription(e.target.value)}
                    placeholder="Short description, harvest method, or service scope..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 1B. Shop Photos + Licenses, Permits & Certificates (Upload or Live Camera) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#13315c]">
                2. Upload or Take Shop Photos &amp; Compliance Documents (Licenses, Permits, Certificates)
              </h3>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                Local-First • SHA-256 Document Sealing
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {/* Product & Shop Photos */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="text-xs font-extrabold text-[#13315c]">
                  A. Shop &amp; Product Photos ({shopPhotos.length}/6)
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Upload studio/farm images or snap a live photo using your phone or webcam.
                </p>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoFilesSelected}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#13315c]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#13315c] hover:bg-slate-100"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-[#c8963e]" />
                    Upload Photo(s)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraTarget('PHOTO')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#13315c] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
                  >
                    <Camera className="h-3.5 w-3.5 text-[#f4d08a]" />
                    Take Photo
                  </button>
                </div>

                {shopPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {shopPhotos.map((src, idx) => (
                      <div
                        key={idx}
                        className="group relative overflow-hidden rounded-lg border border-slate-200 bg-white"
                      >
                        <img src={src} alt={`Shop ${idx + 1}`} className="h-16 w-full object-cover" />
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 rounded bg-[#13315c]/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            Cover
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setShopPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute right-1 top-1 rounded-full bg-rose-600 p-1 text-white opacity-90 hover:bg-rose-700"
                          aria-label="Remove photo"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Licenses, Permits & Certificates */}
              <div className="rounded-xl border border-[#c8963e]/40 bg-[#fbf8f1] p-3.5">
                <div className="text-xs font-extrabold text-[#13315c]">
                  B. Licenses, Permits &amp; Certificates ({shopDocs.length})
                </div>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Attach PDF/images or photograph paper permits to back your Tier 1 Legal Guarantee.
                </p>

                <div className="mt-2 space-y-2">
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as ShopDocCategory)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {(Object.keys(SHOP_DOC_CATEGORY_LABELS) as ShopDocCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {SHOP_DOC_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <input
                    value={docRefNumber}
                    onChange={(e) => setDocRefNumber(e.target.value)}
                    placeholder="License / Permit / Cert # or Issuer (optional)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>

                <input
                  ref={docInputRef}
                  type="file"
                  accept="image/*,.pdf,application/pdf"
                  onChange={handleDocFileSelected}
                  className="hidden"
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => docInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#13315c]/25 bg-white px-3 py-1.5 text-xs font-bold text-[#13315c] hover:bg-slate-100"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#c8963e]" />
                    Upload PDF / Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setCameraTarget('DOCUMENT')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8963e] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#b08030]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Snap Document Photo
                  </button>
                </div>

                {shopDocs.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {shopDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-700" />
                          <div className="min-w-0">
                            <div className="truncate font-bold text-[#13315c]">{doc.title}</div>
                            <div className="truncate font-mono text-[10px] text-slate-500">
                              {doc.issuerOrNumber} • SHA-256: {doc.sha256Digest.slice(0, 10)}…
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setShopDocs((prev) => prev.filter((d) => d.id !== doc.id))
                          }
                          className="rounded p-1 text-rose-600 hover:bg-rose-50"
                          aria-label="Remove document"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3. Four Steps of Spiritual Legislation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#13315c]">
              3. Complete Spiritual Legislation, Decrees &amp; Declarations
            </h3>
            <div className="mt-4 space-y-3">
              {SPIRITUAL_LEGISLATION_STEPS.map((s) => {
                const checked = completedSteps.includes(s.step);
                return (
                  <label
                    key={s.step}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      checked
                        ? 'border-[#c8963e] bg-[#f8f6f1]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStep(s.step)}
                      className="mt-1 h-4 w-4 accent-[#13315c]"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#13315c]">
                          Step {s.step}: {s.title}
                        </span>
                        <span className="rounded bg-[#13315c]/10 px-2 py-0.5 text-[11px] font-semibold text-[#13315c]">
                          {s.scripture}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.summary}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* 4. Dual Quality Guarantee: Legal + Higher Kingdom Sons of God Standard */}
          <div className="rounded-2xl border border-[#c8963e]/40 bg-white p-5">
            <h3 className="text-base font-bold text-[#13315c]">
              4. Dual Quality Standards Guarantee (Legal + Sons of God Excellence)
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs">
                <input
                  type="checkbox"
                  checked={legalGuaranteeSigned}
                  onChange={(e) => setLegalGuaranteeSigned(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-700"
                />
                <div>
                  <div className="flex items-center gap-1 font-bold text-emerald-900">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" />
                    Legal &amp; Civil Quality Guarantee
                  </div>
                  <p className="mt-1 leading-relaxed text-emerald-900/80">
                    I guarantee full statutory compliance, honest weights &amp; measures, verified
                    safety/licensing, transparent pricing, and honored warranties.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#c8963e]/40 bg-[#f8f6f1] p-3.5 text-xs">
                <input
                  type="checkbox"
                  checked={kingdomExcellenceSigned}
                  onChange={(e) => setKingdomExcellenceSigned(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#13315c]"
                />
                <div>
                  <div className="flex items-center gap-1 font-bold text-[#8a5d14]">
                    <Award className="h-4 w-4 text-[#c8963e]" />
                    Higher Kingdom Standard (Sons of God)
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    I commit to serve fellow believers first and all humanity &amp; creation with
                    unmatched integrity—free from deceit, pharmakeia, exploitation, and debt.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right column: Model Prayer & Commit */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#c8963e]/40 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-[#13315c]">
              <BookOpen className="h-4 w-4 text-[#c8963e]" />
              <h3 className="text-base font-bold">Model Prayer &amp; Decree</h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Your business name is inserted automatically. Personalize and enact before sealing.
            </p>
            <textarea
              rows={11}
              value={effectivePrayer}
              onChange={(e) => setCustomPrayer(e.target.value)}
              className="mt-3 w-full rounded-xl border border-[#c8963e]/30 bg-[#f8f6f1] p-3 text-xs leading-relaxed text-[#14213d]"
            />

            <label className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={providerCharterSigned}
                onChange={(e) => setProviderCharterSigned(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#13315c]"
              />
              <span>
                I covenant to uphold the{' '}
                <button
                  type="button"
                  onClick={onOpenProviderRules}
                  className="font-extrabold text-[#13315c] underline hover:text-[#8a5d14]"
                >
                  Provider Rules &amp; Quality Standards Charter
                </button>{' '}
                (zero usury, zero GMO/pharmakeia, peer QR audit &amp; JWKS revocation terms).
              </span>
            </label>

            <label className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={publishToMarketplace}
                onChange={(e) => setPublishToMarketplace(e.target.checked)}
                className="h-4 w-4 accent-[#13315c]"
              />
              Publish storefront immediately to Goshen Market
            </label>

            <button
              type="submit"
              disabled={
                !shopEligible ||
                !allStepsDone ||
                !guaranteesDone ||
                !businessName.trim() ||
                !founderName.trim()
              }
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8963e] px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#b08030] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {!shopEligible
                ? `Locked: Complete Encrypted Track B Lessons (${verifiedLessonsCount}/9)`
                : allStepsDone && guaranteesDone
                  ? 'Seal Covenant & Launch Storefront'
                  : `Complete Steps (${completedSteps.length}/4) & Guarantees`}
            </button>
          </div>

          {records.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h4 className="text-sm font-bold text-[#13315c]">
                Private Covenant Vault ({records.length})
              </h4>
              <div className="mt-3 space-y-2.5">
                {records.map((r) => (
                  <div key={r.id} className="rounded-lg bg-[#f8f6f1] p-3 text-xs">
                    <div className="font-bold text-[#13315c]">{r.businessName}</div>
                    <div className="text-slate-600">
                      Pillar {r.pillarId} • {r.mountain} • Dual Guarantee Signed
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-slate-400">
                      SHA-256: {r.commitmentHash.slice(0, 20)}…
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </form>

      <CameraCaptureModal
        open={cameraTarget !== null}
        title={
          cameraTarget === 'DOCUMENT'
            ? `Photograph ${SHOP_DOC_CATEGORY_LABELS[docCategory]}`
            : 'Take Live Product or Shop Photo'
        }
        subtitle="Captured locally on your device — zero third-party cloud upload."
        onClose={() => setCameraTarget(null)}
        onCaptureDataUrl={handleCameraCaptured}
      />
    </div>
  );
}
