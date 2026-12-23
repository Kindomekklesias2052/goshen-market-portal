import { CheckCircle2, Shield } from 'lucide-react';
import { EIGHT_PILLARS } from '../domain/pillars';

export function PillarsStandardsView() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#13315c]/15 bg-white p-6 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-1 text-xs font-semibold text-[#8a5d14]">
          <Shield className="h-3.5 w-3.5" />
          Christian Quality Standards (Rivaling Halal &amp; Kosher)
        </span>
        <h2 className="mt-2 text-2xl font-bold text-[#13315c]">
          The Eight Pillars of Goshen &amp; Certification Handbook
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Each pillar anchors a marketplace docket, horizontal platform engine, and peer-inspected
          cryptographic badge—enforced by working groups and site inspections rather than
          self-claims.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {EIGHT_PILLARS.map((p) => (
          <article
            key={p.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-md bg-[#13315c] px-2.5 py-1 text-xs font-bold text-white">
                Pillar {p.id} • {p.scripture}
              </span>
              <span className="rounded-full bg-[#f4e6c8] px-2.5 py-0.5 text-xs font-bold text-[#8a5d14]">
                {p.badgeLabel}
              </span>
            </div>

            <h3 className="mt-3 text-lg font-bold text-[#13315c]">{p.name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{p.mandate}</p>

            <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
              {p.complianceCriteria.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8963e]" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl bg-[#f8f6f1] px-3 py-2 text-[11px] text-slate-600">
              <span className="font-bold text-[#13315c]">Enforcement: </span>
              {p.verificationMethod}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
