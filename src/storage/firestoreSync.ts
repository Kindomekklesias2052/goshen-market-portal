import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getFirebaseDb } from '../config/firebase';
import type {
  CovenantOrder,
  FellowshipGroup,
  LocalHouse,
  MarketplaceListing,
  OfficeReferralTicket,
  SettlementMode,
} from './localDb';
import type { ChamaLedgerEntry, ChamaTxKind } from '../domain/operationsStore';
import type { PillarId } from '../domain/pillars';
import type { AuditChainEntry } from '../crypto/trust';

/**
 * Real-time Firestore multi-device sync layer aligned strictly with validated `firestore.rules`.
 * - Zone 3 public read: active `listings`, `revocations`, `houses`, `fellowship_groups`.
 * - Zone 2 scoped read: user's own `orders` (buyerUid) & `chama_entries` (recordedByUid).
 * - Non-blocking offline-first: every write catches offline/auth/rules errors so local state never fails.
 */

const DEFAULT_FALLBACK_IMAGE = '/images/heirloom-grain.webp';
const HOSTING_ORIGIN = 'https://goshen-market-portal.web.app';

function toAbsoluteSafeUrl(imageUrl: string): string {
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl.slice(0, 500);
  }
  const path = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
  return `${HOSTING_ORIGIN}${path}`.slice(0, 500);
}

// ===============================================================
// Zone 3: Listings (ACTIVE only for public reads)
// ===============================================================

export function subscribeLiveListings(
  onUpdate: (remoteListings: MarketplaceListing[]) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    const q = query(collection(db, 'listings'), where('status', '==', 'ACTIVE'));
    return onSnapshot(
      q,
      (snap) => {
        const items: MarketplaceListing[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (data && typeof data.title === 'string') {
            const firstImage =
              Array.isArray(data.imageUrls) && typeof data.imageUrls[0] === 'string'
                ? data.imageUrls[0]
                : typeof data.imageUrl === 'string'
                  ? data.imageUrl
                  : DEFAULT_FALLBACK_IMAGE;
            const price = Number(data.priceAmount ?? data.unitPriceUsd) || 1;
            items.push({
              id: docSnap.id,
              kind: data.kind === 'NEED' ? 'NEED' : 'OFFER',
              category: data.category === 'SERVICE' ? 'SERVICE' : 'PRODUCT',
              title: data.title,
              merchantName:
                typeof data.merchantName === 'string' && data.merchantName
                  ? data.merchantName
                  : 'Consecrated Steward',
              ownerName: typeof data.ownerName === 'string' ? data.ownerName : 'Steward Owner',
              houseName: typeof data.houseName === 'string' ? data.houseName : 'Local House',
              region: typeof data.region === 'string' ? data.region : 'Global Federated Hub',
              pillarId: (Number(data.pillarId) || 4) as PillarId,
              mountain: (data.mountain as MarketplaceListing['mountain']) || 'Business & Finance',
              badges: Array.isArray(data.badges) ? data.badges : ['HOUSE_VOUCHED'],
              imageUrl:
                firstImage.startsWith('http://') ||
                firstImage.startsWith('https://') ||
                firstImage.startsWith('/')
                  ? firstImage
                  : DEFAULT_FALLBACK_IMAGE,
              unitPriceUsd: price,
              priceDisplay:
                typeof data.priceDisplay === 'string' ? data.priceDisplay : `$${price}`,
              unitLabel: typeof data.unitLabel === 'string' ? data.unitLabel : 'Unit',
              rating: 5.0,
              reviewCount: 1,
              ordersFulfilled: 0,
              consecratedDate:
                typeof data.consecratedDate === 'string'
                  ? data.consecratedDate
                  : new Date().toISOString().slice(0, 10),
              legalStandards: ['Dual Quality Standard Verified'],
              kingdomStandards: ['Sons of God Covenant Standard'],
              settlementModes: Array.isArray(data.settlementModes)
                ? (data.settlementModes as SettlementMode[])
                : ['P2P_DIRECT', 'COMMODITY_BARTER'],
              storehouseAllocationPct: Number(data.storehouseAllocationPct) || 5,
              description: typeof data.description === 'string' ? data.description : '',
              featured: Boolean(data.featured),
              createdAt:
                typeof data.createdAtIso === 'string'
                  ? data.createdAtIso
                  : new Date().toISOString(),
            });
          }
        });
        if (items.length > 0) {
          onUpdate(items);
        }
      },
      () => {
        // Offline or rules error — keep local-first data seamlessly
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function publishListingToFirestore(
  listing: MarketplaceListing,
  ownerUid: string,
  status: 'PENDING_REVIEW' | 'DRAFT' | 'ACTIVE' = 'PENDING_REVIEW',
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'listings', listing.id), {
      ownerUid,
      title: listing.title.slice(0, 140),
      description: listing.description.slice(0, 2000),
      category: listing.category.slice(0, 60),
      houseName: listing.houseName.slice(0, 100),
      priceAmount: Math.max(0, Number(listing.unitPriceUsd) || 0),
      currency: 'USD',
      status,
      featured: false,
      imageUrls: [toAbsoluteSafeUrl(listing.imageUrl)],
      merchantName: listing.merchantName.slice(0, 100),
      ownerName: listing.ownerName.slice(0, 80),
      region: listing.region.slice(0, 80),
      pillarId: Math.min(8, Math.max(1, Math.round(Number(listing.pillarId) || 4))),
      mountain: listing.mountain.slice(0, 60),
      kind: listing.kind === 'NEED' ? 'NEED' : 'OFFER',
      unitLabel: listing.unitLabel.slice(0, 40),
      priceDisplay: listing.priceDisplay.slice(0, 40),
      storehouseAllocationPct: Math.min(50, Math.max(0, Number(listing.storehouseAllocationPct) || 0)),
      badges: listing.badges.slice(0, 8).map((b) => String(b).slice(0, 48)),
      settlementModes: listing.settlementModes.slice(0, 4),
      consecratedDate: listing.consecratedDate.slice(0, 30),
      createdAtIso: listing.createdAt.slice(0, 40),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 3: Revocations (Public read; Steward Admin write)
// ===============================================================

export function subscribeLiveRevocations(
  onUpdate: (revokedCertIds: Set<string>) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    return onSnapshot(
      collection(db, 'revocations'),
      (snap) => {
        const set = new Set<string>();
        snap.forEach((d) => {
          const data = d.data();
          const isRevoked = data?.status === 'REVOKED' || (!data?.status && data?.revoked !== false);
          if (isRevoked) {
            set.add(d.id);
          }
        });
        onUpdate(set);
      },
      () => {
        // Ignore offline errors
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function pushRevocationToFirestore(
  certId: string,
  revoked: boolean,
  revokedByUid: string,
  reason = 'Steward Council revocation action',
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'revocations', certId), {
      certId: certId.slice(0, 128),
      reason: reason.slice(0, 200),
      revokedAt: serverTimestamp(),
      revokedByUid: revokedByUid.slice(0, 128),
      status: revoked ? 'REVOKED' : 'REINSTATED',
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 3: Local Houses Directory
// ===============================================================

export function subscribeLiveHouses(
  onUpdate: (remoteHouses: LocalHouse[]) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    return onSnapshot(
      collection(db, 'houses'),
      (snap) => {
        const houses: LocalHouse[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && typeof data.name === 'string' && typeof data.houseHead === 'string') {
            houses.push({
              id: d.id,
              name: data.name,
              region: typeof data.region === 'string' ? data.region : 'Global Federated Hub',
              houseHead: data.houseHead,
              memberCount: Number(data.memberCount) || 0,
              maxMembers: Number(data.maxMembers) || 15,
              focusPillars: Array.isArray(data.focusPillars)
                ? (data.focusPillars as PillarId[])
                : [1],
              nextBulkBuy: typeof data.nextBulkBuy === 'string' ? data.nextBulkBuy : '',
              storehouseReserveStatus:
                typeof data.storehouseReserveStatus === 'string'
                  ? data.storehouseReserveStatus
                  : 'Private',
            });
          }
        });
        if (houses.length > 0) {
          onUpdate(houses);
        }
      },
      () => {
        // Offline or rules error — keep local state
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function pushHouseToFirestore(
  house: LocalHouse,
  createdByUid: string,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'houses', house.id), {
      name: house.name.slice(0, 100),
      region: house.region.slice(0, 100),
      houseHead: house.houseHead.slice(0, 100),
      memberCount: Math.min(500, Math.max(0, Math.round(house.memberCount))),
      maxMembers: Math.min(500, Math.max(1, Math.round(house.maxMembers))),
      focusPillars: house.focusPillars
        .slice(0, 8)
        .map((p) => Math.min(8, Math.max(1, Math.round(Number(p) || 1)))),
      nextBulkBuy: house.nextBulkBuy.slice(0, 300),
      storehouseReserveStatus: house.storehouseReserveStatus.slice(0, 120),
      createdByUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 3: Fellowship Groups (Ekklesias, Ministry, Welfare, Chamas)
// ===============================================================

export function subscribeLiveFellowshipGroups(
  onUpdate: (remoteGroups: FellowshipGroup[]) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    return onSnapshot(
      collection(db, 'fellowship_groups'),
      (snap) => {
        const groups: FellowshipGroup[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && typeof data.name === 'string' && typeof data.kind === 'string') {
            groups.push({
              id: d.id,
              kind: data.kind as FellowshipGroup['kind'],
              name: data.name,
              leaderName: typeof data.leaderName === 'string' ? data.leaderName : 'House Steward',
              linkedHouse: typeof data.linkedHouse === 'string' ? data.linkedHouse : 'Local House',
              region: typeof data.region === 'string' ? data.region : 'Global Federated Hub',
              schedule: typeof data.schedule === 'string' ? data.schedule : '',
              memberCount: Number(data.memberCount) || 0,
              focusSummary: typeof data.focusSummary === 'string' ? data.focusSummary : '',
              entryRequirement:
                typeof data.entryRequirement === 'string' ? data.entryRequirement : '',
            });
          }
        });
        if (groups.length > 0) {
          onUpdate(groups);
        }
      },
      () => {
        // Offline or rules error — keep local state
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function pushFellowshipGroupToFirestore(
  group: FellowshipGroup,
  createdByUid: string,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'fellowship_groups', group.id), {
      kind: group.kind,
      name: group.name.slice(0, 120),
      leaderName: group.leaderName.slice(0, 100),
      linkedHouse: group.linkedHouse.slice(0, 100),
      region: group.region.slice(0, 100),
      schedule: group.schedule.slice(0, 160),
      memberCount: Math.min(5000, Math.max(0, Math.round(group.memberCount))),
      focusSummary: group.focusSummary.slice(0, 500),
      entryRequirement: group.entryRequirement.slice(0, 200),
      createdByUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 2: Orders (Scoped strictly to authenticated buyerUid)
// ===============================================================

export function subscribeLiveOrders(
  buyerUid: string,
  onUpdate: (remoteOrders: CovenantOrder[]) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    const q = query(collection(db, 'orders'), where('buyerUid', '==', buyerUid));
    return onSnapshot(
      q,
      (snap) => {
        const orders: CovenantOrder[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && typeof data.listingId === 'string') {
            const total = Number(data.totalAmount) || 0;
            const summary = typeof data.itemsSummary === 'string' ? data.itemsSummary : data.listingId;
            orders.push({
              id: typeof data.orderRef === 'string' ? data.orderRef : d.id,
              items: [
                {
                  listingId: data.listingId,
                  title: summary,
                  merchantName: 'Goshen Provider',
                  qty: Number(data.quantity) || 1,
                  unitPrice: total / Math.max(1, Number(data.quantity) || 1),
                },
              ],
              subtotalUsd: total,
              finalPayableUsd: total,
              storehouseContributionUsd: Number(data.storehouseContributionUsd) || 0,
              settlementMode:
                (typeof data.settlementMode === 'string'
                  ? data.settlementMode
                  : 'P2P_DIRECT') as SettlementMode,
              courierRoute:
                typeof data.courierRoute === 'string' ? data.courierRoute : 'House Pickup Hub',
              deliveryHouse:
                typeof data.deliveryHouse === 'string' ? data.deliveryHouse : 'Local House',
              createdAt:
                data.createdAt && typeof data.createdAt.toDate === 'function'
                  ? data.createdAt.toDate().toISOString()
                  : new Date().toISOString(),
            });
          }
        });
        if (orders.length > 0) {
          onUpdate(orders);
        }
      },
      () => {
        // Offline or rules error — keep local state
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function pushOrderToFirestore(
  order: CovenantOrder,
  buyerUid: string,
  sellerUid = 'STEWARD_ESCROW_PEER',
): Promise<boolean> {
  try {
    if (!buyerUid || buyerUid === sellerUid) return false;
    const db = getFirebaseDb();
    const totalQty = Math.min(
      1000,
      Math.max(1, Math.round(order.items.reduce((s, i) => s + i.qty, 0))),
    );
    const firstListingId = (order.items[0]?.listingId ?? 'direct-order').slice(0, 128);
    const itemsSummary = order.items
      .map((i) => `${i.qty}x ${i.title}`)
      .join(', ')
      .slice(0, 600);

    await setDoc(doc(db, 'orders', order.id), {
      buyerUid,
      sellerUid: sellerUid.slice(0, 128),
      listingId: firstListingId,
      quantity: totalQty,
      totalAmount: Math.max(0, Number(order.finalPayableUsd) || 0),
      currency: 'USD',
      status: 'REQUESTED',
      deliveryHouse: order.deliveryHouse.slice(0, 120),
      courierRoute: order.courierRoute.slice(0, 160),
      settlementMode: order.settlementMode.slice(0, 40),
      itemsSummary,
      storehouseContributionUsd: Math.max(0, Number(order.storehouseContributionUsd) || 0),
      orderRef: order.id.slice(0, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 2: Chama Entries (Zero-Usury Immutable Ledger)
// ===============================================================

type FirestoreChamaEntryType =
  | 'CONTRIBUTION'
  | 'ADVANCE'
  | 'REPAYMENT'
  | 'BENEVOLENCE_GRANT';

const CHAMA_KIND_TO_FIRESTORE: Record<ChamaTxKind, FirestoreChamaEntryType> = {
  SAVINGS_CONTRIBUTION: 'CONTRIBUTION',
  ZERO_USURY_PAYOUT: 'ADVANCE',
  REPAYMENT: 'REPAYMENT',
  SHMITA_RELEASE: 'BENEVOLENCE_GRANT',
};

const FIRESTORE_TO_CHAMA_KIND: Record<FirestoreChamaEntryType, ChamaTxKind> = {
  CONTRIBUTION: 'SAVINGS_CONTRIBUTION',
  ADVANCE: 'ZERO_USURY_PAYOUT',
  REPAYMENT: 'REPAYMENT',
  BENEVOLENCE_GRANT: 'SHMITA_RELEASE',
};

export function subscribeLiveChamaEntries(
  recordedByUid: string,
  onUpdate: (remoteEntries: ChamaLedgerEntry[]) => void,
): Unsubscribe {
  try {
    const db = getFirebaseDb();
    const q = query(collection(db, 'chama_entries'), where('recordedByUid', '==', recordedByUid));
    return onSnapshot(
      q,
      (snap) => {
        const entries: ChamaLedgerEntry[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && typeof data.houseName === 'string' && typeof data.entryType === 'string') {
            entries.push({
              id: d.id,
              poolName: typeof data.poolName === 'string' ? data.poolName : 'House Chama Pool',
              memberName: typeof data.memberName === 'string' ? data.memberName : 'Member',
              houseName: data.houseName,
              kind:
                FIRESTORE_TO_CHAMA_KIND[data.entryType as FirestoreChamaEntryType] ??
                'SAVINGS_CONTRIBUTION',
              amountUsd: Number(data.amount) || 0,
              projectOrNote:
                typeof data.note === 'string'
                  ? data.note
                  : typeof data.reference === 'string'
                    ? data.reference
                    : '',
              createdAtIso:
                data.createdAt && typeof data.createdAt.toDate === 'function'
                  ? data.createdAt.toDate().toISOString().slice(0, 10)
                  : new Date().toISOString().slice(0, 10),
            });
          }
        });
        if (entries.length > 0) {
          onUpdate(entries);
        }
      },
      () => {
        // Offline or rules error — keep local state
      },
    );
  } catch {
    return () => undefined;
  }
}

export async function pushChamaEntryToFirestore(
  entry: ChamaLedgerEntry,
  recordedByUid: string,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    const amount = Number(entry.amountUsd);
    if (!Number.isFinite(amount) || amount <= 0) return false;
    await setDoc(doc(db, 'chama_entries', entry.id), {
      houseName: entry.houseName.slice(0, 100),
      recordedByUid,
      entryType: CHAMA_KIND_TO_FIRESTORE[entry.kind] ?? 'CONTRIBUTION',
      amount,
      currency: 'USD',
      usuryRate: 0, // Strict zero-usury invariant enforced by firestore.rules
      reference: entry.id.slice(0, 120),
      note: entry.projectOrNote.slice(0, 500),
      poolName: entry.poolName.slice(0, 120),
      memberName: entry.memberName.slice(0, 100),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Zone 3: Public Referral Tickets (Create only; Steward Admin reads)
// ===============================================================

export async function pushOfficeTicketToFirestore(
  ticket: OfficeReferralTicket,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    const rawContact = ticket.visitorContact.trim();
    const isEmail = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(rawContact);
    const paddedMessage =
      ticket.note.trim().length >= 10
        ? ticket.note.trim()
        : `${ticket.note.trim()} (Contact: ${rawContact})`.padEnd(10, '.');

    await setDoc(doc(db, 'office_tickets', ticket.id), {
      visitorName: ticket.visitorName.slice(0, 100) || 'Visitor',
      contactEmail: isEmail
        ? rawContact.slice(0, 160)
        : `${ticket.id.toLowerCase().replace(/[^a-z0-9-]/g, '')}@referral.goshen.local`,
      subject: ticket.postTitle.slice(0, 140) || 'Referral Request',
      message: paddedMessage.slice(0, 2000),
      status: 'OPEN',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

// ===============================================================
// Append-Only WORM Audit Hash Log (Zero raw PII)
// ===============================================================

export async function pushAuditHashToFirestore(entry: AuditChainEntry): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(
      doc(
        db,
        'audit_chain',
        `${String(entry.index).padStart(6, '0')}-${entry.entryHash.slice(0, 10)}`,
      ),
      {
        prevHash: entry.prevHash,
        entryHash: entry.entryHash,
        actorHash: entry.actorHash,
        payloadHash: entry.payloadHash,
        eventType: entry.eventType,
        timestamp: serverTimestamp(),
      },
    );
    return true;
  } catch {
    return false;
  }
}
