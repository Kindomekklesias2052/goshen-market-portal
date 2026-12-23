import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Download,
  History,
  Lock,
  LogIn,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  exportEncryptedSnapshotEnvelope,
  loadDriveSyncConfig,
  parseImportedBackupFile,
  restoreAutoBackupSnapshot,
  saveDriveSyncConfig,
  type AutoBackupSnapshotMeta,
  type DriveSyncConfig,
  type FullGoshenBackupPayload,
} from '../storage/autoBackup';

interface AutoBackupStatusModalProps {
  open: boolean;
  isOnline: boolean;
  backupStatus: 'PROTECTED' | 'SAVING' | 'ERROR';
  lastBackupAtIso: string | null;
  snapshots: AutoBackupSnapshotMeta[];
  firebaseUser: User | null;
  hasDriveToken: boolean;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  onClose: () => void;
  onRunBackupNow: () => Promise<void>;
  onExportReadableJson: () => void;
  onApplyRestoredPayload: (payload: Partial<FullGoshenBackupPayload>) => void;
}

export function AutoBackupStatusModal({
  open,
  isOnline,
  backupStatus,
  lastBackupAtIso,
  snapshots,
  firebaseUser,
  hasDriveToken,
  onGoogleSignIn,
  onGoogleSignOut,
  onClose,
  onRunBackupNow,
  onExportReadableJson,
  onApplyRestoredPayload,
}: AutoBackupStatusModalProps) {
  const [driveConfig, setDriveConfig] = useState<DriveSyncConfig>(() => loadDriveSyncConfig());
  const [notice, setNotice] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  function formatTimestamp(iso: string | null): string {
    if (!iso) return 'Pending first save…';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  function handleToggleDriveAutoSync() {
    const next: DriveSyncConfig = {
      ...driveConfig,
      enabled: !driveConfig.enabled,
    };
    setDriveConfig(next);
    saveDriveSyncConfig(next);
    setNotice(
      next.enabled
        ? 'Automatic Google Drive (appDataFolder) mirroring armed — connects automatically once Firebase Google Sign-In is live.'
        : 'Google Drive mirroring paused. Local AES-256-GCM auto-backups remain active.',
    );
  }

  async function handleDownloadEncrypted(snapshotId: string) {
    const envelope = await exportEncryptedSnapshotEnvelope(snapshotId);
    if (!envelope) {
      setNotice('Could not read encrypted snapshot.');
      return;
    }
    const blob = new Blob([envelope], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `goshen-encrypted-backup-${snapshotId}.enc`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice('Downloaded AES-256-GCM encrypted backup file (.enc).');
  }

  async function handleRestoreSnapshot(snapshotId: string) {
    setRestoringId(snapshotId);
    const restored = await restoreAutoBackupSnapshot(snapshotId);
    setRestoringId(null);
    if (!restored) {
      setNotice('Failed to decrypt snapshot (device key mismatch or corrupted entry).');
      return;
    }
    onApplyRestoredPayload(restored);
    setNotice('Restored encrypted backup snapshot cleanly!');
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    e.target.value = '';
    const parsed = await parseImportedBackupFile(text);
    if (!parsed) {
      setNotice('Invalid backup file or wrong device encryption key.');
      return;
    }
    onApplyRestoredPayload(parsed);
    setNotice(`Imported backup from "${file.name}" successfully!`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f3b]/70 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#13315c] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold">
                Automatic Encrypted Backup &amp; Drive Sync
              </h3>
              <p className="text-[11px] text-slate-200">
                Runs automatically in the background • Zero manual clicking required
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup status"
            className="rounded-full p-1 text-slate-200 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-xs">
          {notice && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 font-bold text-emerald-950">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                {notice}
              </span>
              <button type="button" onClick={() => setNotice(null)} className="underline">
                Dismiss
              </button>
            </div>
          )}

          {/* LIVE PROTECTION SUMMARY */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-1.5 font-extrabold uppercase text-emerald-900">
                <Lock className="h-3.5 w-3.5" />
                Local Auto-Backup (Active)
              </div>
              <div className="mt-1.5 text-sm font-extrabold text-[#13315c]">
                {backupStatus === 'SAVING'
                  ? 'Encrypting & saving…'
                  : backupStatus === 'ERROR'
                    ? 'Attention needed'
                    : 'Protected (AES-256-GCM)'}
              </div>
              <div className="mt-1 text-[11px] text-slate-600">
                Last auto-snapshot: <strong>{formatTimestamp(lastBackupAtIso)}</strong>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#fbf8f1] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-extrabold uppercase text-[#13315c]">
                  <Cloud className="h-3.5 w-3.5 text-[#c8963e]" />
                  Google Drive Auto-Mirror
                </div>
                <button
                  type="button"
                  onClick={handleToggleDriveAutoSync}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    driveConfig.enabled
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {driveConfig.enabled ? 'Armed ✓' : 'Enable'}
                </button>
              </div>
              {firebaseUser ? (
                <div className="mt-2 space-y-1.5">
                  <div className="text-[11px] text-emerald-900">
                    Signed in as <strong>{firebaseUser.email || firebaseUser.displayName}</strong>{' '}
                    {hasDriveToken ? '• Drive Linked ✓' : '• Re-sign-in to refresh Drive token'}
                  </div>
                  <button
                    type="button"
                    onClick={() => void onGoogleSignOut()}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <LogOut className="h-3 w-3" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="mt-2 space-y-1.5">
                  <p className="text-[11px] leading-relaxed text-slate-600">
                    One-time Google Sign-In automatically mirrors AES-256-GCM backups into your
                    own Drive <code className="font-mono">appDataFolder</code> ({isOnline ? 'Online' : 'Offline'}).
                  </p>
                  <button
                    type="button"
                    onClick={() => void onGoogleSignIn()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#13315c] px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#1b4378]"
                  >
                    <LogIn className="h-3 w-3 text-[#f4d08a]" />
                    Connect Google Account
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void onRunBackupNow()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 font-extrabold text-white hover:bg-[#1b4378]"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#f4d08a]" />
              Save Snapshot Now
            </button>
            <button
              type="button"
              onClick={onExportReadableJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-bold text-[#13315c] hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#c8963e]" />
              Export Readable JSON
            </button>
            <input
              ref={importRef}
              type="file"
              accept=".json,.enc,application/json,text/plain"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 font-bold text-[#13315c] hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#c8963e]" />
              Restore from File
            </button>
          </div>

          {/* ROLLING ENCRYPTED SNAPSHOT HISTORY */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-1.5 font-extrabold uppercase text-[#13315c]">
              <History className="h-4 w-4 text-[#c8963e]" />
              Rolling Encrypted Restore Points ({snapshots.length} / 5)
            </div>

            {snapshots.length === 0 ? (
              <p className="mt-2 text-slate-500">
                First automatic encrypted snapshot is being prepared in the background…
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="font-bold text-[#13315c]">
                        {formatTimestamp(snap.createdAtIso)}{' '}
                        <span className="font-mono text-[10px] text-slate-500">
                          ({Math.max(1, Math.round(snap.byteSize / 1024))} KB • SHA:{' '}
                          {snap.sha256Short})
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">{snap.reason}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDownloadEncrypted(snap.id)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-[#13315c] hover:bg-slate-100"
                      >
                        .enc
                      </button>
                      <button
                        type="button"
                        disabled={restoringId === snap.id}
                        onClick={() => void handleRestoreSnapshot(snap.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#c8963e] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#b08030] disabled:opacity-50"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {restoringId === snap.id ? 'Restoring…' : 'Restore'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
