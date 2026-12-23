import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Globe2,
  HandHeart,
  HeartHandshake,
  Leaf,
  QrCode,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Store,
} from 'lucide-react';

interface GoshenDeclarationViewProps {
  onShopNow: () => void;
  onBecomeSeller: () => void;
  onVerifyQr: () => void;
}

const CORE_VALUES = [
  {
    icon: Compass,
    title: 'Righteous Intention (Heart-Mandate)',
    scripture: 'Colossians 3:23–24',
    desc: 'Enterprise is elevated from self-enrichment and mammon into a pulpit of service. Profit is treated as a healthy by-product of solving real human needs with excellence.',
  },
  {
    icon: ShieldCheck,
    title: 'Dual Quality Guarantee (Legal + Kingdom)',
    scripture: 'Proverbs 11:1',
    desc: 'Every product and service must satisfy full statutory legal standards (safety, honest weights, warranties) AND higher Sons of God standards verified by peer inspections—never self-claims.',
  },
  {
    icon: Leaf,
    title: 'Purity & Stewardship of Creation',
    scripture: 'Romans 8:19 • Amos 9:13',
    desc: 'We honor God’s creation through non-GMO consecrated agriculture, pharmakeia-free restorative wellness, sustainable off-grid housing, and zero toxic exploitation.',
  },
  {
    icon: Sparkles,
    title: 'Soul Protection & Zero Tracking',
    scripture: 'Exodus 31:1–5',
    desc: 'Crafted under the Bezalel anointing: zero behavioral ad-tracking, zero manipulative dark patterns, zero data resale, and 100% local-first data ownership.',
  },
  {
    icon: HandHeart,
    title: 'Believers First, All Humanity Blessed',
    scripture: 'Galatians 6:10 • Acts 2:44–45',
    desc: 'We buy and sell to one another first to fund Joseph Storehouses ("storm houses") and Shmita debt relief—so covenant abundance overflows to every client and neighbor.',
  },
  {
    icon: Scale,
    title: 'Peaceable Restoration & Protection',
    scripture: 'Matthew 18:15–17',
    desc: 'Every order is backed by dignified, gossip-free Matthew 18 conciliation—paired with a strict Safeguarding Bypass for urgent protection against severe harm or fraud.',
  },
];

const CLIENT_ASSURANCES = [
  {
    title: '1. Consecrated & Vetted Merchants Only',
    detail:
      'Every seller and service provider is vouched by a Local House (5–15 person relational community) and has completed the 4-Step Spiritual Legislation, Decrees & Declarations before listing.',
  },
  {
    title: '2. Cryptographically Verifiable Quality (Even Offline)',
    detail:
      'Certified goods and harvest batches carry tamper-proof Ed25519 + CBOR QR seals verifiable in seconds with zero internet connection—backed by live revocation registries.',
  },
  {
    title: '3. Honest Pricing, Wholesale Fairness & Barter Freedom',
    detail:
      'Transparent unit pricing, Local House cooperative bulk-buy savings, zero debt-leverage traps, and non-custodial P2P or direct commodity barter options.',
  },
  {
    title: '4. Every Purchase Strengthens Community Care',
    detail:
      'A transparent, voluntary percentage of participating trades flows directly to Joseph Storehouses, feeding families in need and supporting Shmita debt-free living.',
  },
  {
    title: '5. Accountable Service to All Creation',
    detail:
      'Whether you are a fellow believer, a family, a business, or a first-time visitor from anywhere in the world, you will be served with integrity, honor, and excellence.',
  },
];

export function GoshenDeclarationView({
  onShopNow,
  onBecomeSeller,
  onVerifyQr,
}: GoshenDeclarationViewProps) {
  return (
    <div className="space-y-8">
      {/* HERO CHARTER BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-7 text-white shadow-lg sm:p-10">
        <div className="max-w-4xl space-y-4">
          <div className="inline-flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
              <ScrollText className="h-3.5 w-3.5" />
              Official Charter &amp; Public Declaration
            </span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#f4e6c8]">
              Romans 8:19 • Sons of God Mandate
            </span>
          </div>

          <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            What Goshen Market Is — Our Values, Standards &amp;{' '}
            <span className="text-[#f4d08a]">Covenant Assurance to Every Client</span>
          </h2>

          <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
            Goshen Market is an insulated, local-first Christian commerce marketplace and digital{' '}
            <em>kibbutz</em> where verified products and skilled services are offered under the
            lordship of Yeshua Hamashiach (Jesus Christ). We exist so every buyer, family, and
            client can trade with total confidence—knowing every merchant is legally compliant,
            spiritually consecrated, peer-verified, and committed to serving humanity and creation
            with Kingdom excellence.
          </p>
        </div>
      </section>

      {/* FORMAL PUBLIC DECLARATION PARCHMENT */}
      <section className="rounded-3xl border-2 border-[#c8963e]/50 bg-[#fbf8f1] p-6 shadow-sm sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#c8963e]/30 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#13315c] text-[#f4d08a]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#8a5d14]">
                Public Covenant Proclamation
              </div>
              <h3 className="text-xl font-extrabold text-[#13315c]">
                The Goshen Market Sons of God Declaration
              </h3>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Binding on All Consecrated Merchants
          </span>
        </div>

        <blockquote className="mt-5 space-y-4 text-sm leading-relaxed text-[#14213d] sm:text-base">
          <p>
            <strong>We declare</strong> that Goshen Market is not merely a trading platform, but a
            consecrated sanctuary of righteous commerce—established under God as Righteous Judge and
            Yeshua Hamashiach as Senior Co-Partner, Co-Owner, and King.
          </p>
          <p>
            <strong>We declare</strong> that as Sons of God stepping into our mandate to steward and
            restore creation (<em>Romans 8:19</em>), every merchant, farmer, builder, healer,
            educator, courier, and technologist on this portal commits to uphold{' '}
            <strong>both full civil/legal standards and higher Kingdom standards</strong>—delivering
            pure goods, honest measures, uncompromised quality, and genuine care free from deceit,
            bribery, pharmakeia, exploitation, and behavioral manipulation.
          </p>
          <p>
            <strong>We declare</strong> our covenant order: we strengthen and trade with fellow
            believers first so that local Houses, Joseph Storehouses, and Acts 2–4 mutual care
            flourish—and from that consecrated abundance, we warmly welcome and serve{' '}
            <strong>every client, customer, family, and neighbor across all humanity</strong> with
            the highest excellence on earth.
          </p>
        </blockquote>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#c8963e]/30 pt-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#13315c]">
            <Globe2 className="h-4 w-4 text-[#c8963e]" />
            Rooted in the Eight Pillars of Goshen &amp; 7 Mountains of Influence
          </span>
          <span className="font-semibold text-[#8a5d14]">
            Goshen Root Stewardship Council • Verified Offline via Ed25519
          </span>
        </div>
      </section>

      {/* SIX CORE VALUES GRID */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#8a5d14]">
            Our Non-Negotiable Foundation
          </span>
          <h3 className="mt-1 text-2xl font-extrabold text-[#13315c]">
            Core Values &amp; Kingdom Standards
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#c8963e]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#13315c]/8 text-[#13315c]">
                    <Icon className="h-5 w-5 text-[#c8963e]" />
                  </div>
                  <span className="rounded bg-[#f4e6c8] px-2 py-0.5 text-[10px] font-bold text-[#8a5d14]">
                    {val.scripture}
                  </span>
                </div>
                <h4 className="mt-3 text-base font-extrabold text-[#13315c]">{val.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{val.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FIVE-POINT CUSTOMER & CLIENT ASSURANCE PLEDGE */}
      <section className="rounded-3xl border border-[#13315c]/15 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <HeartHandshake className="h-6 w-6 text-[#c8963e]" />
          <h3 className="text-2xl font-extrabold text-[#13315c]">
            Our Five-Point Assurance to Every Client &amp; Customer
          </h3>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Why buyers make Goshen Market their first stop before looking anywhere else:
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {CLIENT_ASSURANCES.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-[#f8f6f1] p-4"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <h4 className="text-sm font-extrabold text-[#13315c]">{item.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Action CTA Strip */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#13315c] p-5 text-white">
          <div>
            <div className="text-sm font-extrabold">Ready to Experience Righteous Commerce?</div>
            <p className="text-xs text-slate-300">
              Shop consecrated products &amp; services, verify any QR seal offline, or register your
              enterprise.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onShopNow}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8963e] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#d6a34a]"
            >
              <Store className="h-4 w-4" />
              Shop Marketplace
            </button>
            <button
              onClick={onVerifyQr}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/25"
            >
              <QrCode className="h-4 w-4 text-[#f4d08a]" />
              Verify QR Seal
            </button>
            <button
              onClick={onBecomeSeller}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
            >
              <Award className="h-4 w-4 text-[#f4d08a]" />
              Become a Seller
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
