import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Ban,
  Camera,
  CheckCircle2,
  Copy,
  KeyRound,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  EIGHT_PILLARS,
  MOUNTAINS,
  getPillarById,
  type MountainId,
  type PillarId,
} from '../domain/pillars';
import {
  exportJwks,
  verifyAuditChain,
  verifyCompactQrCertificate,
  type AuditChainEntry,
  type CertifierKeyPair,
} from '../crypto/trust';
import type { IssuedCertificateRecord } from '../storage/localDb';
import { QrCodeCanvas } from './QrCodeCanvas';

interface QrTrustStudioViewProps {
  certifierKey: CertifierKeyPair;
  certificates: IssuedCertificateRecord[];
  auditChain: AuditChainEntry[];
  initialVerifyToken?: string;
  onIssueCertificate: (input: {
    merchantName: string;
    houseName: string;
    pillarId: PillarId;
    mountain: MountainId;
    batchCode: string;
    validDays: number;
  }) => string;
  onToggleRevoke: (certId: string) => void;
}

export function QrTrustStudioView({
  certifierKey,
  certificates,
  auditChain,
  initialVerifyToken,
  onIssueCertificate,
  onToggleRevoke,
}: QrTrustStudioViewProps) {
  const [tokenToVerify, setTokenToVerify] = useState(
    initialVerifyToken || certificates[0]?.token || '',
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showJwks, setShowJwks] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function startCameraScan() {
    setCameraStatus(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraStatus('Camera API unavailable in this browser—paste a GOSHEN1: token directly.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });

      const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (el: HTMLVideoElement) => Promise<{ rawValue?: string }[]> } }).BarcodeDetector;
      if (!Detector) {
        setCameraStatus('Live camera open. Native BarcodeDetector not supported in this desktop browser—paste token below or use Chrome/Android.');
        return;
      }
      const detector = new Detector({ formats: ['qr_code'] });
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const results = await detector.detect(videoRef.current);
          const found = results.find((r) => r.rawValue?.startsWith('GOSHEN1:'));
          if (found?.rawValue) {
            setTokenToVerify(found.rawValue);
            stopCameraScan();
            setCameraStatus('QR certificate scanned and verified offline!');
            return;
          }
        } catch {
          // continue scanning
        }
        if (streamRef.current) {
          setTimeout(scanLoop, 350);
        }
      };
      setTimeout(scanLoop, 400);
    } catch {
      setCameraStatus('Camera permission denied or no camera detected—paste a GOSHEN1: token below.');
    }
  }

  function stopCameraScan() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }

  async function handlePrintLabelSheet() {
    if (!verification.claims) return;
    const dataUrl = await QRCode.toDataURL(tokenToVerify, {
      width: 240,
      margin: 2,
      color: { dark: '#13315c', light: '#ffffff' },
    });
    const badgeLabel = getPillarById(verification.claims.pillarId).badgeLabel;
    const win = window.open('', '_blank', 'width=820,height=640');
    if (!win) return;
    const cardHtml = `
      <div style="border:2px solid #13315c;border-radius:12px;padding:14px;display:flex;gap:12px;align-items:center;font-family:system-ui,sans-serif;">
        <img src="${dataUrl}" style="width:110px;height:110px;" />
        <div>
          <div style="font-size:10px;font-weight:800;color:#8a5d14;letter-spacing:.08em;text-transform:uppercase;">GOSHEN MARKET • OFFLINE VERIFIABLE</div>
          <div style="font-size:15px;font-weight:800;color:#13315c;margin-top:2px;">${verification.claims.merchantName}</div>
          <div style="font-size:12px;font-weight:700;color:#0f5132;margin-top:2px;">${badgeLabel}</div>
          <div style="font-size:11px;color:#475569;margin-top:4px;">${verification.claims.houseName} • Lot: ${verification.claims.batchCode ?? verification.claims.certId}</div>
          <div style="font-size:10px;color:#64748b;margin-top:2px;">Cert ID: ${verification.claims.certId} • Valid until ${new Date(verification.claims.expiresAt * 1000).toLocaleDateString()}</div>
        </div>
      </div>`;
    win.document.write(`<!doctype html><html><head><title>Goshen QR Sticker Sheet — ${verification.claims.certId}</title></head><body style="padding:20px;background:#fff;"><h2 style="font-family:system-ui,sans-serif;color:#13315c;margin-bottom:14px;">Goshen Certified Batch QR Labels (Print &amp; Apply)</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">${cardHtml.repeat(6)}</div><script>window.onload=()=>window.print();</script></body></html>`);
    win.document.close();
  }

  // Issuer form state
  const [merchantName, setMerchantName] = useState('');
  const [houseName, setHouseName] = useState('Bethany Valley House');
  const [pillarId, setPillarId] = useState<PillarId>(4);
  const [mountain, setMountain] = useState<MountainId>('Business & Finance');
  const [batchCode, setBatchCode] = useState('LOT-2026-B1');
  const [validDays, setValidDays] = useState(180);

  const jwks = useMemo(() => exportJwks([certifierKey]), [certifierKey]);
  const revokedIds = useMemo(
    () => certificates.filter((c) => c.revoked).map((c) => c.claims.certId),
    [certificates],
  );

  const verification = useMemo(
    () => verifyCompactQrCertificate(tokenToVerify, jwks, revokedIds),
    [tokenToVerify, jwks, revokedIds],
  );

  const chainIntegrity = useMemo(() => verifyAuditChain(auditChain), [auditChain]);

  function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!merchantName.trim()) return;
    const newToken = onIssueCertificate({
      merchantName: merchantName.trim(),
      houseName: houseName.trim() || 'Bethany Valley House',
      pillarId,
      mountain,
      batchCode: batchCode.trim(),
      validDays,
    });
    setTokenToVerify(newToken);
    setMerchantName('');
  }

  function copyText(text: string, id: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#13315c]/15 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-1 text-xs font-semibold text-[#8a5d14]">
            <QrCode className="h-3.5 w-3.5" />
            Offline-Verifiable Ed25519 + COSE/CBOR + ZLIB + Base45
          </span>
          <button
            onClick={() => setShowJwks((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#13315c] hover:bg-slate-50"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#c8963e]" />
            {showJwks ? 'Hide /.well-known/jwks.json' : 'Inspect /.well-known/jwks.json'}
          </button>
        </div>
        <h2 className="mt-2 text-2xl font-bold text-[#13315c]">
          Public Instant QR Verifier &amp; Stewardship Certifier Studio
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Verify merchant and harvest batch certificates 100% offline against cached JWKS trust
          anchors and the Bitstring revocation list—using compact ~350-char QR codes for instant
          scanning on printed farm labels.
        </p>

        {showJwks && (
          <pre className="mt-4 overflow-x-auto rounded-xl bg-[#0b1f3b] p-4 font-mono text-xs text-slate-200">
            {JSON.stringify(jwks, null, 2)}
          </pre>
        )}
      </div>

      {/* Main Split: Verifier + Issuer */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Instant Offline Verifier */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#13315c]">
              <ShieldCheck className="h-5 w-5 text-[#c8963e]" />
              1. Instant Offline QR Certificate Verifier
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cameraActive ? stopCameraScan : startCameraScan}
                className="inline-flex items-center gap-1 rounded-lg bg-[#13315c] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#1b4378]"
              >
                <Camera className="h-3.5 w-3.5 text-[#f4d08a]" />
                {cameraActive ? 'Stop Camera' : 'Scan with Camera'}
              </button>
              {verification.valid && verification.claims && (
                <button
                  type="button"
                  onClick={handlePrintLabelSheet}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c8963e]/50 bg-[#f8f6f1] px-2.5 py-1.5 text-[11px] font-bold text-[#8a5d14] hover:bg-[#f4e6c8]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Labels
                </button>
              )}
            </div>
          </div>

          {cameraActive && (
            <div className="mt-3 overflow-hidden rounded-xl border border-[#c8963e] bg-black">
              <video ref={videoRef} className="max-h-52 w-full object-cover" muted playsInline />
            </div>
          )}
          {cameraStatus && (
            <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">
              {cameraStatus}
            </div>
          )}

          <label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Paste or Select Signed GOSHEN1 QR Payload
          </label>
          <textarea
            rows={4}
            value={tokenToVerify}
            onChange={(e) => setTokenToVerify(e.target.value)}
            placeholder="GOSHEN1:..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800"
          />

          <div className="mt-2 flex flex-wrap gap-1.5">
            {certificates.map((c) => (
              <button
                key={c.claims.certId}
                type="button"
                onClick={() => setTokenToVerify(c.token)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
                  tokenToVerify === c.token
                    ? 'border-[#13315c] bg-[#13315c] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {c.claims.certId}
                {c.revoked ? ' (Revoked)' : ''}
              </button>
            ))}
          </div>

          {/* Verification Result */}
          <div
            className={`mt-5 rounded-xl border p-4 ${
              verification.valid
                ? 'border-emerald-300 bg-emerald-50/80'
                : verification.status === 'REVOKED'
                  ? 'border-rose-300 bg-rose-50'
                  : 'border-amber-300 bg-amber-50'
            }`}
          >
            <div className="flex items-start gap-3">
              {verification.valid ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              ) : verification.status === 'REVOKED' ? (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    Status: {verification.status}
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">
                    {verification.payloadLength} chars
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-700">{verification.message}</p>
              </div>
            </div>

            {verification.claims && (
              <div className="mt-4 flex flex-col items-center gap-4 border-t border-black/10 pt-4 sm:flex-row sm:items-start">
                <QrCodeCanvas value={tokenToVerify} size={148} />
                <dl className="grid flex-1 grid-cols-1 gap-1.5 text-xs">
                  <div>
                    <dt className="font-semibold text-slate-500">Merchant</dt>
                    <dd className="font-bold text-[#13315c]">
                      {verification.claims.merchantName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Quality Badge &amp; Pillar</dt>
                    <dd className="font-semibold text-slate-800">
                      {getPillarById(verification.claims.pillarId).badgeLabel} (Pillar{' '}
                      {verification.claims.pillarId})
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Local House &amp; Mountain</dt>
                    <dd className="text-slate-700">
                      {verification.claims.houseName} • {verification.claims.mountain}
                    </dd>
                  </div>
                  {verification.claims.batchCode && (
                    <div>
                      <dt className="font-semibold text-slate-500">Batch / Lot Code</dt>
                      <dd className="font-mono text-slate-800">{verification.claims.batchCode}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="font-semibold text-slate-500">Valid Until</dt>
                    <dd className="text-slate-700">
                      {new Date(verification.claims.expiresAt * 1000).toLocaleDateString()}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </section>

        {/* Right: Certifier Issuance Studio */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-lg font-bold text-[#13315c]">
            2. Issue New Ed25519 QR Certificate (Certifier Role)
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Signed locally with <span className="font-mono">{certifierKey.kid}</span>. Automatically
            appended to the SHA-256 WORM audit chain.
          </p>

          <form onSubmit={handleIssue} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Merchant / Farm / Practitioner
                </label>
                <input
                  required
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  placeholder="e.g., Carmel Organic Orchard"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Vouching Local House
                </label>
                <input
                  value={houseName}
                  onChange={(e) => setHouseName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Pillar &amp; Quality Badge
                </label>
                <select
                  value={pillarId}
                  onChange={(e) => setPillarId(Number(e.target.value) as PillarId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {EIGHT_PILLARS.map((p) => (
                    <option key={p.id} value={p.id}>
                      Pillar {p.id}: {p.badgeLabel}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Mountain of Influence
                </label>
                <select
                  value={mountain}
                  onChange={(e) => setMountain(e.target.value as MountainId)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {MOUNTAINS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Batch / Lot Code
                </label>
                <input
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 font-mono text-sm px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Certificate TTL (Days)
                </label>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={validDays}
                  onChange={(e) => setValidDays(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#c8963e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b08030]"
            >
              Sign &amp; Issue Compact Ed25519 QR Certificate
            </button>
          </form>

          {/* Issued Certificates Registry & Revocation Toggle */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Issued Registry &amp; Revocation Control ({certificates.length})
            </h4>
            <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto pr-1">
              {certificates.map((rec) => (
                <div
                  key={rec.claims.certId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#f8f6f1] px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#13315c]">
                      {rec.claims.merchantName}{' '}
                      <span className="font-mono text-[11px] font-normal text-slate-500">
                        ({rec.claims.certId})
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {getPillarById(rec.claims.pillarId).badgeLabel} • {rec.token.length} chars
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(rec.token, rec.claims.certId)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === rec.claims.certId ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleRevoke(rec.claims.certId)}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                        rec.revoked
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                      }`}
                    >
                      {rec.revoked ? (
                        <>
                          <RefreshCw className="h-3 w-3" /> Reinstate
                        </>
                      ) : (
                        <>
                          <Ban className="h-3 w-3" /> Revoke
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* SHA-256 WORM Audit Chain */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#13315c]">
              Tamper-Evident SHA-256 WORM Audit &amp; Referral Chain
            </h3>
            <p className="text-xs text-slate-500">
              Separates hashed cryptographic proofs from erasable user data without heavy
              blockchains.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              chainIntegrity.valid
                ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {chainIntegrity.valid
              ? `Chain Intact (${auditChain.length} blocks)`
              : `Broken at #${chainIntegrity.brokenAt}`}
          </span>
        </div>

        <div className="mt-4 max-h-60 space-y-2 overflow-y-auto pr-1">
          {[...auditChain].reverse().map((entry) => (
            <div
              key={entry.index}
              className="flex flex-col justify-between gap-1 rounded-xl border border-slate-100 bg-[#f8f6f1] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-mono font-bold text-[#13315c]">#{entry.index}</span>{' '}
                <span className="rounded bg-[#13315c]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#13315c]">
                  {entry.eventType}
                </span>{' '}
                <span className="text-slate-700">{entry.summary}</span>
              </div>
              <div className="shrink-0 font-mono text-[10px] text-slate-500">
                hash: {entry.entryHash.slice(0, 14)}… • actor: {entry.actorHash.slice(0, 8)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
