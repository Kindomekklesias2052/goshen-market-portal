import { describe, it, expect } from 'vitest';
import {
  generateCertifierKeyPair,
  exportJwks,
  issueCompactQrCertificate,
  verifyCompactQrCertificate,
  appendAuditEntry,
  verifyAuditChain,
  type AuditChainEntry,
  type CertificateClaims,
} from './trust';

describe('Goshen Cryptographic Trust Core', () => {
  it('issues and verifies a compact Ed25519 + CBOR + ZLIB + Base45 QR certificate under 550 chars', () => {
    const keyPair = generateCertifierKeyPair('goshen-council-2026', 'Root Stewardship Council');
    const jwks = exportJwks([keyPair]);

    const now = Math.floor(Date.now() / 1000);
    const claims: CertificateClaims = {
      certId: 'GSH-AG-2026-0042',
      merchantName: 'Shiloh Heritage Seed Farm',
      houseName: 'Bethany Valley House',
      pillarId: 4,
      mountain: 'Business & Finance',
      badgeCode: 'CERTIFIED_ORGANIC_NONGMO',
      batchCode: 'LOT-WHEAT-2026A',
      issuedAt: now,
      expiresAt: now + 60 * 60 * 24 * 180,
      issuerKid: keyPair.kid,
    };

    const token = issueCompactQrCertificate(claims, keyPair.privateKeyHex);
    expect(token.startsWith('GOSHEN1:')).toBe(true);
    expect(token.length).toBeLessThan(550);

    const res = verifyCompactQrCertificate(token, jwks, [], now + 10);
    expect(res.valid).toBe(true);
    expect(res.status).toBe('VERIFIED');
    expect(res.claims?.merchantName).toBe('Shiloh Heritage Seed Farm');
    expect(res.claims?.badgeCode).toBe('CERTIFIED_ORGANIC_NONGMO');
  });

  it('detects revoked certificates via the offline revocation list', () => {
    const keyPair = generateCertifierKeyPair();
    const jwks = exportJwks([keyPair]);
    const now = Math.floor(Date.now() / 1000);

    const token = issueCompactQrCertificate(
      {
        certId: 'GSH-WL-2026-0099',
        merchantName: 'Gilead Botanicals',
        houseName: 'Hebron House',
        pillarId: 3,
        mountain: 'Family',
        badgeCode: 'PHARMAKEIA_FREE',
        issuedAt: now,
        expiresAt: now + 86400,
        issuerKid: keyPair.kid,
      },
      keyPair.privateKeyHex,
    );

    const res = verifyCompactQrCertificate(token, jwks, ['GSH-WL-2026-0099'], now + 10);
    expect(res.valid).toBe(false);
    expect(res.status).toBe('REVOKED');
  });

  it('detects tampered tokens and expired certificates', () => {
    const keyPair = generateCertifierKeyPair();
    const jwks = exportJwks([keyPair]);
    const now = Math.floor(Date.now() / 1000);

    const token = issueCompactQrCertificate(
      {
        certId: 'GSH-HS-2026-0007',
        merchantName: 'Bezalel Off-Grid Builders',
        houseName: 'Zion Ridge House',
        pillarId: 2,
        mountain: 'Business & Finance',
        badgeCode: 'OFF_GRID_VERIFIED',
        issuedAt: now - 200,
        expiresAt: now - 10,
        issuerKid: keyPair.kid,
      },
      keyPair.privateKeyHex,
    );

    const expired = verifyCompactQrCertificate(token, jwks, [], now);
    expect(expired.valid).toBe(false);
    expect(expired.status).toBe('EXPIRED');

    const tampered = token.slice(0, -4) + 'AAAA';
    const bad = verifyCompactQrCertificate(tampered, jwks, [], now - 50);
    expect(bad.valid).toBe(false);
  });

  it('maintains a tamper-evident SHA-256 WORM hash chain', () => {
    const chain: AuditChainEntry[] = [];
    chain.push(appendAuditEntry(chain, 'REFERRAL_VOUCHED', 'elder@bethany', { member: 'David' }, 'House vouch'));
    chain.push(appendAuditEntry(chain, 'CERT_ISSUED', 'council@goshen', { certId: 'GSH-1' }, 'Issued badge'));
    expect(verifyAuditChain(chain).valid).toBe(true);

    // Tamper with first entry summary/hash
    chain[0].payloadHash = 'tampered';
    const check = verifyAuditChain(chain);
    expect(check.valid).toBe(false);
    expect(check.brokenAt).toBe(0);
  });
});
