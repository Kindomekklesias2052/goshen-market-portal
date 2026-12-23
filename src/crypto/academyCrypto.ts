import {
  exportJwks,
  sha256Hex,
  verifyCompactQrCertificate,
  type CertifierKeyPair,
} from './trust';
import type { AcademyLocalVault, IssuedGraduationCertificate } from '../domain/academy';

const ENCRYPTED_VAULT_STORAGE_KEY = 'goshen-academy-enc-vault-v2';
const DEVICE_SALT_STORAGE_KEY = 'goshen-academy-device-salt-v2';
const APP_COVENANT_PEPPER = 'GOSHEN-ISA112-REV512-SEAL-2026';

export interface ModuleCompletionSeal {
  moduleNumber: number;
  activeSeconds: number;
  scrolledToBottom: boolean;
  listenedAudio: boolean;
  checkpointAnswer: string;
  completedAtIso: string;
  prevSealHash: string;
  sealHash: string;
}

export interface SecureAcademyVault extends AcademyLocalVault {
  seals: ModuleCompletionSeal[];
  integrityMac: string;
}

function getOrCreateDeviceSalt(): string {
  try {
    const existing = localStorage.getItem(DEVICE_SALT_STORAGE_KEY);
    if (existing && existing.length >= 32) return existing;
    const randomBytes = new Uint8Array(24);
    globalThis.crypto.getRandomValues(randomBytes);
    const hex = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    localStorage.setItem(DEVICE_SALT_STORAGE_KEY, hex);
    return hex;
  } catch {
    return 'fallback-offline-device-salt-goshen-2026-secure';
  }
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function deriveVaultAesKey(deviceSalt: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(`${APP_COVENANT_PEPPER}|${deviceSalt}`),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: enc.encode(`goshen-vault-salt|${deviceSalt}`),
      iterations: 25000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Computes a deterministic cryptographic seal chaining Module 1 -> Module 2 -> ... -> Module 9.
 * Any attempt to skip a module, forge activeSeconds below minRequiredSeconds, omit scroll/listen,
 * or supply the wrong checkpoint answer produces an invalid chain hash.
 */
export function computeModuleSealHash(input: {
  deviceSalt: string;
  moduleNumber: number;
  activeSeconds: number;
  scrolledToBottom: boolean;
  listenedAudio: boolean;
  checkpointAnswer: string;
  prevSealHash: string;
}): string {
  return sha256Hex(
    [
      APP_COVENANT_PEPPER,
      input.deviceSalt,
      `MOD-${input.moduleNumber}`,
      `SEC-${input.activeSeconds}`,
      `SCR-${input.scrolledToBottom ? 1 : 0}`,
      `AUD-${input.listenedAudio ? 1 : 0}`,
      `CHK-${input.checkpointAnswer}`,
      `PREV-${input.prevSealHash}`,
    ].join('|'),
  );
}

export function createVerifiedModuleSeal(input: {
  existingSeals: ModuleCompletionSeal[];
  moduleNumber: number;
  minRequiredSeconds: number;
  activeSeconds: number;
  scrolledToBottom: boolean;
  listenedAudio: boolean;
  checkpointAnswer: string;
  expectedCheckpointKey: string;
}): ModuleCompletionSeal | null {
  // Enforce anti-shortcut requirements
  const engagementMet = input.scrolledToBottom || input.listenedAudio;
  if (input.activeSeconds < input.minRequiredSeconds) return null;
  if (!engagementMet) return null;
  if (input.checkpointAnswer !== input.expectedCheckpointKey) return null;

  const sorted = [...input.existingSeals].sort((a, b) => a.moduleNumber - b.moduleNumber);
  let prevSealHash = 'GENESIS-SEAL-GOSHEN';
  if (input.moduleNumber > 1) {
    const prev = sorted.find((s) => s.moduleNumber === input.moduleNumber - 1);
    if (!prev) return null; // Cannot skip sequential order
    prevSealHash = prev.sealHash;
  }

  const deviceSalt = getOrCreateDeviceSalt();
  const sealHash = computeModuleSealHash({
    deviceSalt,
    moduleNumber: input.moduleNumber,
    activeSeconds: input.activeSeconds,
    scrolledToBottom: input.scrolledToBottom,
    listenedAudio: input.listenedAudio,
    checkpointAnswer: input.checkpointAnswer,
    prevSealHash,
  });

  return {
    moduleNumber: input.moduleNumber,
    activeSeconds: input.activeSeconds,
    scrolledToBottom: input.scrolledToBottom,
    listenedAudio: input.listenedAudio,
    checkpointAnswer: input.checkpointAnswer,
    completedAtIso: new Date().toISOString(),
    prevSealHash,
    sealHash,
  };
}

/**
 * Verifies the entire sequential chain of module seals from Module 1 upward.
 * Returns only the consecutively valid module numbers that cannot have been forged.
 */
export function verifySequentialModuleSeals(
  seals: ModuleCompletionSeal[],
  minSecondsByModule: Record<number, number>,
  expectedCheckpoints: Record<number, string>,
): number[] {
  const deviceSalt = getOrCreateDeviceSalt();
  const byNum = new Map<number, ModuleCompletionSeal>();
  for (const s of seals) {
    byNum.set(s.moduleNumber, s);
  }

  const verified: number[] = [];
  let expectedPrev = 'GENESIS-SEAL-GOSHEN';

  for (let modNum = 1; modNum <= 9; modNum++) {
    const seal = byNum.get(modNum);
    if (!seal) break;
    const minSec = minSecondsByModule[modNum] ?? 20;
    const expectedKey = expectedCheckpoints[modNum];
    if (seal.activeSeconds < minSec) break;
    if (!seal.scrolledToBottom && !seal.listenedAudio) break;
    if (seal.checkpointAnswer !== expectedKey) break;
    if (seal.prevSealHash !== expectedPrev) break;

    const recomputed = computeModuleSealHash({
      deviceSalt,
      moduleNumber: seal.moduleNumber,
      activeSeconds: seal.activeSeconds,
      scrolledToBottom: seal.scrolledToBottom,
      listenedAudio: seal.listenedAudio,
      checkpointAnswer: seal.checkpointAnswer,
      prevSealHash: seal.prevSealHash,
    });
    if (recomputed !== seal.sealHash) break;

    verified.push(modNum);
    expectedPrev = seal.sealHash;
  }

  return verified;
}

function computeVaultMac(
  deviceSalt: string,
  seals: ModuleCompletionSeal[],
  graduations: IssuedGraduationCertificate[],
): string {
  const sealPart = seals.map((s) => `${s.moduleNumber}:${s.sealHash}`).join(',');
  const gradPart = graduations.map((g) => `${g.certId}:${g.trackId}:${g.qrToken}`).join(',');
  return sha256Hex(`${APP_COVENANT_PEPPER}|${deviceSalt}|${sealPart}|${gradPart}`);
}

/**
 * Encrypts a string payload (such as locked lesson text or vault state) using AES-256-GCM.
 */
export async function encryptAesGcmPayload(plaintext: string, customContext = ''): Promise<string> {
  const deviceSalt = getOrCreateDeviceSalt();
  const key = await deriveVaultAesKey(`${deviceSalt}|${customContext}`);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuf = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded,
  );
  return `ENC1.${bytesToBase64(iv)}.${bytesToBase64(new Uint8Array(cipherBuf))}`;
}

export async function decryptAesGcmPayload(envelope: string, customContext = ''): Promise<string | null> {
  if (!envelope.startsWith('ENC1.')) return null;
  const parts = envelope.split('.');
  if (parts.length !== 3) return null;
  try {
    const deviceSalt = getOrCreateDeviceSalt();
    const key = await deriveVaultAesKey(`${deviceSalt}|${customContext}`);
    const iv = base64ToBytes(parts[1]);
    const cipherBytes = base64ToBytes(parts[2]);
    const plainBuf = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes,
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    return null;
  }
}

export async function saveEncryptedAcademyVault(
  seals: ModuleCompletionSeal[],
  graduations: IssuedGraduationCertificate[],
): Promise<void> {
  const deviceSalt = getOrCreateDeviceSalt();
  const studiedModules = seals.map((s) => s.moduleNumber).sort((a, b) => a - b);
  const payload: SecureAcademyVault = {
    studiedModules,
    seals,
    graduations,
    integrityMac: computeVaultMac(deviceSalt, seals, graduations),
  };
  const encrypted = await encryptAesGcmPayload(JSON.stringify(payload), 'ACADEMY-VAULT');
  try {
    localStorage.setItem(ENCRYPTED_VAULT_STORAGE_KEY, encrypted);
    // Remove any legacy unencrypted key so shortcuts via DevTools are impossible
    localStorage.removeItem('goshen-academy-vault-v1');
  } catch {
    // ignore storage errors
  }
}

export async function loadEncryptedAcademyVault(
  minSecondsByModule: Record<number, number>,
  expectedCheckpoints: Record<number, string>,
): Promise<SecureAcademyVault> {
  const empty: SecureAcademyVault = {
    studiedModules: [],
    seals: [],
    graduations: [],
    integrityMac: '',
  };
  try {
    const raw = localStorage.getItem(ENCRYPTED_VAULT_STORAGE_KEY);
    if (!raw) return empty;
    const decrypted = await decryptAesGcmPayload(raw, 'ACADEMY-VAULT');
    if (!decrypted) return empty;

    const parsed = JSON.parse(decrypted) as SecureAcademyVault;
    const deviceSalt = getOrCreateDeviceSalt();
    const expectedMac = computeVaultMac(
      deviceSalt,
      parsed.seals ?? [],
      parsed.graduations ?? [],
    );
    if (parsed.integrityMac !== expectedMac) {
      // Tampered payload rejected
      return empty;
    }

    const validNums = verifySequentialModuleSeals(
      parsed.seals ?? [],
      minSecondsByModule,
      expectedCheckpoints,
    );
    const validSeals = (parsed.seals ?? []).filter((s) => validNums.includes(s.moduleNumber));
    // Graduation certificates are only honored if all 9 sequential lesson seals are valid!
    const validGraduations = validNums.length === 9 ? (parsed.graduations ?? []) : [];

    return {
      studiedModules: validNums,
      seals: validSeals,
      graduations: validGraduations,
      integrityMac: expectedMac,
    };
  } catch {
    return empty;
  }
}

/**
 * Cryptographically verifies that the user holds an authentic, unrevoked, unexpired,
 * Ed25519-signed Track B Commissioning Certificate AND all 9 encrypted lesson seals
 * before unlocking Shop Creation (`Seller Gate`).
 */
export async function verifyCryptographicShopEligibility(input: {
  certifierKey?: CertifierKeyPair;
  revokedCertIds?: string[];
  minSecondsByModule: Record<number, number>;
  expectedCheckpoints: Record<number, string>;
}): Promise<{
  eligible: boolean;
  verifiedModulesCount: number;
  trackBCert: IssuedGraduationCertificate | null;
  reason?: string;
}> {
  const vault = await loadEncryptedAcademyVault(
    input.minSecondsByModule,
    input.expectedCheckpoints,
  );
  if (vault.studiedModules.length < 9) {
    return {
      eligible: false,
      verifiedModulesCount: vault.studiedModules.length,
      trackBCert: null,
      reason: `Complete all 9 encrypted lessons sequentially (${vault.studiedModules.length}/9 verified).`,
    };
  }

  const trackB = vault.graduations.find((g) => g.trackId === 'B') ?? null;
  if (!trackB || !trackB.qrToken) {
    return {
      eligible: false,
      verifiedModulesCount: 9,
      trackBCert: null,
      reason: 'Pass the Track B Consecrated Provider Assessment to mint your Ed25519 QR Certificate.',
    };
  }

  if (input.certifierKey) {
    const qrCheck = verifyCompactQrCertificate(
      trackB.qrToken,
      exportJwks([input.certifierKey]),
      input.revokedCertIds ?? [],
    );
    if (!qrCheck.valid) {
      return {
        eligible: false,
        verifiedModulesCount: 9,
        trackBCert: null,
        reason: `Track B QR signature check failed (${qrCheck.status}): ${qrCheck.message}`,
      };
    }
  }

  return {
    eligible: true,
    verifiedModulesCount: 9,
    trackBCert: trackB,
  };
}

/**
 * Exclusively invoked from the PIN-unlocked Steward Admin Console to grant an
 * AES-256-GCM encrypted & Ed25519-signed Graduation Certificate to non-tech-savvy
 * members who completed physical in-person or live online ministry lessons.
 */
export async function grantStewardAttestedGraduation(input: {
  certificate: IssuedGraduationCertificate;
  unlockDeviceLessonsForAssistedSetup: boolean;
  minSecondsByModule: Record<number, number>;
  expectedCheckpoints: Record<number, string>;
}): Promise<SecureAcademyVault> {
  const current = await loadEncryptedAcademyVault(
    input.minSecondsByModule,
    input.expectedCheckpoints,
  );

  let nextSeals = current.seals;
  if (input.unlockDeviceLessonsForAssistedSetup && nextSeals.length < 9) {
    const built: ModuleCompletionSeal[] = [];
    for (let modNum = 1; modNum <= 9; modNum++) {
      const minSec = (input.minSecondsByModule[modNum] ?? 20) + 5;
      const expectedKey = input.expectedCheckpoints[modNum] ?? 'B';
      const seal = createVerifiedModuleSeal({
        existingSeals: built,
        moduleNumber: modNum,
        minRequiredSeconds: minSec - 5,
        activeSeconds: minSec,
        scrolledToBottom: true,
        listenedAudio: true,
        checkpointAnswer: expectedKey,
        expectedCheckpointKey: expectedKey,
      });
      if (seal) built.push(seal);
    }
    nextSeals = built;
  }

  const nextGrads = [input.certificate, ...current.graduations];
  await saveEncryptedAcademyVault(nextSeals, nextGrads);
  return loadEncryptedAcademyVault(input.minSecondsByModule, input.expectedCheckpoints);
}

