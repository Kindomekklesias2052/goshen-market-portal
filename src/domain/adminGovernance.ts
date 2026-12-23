import type { AcademyTrackId, IssuedGraduationCertificate } from './academy';
import type { MarketplaceListing, RegisteredMemberSession } from '../storage/localDb';

export type AccountStanding = 'ACTIVE' | 'ON_HOLD' | 'SUSPENDED' | 'DELETED';

export type AccountRoleKind = 'PROVIDER_SHOP' | 'REGISTERED_MEMBER' | 'CERTIFIED_GRADUATE';

export type LessonAttendanceMode =
  | 'PHYSICAL_IN_PERSON'
  | 'LIVE_ONLINE_SESSION'
  | 'ORAL_ELDER_EXAM'
  | 'PRESBYTERY_COMMISSIONING';

export const ATTENDANCE_MODE_LABELS: Record<LessonAttendanceMode, string> = {
  PHYSICAL_IN_PERSON: 'Physical In-Person Class / Farm Seminar',
  LIVE_ONLINE_SESSION: 'Live Online / Zoom / Ministry Session',
  ORAL_ELDER_EXAM: 'Oral Elder & House Head Examination',
  PRESBYTERY_COMMISSIONING: 'Apostolic / Regional Presbytery Commissioning',
};

export interface AdminManagedAccount {
  accountKey: string; // Normalized key (e.g. merchantName or member name lowercase)
  displayName: string;
  ownerOrPersonName: string;
  houseName: string;
  roleKind: AccountRoleKind;
  standing: AccountStanding;
  standingReason?: string;
  updatedAtIso: string;
  listingsCount: number;
  grantedTrack?: AcademyTrackId;
  certId?: string;
  attendanceMode?: LessonAttendanceMode;
}

export interface StewardAdminLedger {
  accountOverrides: Record<
    string,
    {
      standing: AccountStanding;
      reason: string;
      updatedAtIso: string;
    }
  >;
  manualAccounts: {
    accountKey: string;
    displayName: string;
    ownerOrPersonName: string;
    houseName: string;
    roleKind: AccountRoleKind;
    grantedTrack?: AcademyTrackId;
    certId?: string;
    attendanceMode?: LessonAttendanceMode;
    createdAtIso: string;
  }[];
  adminGrantedCerts: (IssuedGraduationCertificate & {
    attendanceMode: LessonAttendanceMode;
    instructorNote: string;
  })[];
  actionHistory: {
    id: string;
    atIso: string;
    action: string;
    targetName: string;
    reason: string;
  }[];
}

const ADMIN_LEDGER_STORAGE_KEY = 'goshen-steward-admin-ledger-v1';

export function normalizeAccountKey(name: string): string {
  return name.trim().toLowerCase();
}

export function loadStewardAdminLedger(): StewardAdminLedger {
  const empty: StewardAdminLedger = {
    accountOverrides: {},
    manualAccounts: [],
    adminGrantedCerts: [],
    actionHistory: [],
  };
  try {
    const raw = localStorage.getItem(ADMIN_LEDGER_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<StewardAdminLedger>;
    return {
      accountOverrides: parsed.accountOverrides ?? {},
      manualAccounts: Array.isArray(parsed.manualAccounts) ? parsed.manualAccounts : [],
      adminGrantedCerts: Array.isArray(parsed.adminGrantedCerts) ? parsed.adminGrantedCerts : [],
      actionHistory: Array.isArray(parsed.actionHistory) ? parsed.actionHistory : [],
    };
  } catch {
    return empty;
  }
}

export function saveStewardAdminLedger(ledger: StewardAdminLedger): void {
  try {
    localStorage.setItem(ADMIN_LEDGER_STORAGE_KEY, JSON.stringify(ledger));
  } catch {
    // ignore storage quota errors
  }
}

export function isMerchantPubliclyActive(
  merchantName: string,
  ledger: StewardAdminLedger,
): boolean {
  const key = normalizeAccountKey(merchantName);
  const ov = ledger.accountOverrides[key];
  if (!ov) return true;
  return ov.standing === 'ACTIVE';
}

export function buildUnifiedAdminAccounts(input: {
  listings: MarketplaceListing[];
  registeredMember: RegisteredMemberSession | null;
  ledger: StewardAdminLedger;
}): AdminManagedAccount[] {
  const map = new Map<string, AdminManagedAccount>();

  // 1. Provider / Shop accounts from listings
  for (const l of input.listings) {
    const key = normalizeAccountKey(l.merchantName);
    const ov = input.ledger.accountOverrides[key];
    if (ov?.standing === 'DELETED') continue;
    const existing = map.get(key);
    if (existing) {
      existing.listingsCount += 1;
    } else {
      map.set(key, {
        accountKey: key,
        displayName: l.merchantName,
        ownerOrPersonName: l.ownerName,
        houseName: l.houseName,
        roleKind: 'PROVIDER_SHOP',
        standing: ov?.standing ?? 'ACTIVE',
        standingReason: ov?.reason,
        updatedAtIso: ov?.updatedAtIso ?? l.consecratedDate,
        listingsCount: 1,
      });
    }
  }

  // 2. Active Registered Member session (if present)
  if (input.registeredMember) {
    const key = normalizeAccountKey(input.registeredMember.name);
    const ov = input.ledger.accountOverrides[key];
    if (ov?.standing !== 'DELETED' && !map.has(key)) {
      map.set(key, {
        accountKey: key,
        displayName: input.registeredMember.name,
        ownerOrPersonName: input.registeredMember.name,
        houseName: input.registeredMember.houseName,
        roleKind: 'REGISTERED_MEMBER',
        standing: ov?.standing ?? 'ACTIVE',
        standingReason: ov?.reason,
        updatedAtIso: ov?.updatedAtIso ?? new Date().toISOString().slice(0, 10),
        listingsCount: 0,
      });
    }
  }

  // 3. Admin-granted non-tech-savvy graduates & manually onboarded accounts
  for (const m of input.ledger.manualAccounts) {
    const ov = input.ledger.accountOverrides[m.accountKey];
    if (ov?.standing === 'DELETED') continue;
    const existing = map.get(m.accountKey);
    if (existing) {
      existing.grantedTrack = m.grantedTrack ?? existing.grantedTrack;
      existing.certId = m.certId ?? existing.certId;
      existing.attendanceMode = m.attendanceMode ?? existing.attendanceMode;
    } else {
      map.set(m.accountKey, {
        accountKey: m.accountKey,
        displayName: m.displayName,
        ownerOrPersonName: m.ownerOrPersonName,
        houseName: m.houseName,
        roleKind: m.roleKind,
        standing: ov?.standing ?? 'ACTIVE',
        standingReason: ov?.reason,
        updatedAtIso: ov?.updatedAtIso ?? m.createdAtIso,
        listingsCount: 0,
        grantedTrack: m.grantedTrack,
        certId: m.certId,
        attendanceMode: m.attendanceMode,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.displayName.localeCompare(b.displayName));
}

export function purgeShopMediaForMerchant(merchantName: string): void {
  const key = normalizeAccountKey(merchantName);
  try {
    const raw = localStorage.getItem('goshen-shop-media-vault-v1');
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object' && key in parsed) {
      delete parsed[key];
      localStorage.setItem('goshen-shop-media-vault-v1', JSON.stringify(parsed));
    }
  } catch {
    // ignore storage errors
  }
}
