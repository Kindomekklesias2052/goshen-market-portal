import { useState } from 'react';
import {
  AlertOctagon,
  Calendar,
  CheckCircle2,
  Church,
  HandHeart,
  Home,
  Landmark,
  Lock,
  Plus,
  Scale,
  ShieldAlert,
  Users,
} from 'lucide-react';
import type {
  ConciliationCase,
  FellowshipGroup,
  FellowshipGroupKind,
  LocalHouse,
} from '../storage/localDb';

interface HousesConciliationViewProps {
  houses: LocalHouse[];
  fellowshipGroups: FellowshipGroup[];
  cases: ConciliationCase[];
  onAddFellowshipGroup: (input: Omit<FellowshipGroup, 'id'>) => void;
  onAdvanceCase: (caseId: string, note: string, witnessName?: string) => void;
  onResolveCase: (caseId: string, note: string) => void;
  onEscalateSafeguarding: (caseId: string, reason: string) => void;
  onOpenStewardAdmin: () => void;
}

const STAGE_LABEL: Record<ConciliationCase['stage'], string> = {
  1: 'Stage 1: Private 1-on-1 (Matt 18:15)',
  2: 'Stage 2: Impartial Witness (Matt 18:16)',
  3: 'Stage 3: House Head Restoration (Matt 18:17)',
  RESOLVED: 'Reconciled & Restored',
  SAFEGUARDING_ESCALATED: 'Safeguarding Bypass — Urgent Protection',
};

const GROUP_KIND_META: Record<
  FellowshipGroupKind,
  { label: string; category: 'MINISTRY' | 'COOP'; badgeClass: string }
> = {
  EKKLESIA: {
    label: 'Ekklesia / Fellowship',
    category: 'MINISTRY',
    badgeClass: 'bg-indigo-100 text-indigo-900',
  },
  MINISTRY_SERVICE: {
    label: 'Ministry Service',
    category: 'MINISTRY',
    badgeClass: 'bg-purple-100 text-purple-900',
  },
  GATHERING: {
    label: 'Christian Gathering',
    category: 'MINISTRY',
    badgeClass: 'bg-sky-100 text-sky-900',
  },
  WELFARE: {
    label: 'Welfare Group (Acts 2–4)',
    category: 'COOP',
    badgeClass: 'bg-emerald-100 text-emerald-900',
  },
  TABLE_BANKING: {
    label: 'Table Banking (Chama)',
    category: 'COOP',
    badgeClass: 'bg-amber-100 text-amber-900',
  },
  INVESTMENT_CIRCLE: {
    label: 'Covenant Investment Circle',
    category: 'COOP',
    badgeClass: 'bg-[#f4e6c8] text-[#8a5d14]',
  },
};

export function HousesConciliationView({
  houses,
  fellowshipGroups,
  cases,
  onAddFellowshipGroup,
  onAdvanceCase,
  onResolveCase,
  onEscalateSafeguarding,
  onOpenStewardAdmin,
}: HousesConciliationViewProps) {
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'MINISTRY' | 'COOP'>('ALL');
  const [showGroupForm, setShowGroupForm] = useState(false);

  // New group form state
  const [kind, setKind] = useState<FellowshipGroupKind>('TABLE_BANKING');
  const [name, setName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [linkedHouse, setLinkedHouse] = useState(houses[0]?.name ?? 'Bethany Valley House');
  const [region, setRegion] = useState('');
  const [schedule, setSchedule] = useState('');
  const [focusSummary, setFocusSummary] = useState('');
  const entryRequirement = 'Local House vouched members';

  const [noteInput, setNoteInput] = useState<Record<string, string>>({});
  const [witnessInput, setWitnessInput] = useState<Record<string, string>>({});

  const filteredGroups = fellowshipGroups.filter((g) => {
    if (groupFilter === 'ALL') return true;
    return GROUP_KIND_META[g.kind].category === groupFilter;
  });

  function handleCreateGroup(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !leaderName.trim()) return;
    onAddFellowshipGroup({
      kind,
      name: name.trim(),
      leaderName: leaderName.trim(),
      linkedHouse: linkedHouse.trim() || 'Bethany Valley House',
      region: region.trim() || 'Local Cluster',
      schedule: schedule.trim() || 'Monthly Gathering',
      memberCount: 1,
      focusSummary: focusSummary.trim() || 'Covenant Christian fellowship & stewardship group.',
      entryRequirement: entryRequirement.trim() || 'Vouched members',
    });
    setName('');
    setLeaderName('');
    setSchedule('');
    setFocusSummary('');
    setShowGroupForm(false);
  }

  return (
    <div className="space-y-8">
      {/* 1. LOCAL HOUSES (5-15 PERSON RELATIONAL CELLS) */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#13315c]/15 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-1 text-xs font-semibold text-[#8a5d14]">
              <Home className="h-3.5 w-3.5" />
              Pillar 1: The Covenant Community (1 Peter 2:9)
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#13315c]">
              Local Houses, Ekklesias, Welfare &amp; Table Banking Circles
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              <strong>Local Houses (5–15 members)</strong> are the intimate relational trust cells
              that connect into broader <strong>Ekklesias, Ministry Services, Gatherings</strong>,
              and <strong>Welfare, Table Banking (Chamas) &amp; Covenant Investment Circles</strong>
              .
            </p>
          </div>
          <button
            onClick={onOpenStewardAdmin}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#13315c]/25 bg-[#f8f6f1] px-4 py-2.5 text-xs font-bold text-[#13315c] hover:bg-[#f4e6c8]"
          >
            <Lock className="h-3.5 w-3.5 text-[#c8963e]" />
            Joseph Storehouse (Private Admin)
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {houses.map((h) => (
            <div key={h.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#13315c]">{h.name}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <Users className="h-3 w-3" />
                  {h.memberCount}/{h.maxMembers}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {h.region} • Head: <span className="font-semibold">{h.houseHead}</span>
              </p>

              <div className="mt-4 space-y-2 rounded-xl bg-[#f8f6f1] p-3 text-xs text-slate-700">
                <div>
                  <span className="font-semibold text-[#13315c]">Next Bulk Buy: </span>
                  {h.nextBulkBuy}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Lock className="h-3 w-3 text-[#c8963e]" />
                  <span>Joseph Storehouse Reserve: Private (Steward Admin Only)</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. EKKLESIAS, MINISTRY SERVICES, GATHERINGS, WELFARE, TABLE BANKING & INVESTMENT CIRCLES */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#c8963e]/35 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-extrabold text-[#13315c]">
              Ekklesias, Ministry Services, Welfare &amp; Table Banking Directory
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Connect with House Ekklesias, ministry services, Acts 2–4 welfare circles, debt-free
              table banking (chamas), and covenant investment groups.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              {[
                { id: 'ALL', label: `All (${fellowshipGroups.length})` },
                { id: 'MINISTRY', label: 'Ekklesias & Gatherings' },
                { id: 'COOP', label: 'Welfare, Table Banking & Investment' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setGroupFilter(t.id as typeof groupFilter)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    groupFilter === t.id
                      ? 'bg-[#13315c] text-white'
                      : 'text-slate-600 hover:text-[#13315c]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowGroupForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8963e] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#b08030]"
            >
              <Plus className="h-4 w-4" />
              {showGroupForm ? 'Close' : 'Register Group'}
            </button>
          </div>
        </div>

        {showGroupForm && (
          <form
            onSubmit={handleCreateGroup}
            className="rounded-2xl border-2 border-[#c8963e]/50 bg-white p-5 shadow-sm"
          >
            <h4 className="text-base font-extrabold text-[#13315c]">
              Register an Ekklesia, Ministry Service, Welfare, Table Banking or Investment Group
            </h4>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Group Type
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as FellowshipGroupKind)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="EKKLESIA">Ekklesia / House Church</option>
                  <option value="MINISTRY_SERVICE">Ministry Service (Counseling / Prayer)</option>
                  <option value="GATHERING">Christian Gathering / Summit</option>
                  <option value="WELFARE">Welfare Group (Acts 2–4 Care)</option>
                  <option value="TABLE_BANKING">Table Banking (Zero-Usury Chama)</option>
                  <option value="INVESTMENT_CIRCLE">Covenant Investment Circle</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Group / Ministry Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Shiloh Zero-Usury Table Banking Circle"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Steward / Leader Name
                </label>
                <input
                  required
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="e.g., Elder Peter M."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Linked Local House
                </label>
                <input
                  value={linkedHouse}
                  onChange={(e) => setLinkedHouse(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Region
                </label>
                <input
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g., East Valley"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Meeting Schedule
                </label>
                <input
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="e.g., Saturdays 02:00 PM"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <textarea
                  rows={2}
                  value={focusSummary}
                  onChange={(e) => setFocusSummary(e.target.value)}
                  placeholder="Describe the ministry service, welfare scope, table banking rules, or investment mandate..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGroupForm(false)}
                className="rounded-lg border border-slate-300 px-4 py-1.5 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#13315c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
              >
                Publish Group
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((g) => {
            const meta = GROUP_KIND_META[g.kind];
            const Icon =
              meta.category === 'MINISTRY'
                ? Church
                : g.kind === 'WELFARE'
                  ? HandHeart
                  : Landmark;

            return (
              <article
                key={g.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#c8963e]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${meta.badgeClass}`}
                    >
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {g.memberCount} members
                    </span>
                  </div>

                  <h4 className="mt-2.5 text-base font-extrabold text-[#13315c]">{g.name}</h4>
                  <p className="mt-0.5 text-xs font-semibold text-[#8a5d14]">
                    Steward: {g.leaderName} • {g.linkedHouse}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{g.focusSummary}</p>
                </div>

                <div className="mt-4 space-y-1.5 rounded-xl bg-[#f8f6f1] p-3 text-[11px] text-slate-700">
                  <div className="flex items-center gap-1.5 font-semibold text-[#13315c]">
                    <Calendar className="h-3.5 w-3.5 text-[#c8963e]" />
                    <span>{g.schedule}</span>
                  </div>
                  <div className="text-slate-600">
                    <strong>Access:</strong> {g.entryRequirement}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. MATTHEW 18 CONCILIATION */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-[#c8963e]/40 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#13315c]/10 px-3 py-1 text-xs font-semibold text-[#13315c]">
              <Scale className="h-3.5 w-3.5 text-[#c8963e]" />
              Matthew 18 &amp; Ephesians 4 Conciliation
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
              <ShieldAlert className="h-3.5 w-3.5" />
              Includes Severe-Harm Safeguarding Bypass
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-[#13315c]">
            Order Dispute &amp; Restoration Workflow
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Prohibits gossip, slander, and frivolous secular litigation. Routine commercial
            disputes route step-by-step through (1) Private 1-on-1, (2) Impartial Witness, and (3)
            House Head Restoration. Severe harm, fraud, or abuse immediately bypasses conciliation
            for urgent protection.
          </p>
        </div>

        <div className="space-y-4">
          {cases.map((c) => {
            const isClosed =
              c.stage === 'RESOLVED' || c.stage === 'SAFEGUARDING_ESCALATED';
            const note = noteInput[c.id] ?? '';
            const witness = witnessInput[c.id] ?? '';

            return (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {c.orderRef}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          c.stage === 'RESOLVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.stage === 'SAFEGUARDING_ESCALATED'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {STAGE_LABEL[c.stage]}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#13315c]">{c.subject}</h3>
                    <p className="text-xs text-slate-600">
                      {c.parties} • {c.houseName}
                      {c.witnessName ? ` • Witness: ${c.witnessName}` : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                  {[1, 2, 3].map((stepNum) => {
                    const active =
                      c.stage === 'RESOLVED' ||
                      (typeof c.stage === 'number' && c.stage >= stepNum);
                    return (
                      <div
                        key={stepNum}
                        className={`rounded-lg px-2 py-1.5 ${
                          active ? 'bg-[#13315c] text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {stepNum === 1
                          ? '1. Private 1-on-1'
                          : stepNum === 2
                            ? '2. Impartial Witness'
                            : '3. House Leadership'}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-2">
                  {c.notes.map((n, idx) => (
                    <div key={idx} className="rounded-lg bg-[#f8f6f1] px-3 py-2 text-xs">
                      <span className="font-bold text-[#13315c]">{n.stage}: </span>
                      <span className="text-slate-700">{n.text}</span>
                    </div>
                  ))}
                </div>

                {!isClosed && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        value={note}
                        onChange={(e) =>
                          setNoteInput((prev) => ({ ...prev, [c.id]: e.target.value }))
                        }
                        placeholder="Add reconciliation note or outcome..."
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                      {c.stage === 1 && (
                        <input
                          value={witness}
                          onChange={(e) =>
                            setWitnessInput((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          placeholder="Impartial witness name (if advancing to Stage 2)"
                          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                        />
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {typeof c.stage === 'number' && c.stage < 3 && (
                        <button
                          type="button"
                          onClick={() => {
                            onAdvanceCase(
                              c.id,
                              note.trim() || `Advanced to Stage ${Number(c.stage) + 1}.`,
                              witness.trim() || undefined,
                            );
                            setNoteInput((p) => ({ ...p, [c.id]: '' }));
                          }}
                          className="rounded-lg bg-[#13315c] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1b4378]"
                        >
                          Advance to Stage {Number(c.stage) + 1}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onResolveCase(
                            c.id,
                            note.trim() || 'Parties reconciled in peace and restitution completed.',
                          );
                          setNoteInput((p) => ({ ...p, [c.id]: '' }));
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Reconciled
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onEscalateSafeguarding(
                            c.id,
                            note.trim() ||
                              'Safeguarding bypass triggered for urgent safety/fraud protection.',
                          );
                          setNoteInput((p) => ({ ...p, [c.id]: '' }));
                        }}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        <AlertOctagon className="h-3.5 w-3.5" />
                        Safeguarding Bypass
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
