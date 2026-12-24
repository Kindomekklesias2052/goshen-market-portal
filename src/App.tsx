import { Suspense, lazy, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  BookOpenCheck,
  Briefcase,
  Coins,
  Globe2,
  GraduationCap,
  Home,
  Landmark,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  MessageSquarePlus,
  Monitor,
  Palette,
  QrCode,
  Scale,
  ScrollText,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sprout,
  Store,
  Truck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  loadGoshenState,
  saveGoshenState,
  type BoardPostKind,
  type CovenantOrder,
  type FellowshipGroup,
  type GoshenState,
  type ListingCategory,
  type MarketplaceListing,
  type RegisteredMemberSession,
  type SettlementMode,
  type TalentPitchPost,
} from './storage/localDb';
import {
  appendAuditEntry,
  issueCompactQrCertificate,
  sha256Hex,
  type CertificateClaims,
} from './crypto/trust';
import { EIGHT_PILLARS, getPillarById, type MountainId, type PillarId } from './domain/pillars';
import { CURRENCY_LIST, type CurrencyCode } from './domain/currency';
import {
  LANGUAGE_LIST,
  LANGUAGE_PACKS,
  REGIONAL_CHAPTERS,
  type LanguageCode,
} from './domain/i18n';
import {
  DEFAULT_THEME_ID,
  THEME_OPTIONS,
  getThemeById,
  resolveThemeId,
  type ThemeId,
} from './domain/themes';
import type { GovernanceDocId } from './domain/governance';
import type { AcademyTrackId, IssuedGraduationCertificate } from './domain/academy';
import {
  isMerchantPubliclyActive,
  loadStewardAdminLedger,
  normalizeAccountKey,
  purgeShopMediaForMerchant,
  saveStewardAdminLedger,
  type AccountRoleKind,
  type AccountStanding,
  type AdminManagedAccount,
  type LessonAttendanceMode,
  type StewardAdminLedger,
} from './domain/adminGovernance';
import type { SellerApplicationDraft } from './domain/shopMedia';
import {
  loadOperationsVault,
  saveOperationsVault,
  type BarterProposal,
  type BarterProposalStatus,
  type ChamaLedgerEntry,
  type CourierRouteVehicle,
  type GoshenOperationsVault,
  type HarvestPreOrderBatch,
  type OrderTransitStage,
  type StewardshipFeeReceipt,
  type VerifiedBuyerTestimony,
} from './domain/operationsStore';
import {
  createEncryptedAutoBackup,
  exportEncryptedSnapshotEnvelope,
  listAutoBackupSnapshots,
  loadDriveSyncConfig,
  saveDriveSyncConfig,
  syncEncryptedBackupToGoogleDrive,
  type AutoBackupSnapshotMeta,
  type FullGoshenBackupPayload,
} from './storage/autoBackup';
import {
  getSessionDriveAccessToken,
  signInWithGoogleAndDrive,
  signOutFirebase,
  subscribeFirebaseUser,
} from './config/firebaseAuth';
import {
  publishListingToFirestore,
  pushAuditHashToFirestore,
  pushOfficeTicketToFirestore,
  pushRevocationToFirestore,
  subscribeLiveListings,
  subscribeLiveRevocations,
} from './storage/firestoreSync';
import type { User } from 'firebase/auth';
import { AutoBackupStatusModal } from './components/AutoBackupStatusModal';
import { MarketplaceView } from './components/MarketplaceView';
import { CartDrawer } from './components/CartDrawer';
import { GoshenConciergeBot } from './components/GoshenConciergeBot';

// Code-split secondary portal views for fast initial storefront load on rural/mobile connections
const SpiritualLegislationView = lazy(() =>
  import('./components/SpiritualLegislationView').then((m) => ({
    default: m.SpiritualLegislationView,
  })),
);
const QrTrustStudioView = lazy(() =>
  import('./components/QrTrustStudioView').then((m) => ({ default: m.QrTrustStudioView })),
);
const HousesConciliationView = lazy(() =>
  import('./components/HousesConciliationView').then((m) => ({
    default: m.HousesConciliationView,
  })),
);
const PillarsStandardsView = lazy(() =>
  import('./components/PillarsStandardsView').then((m) => ({ default: m.PillarsStandardsView })),
);
const GoshenDeclarationView = lazy(() =>
  import('./components/GoshenDeclarationView').then((m) => ({ default: m.GoshenDeclarationView })),
);
const CommunityRequestsView = lazy(() =>
  import('./components/CommunityRequestsView').then((m) => ({ default: m.CommunityRequestsView })),
);
const TalentPitchView = lazy(() =>
  import('./components/TalentPitchView').then((m) => ({ default: m.TalentPitchView })),
);
const StewardshipAdminView = lazy(() =>
  import('./components/StewardshipAdminView').then((m) => ({ default: m.StewardshipAdminView })),
);
const GovernancePoliciesView = lazy(() =>
  import('./components/GovernancePoliciesView').then((m) => ({
    default: m.GovernancePoliciesView,
  })),
);
const PrequalificationAcademyView = lazy(() =>
  import('./components/PrequalificationAcademyView').then((m) => ({
    default: m.PrequalificationAcademyView,
  })),
);
const MerchantShopCockpitView = lazy(() =>
  import('./components/MerchantShopCockpitView').then((m) => ({
    default: m.MerchantShopCockpitView,
  })),
);
const MemberBarterDashboardView = lazy(() =>
  import('./components/MemberBarterDashboardView').then((m) => ({
    default: m.MemberBarterDashboardView,
  })),
);
const ChamaInvestmentLedgerView = lazy(() =>
  import('./components/ChamaInvestmentLedgerView').then((m) => ({
    default: m.ChamaInvestmentLedgerView,
  })),
);
const SovereignCourierDispatchView = lazy(() =>
  import('./components/SovereignCourierDispatchView').then((m) => ({
    default: m.SovereignCourierDispatchView,
  })),
);
const HarvestEventsTestimoniesView = lazy(() =>
  import('./components/HarvestEventsTestimoniesView').then((m) => ({
    default: m.HarvestEventsTestimoniesView,
  })),
);
const StewardshipPlansReceiptsView = lazy(() =>
  import('./components/StewardshipPlansReceiptsView').then((m) => ({
    default: m.StewardshipPlansReceiptsView,
  })),
);

type TabId =
  | 'marketplace'
  | 'requests'
  | 'talents'
  | 'declaration'
  | 'legislation'
  | 'qr-trust'
  | 'houses'
  | 'standards'
  | 'governance'
  | 'academy'
  | 'shop-cockpit'
  | 'member-barter'
  | 'chama-ledger'
  | 'courier-hub'
  | 'harvest-events'
  | 'plans-receipts'
  | 'admin';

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

export function App() {
  // Null until IndexedDB loads — avoids redundant synchronous Ed25519 keygen on every page reload
  const [state, setState] = useState<GoshenState | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('marketplace');
  const [governanceDoc, setGovernanceDoc] = useState<GovernanceDocId>('provider-rules');
  const [academyTrack, setAcademyTrack] = useState<AcademyTrackId>('A');
  const [theme, setTheme] = useState<ThemeId>(() => {
    try {
      return resolveThemeId(localStorage.getItem('goshen-theme-v1'));
    } catch {
      return DEFAULT_THEME_ID;
    }
  });
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const [phonePreviewMode, setPhonePreviewMode] = useState(false);
  const [visitSeed] = useState<number>(() => {
    try {
      const next = Number(localStorage.getItem('goshen-visit-seed') || '0') + 1;
      localStorage.setItem('goshen-visit-seed', String(next));
      return next;
    } catch {
      return 1;
    }
  });
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [language, setLanguage] = useState<LanguageCode>('EN');
  const [chapterId, setChapterId] = useState<string>('GLOBAL');
  const [searchQuery, setSearchQuery] = useState('');
  const [pillarFilter, setPillarFilter] = useState<number>(0);
  const [activeShopFilter, setActiveShopFilter] = useState<string | null>(null);
  const [botSelectedListing, setBotSelectedListing] = useState<MarketplaceListing | null>(null);
  const [sellerPrefillDraft, setSellerPrefillDraft] = useState<SellerApplicationDraft | null>(null);
  const [adminLedger, setAdminLedger] = useState<StewardAdminLedger>(() =>
    loadStewardAdminLedger(),
  );
  const [opsVault, setOpsVault] = useState<GoshenOperationsVault>(() =>
    loadOperationsVault(),
  );
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [backupStatus, setBackupStatus] = useState<'PROTECTED' | 'SAVING' | 'ERROR'>('PROTECTED');
  const [backupSnapshots, setBackupSnapshots] = useState<AutoBackupSnapshotMeta[]>([]);
  const [lastBackupAtIso, setLastBackupAtIso] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [deliveryHouse, setDeliveryHouse] = useState('Bethany Valley House');
  const [cartOpen, setCartOpen] = useState(false);
  const [verifyTokenSeed, setVerifyTokenSeed] = useState<string | undefined>(undefined);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const activeTheme = getThemeById(theme);
    const root = document.documentElement;
    root.setAttribute('data-theme', activeTheme.id);
    // Behind-the-scenes spiritual architecture: Rainbow Color + Isaiah 11:2 + Revelation 5:12
    root.setAttribute('data-rainbow-color', activeTheme.behindTheScenes.rainbowColor);
    root.setAttribute('data-isaiah-11-2', activeTheme.behindTheScenes.spiritOfTheLordIsa11_2);
    root.setAttribute('data-revelation-5-12', activeTheme.behindTheScenes.lambVirtueRev5_12);
    root.style.setProperty(
      '--covenant-spirit-isa11-2',
      `"${activeTheme.behindTheScenes.spiritOfTheLordIsa11_2}"`,
    );
    root.style.setProperty(
      '--lamb-virtue-rev5-12',
      `"${activeTheme.behindTheScenes.lambVirtueRev5_12}"`,
    );
    try {
      localStorage.setItem('goshen-theme-v1', activeTheme.id);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    loadGoshenState().then((loaded) => {
      if (active) setState(loaded);
    });
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      active = false;
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Load existing rolling encrypted backup snapshot list & Firebase Auth session once on mount
  useEffect(() => {
    let active = true;
    listAutoBackupSnapshots().then((snaps) => {
      if (!active) return;
      setBackupSnapshots(snaps);
      if (snaps[0]) setLastBackupAtIso(snaps[0].createdAtIso);
    });
    const unsubAuth = subscribeFirebaseUser((user) => {
      if (!active) return;
      setFirebaseUser(user);
      setHasDriveToken(Boolean(getSessionDriveAccessToken()));
    });
    const unsubListings = subscribeLiveListings((remoteListings) => {
      if (!active) return;
      setState((prev) => {
        if (!prev) return prev;
        const remoteIds = new Set(remoteListings.map((r) => r.id));
        const localOnly = prev.listings.filter((l) => !remoteIds.has(l.id));
        return { ...prev, listings: [...remoteListings, ...localOnly] };
      });
    });
    const unsubRevocations = subscribeLiveRevocations((revokedIds) => {
      if (!active) return;
      setState((prev) => {
        if (!prev) return prev;
        const changed = prev.certificates.some(
          (c) => revokedIds.has(c.claims.certId) && !c.revoked,
        );
        if (!changed) return prev;
        return {
          ...prev,
          certificates: prev.certificates.map((c) =>
            revokedIds.has(c.claims.certId) ? { ...c, revoked: true } : c,
          ),
        };
      });
    });
    return () => {
      active = false;
      unsubAuth();
      unsubListings();
      unsubRevocations();
    };
  }, []);

  // Automatic debounced AES-256-GCM background backup (+ Drive appDataFolder mirror when signed in)
  useEffect(() => {
    if (!state) return;
    const timer = window.setTimeout(() => {
      setBackupStatus('SAVING');
      createEncryptedAutoBackup({
        portalState: state,
        operationsVault: opsVault,
        adminLedger,
        reason: 'Automatic background save',
      })
        .then(async (meta) => {
          setLastBackupAtIso(meta.createdAtIso);
          setBackupStatus('PROTECTED');
          const list = await listAutoBackupSnapshots();
          setBackupSnapshots(list);

          const token = getSessionDriveAccessToken();
          const driveCfg = loadDriveSyncConfig();
          if (token && driveCfg.enabled && navigator.onLine) {
            const envelope = await exportEncryptedSnapshotEnvelope(meta.id);
            if (envelope) {
              const res = await syncEncryptedBackupToGoogleDrive({
                oauthAccessToken: token,
                encryptedEnvelope: envelope,
              });
              if (res.ok) {
                saveDriveSyncConfig({
                  ...driveCfg,
                  lastDriveSyncIso: new Date().toISOString(),
                  lastDriveFileId: res.fileId,
                });
              }
            }
          }
        })
        .catch(() => {
          setBackupStatus('ERROR');
        });
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [state, opsVault, adminLedger]);

  async function handleGoogleSignIn() {
    try {
      const { user, driveAccessToken } = await signInWithGoogleAndDrive();
      setFirebaseUser(user);
      setHasDriveToken(Boolean(driveAccessToken));
      saveDriveSyncConfig({
        ...loadDriveSyncConfig(),
        enabled: true,
        accountEmail: user.email ?? undefined,
      });
      if (state && driveAccessToken) {
        const meta = await createEncryptedAutoBackup({
          portalState: state,
          operationsVault: opsVault,
          adminLedger,
          reason: 'Google Drive initial auto-sync',
        });
        const envelope = await exportEncryptedSnapshotEnvelope(meta.id);
        if (envelope) {
          const res = await syncEncryptedBackupToGoogleDrive({
            oauthAccessToken: driveAccessToken,
            encryptedEnvelope: envelope,
          });
          if (res.ok) {
            saveDriveSyncConfig({
              ...loadDriveSyncConfig(),
              enabled: true,
              accountEmail: user.email ?? undefined,
              lastDriveSyncIso: new Date().toISOString(),
              lastDriveFileId: res.fileId,
            });
          }
        }
        setLastBackupAtIso(meta.createdAtIso);
        setBackupSnapshots(await listAutoBackupSnapshots());
      }
    } catch {
      // User closed popup or declined consent
    }
  }

  async function handleGoogleSignOut() {
    await signOutFirebase();
    setFirebaseUser(null);
    setHasDriveToken(false);
  }

  async function handleRunBackupNow() {
    if (!state) return;
    setBackupStatus('SAVING');
    try {
      const meta = await createEncryptedAutoBackup({
        portalState: state,
        operationsVault: opsVault,
        adminLedger,
        reason: 'Manual checkpoint save',
      });
      setLastBackupAtIso(meta.createdAtIso);
      setBackupStatus('PROTECTED');
      const list = await listAutoBackupSnapshots();
      setBackupSnapshots(list);
    } catch {
      setBackupStatus('ERROR');
    }
  }

  function handleApplyRestoredPayload(payload: Partial<FullGoshenBackupPayload>) {
    if (payload.portalState) {
      setState(payload.portalState);
      void saveGoshenState(payload.portalState);
    }
    if (payload.operationsVault) {
      setOpsVault(payload.operationsVault);
      saveOperationsVault(payload.operationsVault);
    }
    if (payload.adminLedger) {
      setAdminLedger(payload.adminLedger);
      saveStewardAdminLedger(payload.adminLedger);
    }
  }

  function updateState(updater: (prev: GoshenState) => GoshenState) {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      void saveGoshenState(next);
      return next;
    });
  }

  function handleExportVault() {
    if (!state) return;
    const fullBackup = {
      portalState: state,
      operationsVault: opsVault,
      stewardGovernanceSummary: {
        exportedAt: new Date().toISOString(),
        accountOverridesCount: Object.keys(adminLedger.accountOverrides).length,
      },
    };
    const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `goshen-local-vault-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function updateOpsVault(updater: (prev: GoshenOperationsVault) => GoshenOperationsVault) {
    setOpsVault((prev) => {
      const next = updater(prev);
      saveOperationsVault(next);
      return next;
    });
  }

  function handleUpdateListingPrice(
    listingId: string,
    unitPriceUsd: number,
    bulkPriceUsd?: number,
    bulkMinQty?: number,
  ) {
    updateState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listingId
          ? {
              ...l,
              unitPriceUsd,
              bulkPriceUsd: bulkPriceUsd ?? l.bulkPriceUsd,
              bulkMinQty: bulkMinQty ?? l.bulkMinQty,
              priceDisplay: `$${unitPriceUsd} / ${l.unitLabel}`,
            }
          : l,
      ),
    }));
  }

  function handleCreateBarterProposal(
    input: Omit<BarterProposal, 'id' | 'status' | 'createdAtIso'>,
  ) {
    const newProposal: BarterProposal = {
      ...input,
      id: `brt-${Date.now()}`,
      status: 'PENDING',
      createdAtIso: new Date().toISOString().slice(0, 10),
    };
    updateOpsVault((prev) => ({
      ...prev,
      barterProposals: [newProposal, ...prev.barterProposals],
    }));
  }

  function handleUpdateBarterStatus(proposalId: string, nextStatus: BarterProposalStatus) {
    updateOpsVault((prev) => ({
      ...prev,
      barterProposals: prev.barterProposals.map((b) =>
        b.id === proposalId ? { ...b, status: nextStatus } : b,
      ),
    }));
  }

  function handleAdvanceOrderDispatch(
    order: CovenantOrder,
    nextStage: OrderTransitStage,
    driverName: string,
  ) {
    const seal =
      nextStage === 'QR_RECEIPT_CONFIRMED'
        ? `QR-POD-${sha256Hex(`${order.id}|${order.deliveryHouse}|${Date.now()}`).slice(0, 14).toUpperCase()}`
        : undefined;
    updateOpsVault((prev) => ({
      ...prev,
      dispatches: {
        ...prev.dispatches,
        [order.id]: {
          orderId: order.id,
          stage: nextStage,
          assignedDriver: driverName,
          hubDestination: order.deliveryHouse,
          houseHeadQrSeal: seal ?? prev.dispatches[order.id]?.houseHeadQrSeal,
          updatedAtIso: new Date().toISOString().slice(0, 10),
        },
      },
    }));
    if (nextStage === 'QR_RECEIPT_CONFIRMED') {
      updateState((prev) => {
        const entry = appendAuditEntry(
          prev.auditChain,
          'CERT_ISSUED',
          order.deliveryHouse,
          { orderId: order.id, podSeal: seal },
          `Confirmed House-Head QR Proof-of-Delivery (${seal}) for Covenant Order ${order.id}.`,
        );
        return { ...prev, auditChain: [...prev.auditChain, entry] };
      });
    }
  }

  function handleAddCourierVehicle(input: Omit<CourierRouteVehicle, 'id' | 'activeLoads'>) {
    updateOpsVault((prev) => ({
      ...prev,
      courierVehicles: [
        { ...input, id: `veh-${Date.now()}`, activeLoads: 1 },
        ...prev.courierVehicles,
      ],
    }));
  }

  function handleAddChamaEntry(input: Omit<ChamaLedgerEntry, 'id' | 'createdAtIso'>) {
    updateOpsVault((prev) => ({
      ...prev,
      chamaEntries: [
        {
          ...input,
          id: `chm-${Date.now()}`,
          createdAtIso: new Date().toISOString().slice(0, 10),
        },
        ...prev.chamaEntries,
      ],
    }));
  }

  function handleReserveHarvestUnits(batchId: string, qty: number) {
    updateOpsVault((prev) => ({
      ...prev,
      harvestBatches: prev.harvestBatches.map((hb) =>
        hb.id === batchId
          ? {
              ...hb,
              unitsReserved: Math.min(hb.totalUnitsAvailable, hb.unitsReserved + qty),
            }
          : hb,
      ),
    }));
  }

  function handleAddHarvestBatch(input: Omit<HarvestPreOrderBatch, 'id' | 'unitsReserved'>) {
    updateOpsVault((prev) => ({
      ...prev,
      harvestBatches: [
        { ...input, id: `hrv-${Date.now()}`, unitsReserved: 1 },
        ...prev.harvestBatches,
      ],
    }));
  }

  function handleRsvpMarketDay(eventId: string, reserveBooth: boolean) {
    updateOpsVault((prev) => ({
      ...prev,
      marketDays: prev.marketDays.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              rsvpCount: ev.rsvpCount + 1,
              boothsRemaining: reserveBooth
                ? Math.max(0, ev.boothsRemaining - 1)
                : ev.boothsRemaining,
            }
          : ev,
      ),
    }));
  }

  function handleAddTestimony(input: Omit<VerifiedBuyerTestimony, 'id' | 'createdAtIso'>) {
    updateOpsVault((prev) => ({
      ...prev,
      testimonies: [
        {
          ...input,
          id: `tst-${Date.now()}`,
          createdAtIso: new Date().toISOString().slice(0, 10),
        },
        ...prev.testimonies,
      ],
    }));
  }

  function handleIssueFeeReceipt(receipt: StewardshipFeeReceipt) {
    updateOpsVault((prev) => ({
      ...prev,
      feeReceipts: [receipt, ...prev.feeReceipts],
    }));
    updateState((prev) => {
      const entry = appendAuditEntry(
        prev.auditChain,
        'CERT_ISSUED',
        receipt.payerName,
        { receiptId: receipt.receiptId, feeKind: receipt.feeKind, amountUsd: receipt.amountUsd },
        `Issued SHA-256 Stewardship Receipt ${receipt.receiptId} ($${receipt.amountUsd}) for ${receipt.planOrItemLabel}.`,
      );
      return { ...prev, auditChain: [...prev.auditChain, entry] };
    });
  }

  const lang = LANGUAGE_PACKS[language];
  const activeChapter =
    REGIONAL_CHAPTERS.find((c) => c.id === chapterId) ?? REGIONAL_CHAPTERS[0];
  const activeWelfareVoucher =
    state && state.activeWelfareCode
      ? state.welfareVouchers.find((v) => v.code === state.activeWelfareCode && v.active) ?? null
      : null;

  const cartCount = state ? state.cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const storehouseImpactUsd = state
    ? state.orders.reduce((s, o) => s + o.storehouseContributionUsd, 0)
    : 0;

  function handleAddToCart(listingId: string, quantity = 1) {
    updateState((prev) => {
      const existing = prev.cart.find((c) => c.listingId === listingId);
      const cart = existing
        ? prev.cart.map((c) =>
            c.listingId === listingId ? { ...c, quantity: c.quantity + quantity } : c,
          )
        : [...prev.cart, { listingId, quantity }];
      return { ...prev, cart };
    });
    setCartOpen(true);
  }

  function handleJoinGroupBuy(listingId: string) {
    updateState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listingId
          ? { ...l, groupBuyJoined: (l.groupBuyJoined ?? 0) + 1 }
          : l,
      ),
    }));
    handleAddToCart(listingId, 1);
  }

  function handleUpdateCartQty(listingId: string, qty: number) {
    updateState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => c.listingId !== listingId)
          : prev.cart.map((c) => (c.listingId === listingId ? { ...c, quantity: qty } : c)),
    }));
  }

  function handlePlaceOrder(input: {
    settlementMode: SettlementMode;
    courierRoute: string;
    deliveryHouse: string;
    diasporaRecipient?: {
      recipientName: string;
      destinationChapter: string;
      blessingNote: string;
    };
  }) {
    updateState((prev) => {
      const items = prev.cart
        .map((ci) => {
          const l = prev.listings.find((x) => x.id === ci.listingId);
          if (!l) return null;
          const isBulk = Boolean(l.bulkPriceUsd && l.bulkMinQty && ci.quantity >= l.bulkMinQty);
          const unitPrice = isBulk && l.bulkPriceUsd ? l.bulkPriceUsd : l.unitPriceUsd;
          return {
            listingId: l.id,
            title: l.title,
            merchantName: l.merchantName,
            qty: ci.quantity,
            unitPrice,
            storehousePct: l.storehouseAllocationPct,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (items.length === 0) return prev;

      const subtotalUsd = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
      const voucher = prev.activeWelfareCode
        ? prev.welfareVouchers.find((v) => v.code === prev.activeWelfareCode && v.active) ?? null
        : null;
      const welfareSubsidyUsd = voucher ? (subtotalUsd * voucher.coveragePct) / 100 : 0;
      const finalPayableUsd = Math.max(0, subtotalUsd - welfareSubsidyUsd);
      const storehouseContributionUsd = items.reduce(
        (s, i) => s + (i.unitPrice * i.qty * i.storehousePct) / 100,
        0,
      );

      const orderId = `GSH-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: CovenantOrder = {
        id: orderId,
        items: items.map(({ storehousePct: _s, ...rest }) => rest),
        subtotalUsd,
        welfareSubsidyUsd: welfareSubsidyUsd > 0 ? welfareSubsidyUsd : undefined,
        finalPayableUsd,
        storehouseContributionUsd,
        settlementMode: input.settlementMode,
        courierRoute: input.courierRoute,
        deliveryHouse: input.deliveryHouse,
        diasporaRecipient: input.diasporaRecipient,
        createdAt: new Date().toISOString(),
      };

      const entry = appendAuditEntry(
        prev.auditChain,
        'LISTING_CREATED',
        input.deliveryHouse,
        { orderId, subtotalUsd, finalPayableUsd, settlementMode: input.settlementMode },
        `Placed Covenant Order ${orderId} ($${finalPayableUsd.toFixed(2)}) via ${input.settlementMode}${input.diasporaRecipient ? ` [Diaspora → ${input.diasporaRecipient.destinationChapter}]` : ''}.`,
      );

      return {
        ...prev,
        cart: [],
        orders: [newOrder, ...prev.orders],
        auditChain: [...prev.auditChain, entry],
        pendingSyncCount: prev.pendingSyncCount + 1,
      };
    });
  }

  function handleOpenOrderConciliation(order: CovenantOrder) {
    updateState((prev) => {
      const exists = prev.conciliationCases.some((c) => c.orderRef === order.id);
      if (exists) return prev;
      const merchantList = Array.from(new Set(order.items.map((i) => i.merchantName))).join(', ');
      const newCase = {
        id: `m18-${Date.now()}`,
        orderRef: order.id,
        parties: `${order.deliveryHouse} ↔ ${merchantList}`,
        houseName: order.deliveryHouse,
        subject: `Order conciliation for ${order.id} ($${order.subtotalUsd})`,
        stage: 1 as const,
        notes: [
          {
            at: new Date().toISOString(),
            stage: 'Stage 1 — Private 1-on-1',
            text: `Private Matthew 18:15 conversation opened directly from Covenant Order ${order.id}.`,
          },
        ],
        createdAt: new Date().toISOString(),
      };
      const entry = appendAuditEntry(
        prev.auditChain,
        'CONCILIATION_STEP',
        order.deliveryHouse,
        { caseId: newCase.id, orderId: order.id, stage: 1 },
        `Opened Matt 18 Stage 1 conciliation for Covenant Order ${order.id}.`,
      );
      return {
        ...prev,
        conciliationCases: [newCase, ...prev.conciliationCases],
        auditChain: [...prev.auditChain, entry],
      };
    });
    setActiveTab('houses');
  }

  function handleAddListing(input: Omit<MarketplaceListing, 'id' | 'createdAt'>) {
    const newListing: MarketplaceListing = {
      ...input,
      id: `lst-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    updateState((prev) => {
      const entry = appendAuditEntry(
        prev.auditChain,
        'LISTING_CREATED',
        input.merchantName,
        { id: newListing.id, kind: input.kind, pillarId: input.pillarId },
        `Published ${input.kind}: "${input.title}" (Pillar ${input.pillarId}).`,
      );
      void pushAuditHashToFirestore(entry);
      return {
        ...prev,
        listings: [newListing, ...prev.listings],
        auditChain: [...prev.auditChain, entry],
        pendingSyncCount: prev.pendingSyncCount + 1,
      };
    });
    if (firebaseUser) {
      void publishListingToFirestore(newListing, firebaseUser.uid);
    }
  }

  function handleCompleteLegislation(input: {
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
  }) {
    updateState((prev) => {
      const consecratedAt = new Date().toISOString();
      const commitmentHash = sha256Hex(
        `${input.businessName}|${input.founderName}|${input.houseVoucherCode}|${consecratedAt}`,
      );
      const record = {
        id: `leg-${Date.now()}`,
        businessName: input.businessName,
        founderName: input.founderName,
        houseVoucherCode: input.houseVoucherCode,
        pillarId: input.pillarId,
        mountain: input.mountain,
        completedSteps: input.completedSteps,
        legalGuaranteeSigned: input.legalGuaranteeSigned,
        kingdomExcellenceSigned: input.kingdomExcellenceSigned,
        prayerText: input.prayerText,
        storehousePledgePct: input.storehousePledgePct,
        consecratedAt,
        commitmentHash,
      };
      const entry = appendAuditEntry(
        prev.auditChain,
        'SPIRITUAL_LEGISLATION',
        input.founderName,
        { commitmentHash, pillarId: input.pillarId, mountain: input.mountain },
        `Consecrated "${input.businessName}" (4/4 Spiritual Legislation + Dual Quality Guarantee).`,
      );

      let listings = prev.listings;
      if (input.publishToMarketplace) {
        const pillar = getPillarById(input.pillarId);
        listings = [
          {
            id: `lst-${Date.now()}`,
            kind: 'OFFER',
            category: input.category,
            title:
              input.offeringTitle ||
              `${input.businessName} — Consecrated ${input.category === 'PRODUCT' ? 'Products' : 'Services'}`,
            merchantName: input.businessName,
            ownerName: input.founderName,
            houseName: `Voucher ${input.houseVoucherCode}`,
            region: 'Local House Cluster',
            pillarId: input.pillarId,
            mountain: input.mountain,
            badges: ['HOUSE_VOUCHED', pillar.badgeCode, 'STOREHOUSE_STEWARD'],
            imageUrl: input.customImageUrl || PILLAR_IMAGE_MAP[input.pillarId],
            unitPriceUsd: Math.max(1, input.unitPriceUsd),
            bulkPriceUsd: Math.max(1, Math.round(input.unitPriceUsd * 0.85)),
            bulkMinQty: 5,
            groupBuyJoined: 1,
            barterWishlist: ['Organic Produce', 'Skilled Labor', 'Courier Credits'],
            priceDisplay: `$${input.unitPriceUsd} / unit`,
            unitLabel: input.category === 'PRODUCT' ? 'Unit' : 'Service Package',
            rating: 5.0,
            reviewCount: 1,
            ordersFulfilled: 0,
            consecratedDate: consecratedAt.slice(0, 10),
            legalStandards: [
              'Full statutory compliance, honest weights & transparent warranties',
              'Verified House-vouched seller identity',
              ...(input.verifiedLegalDocs ?? []),
            ],
            kingdomStandards: [
              'Consecrated via 4-Step Courts of Heaven Spiritual Legislation & Decrees',
              'Sons of God service standard: Believers first, serving all humanity & creation',
            ],
            settlementModes: ['P2P_DIRECT', 'COMMODITY_BARTER', 'MUTUAL_CREDIT'],
            storehouseAllocationPct: input.storehousePledgePct,
            courierRoute: 'Route #1 — Covenant Express Courier Network',
            description:
              input.description ||
              `Consecrated enterprise serving the ${input.mountain} Mountain under Pillar ${input.pillarId} with Dual Legal + Kingdom Quality Guarantee.`,
            featured: true,
            createdAt: consecratedAt,
          },
          ...prev.listings,
        ];
      }

      return {
        ...prev,
        legislationRecords: [record, ...prev.legislationRecords],
        listings,
        auditChain: [...prev.auditChain, entry],
        pendingSyncCount: prev.pendingSyncCount + 1,
      };
    });
  }

  function handleIssueCertificate(input: {
    merchantName: string;
    houseName: string;
    pillarId: PillarId;
    mountain: MountainId;
    batchCode: string;
    validDays: number;
  }): string {
    if (!state) return '';
    const now = Math.floor(Date.now() / 1000);
    const pillar = getPillarById(input.pillarId);
    const certId = `GSH-P${input.pillarId}-${new Date().getFullYear()}-${String(
      state.certificates.length + 1,
    ).padStart(4, '0')}`;

    const claims: CertificateClaims = {
      certId,
      merchantName: input.merchantName,
      houseName: input.houseName,
      pillarId: input.pillarId,
      mountain: input.mountain,
      badgeCode: pillar.badgeCode,
      batchCode: input.batchCode || undefined,
      issuedAt: now,
      expiresAt: now + input.validDays * 86400,
      issuerKid: state.certifierKey.kid,
    };

    const token = issueCompactQrCertificate(claims, state.certifierKey.privateKeyHex);

    updateState((prev) => {
      const entry = appendAuditEntry(
        prev.auditChain,
        'CERT_ISSUED',
        prev.certifierKey.kid,
        { certId, badgeCode: claims.badgeCode, merchant: claims.merchantName },
        `Issued ${claims.badgeCode} QR certificate (${certId}) for ${claims.merchantName}.`,
      );
      return {
        ...prev,
        certificates: [{ claims, token, revoked: false }, ...prev.certificates],
        auditChain: [...prev.auditChain, entry],
        pendingSyncCount: prev.pendingSyncCount + 1,
      };
    });

    return token;
  }

  function handleToggleRevoke(certId: string) {
    updateState((prev) => {
      let nextRevoked = false;
      const certificates = prev.certificates.map((c) => {
        if (c.claims.certId === certId) {
          nextRevoked = !c.revoked;
          return { ...c, revoked: nextRevoked };
        }
        return c;
      });
      const entry = appendAuditEntry(
        prev.auditChain,
        'CERT_REVOKED',
        prev.certifierKey.kid,
        { certId, revoked: nextRevoked },
        `${nextRevoked ? 'Revoked' : 'Reinstated'} certificate ${certId} in offline revocation list.`,
      );
      void pushRevocationToFirestore(certId, nextRevoked);
      void pushAuditHashToFirestore(entry);
      return {
        ...prev,
        certificates,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleOpenConciliation(listing: MarketplaceListing) {
    updateState((prev) => {
      const exists = prev.conciliationCases.some((c) => c.subject.includes(listing.title));
      if (exists) return prev;
      const newCase = {
        id: `m18-${Date.now()}`,
        orderRef: `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        parties: `Buyer ↔ ${listing.merchantName}`,
        houseName: listing.houseName,
        subject: `Order inquiry / conciliation regarding "${listing.title}"`,
        stage: 1 as const,
        notes: [
          {
            at: new Date().toISOString(),
            stage: 'Stage 1 — Private 1-on-1',
            text: 'Private conversation opened per Matthew 18:15.',
          },
        ],
        createdAt: new Date().toISOString(),
      };
      const entry = appendAuditEntry(
        prev.auditChain,
        'CONCILIATION_STEP',
        listing.houseName,
        { caseId: newCase.id, stage: 1 },
        `Opened Matt 18 Stage 1 conciliation for ${listing.merchantName}.`,
      );
      return {
        ...prev,
        conciliationCases: [newCase, ...prev.conciliationCases],
        auditChain: [...prev.auditChain, entry],
      };
    });
    setActiveTab('houses');
  }

  function handleAdvanceCase(caseId: string, note: string, witnessName?: string) {
    updateState((prev) => {
      const conciliationCases = prev.conciliationCases.map((c) => {
        if (c.id !== caseId || typeof c.stage !== 'number' || c.stage >= 3) return c;
        const nextStage = (c.stage + 1) as 2 | 3;
        return {
          ...c,
          stage: nextStage,
          witnessName: witnessName ?? c.witnessName,
          notes: [
            ...c.notes,
            {
              at: new Date().toISOString(),
              stage: nextStage === 2 ? 'Stage 2 — Impartial Witness' : 'Stage 3 — House Leadership',
              text: note,
            },
          ],
        };
      });
      const entry = appendAuditEntry(
        prev.auditChain,
        'CONCILIATION_STEP',
        'house-steward',
        { caseId, action: 'advance' },
        `Advanced Matthew 18 case ${caseId}.`,
      );
      return {
        ...prev,
        conciliationCases,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleResolveCase(caseId: string, note: string) {
    updateState((prev) => {
      const conciliationCases = prev.conciliationCases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              stage: 'RESOLVED' as const,
              notes: [
                ...c.notes,
                { at: new Date().toISOString(), stage: 'Reconciled', text: note },
              ],
            }
          : c,
      );
      const entry = appendAuditEntry(
        prev.auditChain,
        'CONCILIATION_STEP',
        'house-steward',
        { caseId, action: 'resolved' },
        `Reconciled Matthew 18 case ${caseId}.`,
      );
      return {
        ...prev,
        conciliationCases,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleEscalateSafeguarding(caseId: string, reason: string) {
    updateState((prev) => {
      const conciliationCases = prev.conciliationCases.map((c) =>
        c.id === caseId
          ? {
              ...c,
              stage: 'SAFEGUARDING_ESCALATED' as const,
              notes: [
                ...c.notes,
                { at: new Date().toISOString(), stage: 'Safeguarding Bypass', text: reason },
              ],
            }
          : c,
      );
      const entry = appendAuditEntry(
        prev.auditChain,
        'CONCILIATION_STEP',
        'safeguarding-officer',
        { caseId, action: 'safeguarding_bypass' },
        `Triggered Safeguarding Bypass on case ${caseId}.`,
      );
      return {
        ...prev,
        conciliationCases,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleSignInMember(session: RegisteredMemberSession) {
    updateState((prev) => ({ ...prev, registeredMember: session }));
  }

  function handleSignOutMember() {
    updateState((prev) => ({ ...prev, registeredMember: null }));
  }

  function handleCreateBoardPost(input: {
    kind: BoardPostKind;
    title: string;
    body: string;
    authorName: string;
    pillarId: PillarId;
    relatedMerchant?: string;
  }) {
    updateState((prev) => {
      const newPost = {
        id: `post-${Date.now()}`,
        kind: input.kind,
        title: input.title,
        body: input.body,
        authorName: input.authorName,
        authorType: prev.registeredMember ? ('REGISTERED_MEMBER' as const) : ('PUBLIC_VISITOR' as const),
        relatedMerchant: input.relatedMerchant,
        pillarId: input.pillarId,
        replies: [],
        officeReferralCount: 0,
        createdAt: new Date().toISOString(),
      };
      const entry = appendAuditEntry(
        prev.auditChain,
        'REFERRAL_VOUCHED',
        input.authorName,
        { postId: newPost.id, kind: input.kind },
        `Posted ${input.kind} on Requests & Referrals Hub: "${input.title}".`,
      );
      return {
        ...prev,
        boardPosts: [newPost, ...prev.boardPosts],
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleReplyOutright(postId: string, text: string, referredMerchant?: string) {
    updateState((prev) => {
      if (!prev.registeredMember) return prev;
      const member = prev.registeredMember;
      const reply = {
        id: `rep-${Date.now()}`,
        authorName: member.name,
        authorHouse: member.houseName,
        memberId: member.memberId,
        text,
        referredMerchant,
        createdAt: new Date().toISOString(),
      };
      const boardPosts = prev.boardPosts.map((p) =>
        p.id === postId ? { ...p, replies: [...p.replies, reply] } : p,
      );
      const entry = appendAuditEntry(
        prev.auditChain,
        'REFERRAL_VOUCHED',
        member.memberId,
        { postId, referredMerchant },
        `Registered Member ${member.name} answered thread ${postId}${referredMerchant ? ` (referred ${referredMerchant})` : ''}.`,
      );
      return {
        ...prev,
        boardPosts,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleContactOffice(input: {
    postId: string;
    postTitle: string;
    visitorName: string;
    visitorContact: string;
    note: string;
  }) {
    updateState((prev) => {
      const ticket = {
        id: `OFF-${Math.floor(1000 + Math.random() * 9000)}`,
        postId: input.postId,
        postTitle: input.postTitle,
        visitorName: input.visitorName,
        visitorContact: input.visitorContact,
        note: input.note,
        status: 'PENDING' as const,
        createdAt: new Date().toISOString(),
      };
      void pushOfficeTicketToFirestore(ticket);
      const boardPosts = prev.boardPosts.map((p) =>
        p.id === input.postId ? { ...p, officeReferralCount: p.officeReferralCount + 1 } : p,
      );
      const entry = appendAuditEntry(
        prev.auditChain,
        'REFERRAL_VOUCHED',
        input.visitorName,
        { ticketId: ticket.id, postId: input.postId },
        `Public visitor requested Goshen Market Office referral (${ticket.id}) for "${input.postTitle}".`,
      );
      return {
        ...prev,
        boardPosts,
        officeTickets: [ticket, ...prev.officeTickets],
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleResolveOfficeTicket(ticketId: string, assignedMerchant: string) {
    updateState((prev) => ({
      ...prev,
      officeTickets: prev.officeTickets.map((t) =>
        t.id === ticketId ? { ...t, status: 'REFERRED' as const, assignedMerchant } : t,
      ),
    }));
  }

  function handleAddFellowshipGroup(input: Omit<FellowshipGroup, 'id'>) {
    updateState((prev) => {
      const newGroup: FellowshipGroup = { ...input, id: `fg-${Date.now()}` };
      const entry = appendAuditEntry(
        prev.auditChain,
        'REFERRAL_VOUCHED',
        input.leaderName,
        { groupId: newGroup.id, kind: input.kind },
        `Registered ${input.kind}: "${input.name}" (${input.linkedHouse}).`,
      );
      return {
        ...prev,
        fellowshipGroups: [newGroup, ...prev.fellowshipGroups],
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleAddTalentPitch(input: Omit<TalentPitchPost, 'id' | 'createdAt'>) {
    updateState((prev) => {
      const newPitch: TalentPitchPost = {
        ...input,
        id: `tp-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      const entry = appendAuditEntry(
        prev.auditChain,
        'LISTING_CREATED',
        input.personName,
        { pitchId: newPitch.id, kind: input.kind },
        `Published ${input.kind} pitch: "${input.title}".`,
      );
      return {
        ...prev,
        talentPitches: [newPitch, ...prev.talentPitches],
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleReserveWorkshopSeat(workshopId: string) {
    updateState((prev) => ({
      ...prev,
      workshops: prev.workshops.map((w) =>
        w.id === workshopId && w.seatsTaken < w.seatsTotal
          ? { ...w, seatsTaken: w.seatsTaken + 1 }
          : w,
      ),
    }));
  }

  function handleToggleActiveWelfareCode(code: string | null) {
    updateState((prev) => ({ ...prev, activeWelfareCode: code }));
  }

  function updateAdminLedger(updater: (prev: StewardAdminLedger) => StewardAdminLedger) {
    setAdminLedger((prev) => {
      const next = updater(prev);
      saveStewardAdminLedger(next);
      return next;
    });
  }

  function handleAdminSetAccountStanding(input: {
    account: AdminManagedAccount;
    nextStanding: Exclude<AccountStanding, 'DELETED'>;
    reason: string;
  }) {
    const nowIso = new Date().toISOString();
    updateAdminLedger((prev) => ({
      ...prev,
      accountOverrides: {
        ...prev.accountOverrides,
        [input.account.accountKey]: {
          standing: input.nextStanding,
          reason: input.reason,
          updatedAtIso: nowIso.slice(0, 10),
        },
      },
      actionHistory: [
        {
          id: `adm-act-${Date.now()}`,
          atIso: nowIso,
          action: `SET_${input.nextStanding}`,
          targetName: input.account.displayName,
          reason: input.reason,
        },
        ...prev.actionHistory,
      ],
    }));

    updateState((prev) => {
      const shouldRevoke = input.nextStanding === 'SUSPENDED';
      const certificates =
        input.nextStanding === 'SUSPENDED' || input.nextStanding === 'ACTIVE'
          ? prev.certificates.map((c) =>
              normalizeAccountKey(c.claims.merchantName).includes(input.account.accountKey)
                ? { ...c, revoked: shouldRevoke }
                : c,
            )
          : prev.certificates;

      const registeredMember =
        input.nextStanding === 'SUSPENDED' &&
        prev.registeredMember &&
        normalizeAccountKey(prev.registeredMember.name) === input.account.accountKey
          ? null
          : prev.registeredMember;

      const entry = appendAuditEntry(
        prev.auditChain,
        shouldRevoke ? 'CERT_REVOKED' : 'CONCILIATION_STEP',
        'steward-admin',
        { accountKey: input.account.accountKey, standing: input.nextStanding },
        `Steward Admin set account "${input.account.displayName}" to ${input.nextStanding}: ${input.reason}`,
      );

      return {
        ...prev,
        certificates,
        registeredMember,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleAdminDeleteAccount(account: AdminManagedAccount, reason: string) {
    const nowIso = new Date().toISOString();
    purgeShopMediaForMerchant(account.displayName);

    updateAdminLedger((prev) => ({
      ...prev,
      accountOverrides: {
        ...prev.accountOverrides,
        [account.accountKey]: {
          standing: 'DELETED',
          reason,
          updatedAtIso: nowIso.slice(0, 10),
        },
      },
      manualAccounts: prev.manualAccounts.filter((m) => m.accountKey !== account.accountKey),
      actionHistory: [
        {
          id: `adm-del-${Date.now()}`,
          atIso: nowIso,
          action: 'DELETE_ACCOUNT',
          targetName: account.displayName,
          reason,
        },
        ...prev.actionHistory,
      ],
    }));

    updateState((prev) => {
      const listings = prev.listings.filter(
        (l) => normalizeAccountKey(l.merchantName) !== account.accountKey,
      );
      const talentPitches = prev.talentPitches.filter(
        (tp) => normalizeAccountKey(tp.personName) !== account.accountKey,
      );
      const certificates = prev.certificates.map((c) =>
        normalizeAccountKey(c.claims.merchantName).includes(account.accountKey)
          ? { ...c, revoked: true }
          : c,
      );
      const registeredMember =
        prev.registeredMember &&
        normalizeAccountKey(prev.registeredMember.name) === account.accountKey
          ? null
          : prev.registeredMember;

      const entry = appendAuditEntry(
        prev.auditChain,
        'CERT_REVOKED',
        'steward-admin',
        { accountHash: sha256Hex(account.accountKey), action: 'ERASED' },
        `Steward Admin deleted account (${reason}) and purged erasable payloads per Privacy §3.5.`,
      );

      return {
        ...prev,
        listings,
        talentPitches,
        certificates,
        registeredMember,
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  function handleAdminRegisterAssistedAccount(input: {
    displayName: string;
    ownerOrPersonName: string;
    houseName: string;
    roleKind: AccountRoleKind;
  }) {
    const nowIso = new Date().toISOString();
    const accountKey = normalizeAccountKey(input.displayName);
    updateAdminLedger((prev) => ({
      ...prev,
      accountOverrides: {
        ...prev.accountOverrides,
        [accountKey]: {
          standing: 'ACTIVE',
          reason: 'Assisted Steward registration',
          updatedAtIso: nowIso.slice(0, 10),
        },
      },
      manualAccounts: [
        {
          accountKey,
          displayName: input.displayName,
          ownerOrPersonName: input.ownerOrPersonName,
          houseName: input.houseName,
          roleKind: input.roleKind,
          createdAtIso: nowIso.slice(0, 10),
        },
        ...prev.manualAccounts.filter((m) => m.accountKey !== accountKey),
      ],
      actionHistory: [
        {
          id: `adm-reg-${Date.now()}`,
          atIso: nowIso,
          action: 'ASSISTED_REGISTER',
          targetName: input.displayName,
          reason: `Onboarded ${input.roleKind} (${input.houseName})`,
        },
        ...prev.actionHistory,
      ],
    }));
  }

  function handleAdminGrantCertificateRecord(input: {
    cert: IssuedGraduationCertificate;
    attendanceMode: LessonAttendanceMode;
    instructorNote: string;
  }) {
    const nowIso = new Date().toISOString();
    const accountKey = normalizeAccountKey(input.cert.graduateName);
    updateAdminLedger((prev) => ({
      ...prev,
      adminGrantedCerts: [
        {
          ...input.cert,
          attendanceMode: input.attendanceMode,
          instructorNote: input.instructorNote,
        },
        ...prev.adminGrantedCerts,
      ],
      manualAccounts: [
        {
          accountKey,
          displayName: input.cert.graduateName,
          ownerOrPersonName: input.cert.graduateName,
          houseName: input.cert.houseName,
          roleKind: 'CERTIFIED_GRADUATE',
          grantedTrack: input.cert.trackId,
          certId: input.cert.certId,
          attendanceMode: input.attendanceMode,
          createdAtIso: nowIso.slice(0, 10),
        },
        ...prev.manualAccounts.filter((m) => m.accountKey !== accountKey),
      ],
      actionHistory: [
        {
          id: `adm-cert-${Date.now()}`,
          atIso: nowIso,
          action: `GRANT_TRACK_${input.cert.trackId}`,
          targetName: input.cert.graduateName,
          reason: `${input.cert.certId} (${input.attendanceMode})`,
        },
        ...prev.actionHistory,
      ],
    }));
  }

  function handleAdminToggleFeaturedListing(listingId: string) {
    updateState((prev) => ({
      ...prev,
      listings: prev.listings.map((l) =>
        l.id === listingId ? { ...l, featured: !l.featured } : l,
      ),
    }));
  }

  function handleAdminDeleteListing(listingId: string, title: string) {
    updateState((prev) => {
      const entry = appendAuditEntry(
        prev.auditChain,
        'CERT_REVOKED',
        'steward-admin',
        { listingId },
        `Steward Admin removed listing "${title}".`,
      );
      return {
        ...prev,
        listings: prev.listings.filter((l) => l.id !== listingId),
        cart: prev.cart.filter((c) => c.listingId !== listingId),
        auditChain: [...prev.auditChain, entry],
      };
    });
  }

  const navigateToTab = (tab: TabId) => {
    setActiveTab(tab);
    setNavDrawerOpen(false);
  };

  const navGroups: Array<{
    heading: string;
    items: Array<{ id: TabId; label: string; icon: typeof Store; badge?: string }>;
  }> = [
    {
      heading: 'Marketplace',
      items: [
        { id: 'marketplace', label: lang.nav.marketplace, icon: Store },
        { id: 'shop-cockpit', label: lang.nav.shopCockpit, icon: Store },
        { id: 'member-barter', label: lang.nav.memberBarter, icon: ArrowLeftRight },
        { id: 'harvest-events', label: lang.nav.harvestEvents, icon: Sprout },
      ],
    },
    {
      heading: 'Community & Governance',
      items: [
        { id: 'requests', label: lang.nav.requests, icon: MessageSquarePlus },
        { id: 'talents', label: lang.nav.talents, icon: Briefcase },
        { id: 'houses', label: lang.nav.houses, icon: Home },
        { id: 'academy', label: lang.nav.academy, icon: GraduationCap },
        { id: 'declaration', label: lang.nav.declaration, icon: ScrollText },
        { id: 'legislation', label: lang.nav.legislation, icon: Award },
        { id: 'qr-trust', label: lang.nav.qrTrust, icon: QrCode },
        { id: 'standards', label: lang.nav.standards, icon: BookOpenCheck },
        { id: 'governance', label: lang.nav.governance, icon: Scale },
      ],
    },
    {
      heading: 'Operations',
      items: [
        { id: 'chama-ledger', label: lang.nav.chamaLedger, icon: Landmark },
        { id: 'courier-hub', label: lang.nav.courierHub, icon: Truck },
        { id: 'plans-receipts', label: lang.nav.plansReceipts, icon: Coins },
      ],
    },
    {
      heading: 'Administration',
      items: [{ id: 'admin', label: 'Steward Admin', icon: Lock, badge: 'Owner' }],
    },
  ];

  const publicActiveListings = state
    ? state.listings.filter((l) => isMerchantPubliclyActive(l.merchantName, adminLedger))
    : [];

  return (
    <div className={phonePreviewMode ? 'min-h-screen bg-slate-900 px-3 py-6' : 'min-h-screen bg-[#f4f2ec] text-[#14213d]'}>
      <div
        className={
          phonePreviewMode
            ? 'relative mx-auto max-w-[412px] overflow-x-hidden rounded-[36px] border-[8px] border-slate-950 bg-[#f4f2ec] text-[#14213d] shadow-2xl'
            : 'min-h-screen bg-[#f4f2ec] text-[#14213d]'
        }
      >
        {/* LEFT POP-OUT NAVIGATION DRAWER */}
        {navDrawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#08162b]/60 backdrop-blur-[1px]"
              onClick={() => setNavDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside
              aria-label="Goshen portal navigation"
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#0b1f3b] text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/icon-192.png"
                    alt="Goshen Market"
                    className="h-8 w-8 rounded-lg shadow-xs"
                  />
                  <div>
                    <div className="text-sm font-extrabold leading-none tracking-tight text-white">
                      GOSHEN<span className="text-[#f4d08a]">MARKET</span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-300">
                      Portal Navigator
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNavDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-3">
                {navGroups.map((group) => (
                  <div key={group.heading} className="mb-4">
                    <div className="px-2.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#f4d08a]">
                      {group.heading}
                    </div>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateToTab(item.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                              active
                                ? 'bg-[#c8963e] text-white shadow-xs'
                                : 'text-slate-200 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{item.label}</span>
                            </span>
                            {item.badge && (
                              <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#f4d08a]">
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 p-3 text-xs">
                {firebaseUser ? (
                  <div className="space-y-2 rounded-xl bg-white/5 p-2.5">
                    <div className="flex items-center gap-2">
                      {firebaseUser.photoURL ? (
                        <img
                          src={firebaseUser.photoURL}
                          alt=""
                          className="h-7 w-7 rounded-full border border-[#f4d08a]/50"
                        />
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c8963e] text-xs font-extrabold text-white">
                          {(firebaseUser.email ?? 'U')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-bold text-white">
                          {firebaseUser.displayName ?? 'Signed-in Member'}
                        </div>
                        <div className="truncate text-[10px] text-slate-300">
                          {firebaseUser.email}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void handleGoogleSignOut();
                      }}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/20"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      void handleGoogleSignIn();
                      setNavDrawerOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 font-extrabold text-[#13315c] shadow-xs hover:bg-slate-100"
                  >
                    <LogIn className="h-4 w-4 text-[#c8963e]" />
                    Sign in with Google
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}

      {/* TOP UTILITY BAR */}
      <div className="bg-[#08162b] text-[11px] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 font-semibold text-[#f4d08a]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero Behavioral Tracking (Bezalel Pillar 8)
            </span>
            <span className="hidden text-slate-400 md:inline">•</span>
            <span className="hidden md:inline">
              Believers First, Serving All Humanity &amp; Creation
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Visual 6-Theme Swatch Picker (Saved Per User) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setThemeMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded bg-[#13315c] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#1b4378]"
              >
                <Palette className="h-3.5 w-3.5 text-[#f4d08a]" />
                <span>
                  {THEME_OPTIONS.find((t) => t.id === theme)?.name ?? 'Themes'}
                </span>
              </button>

              {themeMenuOpen && (
                <div className="absolute left-0 top-7 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-2.5 text-slate-800 shadow-2xl sm:left-auto sm:right-0">
                  <div className="px-2 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                    Choose Your Theme (7 Rainbow Colors)
                  </div>
                  <div className="mx-2 mb-2 flex h-1.5 overflow-hidden rounded-full">
                    {THEME_OPTIONS.map((opt) => (
                      <span
                        key={opt.id}
                        className="flex-1"
                        style={{ backgroundColor: opt.behindTheScenes.spectrumHex }}
                      />
                    ))}
                  </div>
                  <div className="space-y-1">
                    {THEME_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setTheme(opt.id);
                          setThemeMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition ${
                          theme === opt.id
                            ? 'bg-amber-50 font-extrabold ring-1 ring-[#c8963e]'
                            : 'hover:bg-slate-100'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-slate-900">{opt.name}</div>
                          <div className="text-[10px] text-slate-500">{opt.subtitle}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {opt.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Regional Chapter Switcher */}
            <select
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              aria-label="Select regional Goshen chapter"
              className="rounded bg-[#13315c] px-1.5 py-0.5 text-[11px] font-bold text-[#f4d08a] focus:outline-none"
            >
              {REGIONAL_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id} className="text-white">
                  {ch.name}
                </option>
              ))}
            </select>

            {/* Multi-Language Switcher (100% Local Zero-Tracker i18n) */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              aria-label="Select language"
              className="rounded bg-[#13315c] px-1.5 py-0.5 text-[11px] font-bold text-white focus:outline-none"
            >
              {LANGUAGE_LIST.map((lp) => (
                <option key={lp.code} value={lp.code}>
                  {lp.label}
                </option>
              ))}
            </select>

            {/* Multi-Currency Switcher */}
            <label className="inline-flex items-center gap-1 font-semibold text-slate-200">
              <Globe2 className="h-3.5 w-3.5 text-[#f4d08a]" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                aria-label="Select display currency"
                className="rounded bg-[#13315c] px-1.5 py-0.5 text-[11px] font-bold text-white focus:outline-none"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              title="Automatic AES-256-GCM encrypted backups run silently in the background. Click to view history or restore."
              className={`hidden items-center gap-1 rounded px-2 py-0.5 font-semibold transition sm:inline-flex ${
                backupStatus === 'ERROR'
                  ? 'bg-rose-600/80 text-white hover:bg-rose-600'
                  : backupStatus === 'SAVING'
                    ? 'bg-amber-500/30 text-[#f4d08a] hover:bg-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {backupStatus === 'SAVING'
                ? 'Auto-Saving…'
                : backupStatus === 'ERROR'
                  ? 'Backup Alert'
                  : 'Auto-Backup: On'}
            </button>

            <button
              type="button"
              onClick={() => setPhonePreviewMode((p) => !p)}
              title={
                phonePreviewMode
                  ? 'Switch back to full Desktop view'
                  : 'Preview app inside a Phone frame'
              }
              className={`hidden items-center gap-1 rounded px-2 py-0.5 font-bold transition md:inline-flex ${
                phonePreviewMode
                  ? 'bg-[#c8963e] text-white'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {phonePreviewMode ? (
                <>
                  <Monitor className="h-3 w-3" />
                  Desktop View
                </>
              ) : (
                <>
                  <Smartphone className="h-3 w-3 text-[#f4d08a]" />
                  Phone View
                </>
              )}
            </button>

            {firebaseUser ? (
              <div className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2 py-0.5 text-[11px]">
                {firebaseUser.photoURL && (
                  <img
                    src={firebaseUser.photoURL}
                    alt=""
                    className="h-4 w-4 rounded-full"
                  />
                )}
                <span className="max-w-[130px] truncate font-semibold text-white">
                  {firebaseUser.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void handleGoogleSignOut();
                  }}
                  title="Sign out"
                  className="rounded p-0.5 text-slate-300 hover:bg-white/15 hover:text-white"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  void handleGoogleSignIn();
                }}
                className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#13315c] transition hover:bg-slate-100"
              >
                <LogIn className="h-3 w-3 text-[#c8963e]" />
                Sign in with Google
              </button>
            )}

            <button
              onClick={() => navigateToTab('admin')}
              title="Private Stewardship Admin & Joseph Storehouse"
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-bold transition ${
                activeTab === 'admin'
                  ? 'bg-[#c8963e] text-white'
                  : 'bg-white/10 text-[#f4d08a] hover:bg-white/20'
              }`}
            >
              <Lock className="h-3 w-3" />
              Steward Admin
            </button>

            <span
              className={`inline-flex items-center gap-1 font-semibold ${
                isOnline ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {isOnline ? 'Local-First Ready' : 'Offline Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* FLAGSHIP COMMERCE HEADER */}
      <header className="sticky top-0 z-30 bg-[#13315c] text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          {/* Left Navigation Menu Toggle */}
          <button
            type="button"
            onClick={() => setNavDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-extrabold text-white transition hover:bg-white/20"
          >
            <Menu className="h-5 w-5 text-[#f4d08a]" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          {/* Brand Logo */}
          <button
            onClick={() => {
              navigateToTab('marketplace');
              setPillarFilter(0);
              setActiveShopFilter(null);
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <img src="/icon-192.png" alt="Goshen Market" className="h-9 w-9 rounded-lg shadow-xs" />
            <div>
              <div className="text-lg font-extrabold leading-none tracking-tight text-white">
                GOSHEN<span className="text-[#f4d08a]">MARKET</span>
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-slate-300">
                Consecrated Commerce
              </div>
            </div>
          </button>

          {/* Deliver-To Local House Selector */}
          <div className="hidden items-center gap-1.5 rounded-xl bg-white/8 px-2.5 py-1.5 lg:flex">
            <MapPin className="h-4 w-4 text-[#f4d08a]" />
            <div className="leading-tight">
              <div className="text-[10px] text-slate-300">Deliver to House</div>
              <select
                value={deliveryHouse}
                onChange={(e) => setDeliveryHouse(e.target.value)}
                className="bg-transparent text-xs font-bold text-white focus:outline-none"
              >
                {(state?.houses ?? []).map((h) => (
                  <option key={h.id} value={h.name} className="text-slate-900">
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Global Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setActiveTab('marketplace');
            }}
            className="flex min-w-[240px] flex-1 overflow-hidden rounded-xl bg-white shadow-xs ring-2 ring-transparent focus-within:ring-[#c8963e]"
          >
            <select
              value={pillarFilter}
              onChange={(e) => {
                setPillarFilter(Number(e.target.value));
                setActiveTab('marketplace');
              }}
              aria-label="Filter by Goshen Pillar"
              className="hidden shrink-0 whitespace-nowrap border-r border-slate-200 bg-slate-100 px-3 text-xs font-bold text-[#13315c] focus:outline-none sm:block"
            >
              <option value={0}>All Pillars</option>
              {EIGHT_PILLARS.map((p) => (
                <option key={p.id} value={p.id}>
                  P{p.id}: {p.name.split(' ')[0]}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'marketplace') setActiveTab('marketplace');
              }}
              placeholder={lang.searchPlaceholder}
              className="w-full px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              aria-label="Search marketplace"
              className="bg-[#c8963e] px-4 text-white transition hover:bg-[#b08030]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Right Quick Actions & Basket */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('legislation')}
              className={`hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition md:inline-flex ${
                activeTab === 'legislation'
                  ? 'bg-[#c8963e] text-white'
                  : 'bg-white/10 text-[#f4e6c8] hover:bg-white/20'
              }`}
            >
              <Award className="h-4 w-4" />
              Sell on Goshen
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl bg-[#c8963e] px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#d6a34a]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Basket</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0b1f3b] px-1.5 text-[11px] font-extrabold text-[#f4d08a]">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        {!state ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading local-first Goshen Market vault…
          </div>
        ) : activeTab === 'marketplace' ? (
          <MarketplaceView
            listings={publicActiveListings}
            boardPosts={state.boardPosts}
            talentPitches={state.talentPitches}
            workshops={state.workshops}
            visitSeed={visitSeed}
            currency={currency}
            lang={lang}
            activeChapterName={activeChapter.name}
            searchQuery={searchQuery}
            pillarFilter={pillarFilter}
            activeShopFilter={activeShopFilter}
            externalSelectedListing={botSelectedListing}
            onClearExternalListing={() => setBotSelectedListing(null)}
            onSetPillarFilter={setPillarFilter}
            onSetActiveShopFilter={setActiveShopFilter}
            onAddToCart={handleAddToCart}
            onJoinGroupBuy={handleJoinGroupBuy}
            onAddListing={handleAddListing}
            onVerifyToken={(token) => {
              setVerifyTokenSeed(token);
              setActiveTab('qr-trust');
            }}
            onOpenConciliation={handleOpenConciliation}
            onStartSelling={() => setActiveTab('legislation')}
            onReadDeclaration={() => setActiveTab('declaration')}
            onOpenRequestsHub={() => setActiveTab('requests')}
            onOpenTalentsHub={() => setActiveTab('talents')}
          />
        ) : (
          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Loading portal module…
              </div>
            }
          >
            {activeTab === 'requests' ? (
              <CommunityRequestsView
                posts={state.boardPosts}
                listings={publicActiveListings}
                officeTickets={state.officeTickets}
                registeredMember={state.registeredMember}
                onSignInMember={handleSignInMember}
                onSignOutMember={handleSignOutMember}
                onCreatePost={handleCreateBoardPost}
                onReplyOutright={handleReplyOutright}
                onContactOffice={handleContactOffice}
                onResolveOfficeTicket={handleResolveOfficeTicket}
                onVisitShop={(merchantName) => {
                  setActiveShopFilter(merchantName);
                  setPillarFilter(0);
                  setActiveTab('marketplace');
                }}
              />
            ) : activeTab === 'talents' ? (
              <TalentPitchView
                pitches={state.talentPitches}
                workshops={state.workshops}
                onAddPitch={handleAddTalentPitch}
                onReserveWorkshopSeat={handleReserveWorkshopSeat}
              />
            ) : activeTab === 'admin' ? (
              <StewardshipAdminView
                currency={currency}
                activeTheme={theme}
                onSelectTheme={setTheme}
                activeChapterName={activeChapter.name}
                certifierKid={state.certifierKey.kid}
                latestAuditHash={
                  state.auditChain[state.auditChain.length - 1]?.entryHash ?? 'GENESIS'
                }
                houses={state.houses}
                listings={state.listings}
                certificates={state.certificates}
                conciliationCases={state.conciliationCases}
                registeredMember={state.registeredMember}
                orders={state.orders}
                officeTickets={state.officeTickets}
                welfareVouchers={state.welfareVouchers}
                activeWelfareCode={state.activeWelfareCode}
                storehouseImpactUsd={storehouseImpactUsd}
                adminLedger={adminLedger}
                firebaseUser={firebaseUser}
                onGoogleSignIn={handleGoogleSignIn}
                onToggleActiveWelfareCode={handleToggleActiveWelfareCode}
                onResolveOfficeTicket={handleResolveOfficeTicket}
                onAdminSetAccountStanding={handleAdminSetAccountStanding}
                onAdminDeleteAccount={handleAdminDeleteAccount}
                onAdminRegisterAssistedAccount={handleAdminRegisterAssistedAccount}
                onAdminGrantCertificateRecord={handleAdminGrantCertificateRecord}
                onIssueQrCertificate={handleIssueCertificate}
                onToggleRevokeQr={handleToggleRevoke}
                onVerifyQrToken={(token) => {
                  setVerifyTokenSeed(token);
                  setActiveTab('qr-trust');
                }}
                onAdminToggleFeaturedListing={handleAdminToggleFeaturedListing}
                onAdminDeleteListing={handleAdminDeleteListing}
                onAssistedShopSetupForGraduate={(draft) => {
                  setSellerPrefillDraft(draft);
                  setActiveTab('legislation');
                }}
                onOpenConciliationHub={() => setActiveTab('houses')}
              />
            ) : activeTab === 'declaration' ? (
              <GoshenDeclarationView
                onShopNow={() => setActiveTab('marketplace')}
                onBecomeSeller={() => setActiveTab('legislation')}
                onVerifyQr={() => setActiveTab('qr-trust')}
              />
            ) : activeTab === 'legislation' ? (
              <SpiritualLegislationView
                records={state.legislationRecords}
                onCompleteLegislation={handleCompleteLegislation}
                prefillDraft={sellerPrefillDraft}
                onClearPrefill={() => setSellerPrefillDraft(null)}
                certifierKey={state.certifierKey}
                revokedCertIds={state.certificates
                  .filter((c) => c.revoked)
                  .map((c) => c.claims.certId)}
                onOpenProviderRules={() => {
                  setGovernanceDoc('provider-rules');
                  setActiveTab('governance');
                }}
                onOpenTrackBAcademy={() => {
                  setAcademyTrack('B');
                  setActiveTab('academy');
                }}
              />
            ) : activeTab === 'academy' ? (
              <PrequalificationAcademyView
                houses={state.houses}
                listings={state.listings}
                language={language}
                onChangeLanguage={setLanguage}
                activeChapterName={activeChapter.name}
                certifierKid={state.certifierKey.kid}
                latestAuditHash={
                  state.auditChain[state.auditChain.length - 1]?.entryHash ?? 'GENESIS'
                }
                initialTrack={academyTrack}
                onIssueGraduationQr={handleIssueCertificate}
                onVerifyQrToken={(token) => {
                  setVerifyTokenSeed(token);
                  setActiveTab('qr-trust');
                }}
                onOpenSellerGate={() => setActiveTab('legislation')}
              />
            ) : activeTab === 'governance' ? (
              <GovernancePoliciesView
                initialDoc={governanceDoc}
                onBecomeSeller={() => setActiveTab('legislation')}
                onOpenConciliationTab={() => setActiveTab('houses')}
                onOpenQrVerifier={() => setActiveTab('qr-trust')}
                onExportLocalVault={handleExportVault}
              />
            ) : activeTab === 'qr-trust' ? (
              <QrTrustStudioView
                certifierKey={state.certifierKey}
                certificates={state.certificates}
                auditChain={state.auditChain}
                initialVerifyToken={verifyTokenSeed}
                onIssueCertificate={handleIssueCertificate}
                onToggleRevoke={handleToggleRevoke}
              />
            ) : activeTab === 'houses' ? (
              <HousesConciliationView
                houses={state.houses}
                fellowshipGroups={state.fellowshipGroups}
                cases={state.conciliationCases}
                onAddFellowshipGroup={handleAddFellowshipGroup}
                onAdvanceCase={handleAdvanceCase}
                onResolveCase={handleResolveCase}
                onEscalateSafeguarding={handleEscalateSafeguarding}
                onOpenStewardAdmin={() => setActiveTab('admin')}
              />
            ) : activeTab === 'shop-cockpit' ? (
              <MerchantShopCockpitView
                listings={publicActiveListings}
                orders={state.orders}
                barterProposals={opsVault.barterProposals}
                currency={currency}
                onAddListing={handleAddListing}
                onUpdateListingPrice={handleUpdateListingPrice}
                onUpdateBarterStatus={handleUpdateBarterStatus}
                onOpenSellerGate={() => setActiveTab('legislation')}
                onVerifyQrToken={(token) => {
                  setVerifyTokenSeed(token);
                  setActiveTab('qr-trust');
                }}
              />
            ) : activeTab === 'member-barter' ? (
              <MemberBarterDashboardView
                listings={publicActiveListings}
                orders={state.orders}
                houses={state.houses}
                currency={currency}
                barterProposals={opsVault.barterProposals}
                dispatches={opsVault.dispatches}
                onCreateBarterProposal={handleCreateBarterProposal}
                onConfirmOrderQrReceipt={(ord) =>
                  handleAdvanceOrderDispatch(
                    ord,
                    'QR_RECEIPT_CONFIRMED',
                    opsVault.courierVehicles[0]?.driverSteward ?? 'House Head Witness',
                  )
                }
                onOpenOrderConciliation={handleOpenOrderConciliation}
                onVerifyQrToken={(token) => {
                  setVerifyTokenSeed(token);
                  setActiveTab('qr-trust');
                }}
                onOpenAcademy={() => setActiveTab('academy')}
              />
            ) : activeTab === 'chama-ledger' ? (
              <ChamaInvestmentLedgerView
                entries={opsVault.chamaEntries}
                fellowshipGroups={state.fellowshipGroups}
                houses={state.houses}
                currency={currency}
                onAddChamaEntry={handleAddChamaEntry}
              />
            ) : activeTab === 'courier-hub' ? (
              <SovereignCourierDispatchView
                vehicles={opsVault.courierVehicles}
                orders={state.orders}
                houses={state.houses}
                currency={currency}
                dispatches={opsVault.dispatches}
                onAddVehicle={handleAddCourierVehicle}
                onAdvanceOrderDispatch={handleAdvanceOrderDispatch}
              />
            ) : activeTab === 'harvest-events' ? (
              <HarvestEventsTestimoniesView
                harvestBatches={opsVault.harvestBatches}
                marketDays={opsVault.marketDays}
                testimonies={opsVault.testimonies}
                listings={publicActiveListings}
                houses={state.houses}
                currency={currency}
                onReserveHarvestUnits={handleReserveHarvestUnits}
                onAddHarvestBatch={handleAddHarvestBatch}
                onRsvpMarketDay={handleRsvpMarketDay}
                onAddTestimony={handleAddTestimony}
              />
            ) : activeTab === 'plans-receipts' ? (
              <StewardshipPlansReceiptsView
                receipts={opsVault.feeReceipts}
                listings={publicActiveListings}
                houses={state.houses}
                currency={currency}
                onIssueFeeReceipt={handleIssueFeeReceipt}
              />
            ) : (
              <PillarsStandardsView />
            )}
          </Suspense>
        )}
      </main>

      {state && (
        <>
          <CartDrawer
            open={cartOpen}
            cart={state.cart}
            listings={state.listings}
            orders={state.orders}
            currency={currency}
            deliveryHouse={deliveryHouse}
            activeWelfareVoucher={activeWelfareVoucher}
            onClose={() => setCartOpen(false)}
            onUpdateQty={handleUpdateCartQty}
            onPlaceOrder={handlePlaceOrder}
            onOpenOrderConciliation={handleOpenOrderConciliation}
            onOpenGovernance={(doc) => {
              setGovernanceDoc(doc);
              setActiveTab('governance');
            }}
          />

          <GoshenConciergeBot
            listings={publicActiveListings}
            houses={state.houses}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onVisitShop={(merchantName) => {
              setActiveShopFilter(merchantName);
              setPillarFilter(0);
              setActiveTab('marketplace');
            }}
            onOpenListing={(listing) => {
              setActiveTab('marketplace');
              setBotSelectedListing(listing);
            }}
            onOpenBasket={() => setCartOpen(true)}
            onPrefillSellerGate={(draft) => setSellerPrefillDraft(draft)}
            onPublishShopDirect={handleCompleteLegislation}
            onCreateBoardPost={handleCreateBoardPost}
            onContactOffice={handleContactOffice}
            onAddTalentPitch={handleAddTalentPitch}
            onAddFellowshipGroup={handleAddFellowshipGroup}
          />

          <AutoBackupStatusModal
            open={backupModalOpen}
            isOnline={isOnline}
            backupStatus={backupStatus}
            lastBackupAtIso={lastBackupAtIso}
            snapshots={backupSnapshots}
            firebaseUser={firebaseUser}
            hasDriveToken={hasDriveToken}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onClose={() => setBackupModalOpen(false)}
            onRunBackupNow={handleRunBackupNow}
            onExportReadableJson={handleExportVault}
            onApplyRestoredPayload={handleApplyRestoredPayload}
          />
        </>
      )}

      <footer className="mt-12 border-t border-slate-200 bg-[#0b1f3b] py-8 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center text-xs sm:flex-row sm:text-left">
          <div>
            <div className="text-sm font-extrabold text-white">
              GOSHEN<span className="text-[#f4d08a]">MARKET</span> — Christian Commerce &amp;
              Stewardship Portal
            </div>
            <p className="mt-1 text-slate-400">
              Consecrated Sellers • Legal + Sons of God Quality Guarantee • Local-First PWA •
              Ed25519 + COSE/CBOR Offline QR Trust
            </p>
          </div>
          <div className="space-y-1.5 text-[11px] text-slate-400 sm:text-right">
            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('academy')}
                className="font-semibold text-[#f4d08a] hover:underline"
              >
                Prequalification Academy
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setGovernanceDoc('provider-rules');
                  setActiveTab('governance');
                }}
                className="font-semibold text-[#f4d08a] hover:underline"
              >
                Provider Rules Charter
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setGovernanceDoc('terms');
                  setActiveTab('governance');
                }}
                className="font-semibold text-[#f4d08a] hover:underline"
              >
                Terms &amp; Conditions
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setGovernanceDoc('privacy');
                  setActiveTab('governance');
                }}
                className="font-semibold text-[#f4d08a] hover:underline"
              >
                Privacy &amp; Soul-Protection Policy
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  setGovernanceDoc('tbd-register');
                  setActiveTab('governance');
                }}
                className="font-semibold text-slate-300 hover:underline"
              >
                Leadership [TBD] Register
              </button>
            </div>
            <div>
              Zero Ad-Tracking • Non-Custodial P2P &amp; Barter • Matthew 18 Protected
            </div>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}

export default App;
