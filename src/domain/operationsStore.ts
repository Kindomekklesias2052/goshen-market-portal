export type BarterProposalStatus = 'PENDING' | 'ACCEPTED' | 'COMPLETED';

export interface BarterProposal {
  id: string;
  targetListingId: string;
  targetListingTitle: string;
  targetMerchantName: string;
  proposerName: string;
  proposerHouse: string;
  offeredItemOrSkill: string;
  offeredQuantityAndValue: string;
  status: BarterProposalStatus;
  createdAtIso: string;
}

export type OrderTransitStage =
  | 'ORDER_SEALED'
  | 'DISPATCHED_COURIER'
  | 'ARRIVED_HOUSE_HUB'
  | 'QR_RECEIPT_CONFIRMED';

export interface CourierRouteVehicle {
  id: string;
  corridorName: string;
  driverSteward: string;
  vehicleType: string;
  chapterRegion: string;
  schedule: string;
  activeLoads: number;
}

export interface CourierDispatchRecord {
  orderId: string;
  stage: OrderTransitStage;
  assignedDriver: string;
  hubDestination: string;
  houseHeadQrSeal?: string;
  updatedAtIso: string;
}

export type ChamaTxKind =
  | 'SAVINGS_CONTRIBUTION'
  | 'ZERO_USURY_PAYOUT'
  | 'REPAYMENT'
  | 'SHMITA_RELEASE';

export interface ChamaLedgerEntry {
  id: string;
  poolName: string;
  memberName: string;
  houseName: string;
  kind: ChamaTxKind;
  amountUsd: number;
  projectOrNote: string;
  createdAtIso: string;
}

export interface HarvestPreOrderBatch {
  id: string;
  cropOrProductTitle: string;
  farmMerchantName: string;
  houseName: string;
  region: string;
  expectedHarvestDate: string;
  unitLabel: string;
  preOrderPriceUsd: number;
  retailPriceUsd: number;
  totalUnitsAvailable: number;
  unitsReserved: number;
  consecrationNote: string;
}

export interface MarketDaySummit {
  id: string;
  title: string;
  chapterRegion: string;
  venueOrMode: string;
  dateDisplay: string;
  focusMountains: string;
  rsvpCount: number;
  boothsRemaining: number;
}

export interface VerifiedBuyerTestimony {
  id: string;
  authorName: string;
  houseName: string;
  merchantName: string;
  productTitle: string;
  rating: number;
  testimonyText: string;
  photoDataUrl?: string;
  createdAtIso: string;
}

export type StewardshipFeeKind =
  | 'MONTHLY_SHOP_DUES'
  | 'QR_BATCH_INSPECTION'
  | 'TRACK_BC_CERTIFICATION'
  | 'DIASPORA_FULFILLMENT_FEE'
  | 'CHAPTER_CHARTER_LICENSE';

export interface StewardshipFeeReceipt {
  receiptId: string;
  payerName: string;
  houseOrChapter: string;
  feeKind: StewardshipFeeKind;
  planOrItemLabel: string;
  amountUsd: number;
  paymentRail: 'P2P_DIRECT' | 'MOBILE_OR_BANK_REF' | 'BARTER_SERVICE_OFFSET';
  referenceCode: string;
  sha256ReceiptSeal: string;
  issuedAtIso: string;
}

export interface GoshenOperationsVault {
  barterProposals: BarterProposal[];
  courierVehicles: CourierRouteVehicle[];
  dispatches: Record<string, CourierDispatchRecord>;
  chamaEntries: ChamaLedgerEntry[];
  harvestBatches: HarvestPreOrderBatch[];
  marketDays: MarketDaySummit[];
  testimonies: VerifiedBuyerTestimony[];
  feeReceipts: StewardshipFeeReceipt[];
}

const OPERATIONS_STORAGE_KEY = 'goshen-operations-vault-v2-clean';

function buildSeedOperationsVault(): GoshenOperationsVault {
  return {
    barterProposals: [],
    courierVehicles: [],
    dispatches: {},
    chamaEntries: [],
    harvestBatches: [],
    marketDays: [],
    testimonies: [],
    feeReceipts: [],
  };
}

export function loadOperationsVault(): GoshenOperationsVault {
  const seed = buildSeedOperationsVault();
  try {
    const raw = localStorage.getItem(OPERATIONS_STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as Partial<GoshenOperationsVault>;
    return {
      barterProposals: Array.isArray(parsed.barterProposals)
        ? parsed.barterProposals
        : seed.barterProposals,
      courierVehicles: Array.isArray(parsed.courierVehicles)
        ? parsed.courierVehicles
        : seed.courierVehicles,
      dispatches: parsed.dispatches ?? seed.dispatches,
      chamaEntries: Array.isArray(parsed.chamaEntries) ? parsed.chamaEntries : seed.chamaEntries,
      harvestBatches: Array.isArray(parsed.harvestBatches)
        ? parsed.harvestBatches
        : seed.harvestBatches,
      marketDays: Array.isArray(parsed.marketDays) ? parsed.marketDays : seed.marketDays,
      testimonies: Array.isArray(parsed.testimonies) ? parsed.testimonies : seed.testimonies,
      feeReceipts: Array.isArray(parsed.feeReceipts) ? parsed.feeReceipts : seed.feeReceipts,
    };
  } catch {
    return seed;
  }
}

export function saveOperationsVault(vault: GoshenOperationsVault): void {
  try {
    localStorage.setItem(OPERATIONS_STORAGE_KEY, JSON.stringify(vault));
  } catch {
    // ignore storage quota errors
  }
}
