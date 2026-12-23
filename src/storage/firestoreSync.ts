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
import type { MarketplaceListing, OfficeReferralTicket } from './localDb';
import type { AuditChainEntry } from '../crypto/trust';

/**
 * Real-time Firestore multi-device sync layer aligned 1:1 with validated `firestore.rules`.
 * - Zone 3 public read: active `listings` and `revocations`.
 * - Non-blocking offline-first: every write catches offline/auth errors so local state never fails.
 */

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
          if (data && typeof data.title === 'string' && typeof data.merchantName === 'string') {
            items.push({
              id: docSnap.id,
              kind: data.kind === 'NEED' ? 'NEED' : 'OFFER',
              category: data.category === 'SERVICE' ? 'SERVICE' : 'PRODUCT',
              title: data.title,
              merchantName: data.merchantName,
              ownerName: typeof data.ownerName === 'string' ? data.ownerName : 'Steward Owner',
              houseName: typeof data.houseName === 'string' ? data.houseName : 'Local House',
              region: typeof data.region === 'string' ? data.region : 'Global Federated Hub',
              pillarId: (Number(data.pillarId) || 4) as MarketplaceListing['pillarId'],
              mountain: (data.mountain as MarketplaceListing['mountain']) || 'Business & Finance',
              badges: Array.isArray(data.badges) ? data.badges : ['HOUSE_VOUCHED'],
              imageUrl:
                typeof data.imageUrl === 'string' && data.imageUrl.startsWith('http')
                  ? data.imageUrl
                  : '/images/heirloom-grain.jpg',
              unitPriceUsd: Number(data.unitPriceUsd) || 1,
              bulkPriceUsd: data.bulkPriceUsd ? Number(data.bulkPriceUsd) : undefined,
              bulkMinQty: data.bulkMinQty ? Number(data.bulkMinQty) : undefined,
              priceDisplay:
                typeof data.priceDisplay === 'string'
                  ? data.priceDisplay
                  : `$${Number(data.unitPriceUsd) || 1}`,
              unitLabel: typeof data.unitLabel === 'string' ? data.unitLabel : 'Unit',
              rating: Number(data.rating) || 5.0,
              reviewCount: Number(data.reviewCount) || 1,
              ordersFulfilled: Number(data.ordersFulfilled) || 0,
              consecratedDate:
                typeof data.consecratedDate === 'string'
                  ? data.consecratedDate
                  : new Date().toISOString().slice(0, 10),
              legalStandards: Array.isArray(data.legalStandards)
                ? data.legalStandards
                : ['Dual Quality Standard Verified'],
              kingdomStandards: Array.isArray(data.kingdomStandards)
                ? data.kingdomStandards
                : ['Sons of God Covenant Standard'],
              settlementModes: Array.isArray(data.settlementModes)
                ? data.settlementModes
                : ['P2P_DIRECT', 'COMMODITY_BARTER'],
              storehouseAllocationPct: Number(data.storehouseAllocationPct) || 5,
              description: typeof data.description === 'string' ? data.description : '',
              certToken: typeof data.certToken === 'string' ? data.certToken : undefined,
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
          if (data?.revoked !== false) {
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

export async function publishListingToFirestore(
  listing: MarketplaceListing,
  ownerUid: string,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    const safeImageUrl =
      listing.imageUrl.startsWith('http://') || listing.imageUrl.startsWith('https://')
        ? listing.imageUrl
        : `https://goshen-market-portal.web.app${listing.imageUrl.startsWith('/') ? '' : '/'}${listing.imageUrl}`;

    await setDoc(doc(db, 'listings', listing.id), {
      ownerUid,
      status: 'ACTIVE',
      featured: false,
      title: listing.title.slice(0, 120),
      description: listing.description.slice(0, 1500),
      merchantName: listing.merchantName.slice(0, 100),
      ownerName: listing.ownerName.slice(0, 80),
      houseName: listing.houseName.slice(0, 80),
      region: listing.region.slice(0, 80),
      pillarId: listing.pillarId,
      mountain: listing.mountain,
      category: listing.category,
      kind: listing.kind,
      unitPriceUsd: listing.unitPriceUsd,
      unitLabel: listing.unitLabel.slice(0, 40),
      priceDisplay: listing.priceDisplay.slice(0, 40),
      storehouseAllocationPct: listing.storehouseAllocationPct,
      imageUrl: safeImageUrl,
      badges: listing.badges.slice(0, 8),
      settlementModes: listing.settlementModes.slice(0, 4),
      consecratedDate: listing.consecratedDate,
      createdAtIso: listing.createdAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function pushOfficeTicketToFirestore(
  ticket: OfficeReferralTicket,
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ticket.visitorContact.trim());
    await setDoc(doc(db, 'office_tickets', ticket.id), {
      status: 'OPEN',
      visitorName: ticket.visitorName.slice(0, 80),
      visitorEmail: isEmail ? ticket.visitorContact.trim() : `${ticket.id.toLowerCase()}@referral.goshen.local`,
      contactNote: ticket.visitorContact.slice(0, 120),
      subject: ticket.postTitle.slice(0, 140),
      message: ticket.note.slice(0, 1500),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function pushAuditHashToFirestore(entry: AuditChainEntry): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'audit_chain', `${String(entry.index).padStart(6, '0')}-${entry.entryHash.slice(0, 10)}`), {
      prevHash: entry.prevHash,
      entryHash: entry.entryHash,
      actorHash: entry.actorHash,
      payloadHash: entry.payloadHash,
      eventType: entry.eventType,
      timestamp: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export async function pushRevocationToFirestore(
  certId: string,
  revoked: boolean,
  reason = 'Steward Council revocation action',
): Promise<boolean> {
  try {
    const db = getFirebaseDb();
    await setDoc(doc(db, 'revocations', certId), {
      certId,
      revoked,
      reason: reason.slice(0, 200),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}
