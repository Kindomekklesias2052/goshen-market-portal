import { useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  MapPin,
  Network,
  Plus,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  EIGHT_PILLARS,
  MOUNTAINS,
  getPillarById,
  type MountainId,
  type PillarId,
} from '../domain/pillars';
import type { PitchKind, TalentPitchPost, TrainingWorkshop } from '../storage/localDb';

interface TalentPitchViewProps {
  pitches: TalentPitchPost[];
  workshops: TrainingWorkshop[];
  onAddPitch: (input: Omit<TalentPitchPost, 'id' | 'createdAt'>) => void;
  onReserveWorkshopSeat: (workshopId: string) => void;
}

const PITCH_META: Record<PitchKind, { label: string; badgeClass: string }> = {
  TALENT_CAREER: {
    label: 'Talent, Career & Profession',
    badgeClass: 'bg-sky-100 text-sky-900',
  },
  BUSINESS_PROPOSAL: {
    label: 'Business Proposal / Co-Stewards',
    badgeClass: 'bg-[#f4e6c8] text-[#8a5d14]',
  },
  NETWORKING: {
    label: '7-Mountain Networking & Guild',
    badgeClass: 'bg-emerald-100 text-emerald-900',
  },
};

export function TalentPitchView({
  pitches,
  workshops,
  onAddPitch,
  onReserveWorkshopSeat,
}: TalentPitchViewProps) {
  const [filterKind, setFilterKind] = useState<'ALL' | PitchKind>('ALL');
  const [showForm, setShowForm] = useState(false);
  const [connectedIds, setConnectedIds] = useState<string[]>([]);
  const [enrolledWorkshopIds, setEnrolledWorkshopIds] = useState<string[]>([]);

  // New pitch form state
  const [kind, setKind] = useState<PitchKind>('TALENT_CAREER');
  const [title, setTitle] = useState('');
  const [personName, setPersonName] = useState('');
  const [professionOrRole, setProfessionOrRole] = useState('');
  const [houseName, setHouseName] = useState('Bethany Valley House');
  const [pillarId, setPillarId] = useState<PillarId>(5);
  const [mountain, setMountain] = useState<MountainId>('Business & Finance');
  const [seeking, setSeeking] = useState('');
  const [summary, setSummary] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');

  const filtered = pitches.filter((p) => (filterKind === 'ALL' ? true : p.kind === filterKind));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !personName.trim()) return;
    onAddPitch({
      kind,
      title: title.trim(),
      personName: personName.trim(),
      professionOrRole: professionOrRole.trim() || 'Kingdom Steward',
      houseName: houseName.trim() || 'Bethany Valley House',
      pillarId,
      mountain,
      seeking: seeking.trim() || 'Kingdom collaboration, mentorship, or partnership',
      summary: summary.trim() || 'Consecrated professional ready to serve the Goshen community.',
      tags: tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setTitle('');
    setPersonName('');
    setProfessionOrRole('');
    setSeeking('');
    setSummary('');
    setTagsRaw('');
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1b4378] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <Briefcase className="h-3.5 w-3.5" />
              Pillars 5 &amp; 7 • Kingdom Careers, Pitches &amp; Networking
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
              Pitch Your Talents, Professions, Business Proposals &amp; 7-Mountain Networking
            </h2>
            <p className="mt-1.5 text-sm text-slate-200">
              Showcase God-given skills and professional credentials, pitch debt-free business
              proposals to Covenant Investment Circles, recruit Christian apprentices, and build
              lasting Kingdom partnerships.
            </p>
          </div>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#c8963e] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#d6a34a]"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Post Talent or Business Pitch'}
          </button>
        </div>
      </section>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border-2 border-[#c8963e]/45 bg-white p-6 shadow-sm"
        >
          <h3 className="text-base font-extrabold text-[#13315c]">
            Publish a Talent Profile, Business Proposal, or Networking Call
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Pitch Category
              </label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as PitchKind)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="TALENT_CAREER">Talent, Career &amp; Profession</option>
                <option value="BUSINESS_PROPOSAL">Business Proposal / Co-Founders</option>
                <option value="NETWORKING">7-Mountain Networking / Guild Call</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Your Name
              </label>
              <input
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="e.g., Esther M."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Profession / Role
              </label>
              <input
                value={professionOrRole}
                onChange={(e) => setProfessionOrRole(e.target.value)}
                placeholder="e.g., Civil Engineer / Agronomist / Midwife"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Headline / Pitch Title
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Proposal: Community Solar Grain Mill or Senior Accountant Available"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Vouching Local House
              </label>
              <input
                value={houseName}
                onChange={(e) => setHouseName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Goshen Pillar
              </label>
              <select
                value={pillarId}
                onChange={(e) => setPillarId(Number(e.target.value) as PillarId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {EIGHT_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    Pillar {p.id}: {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Mountain of Influence
              </label>
              <select
                value={mountain}
                onChange={(e) => setMountain(e.target.value as MountainId)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {MOUNTAINS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Tags (comma-separated)
              </label>
              <input
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="Solar, Debt-Free Equity, Remote"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                What You Are Seeking (Partners, Roles, Apprentices, Co-Investors)
              </label>
              <input
                value={seeking}
                onChange={(e) => setSeeking(e.target.value)}
                placeholder="e.g., Seeking covenant co-investors or Christian school contracts"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Share your background, portfolio, proposal impact, and stewardship commitment..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#13315c] px-5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
            >
              Publish Pitch
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-3">
        {[
          { id: 'ALL', label: `All Pitches (${pitches.length})` },
          {
            id: 'TALENT_CAREER',
            label: `Talents & Professions (${pitches.filter((p) => p.kind === 'TALENT_CAREER').length})`,
          },
          {
            id: 'BUSINESS_PROPOSAL',
            label: `Business Proposals (${pitches.filter((p) => p.kind === 'BUSINESS_PROPOSAL').length})`,
          },
          {
            id: 'NETWORKING',
            label: `Networking & Guilds (${pitches.filter((p) => p.kind === 'NETWORKING').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterKind(tab.id as typeof filterKind)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              filterKind === tab.id
                ? 'bg-[#13315c] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Pitches Grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {filtered.map((p) => {
          const meta = PITCH_META[p.kind];
          const pillar = getPillarById(p.pillarId);
          const Icon =
            p.kind === 'TALENT_CAREER'
              ? Briefcase
              : p.kind === 'BUSINESS_PROPOSAL'
                ? Lightbulb
                : Network;
          const isConnected = connectedIds.includes(p.id);

          return (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#c8963e]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                  >
                    <Icon className="h-3 w-3" />
                    {meta.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#13315c]">
                    Pillar {pillar.id} • {p.mountain}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-extrabold text-[#13315c]">{p.title}</h3>
                <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#8a5d14]">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>
                    {p.personName} ({p.professionOrRole}) • {p.houseName}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">{p.summary}</p>

                <div className="mt-3 rounded-xl bg-[#f8f6f1] p-3 text-xs">
                  <span className="font-bold text-[#13315c]">Seeking: </span>
                  <span className="text-slate-700">{p.seeking}</span>
                </div>

                {p.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#13315c]/8 px-2 py-0.5 text-[10px] font-bold text-[#13315c]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" />
                  House-Vouched Member
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setConnectedIds((prev) => (prev.includes(p.id) ? prev : [...prev, p.id]))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isConnected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#13315c] text-white hover:bg-[#1b4378]'
                  }`}
                >
                  {isConnected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Intro Request Sent
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Connect / Request Intro
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* DEMONSTRATION FARMS, VOCATIONAL TRAINING & APPRENTICESHIP WORKSHOPS */}
      <section className="space-y-4 border-t border-slate-200 pt-6">
        <div className="rounded-2xl border border-[#c8963e]/40 bg-white p-5 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4e6c8] px-3 py-0.5 text-xs font-bold text-[#8a5d14]">
            <GraduationCap className="h-3.5 w-3.5" />
            Demonstration Farms &amp; Vocational Training Centers
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-[#13315c]">
            Hands-On Organic Farming, Off-Grid Solar &amp; Kingdom Skills Workshops
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Practical training hosted at consecrated Goshen demonstration farms and living centers
            to equip families, youth, and regional leaders for self-sustenance.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {workshops.map((wk) => {
            const enrolled = enrolledWorkshopIds.includes(wk.id);
            const seatsLeft = Math.max(0, wk.seatsTotal - wk.seatsTaken);
            return (
              <article
                key={wk.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="rounded bg-[#13315c]/10 px-2 py-0.5 font-bold text-[#13315c]">
                      Pillar {wk.pillarId}
                    </span>
                    <span className="font-bold text-emerald-700">{seatsLeft} seats left</span>
                  </div>
                  <h4 className="mt-2.5 text-base font-extrabold text-[#13315c]">{wk.title}</h4>
                  <p className="mt-1 text-xs font-semibold text-[#8a5d14]">
                    {wk.hostFarmOrCenter}
                  </p>
                  <div className="mt-2 space-y-1 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#c8963e]" />
                      <span>{wk.schedule}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{wk.region}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {wk.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[#f8f6f1] px-2 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <div className="text-[11px] font-bold text-slate-700">{wk.feeDisplay}</div>
                  <button
                    type="button"
                    disabled={enrolled || seatsLeft === 0}
                    onClick={() => {
                      setEnrolledWorkshopIds((prev) => [...prev, wk.id]);
                      onReserveWorkshopSeat(wk.id);
                    }}
                    className={`w-full rounded-xl py-2 text-xs font-bold transition ${
                      enrolled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#13315c] text-white hover:bg-[#1b4378] disabled:opacity-50'
                    }`}
                  >
                    {enrolled ? 'Seat Reserved ✓' : 'Reserve Workshop Seat'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
