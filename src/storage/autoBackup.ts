import { openDB, type IDBPDatabase } from 'idb';
import {
  decryptAesGcmPayload,
  encryptAesGcmPayload,
} from '../crypto/academyCrypto';
import { sha256Hex } from '../crypto/trust';
import type { GoshenState } from './localDb';
import type { GoshenOperationsVault } from '../domain/operationsStore';
import type { StewardAdminLedger } from '../domain/adminGovernance';

export interface FullGoshenBackupPayload {
  schemaVersion: 2;
  exportedAtIso: string;
  portalState: GoshenState;
  operationsVault: GoshenOperationsVault;
  adminLedger: StewardAdminLedger;
}

export interface AutoBackupSnapshotMeta {
  id: string;
  createdAtIso: string;
  byteSize: number;
  sha256Short: string;
  reason: string;
  driveSynced: boolean;
}

interface StoredAutoBackupSnapshot extends AutoBackupSnapshotMeta {
  encryptedEnvelope: string;
}

export interface DriveSyncConfig {
  enabled: boolean;
  accountEmail?: string;
  lastDriveSyncIso?: string;
  lastDriveFileId?: string;
}

const BACKUP_DB_NAME = 'goshen-auto-backup-db';
const BACKUP_STORE_NAME = 'snapshots';
const MAX_ROLLING_SNAPSHOTS = 5;
const DRIVE_CONFIG_STORAGE_KEY = 'goshen-drive-sync-config-v1';
const BACKUP_CONTEXT = 'AUTO-BACKUP-VAULT-V2';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getBackupDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(BACKUP_DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(BACKUP_STORE_NAME)) {
          db.createObjectStore(BACKUP_STORE_NAME, { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export function loadDriveSyncConfig(): DriveSyncConfig {
  try {
    const raw = localStorage.getItem(DRIVE_CONFIG_STORAGE_KEY);
    if (!raw) return { enabled: false };
    const parsed = JSON.parse(raw) as Partial<DriveSyncConfig>;
    return {
      enabled: Boolean(parsed.enabled),
      accountEmail: parsed.accountEmail,
      lastDriveSyncIso: parsed.lastDriveSyncIso,
      lastDriveFileId: parsed.lastDriveFileId,
    };
  } catch {
    return { enabled: false };
  }
}

export function saveDriveSyncConfig(config: DriveSyncConfig): void {
  try {
    localStorage.setItem(DRIVE_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage quota errors
  }
}

export async function createEncryptedAutoBackup(input: {
  portalState: GoshenState;
  operationsVault: GoshenOperationsVault;
  adminLedger: StewardAdminLedger;
  reason?: string;
}): Promise<AutoBackupSnapshotMeta> {
  const nowIso = new Date().toISOString();
  const payload: FullGoshenBackupPayload = {
    schemaVersion: 2,
    exportedAtIso: nowIso,
    portalState: input.portalState,
    operationsVault: input.operationsVault,
    adminLedger: input.adminLedger,
  };

  const rawJson = JSON.stringify(payload);
  const encryptedEnvelope = await encryptAesGcmPayload(rawJson, BACKUP_CONTEXT);
  const digest = sha256Hex(encryptedEnvelope);
  const snapshot: StoredAutoBackupSnapshot = {
    id: `bkp-${Date.now()}`,
    createdAtIso: nowIso,
    byteSize: new Blob([encryptedEnvelope]).size,
    sha256Short: digest.slice(0, 14),
    reason: input.reason ?? 'Automatic background save',
    driveSynced: false,
    encryptedEnvelope,
  };

  const db = await getBackupDb();
  await db.put(BACKUP_STORE_NAME, snapshot);

  // Prune older snapshots beyond MAX_ROLLING_SNAPSHOTS
  const all = (await db.getAll(BACKUP_STORE_NAME)) as StoredAutoBackupSnapshot[];
  all.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  for (const stale of all.slice(MAX_ROLLING_SNAPSHOTS)) {
    await db.delete(BACKUP_STORE_NAME, stale.id);
  }

  return {
    id: snapshot.id,
    createdAtIso: snapshot.createdAtIso,
    byteSize: snapshot.byteSize,
    sha256Short: snapshot.sha256Short,
    reason: snapshot.reason,
    driveSynced: snapshot.driveSynced,
  };
}

export async function listAutoBackupSnapshots(): Promise<AutoBackupSnapshotMeta[]> {
  try {
    const db = await getBackupDb();
    const all = (await db.getAll(BACKUP_STORE_NAME)) as StoredAutoBackupSnapshot[];
    all.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
    return all.map(({ encryptedEnvelope: _omit, ...meta }) => meta);
  } catch {
    return [];
  }
}

export async function restoreAutoBackupSnapshot(
  snapshotId: string,
): Promise<FullGoshenBackupPayload | null> {
  try {
    const db = await getBackupDb();
    const record = (await db.get(BACKUP_STORE_NAME, snapshotId)) as
      | StoredAutoBackupSnapshot
      | undefined;
    if (!record) return null;
    const plain = await decryptAesGcmPayload(record.encryptedEnvelope, BACKUP_CONTEXT);
    if (!plain) return null;
    return JSON.parse(plain) as FullGoshenBackupPayload;
  } catch {
    return null;
  }
}

export async function exportEncryptedSnapshotEnvelope(
  snapshotId: string,
): Promise<string | null> {
  try {
    const db = await getBackupDb();
    const record = (await db.get(BACKUP_STORE_NAME, snapshotId)) as
      | StoredAutoBackupSnapshot
      | undefined;
    return record?.encryptedEnvelope ?? null;
  } catch {
    return null;
  }
}

/**
 * WhatsApp-style Google Drive appDataFolder upload adapter.
 * Called automatically in the background once Firebase Google Sign-In provides an OAuth token
 * with scope `https://www.googleapis.com/auth/drive.appdata`.
 */
export async function syncEncryptedBackupToGoogleDrive(input: {
  oauthAccessToken: string;
  encryptedEnvelope: string;
  fileName?: string;
}): Promise<{ ok: boolean; fileId?: string; error?: string }> {
  const fileName = input.fileName ?? 'goshen-zone1-encrypted-backup.enc';
  const boundary = 'goshen_drive_boundary_v1';
  const metadata = {
    name: fileName,
    parents: ['appDataFolder'],
    mimeType: 'text/plain',
  };

  const body = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: text/plain',
    '',
    input.encryptedEnvelope,
    `--${boundary}--`,
  ].join('\r\n');

  try {
    const res = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${input.oauthAccessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      },
    );
    if (!res.ok) {
      return { ok: false, error: `Drive API HTTP ${res.status}` };
    }
    const data = (await res.json()) as { id?: string };
    return { ok: true, fileId: data.id };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}

export async function parseImportedBackupFile(
  fileText: string,
): Promise<Partial<FullGoshenBackupPayload> | null> {
  try {
    const trimmed = fileText.trim();
    if (trimmed.startsWith('ENC1.')) {
      const plain = await decryptAesGcmPayload(trimmed, BACKUP_CONTEXT);
      if (!plain) return null;
      return JSON.parse(plain) as FullGoshenBackupPayload;
    }
    const parsed = JSON.parse(trimmed) as Partial<FullGoshenBackupPayload>;
    if (parsed.portalState) return parsed;
    // Support legacy raw GoshenState exports
    if ('listings' in parsed && 'houses' in parsed) {
      return { portalState: parsed as unknown as GoshenState };
    }
    return null;
  } catch {
    return null;
  }
}
