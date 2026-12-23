import { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  MessageSquarePlus,
  PhoneCall,
  Send,
  ShieldCheck,
  Star,
  Store,
  UserCheck,
  UserX,
} from 'lucide-react';
import { EIGHT_PILLARS, getPillarById, type PillarId } from '../domain/pillars';
import type {
  BoardPostKind,
  CommunityBoardPost,
  MarketplaceListing,
  OfficeReferralTicket,
  RegisteredMemberSession,
} from '../storage/localDb';
import { buildBusinessDirectory } from './BusinessDirectoryStrip';

interface CommunityRequestsViewProps {
  posts: CommunityBoardPost[];
  listings: MarketplaceListing[];
  officeTickets: OfficeReferralTicket[];
  registeredMember: RegisteredMemberSession | null;
  onSignInMember: (session: RegisteredMemberSession) => void;
  onSignOutMember: () => void;
  onCreatePost: (input: {
    kind: BoardPostKind;
    title: string;
    body: string;
    authorName: string;
    pillarId: PillarId;
    relatedMerchant?: string;
  }) => void;
  onReplyOutright: (postId: string, text: string, referredMerchant?: string) => void;
  onContactOffice: (input: {
    postId: string;
    postTitle: string;
    visitorName: string;
    visitorContact: string;
    note: string;
  }) => void;
  onResolveOfficeTicket: (ticketId: string, assignedMerchant: string) => void;
  onVisitShop: (merchantName: string) => void;
}

const KIND_META: Record<BoardPostKind, { label: string; badgeClass: string }> = {
  REQUEST: {
    label: 'Product / Service Request',
    badgeClass: 'bg-amber-100 text-amber-900',
  },
  REFERRAL: {
    label: 'Where to Get / Referral',
    badgeClass: 'bg-sky-100 text-sky-900',
  },
  REVIEW: {
    label: 'View & Review',
    badgeClass: 'bg-emerald-100 text-emerald-900',
  },
};

export function CommunityRequestsView({
  posts,
  listings,
  officeTickets,
  registeredMember,
  onSignInMember,
  onSignOutMember,
  onCreatePost,
  onReplyOutright,
  onContactOffice,
  onResolveOfficeTicket,
  onVisitShop,
}: CommunityRequestsViewProps) {
  const [filterKind, setFilterKind] = useState<'ALL' | BoardPostKind>('ALL');
  const [showNewForm, setShowNewForm] = useState(false);
  const [showMemberSignIn, setShowMemberSignIn] = useState(false);

  // Member sign-in form
  const [memName, setMemName] = useState('Caleb M.');
  const [memHouse, setMemHouse] = useState('Bethany Valley House');
  const [memVoucher, setMemVoucher] = useState('BETHANY-HOUSE-2026');

  // New Post form
  const [postKind, setPostKind] = useState<BoardPostKind>('REQUEST');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postAuthor, setPostAuthor] = useState('');
  const [postPillar, setPostPillar] = useState<PillarId>(4);
  const [postRelatedMerchant, setPostRelatedMerchant] = useState('');

  // Per-post Reply state (Registered Members)
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyMerchant, setReplyMerchant] = useState<Record<string, string>>({});

  // Per-post Contact Goshen Office modal/inline state (Public Visitors)
  const [officePostId, setOfficePostId] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState('');
  const [visitorContact, setVisitorContact] = useState('');
  const [officeNote, setOfficeNote] = useState('');
  const [officeConfirmation, setOfficeConfirmation] = useState<string | null>(null);

  const businesses = buildBusinessDirectory(listings);

  const filteredPosts = posts.filter((p) => (filterKind === 'ALL' ? true : p.kind === filterKind));

  function handleMemberLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!memName.trim() || !memVoucher.trim()) return;
    onSignInMember({
      memberId: `GSH-MEM-${Math.floor(1000 + Math.random() * 9000)}`,
      name: memName.trim(),
      houseName: memHouse.trim() || 'Bethany Valley House',
      voucherCode: memVoucher.trim(),
    });
    setShowMemberSignIn(false);
  }

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!postTitle.trim() || !postBody.trim()) return;
    onCreatePost({
      kind: postKind,
      title: postTitle.trim(),
      body: postBody.trim(),
      authorName: registeredMember
        ? registeredMember.name
        : postAuthor.trim() || 'Public Visitor',
      pillarId: postPillar,
      relatedMerchant: postRelatedMerchant || undefined,
    });
    setPostTitle('');
    setPostBody('');
    setPostAuthor('');
    setPostRelatedMerchant('');
    setShowNewForm(false);
  }

  function handleSendOfficeReferral(e: React.FormEvent, post: CommunityBoardPost) {
    e.preventDefault();
    if (!visitorName.trim() || !visitorContact.trim()) return;
    onContactOffice({
      postId: post.id,
      postTitle: post.title,
      visitorName: visitorName.trim(),
      visitorContact: visitorContact.trim(),
      note: officeNote.trim() || 'Requesting verified Goshen Market Office referral.',
    });
    setOfficeConfirmation(
      `Your referral request for "${post.title}" has been sent to the Goshen Market Stewardship Office. Our stewards will connect you with a vetted member.`,
    );
    setOfficePostId(null);
    setVisitorName('');
    setVisitorContact('');
    setOfficeNote('');
  }

  return (
    <div className="space-y-6">
      {/* HEADER + ACCESS GOVERNANCE BANNER */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <MessageSquarePlus className="h-3.5 w-3.5" />
              Requests, Views &amp; Member Referrals Hub
            </span>
            <h2 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
              Ask Where to Get Items, Request Services &amp; Share Product Views
            </h2>
            <p className="mt-1.5 text-sm text-slate-200">
              <strong>Public visitors</strong> can read every question, review, and request—and
              contact the <strong>Goshen Market Office</strong> for a vetted referral.{' '}
              <strong>Registered Goshen Members</strong> can answer questions and refer trusted
              shops outright.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowNewForm((s) => !s)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c8963e] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#d6a34a]"
            >
              <MessageSquarePlus className="h-4 w-4" />
              {showNewForm ? 'Close Form' : 'Post Request / View'}
            </button>
          </div>
        </div>

        {/* Access Status Strip: Public Visitor vs Registered Member */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-xs backdrop-blur-xs">
          {registeredMember ? (
            <>
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-emerald-300" />
                <span>
                  Signed in as <strong>Registered Member: {registeredMember.name}</strong> (
                  {registeredMember.houseName} •{' '}
                  <span className="font-mono">{registeredMember.memberId}</span>) —{' '}
                  <span className="font-bold text-emerald-300">
                    You can answer requests outright!
                  </span>
                </span>
              </div>
              <button
                onClick={onSignOutMember}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 font-bold text-white hover:bg-white/25"
              >
                <UserX className="h-3.5 w-3.5" />
                Switch to Public Visitor View
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#f4d08a]" />
                <span>
                  Viewing as <strong>Public Visitor</strong> — You can read all questions &amp;
                  contact the <strong>Goshen Market Office</strong> for referrals. Only registered
                  members can reply directly.
                </span>
              </div>
              <button
                onClick={() => setShowMemberSignIn((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-extrabold text-[#13315c] hover:bg-[#f4e6c8]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#c8963e]" />
                Member Sign-In (Answer Outright)
              </button>
            </>
          )}
        </div>
      </section>

      {/* Registered Member Quick Sign-In Panel */}
      {showMemberSignIn && !registeredMember && (
        <form
          onSubmit={handleMemberLogin}
          className="rounded-2xl border-2 border-[#13315c]/25 bg-white p-5 shadow-sm"
        >
          <h3 className="text-base font-extrabold text-[#13315c]">
            Verify Registered Goshen Member Standing (Pillar 1)
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Registered members vouched by a Local House can reply directly to requests and refer
            consecrated shops outright.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Member Name
              </label>
              <input
                required
                value={memName}
                onChange={(e) => setMemName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Local House
              </label>
              <input
                required
                value={memHouse}
                onChange={(e) => setMemHouse(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                House Voucher Code
              </label>
              <input
                required
                value={memVoucher}
                onChange={(e) => setMemVoucher(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowMemberSignIn(false)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#13315c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
            >
              Verify &amp; Unlock Direct Replies
            </button>
          </div>
        </form>
      )}

      {officeConfirmation && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">Goshen Market Office Referral Request Received</p>
            <p className="mt-0.5">{officeConfirmation}</p>
          </div>
        </div>
      )}

      {/* GOSHEN MARKET OFFICE STEWARD DESK (Visible to Registered Members / Stewards) */}
      {registeredMember && officeTickets.length > 0 && (
        <section className="rounded-2xl border-2 border-[#c8963e]/50 bg-[#fbf8f1] p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="rounded-full bg-[#13315c] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#f4d08a]">
                Steward Office Inbox
              </span>
              <h3 className="mt-1 text-base font-extrabold text-[#13315c]">
                Public Visitor Office Referral Tickets ({officeTickets.length})
              </h3>
            </div>
          </div>
          <div className="mt-3 space-y-2.5">
            {officeTickets.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="font-bold text-[#13315c]">
                    <span className="font-mono text-slate-500">{t.id}</span> • {t.visitorName} (
                    {t.visitorContact})
                  </div>
                  <div className="text-slate-600">Re: {t.postTitle}</div>
                  {t.assignedMerchant && (
                    <div className="mt-0.5 font-semibold text-emerald-700">
                      Referred to: {t.assignedMerchant}
                    </div>
                  )}
                </div>
                {t.status === 'REFERRED' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Referred
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onResolveOfficeTicket(
                        t.id,
                        businesses[0]?.merchantName ?? 'Verified Goshen Merchant',
                      )
                    }
                    className="rounded-lg bg-[#13315c] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1b4378]"
                  >
                    Mark Referred
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* New Request / Referral / Review Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreatePost}
          className="rounded-2xl border-2 border-[#c8963e]/45 bg-white p-5 shadow-sm"
        >
          <h3 className="text-base font-extrabold text-[#13315c]">
            Post a Product/Service Request, Referral Question, or View
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Post Category
              </label>
              <select
                value={postKind}
                onChange={(e) => setPostKind(e.target.value as BoardPostKind)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="REQUEST">Request Product or Service</option>
                <option value="REFERRAL">Ask Where to Get / Referral</option>
                <option value="REVIEW">Share View / Review on Listed Item</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Goshen Pillar
              </label>
              <select
                value={postPillar}
                onChange={(e) => setPostPillar(Number(e.target.value) as PillarId)}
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
                Related Shop (Optional)
              </label>
              <select
                value={postRelatedMerchant}
                onChange={(e) => setPostRelatedMerchant(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="">— General / Open Question —</option>
                {businesses.map((b) => (
                  <option key={b.merchantName} value={b.merchantName}>
                    {b.merchantName} ({b.ownerName})
                  </option>
                ))}
              </select>
            </div>
            {!registeredMember && (
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500">
                  Your Name
                </label>
                <input
                  value={postAuthor}
                  onChange={(e) => setPostAuthor(e.target.value)}
                  placeholder="e.g., Esther W."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            )}
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="block text-[11px] font-bold uppercase text-slate-500">
                Question, Request, or Review Title
              </label>
              <input
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="e.g., Where can I buy organic cold-pressed sunflower oil or hire a Christian architect?"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <textarea
                required
                rows={3}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="Share details of what you need, your region, or your honest review of a listed product/service..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#13315c] px-5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
            >
              Publish to Community Board
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'ALL', label: `All Threads (${posts.length})` },
            {
              id: 'REQUEST',
              label: `Product/Service Requests (${posts.filter((p) => p.kind === 'REQUEST').length})`,
            },
            {
              id: 'REFERRAL',
              label: `Where to Get / Referrals (${posts.filter((p) => p.kind === 'REFERRAL').length})`,
            },
            {
              id: 'REVIEW',
              label: `Views & Reviews (${posts.filter((p) => p.kind === 'REVIEW').length})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterKind(tab.id as typeof filterKind)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filterKind === tab.id
                  ? 'bg-[#13315c] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {officeTickets.length > 0 && (
          <span className="text-xs font-semibold text-emerald-700">
            {officeTickets.length} Office Referral Ticket(s) Queued
          </span>
        )}
      </div>

      {/* Threads List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => {
          const meta = KIND_META[post.kind];
          const pillar = getPillarById(post.pillarId);
          const isOfficeOpen = officePostId === post.id;

          return (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  <span className="rounded bg-[#13315c]/10 px-2 py-0.5 text-[11px] font-semibold text-[#13315c]">
                    Pillar {pillar.id}: {pillar.name}
                  </span>
                  {post.relatedMerchant && (
                    <button
                      onClick={() => onVisitShop(post.relatedMerchant!)}
                      className="inline-flex items-center gap-1 rounded bg-[#f4e6c8] px-2 py-0.5 text-[11px] font-bold text-[#8a5d14] hover:bg-[#ebd3a0]"
                    >
                      <Star className="h-3 w-3" />
                      {post.relatedMerchant}
                    </button>
                  )}
                </div>
                <span className="text-[11px] text-slate-500">
                  Posted by <strong>{post.authorName}</strong>
                </span>
              </div>

              <h3 className="mt-2.5 text-lg font-extrabold text-[#13315c]">{post.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{post.body}</p>

              {/* Existing Registered Member Replies */}
              {post.replies.length > 0 && (
                <div className="mt-4 space-y-2.5 border-l-2 border-[#c8963e] pl-4">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#8a5d14]">
                    Registered Member Answers &amp; Referrals ({post.replies.length})
                  </div>
                  {post.replies.map((rep) => (
                    <div key={rep.id} className="rounded-xl bg-[#f8f6f1] p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 font-bold text-[#13315c]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          {rep.authorName}
                          <span className="font-normal text-slate-500">
                            • {rep.authorHouse} ({rep.memberId})
                          </span>
                        </span>
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Registered Member
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-slate-700">{rep.text}</p>
                      {rep.referredMerchant && (
                        <button
                          onClick={() => onVisitShop(rep.referredMerchant!)}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#13315c] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1b4378]"
                        >
                          <Store className="h-3.5 w-3.5 text-[#f4d08a]" />
                          Visit Referred Shop: {rep.referredMerchant}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* RESPONSE ZONE: GATED BY REGISTRATION */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                {registeredMember ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const txt = (replyText[post.id] ?? '').trim();
                      if (!txt) return;
                      onReplyOutright(post.id, txt, replyMerchant[post.id] || undefined);
                      setReplyText((p) => ({ ...p, [post.id]: '' }));
                      setReplyMerchant((p) => ({ ...p, [post.id]: '' }));
                    }}
                    className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <UserCheck className="h-4 w-4 text-emerald-700" />
                      Answer Outright as Registered Member ({registeredMember.name})
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      <input
                        value={replyText[post.id] ?? ''}
                        onChange={(e) =>
                          setReplyText((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Write your answer, product view, or trusted referral..."
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                      />
                      <select
                        value={replyMerchant[post.id] ?? ''}
                        onChange={(e) =>
                          setReplyMerchant((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                      >
                        <option value="">Attach Shop Referral (Optional)</option>
                        {businesses.map((b) => (
                          <option key={b.merchantName} value={b.merchantName}>
                            Refer: {b.merchantName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#13315c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Post Member Answer
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rounded-xl border border-[#c8963e]/40 bg-[#fbf8f1] p-3.5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-2.5 text-xs">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5d14]" />
                        <div>
                          <div className="font-bold text-[#13315c]">
                            Public Visitor Referral Policy
                          </div>
                          <p className="text-slate-600">
                            Only registered Goshen members can answer outright. Public visitors can
                            contact the <strong>Goshen Market Office</strong> to receive a verified
                            member referral.
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setOfficePostId(isOfficeOpen ? null : post.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8963e] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#b08030]"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          Contact Goshen Market Office
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowMemberSignIn(true)}
                          className="rounded-lg border border-[#13315c]/30 bg-white px-3 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-50"
                        >
                          Member Sign-In
                        </button>
                      </div>
                    </div>

                    {isOfficeOpen && (
                      <form
                        onSubmit={(e) => handleSendOfficeReferral(e, post)}
                        className="mt-3 grid gap-2.5 border-t border-[#c8963e]/30 pt-3 sm:grid-cols-3"
                      >
                        <input
                          required
                          value={visitorName}
                          onChange={(e) => setVisitorName(e.target.value)}
                          placeholder="Your Full Name"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          required
                          value={visitorContact}
                          onChange={(e) => setVisitorContact(e.target.value)}
                          placeholder="Phone / Email / WhatsApp for Office Reply"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          value={officeNote}
                          onChange={(e) => setOfficeNote(e.target.value)}
                          placeholder="Location or item details (optional)"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                        />
                        <div className="flex items-center justify-between sm:col-span-3">
                          <span className="text-[11px] font-semibold text-[#8a5d14]">
                            Goshen Market Office Desk: referrals@goshen.portal • Local House Steward
                            Desk
                          </span>
                          <button
                            type="submit"
                            className="rounded-lg bg-[#13315c] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1b4378]"
                          >
                            Send to Goshen Office
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
