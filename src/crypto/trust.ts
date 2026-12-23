import * as ed from '@noble/ed25519';
import { sha256 } from '@noble/hashes/sha256';
import { sha512 } from '@noble/hashes/sha512';
import { encode as cborEncode, decode as cborDecode } from 'cbor-x';
import { deflate, inflate } from 'pako';
import { encodeBase45, decodeBase45 } from './base45';
import type { BadgeCode, MountainId, PillarId } from '../domain/pillars';

// Configure synchronous SHA-512 for @noble/ed25519 (works identically in browser & Node/Vitest)
ed.etc.sha512Sync = (...m: Uint8Array[]) => sha512(ed.etc.concatBytes(...m));

export const QR_PREFIX = 'GOSHEN1:';

export interface CertifierKeyPair {
  kid: string;
  label: string;
  privateKeyHex: string;
  publicKeyHex: string;
  createdAt: string;
}

export interface JwkPublicKey {
  kty: 'OKP';
  crv: 'Ed25519';
  kid: string;
  use: 'sig';
  x: string;
  role?: string;
}

export interface JwksDocument {
  issuer: string;
  updatedAt: string;
  keys: JwkPublicKey[];
}

export interface CertificateClaims {
  certId: string;
  merchantName: string;
  houseName: string;
  pillarId: PillarId;
  mountain: MountainId;
  badgeCode: BadgeCode;
  batchCode?: string;
  issuedAt: number; // Unix seconds
  expiresAt: number; // Unix seconds
  issuerKid: string;
}

export interface VerificationResult {
  valid: boolean;
  status: 'VERIFIED' | 'REVOKED' | 'EXPIRED' | 'INVALID_SIGNATURE' | 'UNKNOWN_ISSUER' | 'MALFORMED';
  message: string;
  claims?: CertificateClaims;
  payloadLength: number;
}

export interface AuditChainEntry {
  index: number;
  timestamp: string;
  eventType: 'CERT_ISSUED' | 'CERT_REVOKED' | 'SPIRITUAL_LEGISLATION' | 'LISTING_CREATED' | 'CONCILIATION_STEP' | 'REFERRAL_VOUCHED';
  actorHash: string; // Hashed identity (separates WORM proof from erasable PII)
  payloadHash: string;
  prevHash: string;
  entryHash: string;
  summary: string;
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function sha256Hex(input: string): string {
  return bytesToHex(sha256(new TextEncoder().encode(input)));
}

export function generateCertifierKeyPair(kid = 'goshen-council-root-2026', label = 'Root Stewardship Council'): CertifierKeyPair {
  const priv = ed.utils.randomPrivateKey();
  const pub = ed.getPublicKey(priv);
  return {
    kid,
    label,
    privateKeyHex: bytesToHex(priv),
    publicKeyHex: bytesToHex(pub),
    createdAt: new Date().toISOString(),
  };
}

export function exportJwks(keyPairs: CertifierKeyPair[]): JwksDocument {
  return {
    issuer: 'https://goshen.portal',
    updatedAt: new Date().toISOString(),
    keys: keyPairs.map((kp) => ({
      kty: 'OKP',
      crv: 'Ed25519',
      kid: kp.kid,
      use: 'sig',
      x: bytesToBase64Url(hexToBytes(kp.publicKeyHex)),
      role: kp.label,
    })),
  };
}

/**
 * Compact COSE/CBOR ("Matryoshka") + ZLIB + Base45 offline-verifiable QR token.
 * Integer keys keep certificates under ~350–500 chars for fast, reliable mobile scanning.
 */
export function issueCompactQrCertificate(claims: CertificateClaims, privateKeyHex: string): string {
  // Compact integer-keyed CBOR map (RFC 8392 style)
  const compactClaims = {
    1: claims.certId,
    2: claims.merchantName,
    3: claims.houseName,
    4: claims.pillarId,
    5: claims.mountain,
    6: claims.badgeCode,
    7: claims.batchCode ?? '',
    8: claims.issuedAt,
    9: claims.expiresAt,
    10: claims.issuerKid,
  };

  const payloadBytes = new Uint8Array(cborEncode(compactClaims));
  const signature = ed.sign(payloadBytes, hexToBytes(privateKeyHex));

  // Matryoshka envelope: [version, payloadBytes, signatureBytes]
  const envelope = new Uint8Array(cborEncode([1, payloadBytes, signature]));
  const compressed = deflate(envelope, { level: 9 });
  return QR_PREFIX + encodeBase45(compressed);
}

export function verifyCompactQrCertificate(
  token: string,
  jwks: JwksDocument,
  revokedCertIds: string[],
  nowUnixSec = Math.floor(Date.now() / 1000),
): VerificationResult {
  const trimmed = token.trim();
  const payloadLength = trimmed.length;

  if (!trimmed.startsWith(QR_PREFIX)) {
    return {
      valid: false,
      status: 'MALFORMED',
      message: 'Token does not start with GOSHEN1: prefix.',
      payloadLength,
    };
  }

  if (payloadLength > 4096) {
    return {
      valid: false,
      status: 'MALFORMED',
      message: 'Token exceeds maximum safe QR payload size (4096 chars).',
      payloadLength,
    };
  }

  try {
    const compressed = decodeBase45(trimmed.slice(QR_PREFIX.length));
    const envelopeBytes = inflate(compressed);
    if (!envelopeBytes || envelopeBytes.length === 0 || envelopeBytes.length > 16384) {
      return {
        valid: false,
        status: 'MALFORMED',
        message: 'Decompressed certificate envelope is empty or exceeds size limit.',
        payloadLength,
      };
    }
    const decoded = cborDecode(envelopeBytes) as [number, Uint8Array, Uint8Array];

    if (!Array.isArray(decoded) || decoded[0] !== 1 || decoded.length !== 3) {
      return {
        valid: false,
        status: 'MALFORMED',
        message: 'Unsupported Goshen certificate envelope version.',
        payloadLength,
      };
    }

    const payloadBytes = new Uint8Array(decoded[1]);
    const signatureBytes = new Uint8Array(decoded[2]);
    const rawClaims = cborDecode(payloadBytes) as Record<number, unknown>;

    const claims: CertificateClaims = {
      certId: String(rawClaims[1] ?? ''),
      merchantName: String(rawClaims[2] ?? ''),
      houseName: String(rawClaims[3] ?? ''),
      pillarId: Number(rawClaims[4] ?? 1) as PillarId,
      mountain: String(rawClaims[5] ?? 'Business & Finance') as MountainId,
      badgeCode: String(rawClaims[6] ?? 'HOUSE_VOUCHED') as BadgeCode,
      batchCode: String(rawClaims[7] ?? '') || undefined,
      issuedAt: Number(rawClaims[8] ?? 0),
      expiresAt: Number(rawClaims[9] ?? 0),
      issuerKid: String(rawClaims[10] ?? ''),
    };

    const jwk = jwks.keys.find((k) => k.kid === claims.issuerKid);
    if (!jwk) {
      return {
        valid: false,
        status: 'UNKNOWN_ISSUER',
        message: `Issuer key "${claims.issuerKid}" was not found in cached /.well-known/jwks.json.`,
        claims,
        payloadLength,
      };
    }

    const pubKeyBytes = base64UrlToBytes(jwk.x);
    const sigOk = ed.verify(signatureBytes, payloadBytes, pubKeyBytes);
    if (!sigOk) {
      return {
        valid: false,
        status: 'INVALID_SIGNATURE',
        message: 'Ed25519 cryptographic signature verification failed. Certificate may have been tampered with.',
        claims,
        payloadLength,
      };
    }

    if (revokedCertIds.includes(claims.certId)) {
      return {
        valid: false,
        status: 'REVOKED',
        message: `Certificate ${claims.certId} has been revoked by the Stewardship Council.`,
        claims,
        payloadLength,
      };
    }

    if (claims.expiresAt > 0 && nowUnixSec > claims.expiresAt) {
      return {
        valid: false,
        status: 'EXPIRED',
        message: `Certificate ${claims.certId} expired on ${new Date(claims.expiresAt * 1000).toLocaleDateString()}.`,
        claims,
        payloadLength,
      };
    }

    return {
      valid: true,
      status: 'VERIFIED',
      message: `Cryptographically verified offline via ${jwk.role ?? jwk.kid} (Ed25519 + CBOR).`,
      claims,
      payloadLength,
    };
  } catch (err) {
    return {
      valid: false,
      status: 'MALFORMED',
      message: err instanceof Error ? `Malformed QR payload: ${err.message}` : 'Malformed QR payload.',
      payloadLength,
    };
  }
}

export function appendAuditEntry(
  chain: AuditChainEntry[],
  eventType: AuditChainEntry['eventType'],
  actorIdentifier: string,
  payloadObj: unknown,
  summary: string,
): AuditChainEntry {
  const prevHash = chain.length > 0 ? chain[chain.length - 1].entryHash : '0'.repeat(64);
  const index = chain.length;
  const timestamp = new Date().toISOString();
  const actorHash = sha256Hex(`goshen-actor:${actorIdentifier}`).slice(0, 24);
  const payloadHash = sha256Hex(JSON.stringify(payloadObj));
  const entryHash = sha256Hex(`${index}|${timestamp}|${eventType}|${actorHash}|${payloadHash}|${prevHash}`);

  return {
    index,
    timestamp,
    eventType,
    actorHash,
    payloadHash,
    prevHash,
    entryHash,
    summary,
  };
}

export function verifyAuditChain(chain: AuditChainEntry[]): { valid: boolean; brokenAt?: number } {
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i];
    const expectedPrev = i === 0 ? '0'.repeat(64) : chain[i - 1].entryHash;
    if (e.prevHash !== expectedPrev) return { valid: false, brokenAt: i };
    const recomputed = sha256Hex(
      `${e.index}|${e.timestamp}|${e.eventType}|${e.actorHash}|${e.payloadHash}|${e.prevHash}`,
    );
    if (e.entryHash !== recomputed) return { valid: false, brokenAt: i };
  }
  return { valid: true };
}
