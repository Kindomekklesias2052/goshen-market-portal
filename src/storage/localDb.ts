import { openDB, type IDBPDatabase } from 'idb';
import type { BadgeCode, MountainId, PillarId } from '../domain/pillars';
import {
  generateCertifierKeyPair,
  appendAuditEntry,
  type AuditChainEntry,
  type CertificateClaims,
  type CertifierKeyPair,
} from '../crypto/trust';

export type ListingKind = 'OFFER' | 'NEED';
export type ListingCategory = 'PRODUCT' | 'SERVICE';
export type SettlementMode = 'P2P_DIRECT' | 'COMMODITY_BARTER' | 'COVENANT_TRUST' | 'MUTUAL_CREDIT';

export interface MarketplaceListing {
  id: string;
  kind: ListingKind;
  category: ListingCategory;
  title: string;
  merchantName: string;
  ownerName: string;
  houseName: string;
  region: string;
  pillarId: PillarId;
  mountain: MountainId;
  badges: BadgeCode[];
  imageUrl: string;
  unitPriceUsd: number;
  originalPriceUsd?: number;
  bulkPriceUsd?: number;
  bulkMinQty?: number;
  groupBuyJoined?: number; // Families currently joined toward bulkMinQty
  barterWishlist?: string[]; // What the merchant gladly accepts in direct barter
  priceDisplay: string;
  unitLabel: string;
  rating: number;
  reviewCount: number;
  ordersFulfilled: number;
  consecratedDate: string;
  legalStandards: string[];
  kingdomStandards: string[];
  settlementModes: SettlementMode[];
  storehouseAllocationPct: number;
  courierRoute?: string;
  description: string;
  certToken?: string;
  featured?: boolean;
  createdAt: string;
}

export interface CartItem {
  listingId: string;
  quantity: number;
}

export interface CovenantOrder {
  id: string;
  items: { listingId: string; title: string; merchantName: string; qty: number; unitPrice: number }[];
  subtotalUsd: number;
  welfareSubsidyUsd?: number;
  finalPayableUsd: number;
  storehouseContributionUsd: number;
  settlementMode: SettlementMode;
  courierRoute: string;
  deliveryHouse: string;
  diasporaRecipient?: {
    recipientName: string;
    destinationChapter: string;
    blessingNote: string;
  };
  createdAt: string;
}

export interface WelfareSubsidyVoucher {
  code: string;
  householdLabel: string;
  coveragePct: 50 | 100;
  active: boolean;
  issuedBy: string;
}

export interface TrainingWorkshop {
  id: string;
  title: string;
  hostFarmOrCenter: string;
  region: string;
  pillarId: PillarId;
  schedule: string;
  seatsTotal: number;
  seatsTaken: number;
  feeDisplay: string;
  topics: string[];
}

export interface SpiritualLegislationRecord {
  id: string;
  businessName: string;
  founderName: string;
  houseVoucherCode: string;
  pillarId: PillarId;
  mountain: MountainId;
  completedSteps: number[];
  legalGuaranteeSigned: boolean;
  kingdomExcellenceSigned: boolean;
  prayerText: string;
  storehousePledgePct: number;
  consecratedAt: string;
  commitmentHash: string;
}

export interface IssuedCertificateRecord {
  claims: CertificateClaims;
  token: string;
  revoked: boolean;
}

export type ConciliationStage = 1 | 2 | 3 | 'RESOLVED' | 'SAFEGUARDING_ESCALATED';

export interface ConciliationCase {
  id: string;
  orderRef: string;
  parties: string;
  houseName: string;
  subject: string;
  stage: ConciliationStage;
  witnessName?: string;
  notes: { at: string; stage: string; text: string }[];
  createdAt: string;
}

export interface LocalHouse {
  id: string;
  name: string;
  region: string;
  houseHead: string;
  memberCount: number;
  maxMembers: number;
  focusPillars: PillarId[];
  nextBulkBuy: string;
  storehouseReserveStatus: string;
}

export type FellowshipGroupKind =
  | 'EKKLESIA'
  | 'MINISTRY_SERVICE'
  | 'GATHERING'
  | 'WELFARE'
  | 'TABLE_BANKING'
  | 'INVESTMENT_CIRCLE';

export interface FellowshipGroup {
  id: string;
  kind: FellowshipGroupKind;
  name: string;
  leaderName: string;
  linkedHouse: string;
  region: string;
  schedule: string;
  memberCount: number;
  focusSummary: string;
  entryRequirement: string;
}

export type PitchKind = 'TALENT_CAREER' | 'BUSINESS_PROPOSAL' | 'NETWORKING';

export interface TalentPitchPost {
  id: string;
  kind: PitchKind;
  title: string;
  personName: string;
  professionOrRole: string;
  houseName: string;
  pillarId: PillarId;
  mountain: MountainId;
  seeking: string;
  summary: string;
  tags: string[];
  createdAt: string;
}

export type BoardPostKind = 'REQUEST' | 'REFERRAL' | 'REVIEW';

export interface BoardReply {
  id: string;
  authorName: string;
  authorHouse: string;
  memberId: string;
  text: string;
  referredMerchant?: string;
  createdAt: string;
}

export interface CommunityBoardPost {
  id: string;
  kind: BoardPostKind;
  title: string;
  body: string;
  authorName: string;
  authorType: 'PUBLIC_VISITOR' | 'REGISTERED_MEMBER';
  relatedMerchant?: string;
  pillarId: PillarId;
  replies: BoardReply[];
  officeReferralCount: number;
  createdAt: string;
}

export interface OfficeReferralTicket {
  id: string;
  postId: string;
  postTitle: string;
  visitorName: string;
  visitorContact: string;
  note: string;
  status: 'PENDING' | 'REFERRED';
  assignedMerchant?: string;
  createdAt: string;
}

export interface RegisteredMemberSession {
  memberId: string;
  name: string;
  houseName: string;
  voucherCode: string;
}

export interface GoshenState {
  certifierKey: CertifierKeyPair;
  listings: MarketplaceListing[];
  cart: CartItem[];
  orders: CovenantOrder[];
  legislationRecords: SpiritualLegislationRecord[];
  certificates: IssuedCertificateRecord[];
  conciliationCases: ConciliationCase[];
  houses: LocalHouse[];
  fellowshipGroups: FellowshipGroup[];
  talentPitches: TalentPitchPost[];
  workshops: TrainingWorkshop[];
  welfareVouchers: WelfareSubsidyVoucher[];
  activeWelfareCode: string | null;
  boardPosts: CommunityBoardPost[];
  officeTickets: OfficeReferralTicket[];
  registeredMember: RegisteredMemberSession | null;
  auditChain: AuditChainEntry[];
  pendingSyncCount: number;
}

const DB_NAME = 'goshen-local-first-db';
const DB_VERSION = 1;
const STORE_NAME = 'zones';
const STATE_KEY = 'portal-state-v8-clean';

async function getDb(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    },
  });
}

export function createInitialState(): GoshenState {
  const certifierKey = generateCertifierKeyPair(
    'goshen-council-root-2026',
    'Goshen Root Stewardship Council',
  );
  const genesisEntry = appendAuditEntry(
    [],
    'LISTING_CREATED',
    certifierKey.kid,
    { status: 'CLEAN_PRODUCTION_GENESIS' },
    'Initialized clean Goshen Market portal vault (zero dummy seed records).',
  );

  return {
    certifierKey,
    listings: [],
    cart: [],
    orders: [],
    legislationRecords: [],
    certificates: [],
    conciliationCases: [],
    houses: [],
    fellowshipGroups: [],
    talentPitches: [],
    workshops: [],
    welfareVouchers: [],
    activeWelfareCode: null,
    boardPosts: [],
    officeTickets: [],
    registeredMember: null,
    auditChain: [genesisEntry],
    pendingSyncCount: 0,
  };
}

export async function loadGoshenState(): Promise<GoshenState> {
  try {
    const db = await getDb();
    const saved = (await db.get(STORE_NAME, STATE_KEY)) as GoshenState | undefined;
    if (saved && saved.certifierKey && Array.isArray(saved.listings)) {
      return saved;
    }
    const fresh = createInitialState();
    await db.put(STORE_NAME, fresh, STATE_KEY);
    return fresh;
  } catch {
    return createInitialState();
  }
}

export async function saveGoshenState(state: GoshenState): Promise<void> {
  try {
    const db = await getDb();
    await db.put(STORE_NAME, state, STATE_KEY);
  } catch {
    // Fallback gracefully if IndexedDB is restricted
  }
}
