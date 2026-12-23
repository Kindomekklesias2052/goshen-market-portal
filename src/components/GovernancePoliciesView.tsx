import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  Lock,
  QrCode,
  Scale,
  ScrollText,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  LEADERSHIP_TBD_REGISTER,
  PILLAR_DUAL_QUALITY_TABLE,
  PRIVACY_POLICY_CLAUSES,
  PROVIDER_RULES_CLAUSES,
  PWA_ARCHITECTURE_LAYERS,
  TERMS_AND_CONDITIONS_CLAUSES,
  THREE_ZONE_CLASSIFICATION_MATRIX,
  VISITOR_MEMBER_MATRIX,
  buildGovernanceMarkdownExport,
  type GovernanceClause,
  type GovernanceDocId,
} from '../domain/governance';

interface GovernancePoliciesViewProps {
  initialDoc?: GovernanceDocId;
  onBecomeSeller: () => void;
  onOpenConciliationTab: () => void;
  onOpenQrVerifier: () => void;
  onExportLocalVault: () => void;
}

export function GovernancePoliciesView({
  initialDoc = 'provider-rules',
  onBecomeSeller,
  onOpenConciliationTab,
  onOpenQrVerifier,
  onExportLocalVault,
}: GovernancePoliciesViewProps) {
  const [activeDoc, setActiveDoc] = useState<GovernanceDocId>(initialDoc);
  const [filterText, setFilterText] = useState('');
  const [signedOffIds, setSignedOffIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('goshen-tbd-signoffs-v1');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setActiveDoc(initialDoc);
  }, [initialDoc]);

  function toggleSignOff(id: string) {
    setSignedOffIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('goshen-tbd-signoffs-v1', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  function handleDownloadSuiteMarkdown() {
    const md = buildGovernanceMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `goshen-governance-suite-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const q = filterText.trim().toLowerCase();

  function matchesClause(c: GovernanceClause): boolean {
    if (!q) return true;
    if (
      c.title.toLowerCase().includes(q) ||
      c.coreMandate.toLowerCase().includes(q) ||
      c.lead.toLowerCase().includes(q) ||
      c.sectionCode.toLowerCase().includes(q)
    ) {
      return true;
    }
    return c.bullets.some(
      (b) => b.heading.toLowerCase().includes(q) || b.detail.toLowerCase().includes(q),
    );
  }

  function renderClauseCard(clause: GovernanceClause) {
    return (
      <article
        key={clause.id}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#13315c] px-2.5 py-1 text-xs font-extrabold text-[#f4d08a]">
              §{clause.sectionCode}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-[#8a5d14] ring-1 ring-[#c8963e]/30">
              Governance Area {clause.areaNumber}
            </span>
          </div>
          {clause.scriptureRef && (
            <span className="rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-[#13315c]">
              {clause.scriptureRef}
            </span>
          )}
        </div>

        <h3 className="mt-3 text-lg font-extrabold text-[#13315c]">{clause.title}</h3>
        <p className="mt-0.5 text-xs font-bold uppercase tracking-wide text-[#8a5d14]">
          Core Mandate: {clause.coreMandate}
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-700">{clause.lead}</p>

        <div className="mt-4 space-y-3">
          {clause.bullets.map((b, idx) => (
            <div
              key={idx}
              className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                b.isTbd
                  ? 'border-amber-300/80 bg-[#fbf8f1]'
                  : 'border-slate-200/80 bg-slate-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-[#13315c]">{b.heading}</span>
                {b.isTbd && (
                  <button
                    type="button"
                    onClick={() => setActiveDoc('tbd-register')}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-900 hover:bg-amber-200"
                  >
                    <ClipboardList className="h-3 w-3" />
                    Leadership Parameter (§{clause.sectionCode})
                  </button>
                )}
              </div>
              <p className="mt-1 text-slate-700">{b.detail}</p>
            </div>
          ))}
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-6">
      {/* HERO HEADER */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                <ScrollText className="h-3.5 w-3.5" />
                Goshen Governance Suite (15 Covenant Mandates)
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#f4e6c8]">
                Provider Charter • Terms &amp; Conditions • Privacy &amp; Soul-Protection
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Provider Rules, Platform Terms &amp;{' '}
              <span className="text-[#f4d08a]">Privacy &amp; Soul-Protection Policy</span>
            </h2>
            <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
              Three legally and operationally distinct covenant instruments translating the 15
              spiritual, commercial, and Bezalel-grade technical mandates of the Goshen Ecosystem.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadSuiteMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-[#f4e6c8] ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5 text-[#f4d08a]" />
              Download Full Charter (.md)
            </button>
          </div>
        </div>

        {/* SUB-DOCUMENT SWITCHER + SEARCH */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {[
              {
                id: 'provider-rules' as const,
                label: '1. Provider Rules Charter',
                sub: 'Areas 1–5',
                icon: Award,
              },
              {
                id: 'terms' as const,
                label: '2. Terms & Conditions',
                sub: 'Areas 6–10',
                icon: Scale,
              },
              {
                id: 'privacy' as const,
                label: '3. Privacy & Soul-Protection',
                sub: 'Areas 11–15',
                icon: Lock,
              },
              {
                id: 'tbd-register' as const,
                label: `4. Leadership Sign-Off (${signedOffIds.length}/${LEADERSHIP_TBD_REGISTER.length})`,
                sub: '14 Parameters',
                icon: ClipboardList,
              },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeDoc === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDoc(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-extrabold transition ${
                    active
                      ? 'bg-[#c8963e] text-white shadow-sm'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      active ? 'bg-[#0b1f3b]/40 text-[#f4e6c8]' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {tab.sub}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[240px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter clauses (e.g., ZKP, Barter, Matt 18, JWKS)..."
              className="w-full rounded-xl bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* DOCUMENT 1: PROVIDER RULES CHARTER */}
      {activeDoc === 'provider-rules' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-4">
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#c8963e]" />
              <div className="text-xs">
                <div className="font-extrabold text-[#13315c]">
                  Document 1: Provider Rules &amp; Quality Standards Charter (Governance Areas 1–5)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Governs every merchant, farmer, wellness practitioner, educator, courier, and
                  skilled service provider listing on Goshen Market.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onBecomeSeller}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
              >
                <FileText className="h-3.5 w-3.5 text-[#f4d08a]" />
                Complete Seller Onboarding
              </button>
              <button
                type="button"
                onClick={onOpenQrVerifier}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#13315c]/20 bg-white px-3.5 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-50"
              >
                <QrCode className="h-3.5 w-3.5 text-[#c8963e]" />
                Inspect Ed25519 QR &amp; JWKS
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {PROVIDER_RULES_CLAUSES.filter(matchesClause).map((clause) => (
              <div key={clause.id} className="space-y-4">
                {renderClauseCard(clause)}

                {/* Embed 8-Pillar Dual Quality Matrix directly beneath Section 1.2 */}
                {clause.sectionCode === '1.2' && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="border-b border-slate-200 bg-[#0b1f3b] px-5 py-3 text-xs font-extrabold text-[#f4d08a]">
                      Table 1.2 — Dual Quality Guarantee Matrix Across the Product &amp; Service Pillars
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-extrabold">Goshen Pillar</th>
                          <th className="px-4 py-3 font-extrabold">
                            Mandatory Kingdom Quality Standard (Sons of God)
                          </th>
                          <th className="px-4 py-3 font-extrabold">
                            Statutory / Commercial Baseline
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {PILLAR_DUAL_QUALITY_TABLE.map((row) => (
                          <tr key={row.pillar} className="align-top hover:bg-slate-50/80">
                            <td className="px-4 py-3 font-extrabold text-[#13315c]">
                              {row.pillar}
                            </td>
                            <td className="px-4 py-3 leading-relaxed text-slate-700">
                              {row.kingdomStandard}
                            </td>
                            <td className="px-4 py-3 leading-relaxed text-slate-600">
                              {row.statutoryStandard}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* DOCUMENT 2: PLATFORM TERMS & CONDITIONS */}
      {activeDoc === 'terms' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start gap-3">
              <Scale className="mt-0.5 h-5 w-5 shrink-0 text-[#c8963e]" />
              <div className="text-xs">
                <div className="font-extrabold text-[#13315c]">
                  Document 2: Platform Terms &amp; Conditions (Governance Areas 6–10)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Governs all non-custodial P2P &amp; barter trades, Sovereign Courier deliveries,
                  public visitor vs. House-vouched member boundaries, and Matthew 18 conciliation.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenConciliationTab}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
            >
              <Scale className="h-3.5 w-3.5 text-[#f4d08a]" />
              Open Houses &amp; Matt 18 Conciliation
            </button>
          </div>

          <div className="space-y-4">
            {TERMS_AND_CONDITIONS_CLAUSES.filter(matchesClause).map((clause) => (
              <div key={clause.id} className="space-y-4">
                {renderClauseCard(clause)}

                {/* Embed Visitor vs. Member Permission Matrix directly beneath Section 2.3 */}
                {clause.sectionCode === '2.3' && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                    <div className="border-b border-slate-200 bg-[#0b1f3b] px-5 py-3 text-xs font-extrabold text-[#f4d08a]">
                      Table 2.3 — Tiered Access Matrix: Public Visitors vs. House-Vouched Members
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-extrabold">Ecosystem Capability</th>
                          <th className="px-4 py-3 font-extrabold">Unauthenticated Public Visitor</th>
                          <th className="px-4 py-3 font-extrabold">
                            House-Vouched Registered Member (1 Pet 2:9)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {VISITOR_MEMBER_MATRIX.map((row) => (
                          <tr key={row.capability} className="align-top hover:bg-slate-50/80">
                            <td className="px-4 py-3 font-bold text-[#13315c]">{row.capability}</td>
                            <td className="px-4 py-3 text-slate-600">{row.publicVisitor}</td>
                            <td className="px-4 py-3 font-semibold text-emerald-800">
                              {row.houseVouchedMember}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* DOCUMENT 3: PRIVACY & SOUL-PROTECTION POLICY */}
      {activeDoc === 'privacy' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="text-xs">
                <div className="font-extrabold text-emerald-950">
                  Document 3: Privacy &amp; Soul-Protection Policy (Governance Areas 11–15)
                </div>
                <p className="mt-0.5 text-emerald-900/80">
                  Engineered under Pillar 8 (Bezalel Anointing): 3-Zone local-first data ownership,
                  zero behavioral surveillance, unlinkable ZKP credentials, and hash-only WORM logs.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onExportLocalVault}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-900"
            >
              <Download className="h-3.5 w-3.5" />
              Export My Local Device Vault (.json)
            </button>
          </div>

          <div className="space-y-4">
            {PRIVACY_POLICY_CLAUSES.filter(matchesClause).map((clause) => (
              <div key={clause.id} className="space-y-4">
                {renderClauseCard(clause)}

                {/* Embed 3-Layer PWA Stack + 3-Zone Classification Matrix beneath Section 3.1 */}
                {clause.sectionCode === '3.1' && (
                  <div className="grid gap-4">
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                      <div className="border-b border-slate-200 bg-[#0b1f3b] px-5 py-3 text-xs font-extrabold text-[#f4d08a]">
                        Table 3.1a — Three-Layer Local-First PWA Architecture
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                          <tr>
                            <th className="px-4 py-3 font-extrabold">Architecture Layer</th>
                            <th className="px-4 py-3 font-extrabold">Technical Implementation</th>
                            <th className="px-4 py-3 font-extrabold">
                              Data Ownership &amp; Conflict Rule
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {PWA_ARCHITECTURE_LAYERS.map((row) => (
                            <tr key={row.layer} className="align-top hover:bg-slate-50/80">
                              <td className="px-4 py-3 font-extrabold text-[#13315c]">
                                {row.layer}
                              </td>
                              <td className="px-4 py-3 text-slate-700">{row.implementation}</td>
                              <td className="px-4 py-3 text-slate-600">
                                {row.ownershipAndConflictRule}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
                      <div className="border-b border-slate-200 bg-[#13315c] px-5 py-3 text-xs font-extrabold text-[#f4d08a]">
                        Table 3.1b — Formal 3-Zone Data Classification &amp; Sovereignty Matrix
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                          <tr>
                            <th className="px-4 py-3 font-extrabold">Sovereignty Zone</th>
                            <th className="px-4 py-3 font-extrabold">Storage Boundary</th>
                            <th className="px-4 py-3 font-extrabold">Records Assigned</th>
                            <th className="px-4 py-3 font-extrabold">Sync &amp; Exposure Rule</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {THREE_ZONE_CLASSIFICATION_MATRIX.map((row) => (
                            <tr key={row.zone} className="align-top hover:bg-slate-50/80">
                              <td className="px-4 py-3 font-extrabold text-[#13315c]">
                                {row.zone}
                              </td>
                              <td className="px-4 py-3 font-semibold text-slate-700">
                                {row.storageBoundary}
                              </td>
                              <td className="px-4 py-3 leading-relaxed text-slate-700">
                                {row.recordsIncluded}
                              </td>
                              <td className="px-4 py-3 leading-relaxed text-slate-600">
                                {row.syncAndExposureRule}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 4: LEADERSHIP FINALIZATION REGISTER ([TBD] PARAMETERS) */}
      {activeDoc === 'tbd-register' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-amber-300 bg-[#fbf8f1] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c8963e]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#13315c]">
                    Leadership Finalization Register — 14 Operational Parameters
                  </h3>
                  <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-700">
                    Every open <code className="font-bold text-[#8a5d14]">[TBD]</code> threshold from
                    the Goshen blueprint is tracked below alongside a recommended operational
                    baseline. Leadership and legal/technical stewards can check off each item locally
                    as parameters are ratified prior to public release.
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#13315c] ring-1 ring-[#c8963e]/40">
                Ratified: {signedOffIds.length} / {LEADERSHIP_TBD_REGISTER.length}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-[#0b1f3b] text-[11px] uppercase text-[#f4e6c8]">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Sign-Off</th>
                  <th className="px-4 py-3 font-extrabold">Document &amp; Clause</th>
                  <th className="px-4 py-3 font-extrabold">
                    Open [TBD] Parameter from Blueprint
                  </th>
                  <th className="px-4 py-3 font-extrabold">
                    Proposed Operational Baseline in Portal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {LEADERSHIP_TBD_REGISTER.filter(
                  (item) =>
                    !q ||
                    item.openParameter.toLowerCase().includes(q) ||
                    item.proposedBaseline.toLowerCase().includes(q) ||
                    item.sectionCode.toLowerCase().includes(q),
                ).map((item) => {
                  const ratified = signedOffIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`align-top transition ${
                        ratified ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold">
                          <input
                            type="checkbox"
                            checked={ratified}
                            onChange={() => toggleSignOff(item.id)}
                            className="h-4 w-4 accent-emerald-700"
                          />
                          {ratified ? (
                            <span className="inline-flex items-center gap-1 text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Ratified
                            </span>
                          ) : (
                            <span className="text-amber-800">Pending</span>
                          )}
                        </label>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => setActiveDoc(item.docId)}
                          className="text-left font-extrabold text-[#13315c] hover:underline"
                        >
                          {item.documentLabel}
                        </button>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                          Section §{item.sectionCode}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-700">
                        {item.openParameter}
                      </td>
                      <td className="px-4 py-3.5 leading-relaxed text-slate-800">
                        <span className="font-semibold text-[#13315c]">Baseline: </span>
                        {item.proposedBaseline}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
