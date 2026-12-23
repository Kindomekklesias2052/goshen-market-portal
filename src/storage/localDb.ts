import { openDB, type IDBPDatabase } from 'idb';
import type { BadgeCode, MountainId, PillarId } from '../domain/pillars';
import {
  generateCertifierKeyPair,
  issueCompactQrCertificate,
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
const STATE_KEY = 'portal-state-v7';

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
  const now = Math.floor(Date.now() / 1000);
  const sixMonths = 60 * 60 * 24 * 180;

  const seedClaims: CertificateClaims[] = [
    {
      certId: 'GSH-AG-2026-0042',
      merchantName: 'Shiloh Heritage Seed Farm',
      houseName: 'Bethany Valley House',
      pillarId: 4,
      mountain: 'Business & Finance',
      badgeCode: 'CERTIFIED_ORGANIC_NONGMO',
      batchCode: 'LOT-EINKORN-2026A',
      issuedAt: now - 86400 * 5,
      expiresAt: now + sixMonths,
      issuerKid: certifierKey.kid,
    },
    {
      certId: 'GSH-WL-2026-0019',
      merchantName: 'Gilead Restorative Apothecary',
      houseName: 'Hebron Ridge House',
      pillarId: 3,
      mountain: 'Family',
      badgeCode: 'PHARMAKEIA_FREE',
      batchCode: 'HERB-TONIC-09',
      issuedAt: now - 86400 * 12,
      expiresAt: now + sixMonths,
      issuerKid: certifierKey.kid,
    },
    {
      certId: 'GSH-HS-2026-0008',
      merchantName: 'Bezalel Off-Grid Sanctuaries',
      houseName: 'Zion Timber House',
      pillarId: 2,
      mountain: 'Business & Finance',
      badgeCode: 'OFF_GRID_VERIFIED',
      batchCode: 'SOLAR-WELL-KIT-4',
      issuedAt: now - 86400 * 20,
      expiresAt: now + sixMonths,
      issuerKid: certifierKey.kid,
    },
    {
      certId: 'GSH-TC-2026-0003',
      merchantName: 'Berean Classical & Code Guild',
      houseName: 'Antioch Diaspora House',
      pillarId: 8,
      mountain: 'Education',
      badgeCode: 'BEZALEL_TECH_EDU',
      batchCode: 'CURRIC-2026',
      issuedAt: now - 86400 * 3,
      expiresAt: now + sixMonths,
      issuerKid: certifierKey.kid,
    },
  ];

  const certificates: IssuedCertificateRecord[] = seedClaims.map((claims) => ({
    claims,
    token: issueCompactQrCertificate(claims, certifierKey.privateKeyHex),
    revoked: false,
  }));

  const listings: MarketplaceListing[] = [
    {
      id: 'lst-1',
      kind: 'OFFER',
      category: 'PRODUCT',
      title: 'Consecrated Heirloom Einkorn Wheat, Raw Honey & Seed Bank Box (25 kg)',
      merchantName: 'Shiloh Heritage Seed Farm',
      ownerName: 'Caleb & Ruth M.',
      houseName: 'Bethany Valley House',
      region: 'Midlands Farmstead Cluster',
      pillarId: 4,
      mountain: 'Business & Finance',
      badges: ['CERTIFIED_ORGANIC_NONGMO', 'HOUSE_VOUCHED', 'STOREHOUSE_STEWARD'],
      imageUrl: '/images/heirloom-grain.jpg',
      unitPriceUsd: 68,
      originalPriceUsd: 82,
      bulkPriceUsd: 56,
      bulkMinQty: 5,
      groupBuyJoined: 3,
      barterWishlist: ['Raw Timber / Cedar Posts', 'Solar Maintenance', 'Organic Olive Oil'],
      priceDisplay: '$68 / box',
      unitLabel: '25 kg Harvest Box',
      rating: 4.9,
      reviewCount: 142,
      ordersFulfilled: 530,
      consecratedDate: '2026-03-14',
      legalStandards: [
        'Certified food-grade moisture & purity lab tested',
        'Verified net weight & traceable harvest batch lot',
        'Full refund or free replacement warranty',
      ],
      kingdomStandards: [
        '100% Non-GMO heirloom seed bank, zero synthetic pesticides',
        'Seeds & land consecrated in Christ Jesus (Amos 9:13)',
        '10% routed directly to local Joseph Storehouse staples',
      ],
      settlementModes: ['P2P_DIRECT', 'COMMODITY_BARTER', 'MUTUAL_CREDIT'],
      storehouseAllocationPct: 10,
      courierRoute: 'Route #4 — Bethany Valley Cold-Chain Van (Thursdays)',
      description:
        'Stone-milled heirloom einkorn wheat, raw wildflower honey, and viable non-GMO seed stock grown completely free from synthetic chemicals. Peer-inspected farmstead harvest.',
      certToken: certificates[0].token,
      featured: true,
      createdAt: new Date(Date.now() - 86400_000 * 3).toISOString(),
    },
    {
      id: 'lst-2',
      kind: 'OFFER',
      category: 'PRODUCT',
      title: 'Turnkey Off-Grid Deep-Well Solar Pumping & Rainwater Sanctuary Kit',
      merchantName: 'Bezalel Off-Grid Sanctuaries',
      ownerName: 'Eng. Nehemiah O.',
      houseName: 'Zion Timber House',
      region: 'Northern Highlands',
      pillarId: 2,
      mountain: 'Business & Finance',
      badges: ['OFF_GRID_VERIFIED', 'HOUSE_VOUCHED', 'STOREHOUSE_STEWARD'],
      imageUrl: '/images/offgrid-solar.jpg',
      unitPriceUsd: 2450,
      originalPriceUsd: 2890,
      bulkPriceUsd: 2150,
      bulkMinQty: 3,
      groupBuyJoined: 2,
      barterWishlist: ['Heirloom Grain Supply', 'Farmstead Beef / Dairy', 'Land Surveying'],
      priceDisplay: '$2,450 / kit',
      unitLabel: 'Complete Off-Grid Kit',
      rating: 5.0,
      reviewCount: 64,
      ordersFulfilled: 118,
      consecratedDate: '2026-01-22',
      legalStandards: [
        'IEC/UL-certified solar controllers & food-grade cistern fittings',
        '5-year hardware warranty & licensed electrical schematics',
        'Meets all local structural & borehole safety codes',
      ],
      kingdomStandards: [
        'Zero debt-leverage financing (0% Covenant Trust installments)',
        'Designed for 24/7 family altar & storm-house water/power autonomy',
        'On-site commissioning prayer & training for household stewards',
      ],
      settlementModes: ['P2P_DIRECT', 'COVENANT_TRUST', 'COMMODITY_BARTER'],
      storehouseAllocationPct: 5,
      courierRoute: 'Route #2 — Sovereign Flatbed Regional Hub',
      description:
        'Autonomous solar borehole pumping, 5 kW LiFePO4 storage, and gravity rainwater filtration engineered for eco-friendly family sanctuaries and regional Joseph Storehouses.',
      certToken: certificates[2].token,
      featured: true,
      createdAt: new Date(Date.now() - 86400_000 * 5).toISOString(),
    },
    {
      id: 'lst-3',
      kind: 'OFFER',
      category: 'SERVICE',
      title: 'Restorative Botanical Apothecary Pack & Biblical Wellness Consultation',
      merchantName: 'Gilead Restorative Apothecary',
      ownerName: 'Hannah & Daniel K.',
      houseName: 'Hebron Ridge House',
      region: 'East Valley / Global Remote',
      pillarId: 3,
      mountain: 'Family',
      badges: ['PHARMAKEIA_FREE', 'HOUSE_VOUCHED'],
      imageUrl: '/images/divine-wellness.jpg',
      unitPriceUsd: 55,
      originalPriceUsd: 70,
      bulkPriceUsd: 44,
      bulkMinQty: 4,
      groupBuyJoined: 3,
      barterWishlist: ['Raw Wildflower Honey', 'Glass Apothecary Jars', 'Courier Runs'],
      priceDisplay: '$55 / session + kit',
      unitLabel: 'Consultation + Botanical Kit',
      rating: 4.9,
      reviewCount: 97,
      ordersFulfilled: 384,
      consecratedDate: '2026-02-09',
      legalStandards: [
        'Full botanical ingredient transparency & GMP cleanroom bottling',
        'Clear non-diagnostic legal disclosures & informed consent',
        'Strict client confidentiality & zero data resale',
      ],
      kingdomStandards: [
        '100% decoupled from profit-driven pharmakeia & occult practices',
        'Integrates whole-plant nutrition with prayerful spiritual care',
        'Shmita sliding-scale care for widows & needy families',
      ],
      settlementModes: ['P2P_DIRECT', 'MUTUAL_CREDIT', 'COMMODITY_BARTER'],
      storehouseAllocationPct: 10,
      courierRoute: 'Route #1 — Covenant Express Courier Network',
      description:
        'Preventative and restorative wellness session paired with cold-pressed olive leaf, rosemary, and chamomile botanical formulations crafted under Christian Wellness Council oversight.',
      certToken: certificates[1].token,
      featured: true,
      createdAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
    },
    {
      id: 'lst-4',
      kind: 'OFFER',
      category: 'SERVICE',
      title: 'Bezalel Software Engineering, Local-First Web & Kingdom Homeschool Suite',
      merchantName: 'Berean Classical & Code Guild',
      ownerName: 'Barnabas & Lydia T.',
      houseName: 'Antioch Diaspora House',
      region: 'Global 7-Mountain Guild',
      pillarId: 8,
      mountain: 'Education',
      badges: ['BEZALEL_TECH_EDU', 'HOUSE_VOUCHED'],
      imageUrl: '/images/bezalel-tech.jpg',
      unitPriceUsd: 120,
      originalPriceUsd: 160,
      bulkPriceUsd: 90,
      bulkMinQty: 5,
      groupBuyJoined: 4,
      barterWishlist: ['Organic Produce Boxes', 'Solar Backup Hardware', 'Printing Services'],
      priceDisplay: '$120 / family or sprint',
      unitLabel: 'Annual Family / Guild License',
      rating: 4.8,
      reviewCount: 83,
      ordersFulfilled: 295,
      consecratedDate: '2026-04-02',
      legalStandards: [
        'GDPR/data-sovereignty compliant local-first architecture',
        'Clear IP ownership & written service-level milestones',
        'Open security audit & reproducible software builds',
      ],
      kingdomStandards: [
        'Zero behavioral ad-tracking, zero dark patterns or soul manipulation',
        'Christ-centered discipleship & 7-Mountain vocational mentorship',
        '15% allocated to Diaspora youth apprenticeships',
      ],
      settlementModes: ['P2P_DIRECT', 'MUTUAL_CREDIT'],
      storehouseAllocationPct: 15,
      courierRoute: 'Instant Offline-Ready Digital & Local USB Mirror',
      description:
        'Privacy-first software engineering, offline-capable business portals, and Accelerated Christian Education curricula built under the Bezalel anointing for families and enterprises.',
      certToken: certificates[3].token,
      featured: true,
      createdAt: new Date(Date.now() - 86400_000).toISOString(),
    },
    {
      id: 'lst-5',
      kind: 'OFFER',
      category: 'SERVICE',
      title: 'Sovereign Cold-Chain Farmstead Delivery & House Bulk-Buy Logistics',
      merchantName: 'Goshen Highway Couriers',
      ownerName: 'Gideon W.',
      houseName: 'Bethany Valley House',
      region: 'Midlands ↔ East Valley Corridor',
      pillarId: 6,
      mountain: 'Business & Finance',
      badges: ['SOVEREIGN_COURIER', 'HOUSE_VOUCHED'],
      imageUrl: '/images/heirloom-grain.jpg',
      unitPriceUsd: 45,
      bulkPriceUsd: 32,
      bulkMinQty: 6,
      groupBuyJoined: 4,
      barterWishlist: ['Organic Produce Share', 'Vehicle Maintenance', 'Cold-Storage Ice'],
      priceDisplay: '$45 / pallet or route',
      unitLabel: 'Regional Delivery Slot',
      rating: 4.9,
      reviewCount: 51,
      ordersFulfilled: 612,
      consecratedDate: '2026-05-11',
      legalStandards: [
        'Insured commercial cargo handling & temperature-logged transit',
        'Signed digital chain-of-custody receipts at pickup & drop-off',
      ],
      kingdomStandards: [
        'Vetted Christian drivers operating in prophetic integrity & punctuality',
        'Dedicated House bulk-buy consolidation routes to lower family food costs',
      ],
      settlementModes: ['P2P_DIRECT', 'COMMODITY_BARTER', 'MUTUAL_CREDIT'],
      storehouseAllocationPct: 5,
      courierRoute: 'Direct Pillar 6 Sovereign Fleet (Mon / Thu / Sat)',
      description:
        'Reliable, vetted Christian courier fleet moving organic produce, solar equipment, and House bulk-buy orders between rural farmsteads and regional storehouses.',
      createdAt: new Date(Date.now() - 60000_000).toISOString(),
    },
    {
      id: 'lst-6',
      kind: 'NEED',
      category: 'SERVICE',
      title: 'RFQ / NEED: Sovereign Refrigerated Courier for 400 kg Raw Dairy Run',
      merchantName: 'Bethany Valley House (12-Family Bulk Buy)',
      ownerName: 'Elder Caleb M. (House Steward)',
      houseName: 'Bethany Valley House',
      region: 'Midlands → East Valley',
      pillarId: 6,
      mountain: 'Business & Finance',
      badges: ['HOUSE_VOUCHED', 'SOVEREIGN_COURIER'],
      imageUrl: '/images/heirloom-grain.jpg',
      unitPriceUsd: 180,
      priceDisplay: 'Budget: $180 or 20% Produce Share',
      unitLabel: 'Weekly Freight Contract',
      rating: 5.0,
      reviewCount: 22,
      ordersFulfilled: 38,
      consecratedDate: '2026-01-10',
      legalStandards: ['Cold-chain 4°C compliance required', 'Weekly written dispatch schedule'],
      kingdomStandards: ['House-vouched courier preferred', 'Direct P2P or farm produce barter'],
      settlementModes: ['P2P_DIRECT', 'COMMODITY_BARTER'],
      storehouseAllocationPct: 5,
      courierRoute: 'Open RFQ — Submit Quote',
      description:
        '12 families coordinating a weekly farmstead bulk-buy need a vetted Christian courier with cold-chain transport every Thursday morning.',
      createdAt: new Date(Date.now() - 43200_000).toISOString(),
    },
    {
      id: 'lst-7',
      kind: 'NEED',
      category: 'SERVICE',
      title: 'RFQ / NEED: Off-Grid Solar Electrician for Storm-House Battery Bank',
      merchantName: 'Hebron Joseph Storehouse',
      ownerName: 'Deacon Esther K. (Storehouse Lead)',
      houseName: 'Hebron Ridge House',
      region: 'East Valley',
      pillarId: 2,
      mountain: 'Family',
      badges: ['HOUSE_VOUCHED', 'OFF_GRID_VERIFIED'],
      imageUrl: '/images/offgrid-solar.jpg',
      unitPriceUsd: 650,
      priceDisplay: 'Budget: $650 (Covenant Trust / Barter)',
      unitLabel: 'Installation Project',
      rating: 4.9,
      reviewCount: 19,
      ordersFulfilled: 27,
      consecratedDate: '2026-02-01',
      legalStandards: ['Licensed solar/electrical installation & safety sign-off'],
      kingdomStandards: ['Off-Grid Verified steward', 'Serving community storm-house reserve'],
      settlementModes: ['COVENANT_TRUST', 'COMMODITY_BARTER'],
      storehouseAllocationPct: 10,
      courierRoute: 'On-Site at Hebron Storehouse',
      description:
        'Community storm-house needs an Off-Grid Verified technician to wire a 10 kWh LiFePO4 battery bank and hybrid inverter for emergency food cold storage.',
      createdAt: new Date(Date.now() - 21600_000).toISOString(),
    },
  ];

  const houses: LocalHouse[] = [
    {
      id: 'house-1',
      name: 'Bethany Valley House',
      region: 'Midlands Farmstead Cluster',
      houseHead: 'Elder Caleb & Ruth M.',
      memberCount: 12,
      maxMembers: 15,
      focusPillars: [1, 4, 6],
      nextBulkBuy: 'Thursday 08:00 — Einkorn Grain & Raw Honey (12 families)',
      storehouseReserveStatus: '6 months dry staples stocked • Shmita fund active',
    },
    {
      id: 'house-2',
      name: 'Hebron Ridge House',
      region: 'East Valley',
      houseHead: 'Deacon Daniel & Esther K.',
      memberCount: 9,
      maxMembers: 15,
      focusPillars: [1, 3, 7],
      nextBulkBuy: 'Saturday 10:00 — Botanicals & Olive Oil Cooperative',
      storehouseReserveStatus: '4 months reserve • 2 needy families supported this month',
    },
    {
      id: 'house-3',
      name: 'Antioch Diaspora House',
      region: 'Cross-Border 7-Mountain Guild',
      houseHead: 'Barnabas & Lydia T.',
      memberCount: 14,
      maxMembers: 15,
      focusPillars: [5, 7, 8],
      nextBulkBuy: 'Monthly — Shared Sovereign Server & Hardware Co-op',
      storehouseReserveStatus: 'Digital backup & Diaspora apprenticeship fund active',
    },
  ];

  const conciliationCases: ConciliationCase[] = [
    {
      id: 'm18-101',
      orderRef: 'ORD-2026-8812',
      parties: 'Bethany Valley House ↔ Regional Timber Mill',
      houseName: 'Bethany Valley House',
      subject: 'Delayed delivery & 10% moisture variance on cedar framing batch',
      stage: 1,
      notes: [
        {
          at: new Date(Date.now() - 86400_000).toISOString(),
          stage: 'Stage 1 — Private 1-on-1',
          text: 'Private message initiated in humility (Matt 18:15). Merchant offered replacement planks on Thursday courier run.',
        },
      ],
      createdAt: new Date(Date.now() - 86400_000).toISOString(),
    },
  ];

  const auditChain: AuditChainEntry[] = [];
  auditChain.push(
    appendAuditEntry(
      auditChain,
      'REFERRAL_VOUCHED',
      'elder-caleb@bethany',
      { house: 'Bethany Valley House', members: 12 },
      'Genesis Local House charter & Kingdom Identity anchor sealed.',
    ),
  );
  for (const cert of certificates) {
    auditChain.push(
      appendAuditEntry(
        auditChain,
        'CERT_ISSUED',
        certifierKey.kid,
        { certId: cert.claims.certId, badge: cert.claims.badgeCode },
        `Issued ${cert.claims.badgeCode} QR certificate for ${cert.claims.merchantName} (${cert.claims.certId}).`,
      ),
    );
  }

  const boardPosts: CommunityBoardPost[] = [
    {
      id: 'post-1',
      kind: 'REFERRAL',
      title: 'Where can I source 100% Non-GMO heirloom wheat & raw honey for a family of 6?',
      body: 'We are looking for a trustworthy Christian farmstead that consecrates its seed stock and ships regionally without chemical preservatives. Any member referrals?',
      authorName: 'Grace N. (Public Visitor)',
      authorType: 'PUBLIC_VISITOR',
      pillarId: 4,
      officeReferralCount: 2,
      replies: [
        {
          id: 'rep-1',
          authorName: 'Elder Caleb M.',
          authorHouse: 'Bethany Valley House',
          memberId: 'GSH-MEM-1042',
          text: 'Highly recommend Shiloh Heritage Seed Farm! Their 25 kg Einkorn & Raw Honey Box is peer-inspected with an offline Ed25519 QR seal, and Bethany Valley House runs a Thursday cold-chain van.',
          referredMerchant: 'Shiloh Heritage Seed Farm',
          createdAt: new Date(Date.now() - 3600_000 * 6).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 3600_000 * 14).toISOString(),
    },
    {
      id: 'post-2',
      kind: 'REQUEST',
      title: 'Requesting an Off-Grid Solar & Borehole Pump Installer for Rural Homestead',
      body: 'Need a vetted, debt-free solar engineer who can size and commission a deep-well pump + rainwater cistern for our family sanctuary in the highlands.',
      authorName: 'Samuel O. (Public Visitor)',
      authorType: 'PUBLIC_VISITOR',
      pillarId: 2,
      officeReferralCount: 1,
      replies: [
        {
          id: 'rep-2',
          authorName: 'Deacon Daniel K.',
          authorHouse: 'Hebron Ridge House',
          memberId: 'GSH-MEM-1088',
          text: 'Connect with Eng. Nehemiah O. at Bezalel Off-Grid Sanctuaries. They installed our storm-house kit with 0% Covenant Trust installments and full electrical schematics.',
          referredMerchant: 'Bezalel Off-Grid Sanctuaries',
          createdAt: new Date(Date.now() - 3600_000 * 4).toISOString(),
        },
      ],
      createdAt: new Date(Date.now() - 3600_000 * 9).toISOString(),
    },
    {
      id: 'post-3',
      kind: 'REVIEW',
      title: 'Review: Gilead Restorative Apothecary Botanical Pack & Consultation',
      body: 'Our family used Gilead Restorative Apothecary last month. Complete ingredient transparency, zero pharmakeia pressure, and genuine prayerful care from Hannah & Daniel K. Five stars!',
      authorName: 'Miriam T.',
      authorType: 'REGISTERED_MEMBER',
      relatedMerchant: 'Gilead Restorative Apothecary',
      pillarId: 3,
      officeReferralCount: 0,
      replies: [],
      createdAt: new Date(Date.now() - 3600_000 * 20).toISOString(),
    },
  ];

  const fellowshipGroups: FellowshipGroup[] = [
    {
      id: 'fg-1',
      kind: 'EKKLESIA',
      name: 'Bethany House Ekklesia & Breaking of Bread',
      leaderName: 'Elder Caleb & Ruth M.',
      linkedHouse: 'Bethany Valley House',
      region: 'Midlands Farmstead Cluster',
      schedule: 'Sundays 09:30 AM & Wednesdays 07:00 PM Prayer Altar',
      memberCount: 38,
      focusSummary:
        'Scripture-centered Ekklesia gathering connecting 3 Local Houses for worship, prophetic intercession, communion, and Acts 2–4 fellowship.',
      entryRequirement: 'Open to believers & invited guests',
    },
    {
      id: 'fg-2',
      kind: 'MINISTRY_SERVICE',
      name: 'Courts of Heaven Intercession & Family Counseling Ministry',
      leaderName: 'Pastor Daniel & Esther K.',
      linkedHouse: 'Hebron Ridge House',
      region: 'East Valley / Online Guild',
      schedule: 'Tuesdays & Fridays 06:30 PM (By Appointment)',
      memberCount: 24,
      focusSummary:
        'Biblical counseling, Spiritual Legislation business consecration mentorship, deliverance, and marriage restoration ministry services.',
      entryRequirement: 'Free ministry service (voluntary seed welcomed)',
    },
    {
      id: 'fg-3',
      kind: 'GATHERING',
      name: '7-Mountain Kingdom Builders Summit & Market Day',
      leaderName: 'Barnabas & Lydia T.',
      linkedHouse: 'Antioch Diaspora House',
      region: 'Regional Hub & Diaspora Stream',
      schedule: 'First Saturday of Every Month • 08:30 AM – 04:00 PM',
      memberCount: 115,
      focusSummary:
        'Monthly Christian gathering combining worship, business consecration clinics, physical farmers market, and cross-border networking.',
      entryRequirement: 'Open registration for Goshen members & guests',
    },
    {
      id: 'fg-4',
      kind: 'WELFARE',
      name: 'Dorcas Acts 2–4 Widows, Medical & Benevolence Welfare Circle',
      leaderName: 'Deaconess Naomi W.',
      linkedHouse: 'Hebron Ridge House',
      region: 'East Valley',
      schedule: 'Monthly Welfare Review • 2nd Sunday',
      memberCount: 42,
      focusSummary:
        'Community welfare group pooling voluntary member contributions for medical emergencies, widows, school fees, and bereavement care.',
      entryRequirement: 'Local House vouched members',
    },
    {
      id: 'fg-5',
      kind: 'TABLE_BANKING',
      name: 'Nehemiah Zero-Usury Table Banking (Chama) Circle',
      leaderName: 'Steward Joseph A.',
      linkedHouse: 'Bethany Valley House',
      region: 'Midlands Cluster',
      schedule: 'Bi-Weekly Saturdays 02:00 PM (Transparent Ledger)',
      memberCount: 15,
      focusSummary:
        'Interest-free rotating savings & mutual table banking group helping families acquire farm tools, solar kits, and business inventory without bank debt.',
      entryRequirement: 'Registered House member + 2 covenant guarantors',
    },
    {
      id: 'fg-6',
      kind: 'INVESTMENT_CIRCLE',
      name: 'Goshen Land & Agro-Processing Covenant Investment Group',
      leaderName: 'Eng. Nehemiah O.',
      linkedHouse: 'Zion Timber House',
      region: 'Northern Highlands / Diaspora',
      schedule: 'Monthly Investment Council • Last Thursday',
      memberCount: 28,
      focusSummary:
        'Debt-free covenant investment syndicate co-funding heirloom grain mills, cold-storage hubs, and off-grid housing estates under Pillar 7.',
      entryRequirement: 'Vouched member + Irrevocable Covenant Charter sign-off',
    },
  ];

  const talentPitches: TalentPitchPost[] = [
    {
      id: 'tp-1',
      kind: 'TALENT_CAREER',
      title: 'Full-Stack Local-First Engineer & Cybersecurity Architect Available',
      personName: 'David K.',
      professionOrRole: 'Senior Software & Cryptographic Engineer',
      houseName: 'Antioch Diaspora House',
      pillarId: 8,
      mountain: 'Business & Finance',
      seeking: 'Kingdom tech contracts, church/ministry web portals & mentorship',
      summary:
        '8+ years building offline-first web apps, mobile apps, and privacy-respecting ERP tools for Christian schools, farms, and clinics. Zero ad-tracking.',
      tags: ['TypeScript', 'Mobile PWA', 'Cybersecurity', 'Open to Barter'],
      createdAt: new Date(Date.now() - 86400_000 * 2).toISOString(),
    },
    {
      id: 'tp-2',
      kind: 'BUSINESS_PROPOSAL',
      title: 'Proposal: Regional Cold-Pressed Sunflower & Sesame Oil Mill (Seeking Co-Stewards)',
      personName: 'Ruth & Caleb M.',
      professionOrRole: 'Heirloom Agronomists & Farm Stewards',
      houseName: 'Bethany Valley House',
      pillarId: 4,
      mountain: 'Business & Finance',
      seeking: 'Debt-free Covenant Investment Circle partners ($18,000 equipment pool) & off-takers',
      summary:
        'We have 40 acres of consecrated non-GMO oilseed contracts with 12 House farms. Seeking covenant co-investors to purchase a solar-powered cold-press mill serving 300+ families.',
      tags: ['Pillar 4 Agro', 'Debt-Free Equity', 'Off-Grid Mill', '10% Storehouse'],
      createdAt: new Date(Date.now() - 86400_000 * 4).toISOString(),
    },
    {
      id: 'tp-3',
      kind: 'TALENT_CAREER',
      title: 'Licensed Structural Architect Specializing in Off-Grid Timber & Rammed-Earth Homes',
      personName: 'Sarah N.',
      professionOrRole: 'Chartered Eco-Architect',
      houseName: 'Zion Timber House',
      pillarId: 2,
      mountain: 'Arts & Entertainment',
      seeking: 'Family sanctuary designs, church hall blueprints & youth drafting apprentices',
      summary:
        'Designing durable, low-cost, off-grid family homesteads with integrated rainwater cisterns, passive cooling, and dedicated prayer/altar rooms.',
      tags: ['Eco-Architecture', 'Off-Grid Housing', 'Apprenticeships'],
      createdAt: new Date(Date.now() - 86400_000).toISOString(),
    },
    {
      id: 'tp-4',
      kind: 'NETWORKING',
      title: 'Christian Healthcare & Natural Nutrition Practitioners Guild — Networking Call',
      personName: 'Dr. Hannah S.',
      professionOrRole: 'Restorative Wellness Director',
      houseName: 'Hebron Ridge House',
      pillarId: 3,
      mountain: 'Family',
      seeking: 'Nurses, midwives, herbalists & counselors for regional wellness clinics',
      summary:
        'Connecting Christian medical and natural health professionals to build pharmakeia-free preventative family clinics and cross-refer patients with integrity.',
      tags: ['Divine Wellness', 'Midwifery', 'Clinic Network'],
      createdAt: new Date(Date.now() - 43200_000).toISOString(),
    },
  ];

  const workshops: TrainingWorkshop[] = [
    {
      id: 'wk-1',
      title: 'Organic Heirloom Seed-Saving & Chemical-Free Soil Restoration Clinic',
      hostFarmOrCenter: 'Shiloh Heritage Seed Farm (Demo Site)',
      region: 'East Africa / Machakos & Midlands',
      pillarId: 4,
      schedule: 'Next Saturday • 08:30 AM – 03:00 PM',
      seatsTotal: 30,
      seatsTaken: 21,
      feeDisplay: 'Free for House Members (Voluntary Seed)',
      topics: ['Non-GMO Seed Banks', 'Natural Compost & Bio-Inputs', 'Seed Consecration'],
    },
    {
      id: 'wk-2',
      title: 'Hands-On Off-Grid Solar Borehole & Rainwater Harvesting Bootcamp',
      hostFarmOrCenter: 'Bezalel Off-Grid Sanctuaries Workshop',
      region: 'Northern Highlands / Regional Hub',
      pillarId: 2,
      schedule: '3rd Friday–Saturday • 2-Day Practical',
      seatsTotal: 20,
      seatsTaken: 14,
      feeDisplay: '$25 (Includes Manual • Shmita Scholarships Available)',
      topics: ['LiFePO4 Sizing', 'DC Borehole Pumps', 'Storm-House Readiness'],
    },
    {
      id: 'wk-3',
      title: 'Biblical Entrepreneurship, Zero-Usury Table Banking & Youth Apprenticeship Day',
      hostFarmOrCenter: 'Goshen Living & Kingdom Skills Center',
      region: 'Cross-Border East Africa & Diaspora Stream',
      pillarId: 5,
      schedule: 'First Saturday Monthly • 09:00 AM',
      seatsTotal: 50,
      seatsTaken: 36,
      feeDisplay: 'Free (Open to Youth, Widows & Families)',
      topics: ['Courts of Heaven Business Charter', 'Table Banking Governance', 'Vocational Trades'],
    },
  ];

  const welfareVouchers: WelfareSubsidyVoucher[] = [
    {
      code: 'STOREHOUSE-CARE-50',
      householdLabel: 'Vouched Widow / Distressed Family Tier (50% Covered)',
      coveragePct: 50,
      active: true,
      issuedBy: 'Hebron Ridge House Head',
    },
    {
      code: 'STOREHOUSE-GRACE-100',
      householdLabel: 'Emergency Acts 2–4 Full Provision Tier (100% Covered)',
      coveragePct: 100,
      active: true,
      issuedBy: 'Goshen Stewardship Council',
    },
  ];

  return {
    certifierKey,
    listings,
    cart: [],
    orders: [],
    legislationRecords: [],
    certificates,
    conciliationCases,
    houses,
    fellowshipGroups,
    talentPitches,
    workshops,
    welfareVouchers,
    activeWelfareCode: null,
    boardPosts,
    officeTickets: [],
    registeredMember: null,
    auditChain,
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
