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

const OPERATIONS_STORAGE_KEY = 'goshen-operations-vault-v1';

function buildSeedOperationsVault(): GoshenOperationsVault {
  return {
    barterProposals: [
      {
        id: 'brt-1001',
        targetListingId: 'lst-solar-1',
        targetListingTitle: 'Off-Grid 5kW LiFePO4 Homestead Solar Kit',
        targetMerchantName: 'Bezalel Sun & Water Systems',
        proposerName: 'Caleb M.',
        proposerHouse: 'Bethany Valley House',
        offeredItemOrSkill: 'Heirloom Non-GMO Maize & Millet (8 × 50kg sacks)',
        offeredQuantityAndValue: '400 kg lab-clean harvest (~$440 trade value)',
        status: 'PENDING',
        createdAtIso: '2026-12-19',
      },
      {
        id: 'brt-1002',
        targetListingId: 'lst-grain-1',
        targetListingTitle: 'Consecrated Heirloom Einkorn & Sorghum Harvest Sack (25kg)',
        targetMerchantName: 'Goshen Heritage Seed & Mill',
        proposerName: 'Grace K.',
        proposerHouse: 'Shiloh Ridge House',
        offeredItemOrSkill: 'Cold-Chain Courier Van Delivery Credits (3 regional runs)',
        offeredQuantityAndValue: '3 trips Nairobi ↔ Machakos (~$95 trade value)',
        status: 'ACCEPTED',
        createdAtIso: '2026-12-18',
      },
    ],
    courierVehicles: [
      {
        id: 'veh-1',
        corridorName: 'Route #4 — Bethany Valley Cold-Chain Van',
        driverSteward: 'Brother Titus N.',
        vehicleType: 'Refrigerated 3-Ton Sprinter',
        chapterRegion: 'Goshen East Africa',
        schedule: 'Tuesdays & Fridays • 6:30 AM Departure',
        activeLoads: 4,
      },
      {
        id: 'veh-2',
        corridorName: 'Route #1 — Covenant Express Regional Corridor',
        driverSteward: 'Sister Lydia O.',
        vehicleType: 'Covered Pickup & Parcel Box Truck',
        chapterRegion: 'Goshen West Africa',
        schedule: 'Mondays, Wednesdays & Saturdays',
        activeLoads: 3,
      },
      {
        id: 'veh-3',
        corridorName: 'Route #2 — Sovereign Flatbed Off-Grid Equipment Run',
        driverSteward: 'Brother Micah D.',
        vehicleType: '7-Ton Solar & Borehole Rig Flatbed',
        chapterRegion: 'Global Federated Hub',
        schedule: 'Weekly Thursday Bulk Dispatch',
        activeLoads: 2,
      },
    ],
    dispatches: {},
    chamaEntries: [
      {
        id: 'chm-1',
        poolName: 'Bethany Zero-Usury Table Banking Chama',
        memberName: 'Ruth W.',
        houseName: 'Bethany Valley House',
        kind: 'SAVINGS_CONTRIBUTION',
        amountUsd: 250,
        projectOrNote: 'Monthly member equity share deposit',
        createdAtIso: '2026-12-05',
      },
      {
        id: 'chm-2',
        poolName: 'Bethany Zero-Usury Table Banking Chama',
        memberName: 'Caleb M.',
        houseName: 'Bethany Valley House',
        kind: 'SAVINGS_CONTRIBUTION',
        amountUsd: 350,
        projectOrNote: 'Harvest surplus Chama share deposit',
        createdAtIso: '2026-12-08',
      },
      {
        id: 'chm-3',
        poolName: 'Bethany Zero-Usury Table Banking Chama',
        memberName: 'Esther M.',
        houseName: 'Bethany Valley House',
        kind: 'ZERO_USURY_PAYOUT',
        amountUsd: 400,
        projectOrNote: '0% rotational capital for stainless honey extractor (no usury)',
        createdAtIso: '2026-12-12',
      },
      {
        id: 'chm-4',
        poolName: 'Bethany Zero-Usury Table Banking Chama',
        memberName: 'Esther M.',
        houseName: 'Bethany Valley House',
        kind: 'REPAYMENT',
        amountUsd: 150,
        projectOrNote: 'First harvest installment returned to member pool',
        createdAtIso: '2026-12-19',
      },
      {
        id: 'chm-5',
        poolName: '7-Mountain Covenant Agro-Processing Circle',
        memberName: 'Elder Samuel K.',
        houseName: 'Hebron Springs House',
        kind: 'SAVINGS_CONTRIBUTION',
        amountUsd: 1200,
        projectOrNote: 'Co-ownership equity for regional stone flour mill',
        createdAtIso: '2026-12-15',
      },
    ],
    harvestBatches: [
      {
        id: 'hrv-1',
        cropOrProductTitle: 'Firstfruits Syntropic Avocado & Cold-Pressed Oil Batch',
        farmMerchantName: 'Goshen Heritage Seed & Mill',
        houseName: 'Bethany Valley House',
        region: 'Goshen East Africa',
        expectedHarvestDate: '2027-01-28',
        unitLabel: '20kg Crate / 5L Oil Press',
        preOrderPriceUsd: 32,
        retailPriceUsd: 44,
        totalUnitsAvailable: 120,
        unitsReserved: 74,
        consecrationNote: '100% heirloom trees, zero chemical sprays, prayed over at planting.',
      },
      {
        id: 'hrv-2',
        cropOrProductTitle: 'Highland Raw Acacia & Wildflower Medicinal Honey Run',
        farmMerchantName: 'Gilead Restorative Apothecary',
        houseName: 'Shiloh Ridge House',
        region: 'Goshen East Africa',
        expectedHarvestDate: '2027-02-14',
        unitLabel: '3kg Glass Apothecary Jar',
        preOrderPriceUsd: 28,
        retailPriceUsd: 38,
        totalUnitsAvailable: 80,
        unitsReserved: 51,
        consecrationNote: 'Unheated forest comb extraction, pharmakeia-free botanical purity.',
      },
      {
        id: 'hrv-3',
        cropOrProductTitle: 'Ancient Einkorn & Red Sorghum Seed-Bank Multipack',
        farmMerchantName: 'Goshen Heritage Seed & Mill',
        houseName: 'Hebron Springs House',
        region: 'Global Federated Hub',
        expectedHarvestDate: '2027-03-05',
        unitLabel: '25kg Sealed Storage Sack',
        preOrderPriceUsd: 39,
        retailPriceUsd: 52,
        totalUnitsAvailable: 200,
        unitsReserved: 118,
        consecrationNote: 'Open-pollinated non-GMO heirloom seed & storm-house staple grade.',
      },
    ],
    marketDays: [
      {
        id: 'mkt-1',
        title: 'East Africa Goshen Harvest Market Day & Barter Exchange',
        chapterRegion: 'Goshen East Africa (Machakos Demonstration Farm)',
        venueOrMode: 'Physical Open-Air Market + Offline QR Booths',
        dateDisplay: 'Saturday, Jan 24, 2027 • 8:00 AM – 4:00 PM',
        focusMountains: 'Agriculture, Family, Business & Healthcare',
        rsvpCount: 142,
        boothsRemaining: 9,
      },
      {
        id: 'mkt-2',
        title: 'Global Diaspora & Home-Chapter Kinship Capital Summit',
        chapterRegion: 'Global Federated Hub (Hybrid Online + Regional Houses)',
        venueOrMode: 'Live Federated Stream & House Watch Gatherings',
        dateDisplay: 'Saturday, Feb 13, 2027 • 3:00 PM EAT / 12:00 PM GMT',
        focusMountains: 'Business & Finance, Technology, Off-Grid Housing',
        rsvpCount: 218,
        boothsRemaining: 14,
      },
    ],
    testimonies: [
      {
        id: 'tst-1',
        authorName: 'Hannah N.',
        houseName: 'Bethany Valley House',
        merchantName: 'Goshen Heritage Seed & Mill',
        productTitle: 'Consecrated Heirloom Einkorn & Sorghum Sack',
        rating: 5,
        testimonyText:
          'We pooled 9 families in our Local House for the House Bulk tier. Every sack scanned verified offline via Ed25519 QR, weights were 0.4kg above label, and our children digest heirloom flour with zero inflammation!',
        createdAtIso: '2026-12-17',
      },
      {
        id: 'tst-2',
        authorName: 'David & Miriam K. (London Diaspora)',
        houseName: 'Europe & Diaspora Chapter',
        merchantName: 'Bezalel Sun & Water Systems',
        productTitle: 'Off-Grid Homestead Solar Kit (Diaspora Blessing)',
        rating: 5,
        testimonyText:
          'Sent a solar backup system directly to our elderly parents through Diaspora Bless Back Home. Their Local House Head confirmed installation via QR receipt within 48 hours—zero middleman loss!',
        createdAtIso: '2026-12-20',
      },
    ],
    feeReceipts: [
      {
        receiptId: 'GSH-RCP-2026-0101',
        payerName: 'Goshen Heritage Seed & Mill',
        houseOrChapter: 'Bethany Valley House',
        feeKind: 'MONTHLY_SHOP_DUES',
        planOrItemLabel: 'Established Goshen Merchant Plan (Monthly)',
        amountUsd: 20,
        paymentRail: 'P2P_DIRECT',
        referenceCode: 'P2P-DEC-8841',
        sha256ReceiptSeal: '9f84c2a17e3b60d44c98e0123ab75f11',
        issuedAtIso: '2026-12-15',
      },
      {
        receiptId: 'GSH-RCP-2026-0102',
        payerName: 'Bezalel Sun & Water Systems',
        houseOrChapter: 'Hebron Springs House',
        feeKind: 'QR_BATCH_INSPECTION',
        planOrItemLabel: 'Peer Site Audit & 6-Up Ed25519 QR Seal Issuance',
        amountUsd: 30,
        paymentRail: 'MOBILE_OR_BANK_REF',
        referenceCode: 'TX-QR-5529',
        sha256ReceiptSeal: '4d12e8b93a70c51f2209ab64d83e1c90',
        issuedAtIso: '2026-12-18',
      },
    ],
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
