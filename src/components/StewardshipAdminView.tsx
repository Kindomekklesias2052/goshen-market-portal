import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Award,
  Ban,
  CheckCircle2,
  Coins,
  GraduationCap,
  HandHeart,
  KeyRound,
  Lock,
  PauseCircle,
  PlayCircle,
  Printer,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  TrendingUp,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  PREQUALIFICATION_TRACKS,
  type AcademyTrackId,
  type IssuedGraduationCertificate,
} from '../domain/academy';
import { getExpectedCheckpointKeysMap, getMinStudySecondsMap } from '../domain/academyI18n';
import {
  ATTENDANCE_MODE_LABELS,
  buildUnifiedAdminAccounts,
  type AccountRoleKind,
  type AccountStanding,
  type AdminManagedAccount,
  type LessonAttendanceMode,
  type StewardAdminLedger,
} from '../domain/adminGovernance';
import { formatMoney, type CurrencyCode } from '../domain/currency';
import type { MountainId, PillarId } from '../domain/pillars';
import type { SellerApplicationDraft } from '../domain/shopMedia';
import { THEME_OPTIONS, type ThemeId } from '../domain/themes';
import { grantStewardAttestedGraduation } from '../crypto/academyCrypto';
import { sha256Hex } from '../crypto/trust';
import type {
  ConciliationCase,
  CovenantOrder,
  IssuedCertificateRecord,
  LocalHouse,
  MarketplaceListing,
  OfficeReferralTicket,
  RegisteredMemberSession,
  WelfareSubsidyVoucher,
} from '../storage/localDb';

type AdminSubTab = 'accounts' | 'certificates' | 'moderation' | 'storehouse';

interface StewardshipAdminViewProps {
  currency: CurrencyCode;
  activeTheme?: ThemeId;
  onSelectTheme?: (id: ThemeId) => void;
  activeChapterName: string;
  certifierKid: string;
  latestAuditHash: string;
  houses: LocalHouse[];
  listings: MarketplaceListing[];
  certificates: IssuedCertificateRecord[];
  conciliationCases: ConciliationCase[];
  registeredMember: RegisteredMemberSession | null;
  orders: CovenantOrder[];
  officeTickets: OfficeReferralTicket[];
  welfareVouchers: WelfareSubsidyVoucher[];
  activeWelfareCode: string | null;
  storehouseImpactUsd: number;
  adminLedger: StewardAdminLedger;
  firebaseUser?: User | null;
  onGoogleSignIn?: () => Promise<void>;
  onToggleActiveWelfareCode: (code: string | null) => void;
  onResolveOfficeTicket: (ticketId: string, assignedMerchant: string) => void;
  onAdminSetAccountStanding: (input: {
    account: AdminManagedAccount;
    nextStanding: Exclude<AccountStanding, 'DELETED'>;
    reason: string;
  }) => void;
  onAdminDeleteAccount: (account: AdminManagedAccount, reason: string) => void;
  onAdminRegisterAssistedAccount: (input: {
    displayName: string;
    ownerOrPersonName: string;
    houseName: string;
    roleKind: AccountRoleKind;
  }) => void;
  onAdminGrantCertificateRecord: (input: {
    cert: IssuedGraduationCertificate;
    attendanceMode: LessonAttendanceMode;
    instructorNote: string;
  }) => void;
  onIssueQrCertificate: (input: {
    merchantName: string;
    houseName: string;
    pillarId: PillarId;
    mountain: MountainId;
    batchCode: string;
    validDays: number;
  }) => string;
  onToggleRevokeQr: (certId: string) => void;
  onVerifyQrToken: (token: string) => void;
  onAdminToggleFeaturedListing: (listingId: string) => void;
  onAdminDeleteListing: (listingId: string, title: string) => void;
  onAssistedShopSetupForGraduate: (draft: SellerApplicationDraft) => void;
  onOpenConciliationHub: () => void;
}

const DEMO_ADMIN_PIN = 'GOSHEN-STEWARD-2026';
const OWNER_ADMIN_EMAIL = 'k.mwangi012@gmail.com';

const SUSTAINABILITY_STREAMS = [
  {
    title: '1. Voluntary Consecrated Merchant Stewardship Dues',
    model: 'Affordable monthly/annual platform stewardship subscription per active shop',
    purpose: 'Covers sovereign off-grid server hosting, Bezalel engineering, and zero-ad infrastructure.',
  },
  {
    title: '2. Peer Inspection & Ed25519 QR Certification Fees',
    model: 'Modest cost-recovery fee per farm/housing/wellness site audit & QR batch issuance',
    purpose: 'Funds independent peer working groups, lab testing, and regional House inspections.',
  },
  {
    title: '3. Voluntary Joseph Storehouse & Welfare Trade Pledge',
    model: 'Merchant-selected % (e.g., 5%–15%) allocated from fulfilled trades',
    purpose: 'Directly funds storm-house dry staples, widows/medical welfare, and Shmita debt relief.',
  },
  {
    title: '4. Sovereign Logistics & Group Bulk-Buy Coordination',
    model: 'Transparent 2%–4% coordination margin on shared Pillar 6 courier hubs & bulk runs',
    purpose: 'Sustains regional cold-chain vans while still saving families 15%–30% over retail.',
  },
  {
    title: '5. Ethical Spotlight & 7-Mountain Guild Summits',
    model: 'Zero-tracking featured shop slots, Market Day booths & investor pitch days',
    purpose: 'Generates recurring ministry outreach income without behavioral ads or data resale.',
  },
  {
    title: '6. Covenant Investment & Table Banking Facilitation',
    model: 'Charter drafting, legal/stewardship advisory & audit anchoring for co-op ventures',
    purpose: 'Equips Goshen communities to own mills, land, clinics, and schools debt-free.',
  },
];

export function StewardshipAdminView({
  currency,
  activeTheme,
  onSelectTheme,
  activeChapterName,
  certifierKid,
  latestAuditHash,
  houses,
  listings,
  certificates,
  conciliationCases,
  registeredMember,
  orders,
  officeTickets,
  welfareVouchers,
  activeWelfareCode,
  storehouseImpactUsd,
  adminLedger,
  firebaseUser,
  onGoogleSignIn,
  onToggleActiveWelfareCode,
  onResolveOfficeTicket,
  onAdminSetAccountStanding,
  onAdminDeleteAccount,
  onAdminRegisterAssistedAccount,
  onAdminGrantCertificateRecord,
  onIssueQrCertificate,
  onToggleRevokeQr,
  onVerifyQrToken,
  onAdminToggleFeaturedListing,
  onAdminDeleteListing,
  onAssistedShopSetupForGraduate,
  onOpenConciliationHub,
}: StewardshipAdminViewProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showOfflineFallback, setShowOfflineFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState<AdminSubTab>('accounts');

  // Account management state
  const [accountQuery, setAccountQuery] = useState('');
  const [standingFilter, setStandingFilter] = useState<'ALL' | AccountStanding>('ALL');
  const [actionReason, setActionReason] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Assisted account registration (for non-tech-savvy members)
  const [assistDisplayName, setAssistDisplayName] = useState('');
  const [assistPersonName, setAssistPersonName] = useState('');
  const [assistHouseName, setAssistHouseName] = useState(
    houses[0]?.name ?? 'Bethany Valley House',
  );
  const [assistRoleKind, setAssistRoleKind] = useState<AccountRoleKind>('REGISTERED_MEMBER');

  // Direct Certificate Granting (for physical / live online attendance)
  const [grantRecipientName, setGrantRecipientName] = useState('');
  const [grantTrackId, setGrantTrackId] = useState<AcademyTrackId>('B');
  const [grantHouseName, setGrantHouseName] = useState(
    houses[0]?.name ?? 'Bethany Valley House',
  );
  const [grantAttendanceMode, setGrantAttendanceMode] =
    useState<LessonAttendanceMode>('PHYSICAL_IN_PERSON');
  const [grantInstructorName, setGrantInstructorName] = useState(
    'Elder Samuel K. (Steward Council)',
  );
  const [grantInstructorNote, setGrantInstructorNote] = useState(
    'Completed all 9 Goshen modules via physical in-person Ekklesia teaching & oral discernment.',
  );
  const [unlockDeviceForAssistedShop, setUnlockDeviceForAssistedShop] = useState(true);
  const [selectedGrantedCertId, setSelectedGrantedCertId] = useState<string | null>(
    adminLedger.adminGrantedCerts[0]?.certId ?? null,
  );
  const [grantedQrDataUrl, setGrantedQrDataUrl] = useState<string>('');

  // Simulator sliders
  const [activeMerchants, setActiveMerchants] = useState(80);
  const [avgMonthlyTradeUsd, setAvgMonthlyTradeUsd] = useState(1200);
  const [monthlyDuesUsd, setMonthlyDuesUsd] = useState(15);
  const [voluntaryPledgePct, setVoluntaryPledgePct] = useState(5);

  const monthlyDuesTotal = activeMerchants * monthlyDuesUsd;
  const monthlyGmv = activeMerchants * avgMonthlyTradeUsd;
  const monthlyStorehouseWelfare = (monthlyGmv * voluntaryPledgePct) / 100;
  const monthlyMinistryWork = monthlyDuesTotal * 0.4 + monthlyStorehouseWelfare * 0.35;
  const monthlyCommunityWelfare = monthlyStorehouseWelfare * 0.65;
  const monthlyTechOps = monthlyDuesTotal * 0.6;

  const allAccounts = buildUnifiedAdminAccounts({
    listings,
    registeredMember,
    ledger: adminLedger,
  });

  const filteredAccounts = allAccounts.filter((acc) => {
    if (standingFilter !== 'ALL' && acc.standing !== standingFilter) return false;
    if (!accountQuery.trim()) return true;
    const q = accountQuery.toLowerCase();
    return (
      acc.displayName.toLowerCase().includes(q) ||
      acc.ownerOrPersonName.toLowerCase().includes(q) ||
      acc.houseName.toLowerCase().includes(q)
    );
  });

  const activeGrantedCert =
    adminLedger.adminGrantedCerts.find((c) => c.certId === selectedGrantedCertId) ??
    adminLedger.adminGrantedCerts[0] ??
    null;

  useEffect(() => {
    let mounted = true;
    if (activeGrantedCert?.qrToken) {
      QRCode.toDataURL(activeGrantedCert.qrToken, { width: 170, margin: 1 })
        .then((url) => {
          if (mounted) setGrantedQrDataUrl(url);
        })
        .catch(() => {
          if (mounted) setGrantedQrDataUrl('');
        });
    } else {
      setGrantedQrDataUrl('');
    }
    return () => {
      mounted = false;
    };
  }, [activeGrantedCert]);

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim().toUpperCase() === DEMO_ADMIN_PIN) {
      setUnlocked(true);
      setError(null);
    } else {
      setError('Invalid Steward Admin Access Code.');
    }
  }

  function handleCreateAssistedAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!assistDisplayName.trim()) return;
    onAdminRegisterAssistedAccount({
      displayName: assistDisplayName.trim(),
      ownerOrPersonName: assistPersonName.trim() || assistDisplayName.trim(),
      houseName: assistHouseName,
      roleKind: assistRoleKind,
    });
    setStatusFeedback(
      `Registered assisted account "${assistDisplayName.trim()}" under ${assistHouseName}.`,
    );
    setAssistDisplayName('');
    setAssistPersonName('');
  }

  async function handleGrantAttendanceCertificate(e: React.FormEvent) {
    e.preventDefault();
    const cleanRecipient = grantRecipientName.trim();
    if (!cleanRecipient) return;

    const track = PREQUALIFICATION_TRACKS[grantTrackId];
    const houseObj = houses.find((h) => h.name === grantHouseName) ?? houses[0];
    const houseHeadSigner = houseObj ? houseObj.houseHead : 'Local House Head';
    const now = new Date();
    const exp = new Date(now.getTime() + track.validityDays * 86400 * 1000);
    const saltedHash = sha256Hex(
      `${cleanRecipient}|${grantHouseName}|${grantAttendanceMode}|${now.toISOString()}`,
    );
    const saltedCovenantId = `GSH-ID-${saltedHash.slice(0, 10).toUpperCase()}`;
    const batchCode = `ADMIN-GRANT-T${track.id}-${saltedCovenantId}`;

    const qrToken = onIssueQrCertificate({
      merchantName: `${cleanRecipient} (Steward Granted Track ${track.id})`,
      houseName: grantHouseName,
      pillarId: track.defaultPillarId,
      mountain: track.defaultMountain,
      batchCode,
      validDays: track.validityDays,
    });

    const certId = `ADM-T${track.id}-${now.getFullYear()}-${String(
      adminLedger.adminGrantedCerts.length + 1,
    ).padStart(3, '0')}`;

    const wormDigest = sha256Hex(`${latestAuditHash}|${certId}|${qrToken}`);

    const cert: IssuedGraduationCertificate = {
      certId,
      trackId: track.id,
      trackTitle: track.fullTitle,
      graduateName: cleanRecipient,
      saltedCovenantId,
      houseName: grantHouseName,
      chapterName: activeChapterName,
      houseHeadSigner,
      stewardSigner: grantInstructorName.trim() || 'Steward Admin',
      scorePct: 100,
      issuedAtIso: now.toISOString().slice(0, 10),
      expiresAtIso: exp.toISOString().slice(0, 10),
      issuerKid: certifierKid,
      wormDigest,
      qrToken,
    };

    await grantStewardAttestedGraduation({
      certificate: cert,
      unlockDeviceLessonsForAssistedSetup: unlockDeviceForAssistedShop,
      minSecondsByModule: getMinStudySecondsMap(),
      expectedCheckpoints: getExpectedCheckpointKeysMap(),
    });

    onAdminGrantCertificateRecord({
      cert,
      attendanceMode: grantAttendanceMode,
      instructorNote:
        grantInstructorNote.trim() || ATTENDANCE_MODE_LABELS[grantAttendanceMode],
    });

    setSelectedGrantedCertId(certId);
    setGrantRecipientName('');
    setStatusFeedback(
      `Granted & signed Ed25519 QR Certificate ${certId} (Track ${track.id}) for ${cleanRecipient} (${ATTENDANCE_MODE_LABELS[grantAttendanceMode]}).`,
    );
  }

  if (!unlocked) {
    const signedInEmail = firebaseUser?.email?.toLowerCase() ?? null;
    const isAuthorizedOwner = signedInEmail === OWNER_ADMIN_EMAIL.toLowerCase();
    const isWrongAccount = Boolean(signedInEmail && !isAuthorizedOwner);

    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#13315c]/20 bg-white p-8 shadow-md">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#13315c] text-[#f4d08a]">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-[#13315c]">
          Executive &amp; Pastoral Steward Admin Console
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          <strong>Account lifecycle authority (Hold, Suspend, Delete), Physical/Online Attendance
          Certificate Granting, Joseph Storehouse reserves, and Ministry Income ledgers</strong> are
          locked exclusively to the authorized owner Google account.
        </p>

        {isAuthorizedOwner ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Verified Owner: {firebaseUser?.email}
            </div>
            <button
              type="button"
              onClick={() => {
                setUnlocked(true);
                setError(null);
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#13315c] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#1b4378]"
            >
              <Unlock className="h-4 w-4 text-[#f4d08a]" />
              Enter Steward Admin Console
            </button>
          </div>
        ) : isWrongAccount ? (
          <div className="mt-5 space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-rose-800">
              <Ban className="h-5 w-5 text-rose-600" />
              Access Restricted
            </div>
            <p className="text-xs text-rose-700">
              You are signed in as <strong>{firebaseUser?.email}</strong>. Steward Admin access is
              locked exclusively to <strong>{OWNER_ADMIN_EMAIL}</strong>.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {onGoogleSignIn && (
              <button
                type="button"
                onClick={() => {
                  void onGoogleSignIn();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#13315c] px-4 py-3 text-sm font-extrabold text-white hover:bg-[#1b4378]"
              >
                <ShieldCheck className="h-4 w-4 text-[#f4d08a]" />
                Sign in with Authorized Owner Google Account
              </button>
            )}

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowOfflineFallback((v) => !v)}
                className="text-[11px] font-semibold text-slate-500 underline hover:text-slate-700"
              >
                {showOfflineFallback
                  ? 'Hide offline local steward PIN'
                  : 'Offline with no internet? Use local steward PIN'}
              </button>
            </div>

            {showOfflineFallback && (
              <form onSubmit={handleUnlock} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Offline Steward Council Access Code
                  </label>
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="Enter steward access code"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm"
                  />
                </div>
                {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-slate-900"
                >
                  <KeyRound className="h-4 w-4 text-[#f4d08a]" />
                  Unlock Offline Steward Admin
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    );
  }

  const activeCount = allAccounts.filter((a) => a.standing === 'ACTIVE').length;
  const holdCount = allAccounts.filter((a) => a.standing === 'ON_HOLD').length;
  const suspendedCount = allAccounts.filter((a) => a.standing === 'SUSPENDED').length;

  return (
    <div className="space-y-6">
      {/* ADMIN CONSOLE HERO & NAVIGATION */}
      <section className="rounded-3xl bg-[#0b1f3b] p-6 text-white shadow-md sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <Unlock className="h-3.5 w-3.5" />
              Executive Steward Authority Unlocked • WORM Audit Anchored
            </span>
            <h2 className="mt-2 text-2xl font-extrabold">
              Goshen Steward Admin &amp; Pastoral Governance Console
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Grant certificates for physical/online lesson graduates, hold/suspend/delete accounts,
              moderate listings &amp; referrals, and steward private Joseph Storehouse reserves.
            </p>
          </div>
          <button
            onClick={() => setUnlocked(false)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            <Lock className="h-3.5 w-3.5 text-[#f4d08a]" />
            Lock Admin Console
          </button>
        </div>

        {/* 4 ADMIN COMMAND TABS */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            {
              id: 'accounts' as const,
              label: `1. Accounts: Hold / Suspend / Delete (${allAccounts.length})`,
              icon: Users,
            },
            {
              id: 'certificates' as const,
              label: `2. Grant Physical/Online Certificates (${adminLedger.adminGrantedCerts.length})`,
              icon: GraduationCap,
            },
            {
              id: 'moderation' as const,
              label: `3. Listings, Referrals & Safeguarding (${listings.length})`,
              icon: ShieldAlert,
            },
            {
              id: 'storehouse' as const,
              label: '4. Joseph Storehouse, Income & Themes',
              icon: HandHeart,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = adminTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setAdminTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition ${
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

      {statusFeedback && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{statusFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            className="text-emerald-800 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* =====================================================================
          TAB 1: ACCOUNT AUTHORITY — HOLD, SUSPEND, REINSTATE, DELETE & ASSIST
          ===================================================================== */}
      {adminTab === 'accounts' && (
        <section className="space-y-6">
          {/* KPI Strip */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-emerald-200 bg-white p-4">
              <div className="text-[11px] font-extrabold uppercase text-emerald-800">
                Active Accounts
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#13315c]">{activeCount}</div>
              <div className="text-[11px] text-slate-500">Full Marketplace &amp; House standing</div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-white p-4">
              <div className="text-[11px] font-extrabold uppercase text-amber-800">On Hold</div>
              <div className="mt-1 text-2xl font-extrabold text-amber-700">{holdCount}</div>
              <div className="text-[11px] text-slate-500">Paused pending inspection/review</div>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-white p-4">
              <div className="text-[11px] font-extrabold uppercase text-rose-800">Suspended</div>
              <div className="mt-1 text-2xl font-extrabold text-rose-700">{suspendedCount}</div>
              <div className="text-[11px] text-slate-500">Listings hidden &amp; QR seals revoked</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-extrabold uppercase text-[#8a5d14]">
                Admin-Certified Graduates
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#13315c]">
                {adminLedger.adminGrantedCerts.length}
              </div>
              <div className="text-[11px] text-slate-500">Physical &amp; live online classes</div>
            </div>
          </div>

          {/* Assisted Account Onboarding for Non-Tech-Savvy Members */}
          <form
            onSubmit={handleCreateAssistedAccount}
            className="rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-5"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#13315c]">
              <UserPlus className="h-4 w-4 text-[#c8963e]" />
              Assisted Account Registration (For Non-Tech-Savvy Elders, Farmers &amp; Artisans)
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Register a member or shop account directly on their behalf, then grant their physical/online
              lesson certificate in Tab 2.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-5">
              <input
                required
                value={assistDisplayName}
                onChange={(e) => setAssistDisplayName(e.target.value)}
                placeholder="Shop or Member Name"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                value={assistPersonName}
                onChange={(e) => setAssistPersonName(e.target.value)}
                placeholder="Owner / Person Full Name"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <select
                value={assistHouseName}
                onChange={(e) => setAssistHouseName(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {houses.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
              <select
                value={assistRoleKind}
                onChange={(e) => setAssistRoleKind(e.target.value as AccountRoleKind)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="REGISTERED_MEMBER">Covenant Member</option>
                <option value="PROVIDER_SHOP">Provider / Shop Owner</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-[#13315c] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1b4378]"
              >
                + Register Account
              </button>
            </div>
          </form>

          {/* Search, Filter & Reason Input */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <h3 className="text-base font-extrabold text-[#13315c]">
                Account Directory &amp; Steward Enforcement (Hold • Suspend • Reinstate • Delete)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="search"
                    value={accountQuery}
                    onChange={(e) => setAccountQuery(e.target.value)}
                    placeholder="Search shop, owner, house..."
                    className="rounded-xl border border-slate-300 py-1.5 pl-8 pr-3 text-xs"
                  />
                </div>
                <select
                  value={standingFilter}
                  onChange={(e) =>
                    setStandingFilter(e.target.value as 'ALL' | AccountStanding)
                  }
                  className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>
            </div>

            <div className="mt-3">
              <input
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                placeholder="Steward Audit Reason for next Hold / Suspend / Delete action (e.g., 'Pending farm site inspection' or 'Matthew 18 Stage 3 probation')..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-[#0b1f3b] text-[11px] uppercase text-[#f4e6c8]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-extrabold">Account / Shop</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Role &amp; House</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Standing</th>
                    <th className="px-3.5 py-2.5 font-extrabold">Admin Authority Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredAccounts.map((acc) => {
                    const isDeleting = confirmDeleteKey === acc.accountKey;
                    const defaultReason =
                      actionReason.trim() || 'Steward Council administrative action';
                    return (
                      <tr key={acc.accountKey} className="align-top hover:bg-slate-50/80">
                        <td className="px-3.5 py-3">
                          <div className="font-extrabold text-[#13315c]">{acc.displayName}</div>
                          <div className="text-[11px] text-slate-600">
                            Person/Steward: {acc.ownerOrPersonName}
                            {acc.listingsCount > 0 ? ` • ${acc.listingsCount} listing(s)` : ''}
                          </div>
                          {acc.certId && (
                            <div className="mt-0.5 font-mono text-[10px] font-bold text-emerald-700">
                              Granted Cert: {acc.certId} (Track {acc.grantedTrack})
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                            {acc.roleKind.replace('_', ' ')}
                          </span>
                          <div className="mt-1 text-[11px] text-slate-600">{acc.houseName}</div>
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                              acc.standing === 'ACTIVE'
                                ? 'bg-emerald-100 text-emerald-900'
                                : acc.standing === 'ON_HOLD'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-rose-100 text-rose-900'
                            }`}
                          >
                            {acc.standing}
                          </span>
                          {acc.standingReason && (
                            <div className="mt-1 max-w-[220px] text-[10px] text-slate-500">
                              {acc.standingReason}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {acc.standing !== 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAdminSetAccountStanding({
                                    account: acc,
                                    nextStanding: 'ACTIVE',
                                    reason: actionReason.trim() || 'Reinstated to active covenant standing',
                                  });
                                  setActionReason('');
                                  setStatusFeedback(`Reinstated "${acc.displayName}" to ACTIVE.`);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800"
                              >
                                <PlayCircle className="h-3.5 w-3.5" />
                                Reinstate
                              </button>
                            )}

                            {acc.standing !== 'ON_HOLD' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAdminSetAccountStanding({
                                    account: acc,
                                    nextStanding: 'ON_HOLD',
                                    reason:
                                      actionReason.trim() ||
                                      'Placed on administrative hold pending Steward review',
                                  });
                                  setActionReason('');
                                  setStatusFeedback(
                                    `Placed "${acc.displayName}" ON HOLD (listings paused from public view).`,
                                  );
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                              >
                                <PauseCircle className="h-3.5 w-3.5" />
                                Hold
                              </button>
                            )}

                            {acc.standing !== 'SUSPENDED' && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAdminSetAccountStanding({
                                    account: acc,
                                    nextStanding: 'SUSPENDED',
                                    reason:
                                      actionReason.trim() ||
                                      'Suspended by Steward Admin & QR seals revoked',
                                  });
                                  setActionReason('');
                                  setStatusFeedback(
                                    `Suspended "${acc.displayName}" — listings hidden and active QR certificates revoked.`,
                                  );
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-800"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                Suspend
                              </button>
                            )}

                            {!isDeleting ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(acc.accountKey)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 ring-1 ring-rose-300">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onAdminDeleteAccount(acc, defaultReason);
                                    setConfirmDeleteKey(null);
                                    setActionReason('');
                                    setStatusFeedback(
                                      `Permanently deleted "${acc.displayName}", removed listings/media, and logged WORM erasure hash.`,
                                    );
                                  }}
                                  className="rounded bg-rose-700 px-2 py-0.5 text-[10px] font-extrabold text-white"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-1 text-[10px] font-bold text-slate-600"
                                >
                                  Cancel
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Steward Governance Audit Log */}
          {adminLedger.actionHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h4 className="text-sm font-extrabold text-[#13315c]">
                Recent Steward Governance Actions ({adminLedger.actionHistory.length})
              </h4>
              <div className="mt-3 space-y-2">
                {adminLedger.actionHistory.slice(0, 8).map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-[#13315c]">{act.action}</span> →{' '}
                      <strong>{act.targetName}</strong> —{' '}
                      <span className="text-slate-600">{act.reason}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">
                      {act.atIso.slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          TAB 2: GRANT CERTIFICATES FOR PHYSICAL / ONLINE LESSONS (NON-TECH-SAVVY)
          ===================================================================== */}
      {adminTab === 'certificates' && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-[#c8963e]/50 bg-[#fbf8f1] p-5">
            <div className="flex items-start gap-3">
              <GraduationCap className="mt-0.5 h-6 w-6 shrink-0 text-[#c8963e]" />
              <div>
                <h3 className="text-base font-extrabold text-[#13315c]">
                  Direct Steward Certificate Granting (Physical &amp; Live Online Class Graduates)
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                  Use this authority to grant official Ed25519 + AES-256-GCM Commissioning QR
                  Certificates to farmers, elders, artisans, and members who are not tech-savvy
                  enough for self-paced browser exams, after verifying they completed the teachings
                  in physical classes, demonstration farms, or live online ministry sessions.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => void handleGrantAttendanceCertificate(e)}
              className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
            >
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Graduate / Member Full Name
                </label>
                <input
                  required
                  value={grantRecipientName}
                  onChange={(e) => setGrantRecipientName(e.target.value)}
                  placeholder="e.g., Mama Esther Muthoni"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Certification Track to Grant
                </label>
                <select
                  value={grantTrackId}
                  onChange={(e) => setGrantTrackId(e.target.value as AcademyTrackId)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  <option value="A">Track A — Covenant Member &amp; Chama Participant</option>
                  <option value="B">
                    Track B — Consecrated Product/Service Provider (Unlocks Shop!)
                  </option>
                  <option value="C">Track C — Local House Steward &amp; Peer Inspector</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  5–15 Person Local House
                </label>
                <select
                  value={grantHouseName}
                  onChange={(e) => setGrantHouseName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {houses.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name} (Head: {h.houseHead})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Verified Lesson Attendance Mode
                </label>
                <select
                  value={grantAttendanceMode}
                  onChange={(e) =>
                    setGrantAttendanceMode(e.target.value as LessonAttendanceMode)
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {(Object.keys(ATTENDANCE_MODE_LABELS) as LessonAttendanceMode[]).map((mode) => (
                    <option key={mode} value={mode}>
                      {ATTENDANCE_MODE_LABELS[mode]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Attesting Teacher / Commissioning Steward
                </label>
                <input
                  value={grantInstructorName}
                  onChange={(e) => setGrantInstructorName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Attendance / Oral Verification Note
                </label>
                <input
                  value={grantInstructorNote}
                  onChange={(e) => setGrantInstructorNote(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-semibold text-emerald-950">
                  <input
                    type="checkbox"
                    checked={unlockDeviceForAssistedShop}
                    onChange={(e) => setUnlockDeviceForAssistedShop(e.target.checked)}
                    className="h-4 w-4 accent-emerald-700"
                  />
                  <span>
                    Seal encrypted device eligibility so you (or a House helper) can immediately set
                    up their Consecrated Shop on their behalf right now.
                  </span>
                </label>
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8963e] px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#b08030]"
                >
                  <Award className="h-4 w-4" />
                  Grant &amp; Sign Official Ed25519 QR Commissioning Certificate
                </button>
              </div>
            </form>
          </div>

          {/* Printable Certificate Preview & 1-Click Assisted Shop Launch */}
          {activeGrantedCert && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-extrabold text-[#13315c]">
                  Steward-Granted Commissioning Certificates ({adminLedger.adminGrantedCerts.length})
                </h4>
                {adminLedger.adminGrantedCerts.length > 1 && (
                  <select
                    value={activeGrantedCert.certId}
                    onChange={(e) => setSelectedGrantedCertId(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                  >
                    {adminLedger.adminGrantedCerts.map((c) => (
                      <option key={c.certId} value={c.certId}>
                        {c.certId} — {c.graduateName} (Track {c.trackId})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="rounded-3xl border-4 border-double border-[#c8963e] bg-[#fdfbf7] p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#c8963e]/40 pb-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#8a5d14]">
                      Steward-Attested Commissioning •{' '}
                      {ATTENDANCE_MODE_LABELS[activeGrantedCert.attendanceMode]}
                    </div>
                    <h4 className="text-xl font-extrabold text-[#0b1f3b]">
                      {activeGrantedCert.graduateName} — Track {activeGrantedCert.trackId} Certified
                    </h4>
                    <p className="text-xs text-slate-600">
                      {activeGrantedCert.houseName} • {activeGrantedCert.chapterName} •{' '}
                      {activeGrantedCert.instructorNote}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 print:hidden">
                    {activeGrantedCert.trackId === 'B' && (
                      <button
                        type="button"
                        onClick={() =>
                          onAssistedShopSetupForGraduate({
                            businessName: `${activeGrantedCert.graduateName}'s Shop`,
                            founderName: activeGrantedCert.graduateName,
                            houseVoucherCode: `${activeGrantedCert.houseName
                              .split(' ')[0]
                              .toUpperCase()}-HOUSE-2026`,
                            pillarId: 4,
                            mountain: 'Business & Finance',
                            category: 'PRODUCT',
                            unitPriceUsd: 35,
                            storehousePledgePct: 10,
                            photos: [],
                            documents: [],
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-900"
                      >
                        <Store className="h-3.5 w-3.5" />
                        Set Up Shop for {activeGrantedCert.graduateName}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onVerifyQrToken(activeGrantedCert.qrToken)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
                    >
                      <QrCode className="h-3.5 w-3.5 text-[#f4d08a]" />
                      Verify QR
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#c8963e]" />
                      Print Certificate
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid items-center gap-5 md:grid-cols-12">
                  <div className="space-y-2 text-xs text-slate-800 md:col-span-8">
                    <p>
                      Official Credential ID: <strong className="font-mono">{activeGrantedCert.certId}</strong>{' '}
                      | Covenant ID: <strong className="font-mono">{activeGrantedCert.saltedCovenantId}</strong>
                    </p>
                    <p>
                      Valid: <strong>{activeGrantedCert.issuedAtIso}</strong> →{' '}
                      <strong>{activeGrantedCert.expiresAtIso}</strong> | Co-Signed by{' '}
                      <strong>{activeGrantedCert.houseHeadSigner}</strong> &amp;{' '}
                      <strong>{activeGrantedCert.stewardSigner}</strong>
                    </p>
                    <div className="rounded-xl bg-[#0b1f3b] p-2.5 font-mono text-[10px] truncate text-slate-200">
                      WORM SHA-256: {activeGrantedCert.wormDigest}
                    </div>
                  </div>
                  <div className="flex flex-col items-center md:col-span-4">
                    {grantedQrDataUrl && (
                      <img
                        src={grantedQrDataUrl}
                        alt="Granted Commissioning QR"
                        className="h-32 w-32 rounded-lg border border-slate-200 bg-white p-1"
                      />
                    )}
                    <span className="mt-1 text-[10px] font-bold text-[#13315c]">
                      Offline Scannable Ed25519 QR
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* All QR Certificates Revocation Desk */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h4 className="text-sm font-extrabold text-[#13315c]">
              All Network QR Certificates — Instant Revocation &amp; Reinstatement ({certificates.length})
            </h4>
            <div className="mt-3 space-y-2">
              {certificates.slice(0, 12).map((c) => (
                <div
                  key={c.claims.certId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono font-extrabold text-[#13315c]">
                      {c.claims.certId}
                    </span>{' '}
                    • <strong>{c.claims.merchantName}</strong> ({c.claims.badgeCode})
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        c.revoked
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.revoked ? 'REVOKED' : 'VALID'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleRevokeQr(c.claims.certId)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold text-white ${
                        c.revoked
                          ? 'bg-emerald-700 hover:bg-emerald-800'
                          : 'bg-rose-700 hover:bg-rose-800'
                      }`}
                    >
                      {c.revoked ? 'Reinstate QR' : 'Revoke QR'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 3: LISTINGS MODERATION, OFFICE REFERRALS & SAFEGUARDING OVERSIGHT
          ===================================================================== */}
      {adminTab === 'moderation' && (
        <section className="space-y-6">
          {/* Listings Moderation */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-[#13315c]">
              Marketplace Listings Moderation ({listings.length} Total)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Feature consecrated offerings or remove any non-compliant listing immediately.
            </p>
            <div className="mt-3 space-y-2">
              {listings.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-extrabold text-[#13315c]">{l.title}</span> •{' '}
                    <span className="font-semibold text-slate-700">{l.merchantName}</span> (
                    {formatMoney(l.unitPriceUsd, currency)})
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdminToggleFeaturedListing(l.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        l.featured
                          ? 'bg-amber-100 text-[#8a5d14]'
                          : 'bg-white text-slate-700 ring-1 ring-slate-300'
                      }`}
                    >
                      {l.featured ? '★ Featured' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAdminDeleteListing(l.id, l.title);
                        setStatusFeedback(`Removed listing "${l.title}".`);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-800"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Goshen Market Office Public Referral Queue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-[#13315c]">
              Goshen Market Office Public Referral Queue ({officeTickets.length})
            </h3>
            {officeTickets.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No pending public referral tickets.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {officeTickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f8f6f1] p-3 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-500">{t.id}</span> •{' '}
                      <strong>{t.visitorName}</strong> ({t.visitorContact}) — {t.postTitle}
                    </div>
                    {t.status === 'REFERRED' ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Referred
                      </span>
                    ) : (
                      <button
                        onClick={() => onResolveOfficeTicket(t.id, 'Verified Goshen Member')}
                        className="rounded-lg bg-[#13315c] px-3 py-1 text-[11px] font-bold text-white"
                      >
                        Mark Referred
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Conciliation & Safeguarding Cases */}
          <div className="rounded-2xl border border-amber-200 bg-[#fbf8f1] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#13315c]">
                <AlertTriangle className="h-4 w-4 text-[#c8963e]" />
                Matthew 18 Conciliation &amp; Safeguarding Oversight ({conciliationCases.length})
              </div>
              <button
                type="button"
                onClick={onOpenConciliationHub}
                className="rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
              >
                Open Conciliation &amp; Safeguarding Engine →
              </button>
            </div>
            {conciliationCases.length > 0 && (
              <div className="mt-3 space-y-2">
                {conciliationCases.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs ring-1 ring-slate-200"
                  >
                    <div>
                      <strong>{c.parties}</strong> — {c.subject}
                    </div>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                      Stage: {String(c.stage)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 4: JOSEPH STOREHOUSE, WELFARE VOUCHERS, INCOME & RAINBOW MATRIX
          ===================================================================== */}
      {adminTab === 'storehouse' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xl font-extrabold text-[#13315c]">
              1. Private Joseph Storehouse &amp; Storm-House Reserves
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-800">
                  <HandHeart className="h-4 w-4" />
                  Total Storehouse Reserve
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#13315c]">
                  {formatMoney(storehouseImpactUsd, currency)}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Live allocation from {orders.length} portal Covenant Orders
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#13315c]">
                  <Users className="h-4 w-4 text-[#c8963e]" />
                  Physical Staples &amp; Care
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#13315c]">
                  {orders.length} Orders • {houses.length} Houses
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Live tracked storm-house dispatches across registered Houses
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#8a5d14]">
                  <ShieldCheck className="h-4 w-4 text-[#c8963e]" />
                  Shmita Debt-Relief Pool
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#13315c]">
                  {formatMoney(0, currency)}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Zero-interest benevolence &amp; widow/medical welfare allocation
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {houses.map((h) => (
                <div
                  key={h.id}
                  className="rounded-xl border border-slate-200 bg-[#f8f6f1] p-4 text-xs"
                >
                  <div className="font-extrabold text-[#13315c]">{h.name}</div>
                  <div className="mt-1 text-slate-600">Head: {h.houseHead}</div>
                  <div className="mt-2 font-semibold text-emerald-800">
                    Private Reserve: {h.storehouseReserveStatus}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
              <h4 className="text-base font-extrabold text-[#13315c]">
                Dignified Storehouse-Subsidized Welfare Tiers (Private Household Care)
              </h4>
              <p className="mt-1 text-xs text-slate-600">
                Privately enable a Storehouse subsidy for vouched widows, orphans, or distressed
                families so they shop with full dignity at checkout while the Joseph Storehouse
                quietly covers 50%–100%.
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {welfareVouchers.map((v) => {
                  const isApplied = activeWelfareCode === v.code;
                  return (
                    <div
                      key={v.code}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                        isApplied
                          ? 'border-emerald-400 bg-emerald-50'
                          : 'border-slate-200 bg-[#f8f6f1]'
                      }`}
                    >
                      <div>
                        <div className="font-mono font-bold text-[#13315c]">{v.code}</div>
                        <div className="font-semibold text-slate-700">{v.householdLabel}</div>
                        <div className="text-[11px] text-slate-500">Issued by: {v.issuedBy}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleActiveWelfareCode(isApplied ? null : v.code)}
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                          isApplied
                            ? 'bg-emerald-700 text-white'
                            : 'bg-[#13315c] text-white hover:bg-[#1b4378]'
                        }`}
                      >
                        {isApplied ? 'Active on Basket ✓' : 'Apply for Household'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. MINISTRY INCOME & COMMUNITY SELF-SUSTENANCE SIMULATOR */}
          <section className="rounded-3xl border border-[#c8963e]/45 bg-white p-6 shadow-xs">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-1 text-xs font-bold text-[#8a5d14]">
                <TrendingUp className="h-3.5 w-3.5" />
                Ministry &amp; Goshen Community Self-Sustenance Engine
              </span>
              <h3 className="mt-2 text-xl font-extrabold text-[#13315c]">
                2. Ethical Income Simulator for Ministry &amp; Community Welfare
              </h3>
            </div>

            <div className="mt-5 grid gap-4 rounded-2xl bg-[#f8f6f1] p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Active Consecrated Shops: <strong>{activeMerchants}</strong>
                </label>
                <input
                  type="range"
                  min={10}
                  max={500}
                  step={10}
                  value={activeMerchants}
                  onChange={(e) => setActiveMerchants(Number(e.target.value))}
                  className="mt-2 w-full accent-[#13315c]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Avg Monthly Trade / Shop:{' '}
                  <strong>{formatMoney(avgMonthlyTradeUsd, currency)}</strong>
                </label>
                <input
                  type="range"
                  min={200}
                  max={5000}
                  step={100}
                  value={avgMonthlyTradeUsd}
                  onChange={(e) => setAvgMonthlyTradeUsd(Number(e.target.value))}
                  className="mt-2 w-full accent-[#13315c]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Monthly Stewardship Dues:{' '}
                  <strong>{formatMoney(monthlyDuesUsd, currency)}</strong>
                </label>
                <input
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={monthlyDuesUsd}
                  onChange={(e) => setMonthlyDuesUsd(Number(e.target.value))}
                  className="mt-2 w-full accent-[#13315c]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Voluntary Storehouse Pledge: <strong>{voluntaryPledgePct}%</strong>
                </label>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={1}
                  value={voluntaryPledgePct}
                  onChange={(e) => setVoluntaryPledgePct(Number(e.target.value))}
                  className="mt-2 w-full accent-[#c8963e]"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#13315c] p-4 text-white">
                <div className="text-[11px] font-bold uppercase text-[#f4d08a]">
                  Projected Monthly Ministry Work Fund
                </div>
                <div className="mt-1 text-2xl font-extrabold">
                  {formatMoney(monthlyMinistryWork, currency)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-300">
                  Missions, Ekklesia planting, discipleship &amp; teaching
                </div>
              </div>
              <div className="rounded-2xl bg-emerald-900 p-4 text-white">
                <div className="text-[11px] font-bold uppercase text-emerald-300">
                  Projected Monthly Community Welfare &amp; Storehouse
                </div>
                <div className="mt-1 text-2xl font-extrabold">
                  {formatMoney(monthlyCommunityWelfare, currency)}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-200">
                  Widows, medical care, storm-house staples &amp; Shmita relief
                </div>
              </div>
              <div className="rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-4">
                <div className="text-[11px] font-bold uppercase text-[#8a5d14]">
                  Platform Operations &amp; Bezalel Tech Sustenance
                </div>
                <div className="mt-1 text-2xl font-extrabold text-[#13315c]">
                  {formatMoney(monthlyTechOps, currency)}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Self-hosted servers, QR verification &amp; zero-ad maintenance
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {SUSTAINABILITY_STREAMS.map((s) => (
                <div
                  key={s.title}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div className="flex items-center gap-1.5 font-extrabold text-[#13315c]">
                    <Coins className="h-4 w-4 shrink-0 text-[#c8963e]" />
                    <span>{s.title}</span>
                  </div>
                  <p className="mt-1.5 font-semibold text-[#8a5d14]">{s.model}</p>
                  <p className="mt-1 leading-relaxed text-slate-600">{s.purpose}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. BEHIND-THE-SCENES 7 RAINBOW COVENANT THEME MATRIX */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-base font-extrabold text-[#13315c]">
              3. Behind-the-Scenes 7-Rainbow Theme Covenant Matrix (Steward View Only)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Public users see the 7 Rainbow Color Themes; behind the scenes, each theme carries one
              of the Seven Spirits of the LORD (Isaiah 11:2) and Seven Virtues of the Lamb
              (Revelation 5:12).
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-extrabold">Rainbow Color &amp; Theme</th>
                    <th className="px-3.5 py-2.5 font-extrabold">
                      Seven Spirits of the LORD (Isaiah 11:2)
                    </th>
                    <th className="px-3.5 py-2.5 font-extrabold">
                      Seven Virtues of the Lamb (Revelation 5:12)
                    </th>
                    <th className="px-3.5 py-2.5 font-extrabold">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {THEME_OPTIONS.map((opt) => {
                    const isCurrent = activeTheme === opt.id;
                    return (
                      <tr
                        key={opt.id}
                        className={isCurrent ? 'bg-amber-50/70 font-semibold' : 'hover:bg-slate-50'}
                      >
                        <td className="px-3.5 py-2.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/15"
                              style={{ backgroundColor: opt.behindTheScenes.spectrumHex }}
                            />
                            <span className="font-bold text-[#13315c]">
                              {opt.behindTheScenes.order}. {opt.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-700">
                          {opt.behindTheScenes.spiritOfTheLordIsa11_2}
                        </td>
                        <td className="px-3.5 py-2.5 font-bold text-[#8a5d14]">
                          {opt.behindTheScenes.lambVirtueRev5_12}
                        </td>
                        <td className="px-3.5 py-2.5">
                          {onSelectTheme && (
                            <button
                              type="button"
                              onClick={() => onSelectTheme(opt.id)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                isCurrent
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {isCurrent ? 'Active' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
