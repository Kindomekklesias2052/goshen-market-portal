import type { MountainId, PillarId } from './pillars';

export type AcademyTrackId = 'A' | 'B' | 'C';

export interface TeachingSection {
  code: string;
  heading: string;
  paragraphs: string[];
  bullets?: { title: string; text: string }[];
}

export interface TeachingTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface TeachingModule {
  number: number;
  title: string;
  subtitle: string;
  scriptureFocus: string;
  estimatedMinutes: number;
  requiredForTracks: AcademyTrackId[];
  portalToolLabel: string;
  sections: TeachingSection[];
  table?: TeachingTable;
  keyTakeaway: string;
}

export interface ExamQuestion {
  id: string;
  number: number;
  prompt: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  mandatoryZeroTolerance?: 'SAFEGUARDING' | 'ZERO_USURY';
  explanation: string;
}

export interface PrequalificationTrack {
  id: AcademyTrackId;
  shortTitle: string;
  fullTitle: string;
  unlocksSummary: string;
  defaultPillarId: PillarId;
  defaultMountain: MountainId;
  validityDays: number;
  heartCheckRubric: string[];
  questions: ExamQuestion[];
  revocationTriggers: string;
}

export interface IssuedGraduationCertificate {
  certId: string;
  trackId: AcademyTrackId;
  trackTitle: string;
  graduateName: string;
  saltedCovenantId: string;
  houseName: string;
  chapterName: string;
  houseHeadSigner: string;
  stewardSigner: string;
  scorePct: number;
  issuedAtIso: string;
  expiresAtIso: string;
  issuerKid: string;
  wormDigest: string;
  qrToken: string;
}

export const ACADEMY_MODULES: TeachingModule[] = [
  {
    number: 1,
    title: 'The Theology & Mandate of Goshen',
    subtitle: 'Why Insulated Kingdom Commerce Exists',
    scriptureFocus: 'Genesis 41 & 47 • Romans 8:19 • Acts 2:42–47 • 1 Peter 2:9',
    estimatedMinutes: 12,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Consecrated Marketplace & Regional Chapters',
    sections: [
      {
        code: '1.1',
        heading: 'Leaving Egypt and Babylon: From Extractive Mammon to Covenant Insulation',
        paragraphs: [
          'Throughout Scripture, Egypt and Babylon represent economic systems built on debt leverage, centralized gatekeeping, and human servitude. The Father’s design for His people in times of global economic shaking is not fearful withdrawal into isolated survival bunkers, but the establishment of covenantal territories of immunity—modeled on the biblical land of Goshen where Israel experienced divine distinction, light, and provision while plagues struck Egypt.',
          'In Genesis 41:33–36, Joseph joins prophetic revelation to accountable administration, gathering a fifth of the produce during seven years of plenty so life is preserved in famine. Yet Genesis 47:13–26 records a sobering guardrail: as famine deepened, Egyptians surrendered their money, livestock, land, and finally their own labor to a single centralized gatekeeper in exchange for grain. Goshen Commerce honors Joseph’s preparation mandate while rejecting Genesis 47 centralization—keeping families, Ekklesias, and enterprises debt-free, non-custodial, and sovereign under Christ.',
        ],
      },
      {
        code: '1.2',
        heading: 'Enterprise as a Pulpit: "Believers First, All Humanity & Creation Blessed"',
        paragraphs: [
          'In Babylon, a business is an instrument of mammon maximizing extraction regardless of harm to neighbor or creation. In Goshen, an enterprise is a pulpit and sanctuary serving humanity with genuine goods and righteous excellence. Profit is affirmed not as an idol, but as the healthy by-product of solving real needs with integrity and funding Kingdom expansion.',
          'While prioritizing "buy and sell to each other first" to build internal economic resilience, Goshen builds bridges rather than bunkers across three coordinated portal channels:',
        ],
        bullets: [
          {
            title: '1. The Consecrated Marketplace',
            text: 'Provides House-vouched believers with a dynamic discovery feed rotating consecrated products, merchant stories, Direct Buying Requests (RFQs), and vocational workshops across the 7 Mountains.',
          },
          {
            title: '2. Six Regional Chapters',
            text: 'Connects trade across the Global Federated Hub, East Africa, West Africa, Southern Africa, North America, and Europe & Diaspora—enabling Diaspora believers to "Bless Family / Ekklesia Back Home".',
          },
          {
            title: '3. Goshen Market Office Referral Tickets',
            text: 'Enables public unauthenticated visitors to shop, verify QR badges offline, and request vetted provider matches through the Steward Office without exposing internal House rosters.',
          },
        ],
      },
    ],
    table: {
      caption: 'Table 1.2 — The Four Scriptural Pillars of Kingdom Enterprise',
      headers: ['Scriptural Anchor', 'Kingdom Principle', 'Operational Mandate in the Portal'],
      rows: [
        [
          'Genesis 1:26 & Romans 8:19',
          'Restoration of Edenic dominion through the manifestation of the Sons of God',
          'Enterprise subdues, replenishes, and stewards creation rather than exploiting soil, bodies, or souls',
        ],
        [
          'Genesis 41:33–57 & 47:13–26',
          'Prophetic administration paired with anti-monopoly decentralization',
          'Households and Houses build Joseph Storehouses ("storm houses") without concentrating control in a single bank',
        ],
        [
          'Acts 2:42–47 & Acts 4:32–35',
          'Commonwealth mutual care ensuring zero lack across member households',
          'Cooperative House Bulk buying, Shmita relief, and zero-stigma storehouse vouchers eliminate household destitution',
        ],
        [
          '1 Peter 2:9',
          'Royal priesthood and holy nation identity',
          'Commerce is gated by Covenant Community membership and priestly consecration rather than commercial anonymity',
        ],
      ],
    },
    keyTakeaway:
      'Goshen insulates believers from debt and centralized gatekeepers so consecrated enterprise can bless the Body first and overflow in service to all humanity.',
  },
  {
    number: 2,
    title: 'Relational Foundations: Local Houses & Accountability',
    subtitle: 'The 5–15 Person Local House, Ekklesia & Covenant Covering',
    scriptureFocus: 'Acts 2:46 • Hebrews 10:24–25 • 1 Peter 2:9',
    estimatedMinutes: 10,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Houses, Ekklesia & Co-ops Directory',
    sections: [
      {
        code: '2.1',
        heading: 'Why Lone-Ranger Commerce Is Disqualified in Goshen',
        paragraphs: [
          'Modern digital marketplaces treat anonymity as a feature, allowing disconnected sellers to appear, extract revenue, and vanish without relational accountability. The Goshen blueprint explicitly disqualifies lone-ranger, unaccountable commerce.',
          'Modeled on the Israeli kibbutz system of shared responsibility and Acts 2–4 household fellowship, Goshen anchors all economic life in 5–15 person relational Local Houses (6–10 member households). Keeping each House within 5–15 persons ensures every buyer, merchant, and steward is personally known, prayed with, and observable—multiplying into sister Houses when growing beyond that threshold.',
        ],
      },
      {
        code: '2.2',
        heading: 'House Vouching Codes, Probation Disclosure & Welfare Circles',
        paragraphs: [
          'Relational trust is enforced through four concrete governance mechanisms inside the Houses, Ekklesia & Co-ops hub:',
        ],
        bullets: [
          {
            title: 'Local House Voucher Codes',
            text: 'No provider can publish a storefront through Seller Gate without a valid Local House Voucher Code co-signed by their relational House attesting to their character, household order, and daily walk.',
          },
          {
            title: 'Probation & Behavior Contract Transparency',
            text: 'Any member placed on probation, a behavior contract, or limited privileges must disclose this status to House Leaders first and then to all House members (at House prayer or gathering) to prevent miscommunication and anchor restoration in truth.',
          },
          {
            title: 'Daily Relational Accountability',
            text: 'Members commit to active community fellowship and transparent participation rather than drifting into unaccountable isolation.',
          },
          {
            title: 'Ekklesias, Chamas & Acts 2–4 Welfare Circles',
            text: 'Local Houses connect outward into regional Ekklesias, ministry services, zero-usury Table Banking (Chamas), and welfare groups where relational care and economic trade reinforce each other.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Cryptographic trust starts with relational truth: every participant belongs to and is accountable within a 5–15 person Local House.',
  },
  {
    number: 3,
    title: "Courts of Heaven & Spiritual Legislation",
    subtitle: '"Heaven’s Paperwork" for Consecrated Enterprise & Work',
    scriptureFocus: 'Hebrews 12:22–24 • Colossians 2:14 • Revelation 5:9–10',
    estimatedMinutes: 14,
    requiredForTracks: ['B', 'C'],
    portalToolLabel: 'Seller Gate (Spiritual Legislation)',
    sections: [
      {
        code: '3.1',
        heading: 'Shifting From the Emotional Battlefield to the Heavenly Courtroom',
        paragraphs: [
          'True transformation in enterprise and territory is not achieved by human willpower alone; it requires legal alignment in the courts of the spirit. Hebrews 12:23 reveals God as the Judge of all, with Yeshua Hamashiach standing as our Eternal Advocate and High Priest.',
          'Before occupying commercial ground or publishing an offering, founders complete "Heaven’s Paperwork"—securing spiritual permits and title deeds in the Courts of Heaven so the accuser holds zero legal ground to enforce stagnation, financial leakage, or contamination.',
        ],
      },
      {
        code: '3.2',
        heading: 'Dismantling the Three Matrices of Bondage',
        paragraphs: [
          'Founders judicially confront and annul three matrices of bondage that obstruct righteous enterprise:',
        ],
        bullets: [
          {
            title: '1. Generational Iniquities & Ancient DNA Programming',
            text: 'Ancestral oaths, bribery, fraud, dishonest scales, or poverty vows enforcing recurring cycles of business collapse.',
          },
          {
            title: '2. Emotional Trauma & Soul Fractures',
            text: 'Unhealed betrayal, fear, or rejection giving landing pads for scarcity mindsets, control, or self-sabotage.',
          },
          {
            title: '3. The Environmental & Relational Matrix',
            text: 'Unrighteous territorial altars, compromised partnerships, or mammon covenants operating over a farm, workshop, or market gate.',
          },
        ],
      },
      {
        code: '3.3',
        heading: 'The 4-Step Seller Gate Protocol & Zone 1 Privacy Boundary',
        paragraphs: [
          'Inside Seller Gate, every provider completes: (1) Corporate & Bloodline Repentance, (2) Judicial Dismantling & Financial Legal Cleansing under Melchizedek jurisdiction, (3) Securing Spiritual Permits, Title Deeds & Written 7-Mountain Heart-Mandate, and (4) Enacting Decrees of Co-Ownership, Co-Inheritance & Co-Rulership with Christ.',
          'Zone 1 Privacy Boundary: Because personal bloodline confessions and Courts of Heaven prayers are sacred between the founder and God, the full prayer text never leaves Zone 1 (Device-Only Private Vault); only a SHA-256 commitment hash anchors completion on the audit log.',
        ],
      },
    ],
    keyTakeaway:
      'Consecrated commerce stands on cleared spiritual ground through Yeshua’s blood—while private prayers remain strictly on the founder’s own device in Zone 1.',
  },
  {
    number: 4,
    title: 'The Dual Quality Guarantee & 8-Pillar Production',
    subtitle: 'Statutory Integrity + Sons of God Purity Rivaling Halal & Kosher',
    scriptureFocus: 'Proverbs 11:1 • Exodus 15:26 • Amos 9:13 • Exodus 31:1–5',
    estimatedMinutes: 14,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: '8 Pillars & Dual Quality Product Modals',
    sections: [
      {
        code: '4.1',
        heading: 'Why Sons of God Offerings Must Surpass Worldly Standards',
        paragraphs: [
          'Spiritual consecration never excuses shoddy workmanship, unsafe goods, or broken warranties. Every offering on Goshen Market upholds a strict two-tier Dual Quality Guarantee:',
        ],
        bullets: [
          {
            title: 'Tier 1 — Full Civil & Statutory Compliance',
            text: 'Complete obedience to honest weights and measures (Proverbs 11:1), product safety, applicable licensing, truthful labeling, and honored commercial warranties.',
          },
          {
            title: 'Tier 2 — Higher "Sons of God" Kingdom Purity',
            text: 'Peer-inspected spiritual and ecological standards rivaling Halal and Kosher rigor. Unverified self-claims are strictly prohibited; badges require independent Track C Peer Standards inspection.',
          },
        ],
      },
    ],
    table: {
      caption: 'Table 4.2 — Consecrated Production & Service Standards Across All Eight Pillars',
      headers: ['Goshen Pillar', 'Scripture', 'Kingdom Standard', 'Portal Seal / Integration'],
      rows: [
        [
          '1. Covenant Community',
          '1 Peter 2:9',
          '5–15 person Local House accountability; zero gossip, slander, or secular lawsuits; Matt 18 restoration',
          'House Voucher & Covenant Gate',
        ],
        [
          '2. Integrated Housing',
          'Psalm 91:1',
          'Eco-friendly off-grid architecture (autonomous power, deep-water wells) + 24/7 spiritual altars',
          '[Off-Grid Verified]',
        ],
        [
          '3. Divine Wellness',
          'Exodus 15:26',
          'Preventative/restorative care 100% decoupled from pharmakeia; spiritual diagnostics & natural remedies',
          '[Pharmakeia-Free Wellness]',
        ],
        [
          '4. Harmonized Agriculture',
          'Amos 9:13',
          'Non-GMO organic seed banks; zero synthetic pesticides, herbicides, or chemical insecticides; prayer consecration',
          '[Certified Organic / Non-GMO]',
        ],
        [
          '5. Holistic Education',
          'Ephesians 4:13',
          'Christ-centered dynamic discipleship equipping spirit, soul & body for 7-Mountain governance',
          '7-Mountain Tags & Farm Workshops',
        ],
        [
          '6. Strategic Mobility',
          'Isaiah 60:8',
          'Independent Christian courier corridors, cold-chain vans & Local House pickup hubs',
          'Sovereign Logistics Routing',
        ],
        [
          '7. Economic Sovereignty',
          'Deuteronomy 8:18',
          'Debt-free, zero-usury, non-custodial P2P/barter trade & private liquidity pools',
          '4 Non-Custodial Settlement Rails',
        ],
        [
          '8. Technological Stewardship',
          'Exodus 31:1–5',
          'Bezalel-anointed offline-first tools with zero behavioral tracking or soul manipulation',
          '[Bezalel Tech Verified]',
        ],
      ],
    },
    keyTakeaway:
      'Every listing must honor civil statutory law AND pass independent peer verification for higher Kingdom purity—never unverified self-assertion.',
  },
  {
    number: 5,
    title: 'Kingdom Economic Sovereignty & Joseph Storehouses',
    subtitle: 'Zero Usury, Barter, Chamas, Shmita & Zero-Stigma Welfare',
    scriptureFocus: 'Genesis 47:13–26 • Exodus 22:25 • Exodus 23:10–11 • Matthew 6:3–4',
    estimatedMinutes: 12,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Covenant Basket & Private Steward Admin Vault',
    sections: [
      {
        code: '5.1',
        heading: 'Four Non-Custodial Settlement Rails & Zero-Usury Chamas',
        paragraphs: [
          'To honor Pillar 7 and prevent Genesis 47 centralization, the portal never holds custodial customer deposits and never charges usury. The Covenant Basket coordinates four direct rails: (1) P2P Direct Settlement, (2) Direct Commodity Barter, (3) 0% Covenant Trust Clearing, and (4) Local House Mutual Credit.',
          'Families lower costs through 5–15 household House Bulk Cooperative Tiers, while enterprise capital grows through member-owned Zero-Usury Table Banking (Chamas) and Covenant Investment Circles—deploying internal member savings with discipleship accountability rather than predatory bank leverage.',
        ],
      },
      {
        code: '5.2',
        heading: 'Shmita Release, Firstfruits & Zero-Stigma Joseph Storehouse Vouchers',
        paragraphs: [
          'Grounded in Exodus 23:10–11, Goshen honors the Shmita principle of periodic debt release and open provision, funded by voluntary Provider Firstfruits allocations into regional Joseph Storehouses ("storm houses").',
          'In strict obedience to Matthew 6:3–4, regional reserves remain locked inside the PIN-gated Steward Admin Vault, and households in distress receive confidential 50% or 100% subsidy voucher codes that redeem silently at Basket checkout with zero public exposure or shame.',
        ],
      },
    ],
    keyTakeaway:
      'Capital stays member-owned and usury-free, while Joseph Storehouse vouchers preserve 100% privacy and dignity for supported families.',
  },
  {
    number: 6,
    title: 'Peaceable Restoration, Speech Ethics & Active Safeguarding',
    subtitle: '3-Stage Matthew 18 Conciliation + Immediate Safeguarding Bypass',
    scriptureFocus: 'Matthew 18:15–17 • Leviticus 19:16 • 1 Corinthians 6 • Titus 3:10',
    estimatedMinutes: 13,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Matthew 18 Conciliation & Safeguarding Engine',
    sections: [
      {
        code: '6.1',
        heading: 'Zero Tolerance for Gossip, Slander & Secular Litigation',
        paragraphs: [
          '"Loose lips sink ships." Judgmentalism, slander, public callout posts, and gossip divide the Body and invite accusation. Members covenant to eliminate gossip from all boards and refrain from taking fellow covenant members to secular courts over commercial or relational disputes, using restorative conciliation instead.',
        ],
      },
      {
        code: '6.2',
        heading: 'The 3-Stage Matthew 18:15–17 Conciliation Workflow',
        paragraphs: [
          'Order discrepancies or relational offenses follow three restorative stages:',
        ],
        bullets: [
          {
            title: 'Stage 1 — Private One-on-One (Matt 18:15)',
            text: 'Go directly to the brother or merchant calmly, honestly, and privately with zero prior gossip.',
          },
          {
            title: 'Stage 2 — Neutral, Impartial Mature Witness (Matt 18:16)',
            text: 'Bring one or two neutral, spiritually mature witnesses. Crucially, never select a party who was personally aggrieved or slandered in the dispute, preventing deeper hurt and factionalism.',
          },
          {
            title: 'Stage 3 — Binding House & Covenant Leadership Restitution (Matt 18:17)',
            text: 'House Heads and Covenant Elders review facts and establish binding restitution (replacement, refund, barter make-good, or probation).',
          },
        ],
      },
      {
        code: '6.3',
        heading: '"Healthy Community Is Not Passive in the Face of Harm": Safeguarding Bypass',
        paragraphs: [
          'Biblical peaceableness never conceals predation or abuse. The Immediate Safeguarding Bypass instantly overrides Matthew 18 conciliation whenever any of four triggers occur: (1) Criminal Fraud or Financial Predation, (2) Coercive Control or Manipulation, (3) Physical, Sexual, Emotional, or Spiritual Abuse, or (4) Imminent Danger.',
          'Upon trigger, leadership immediately suspends mediation, enforces protective boundaries, isolates confidential evidence without broad group gossip, seeks professional/legal aid, and escalates to civil law enforcement and protection authorities.',
        ],
      },
    ],
    keyTakeaway:
      'Commercial disputes are healed privately through Matthew 18, while fraud, coercion, abuse, or danger trigger immediate Safeguarding intervention and civil escalation.',
  },
  {
    number: 7,
    title: 'Digital Stewardship & 3-Zone Data Sovereignty',
    subtitle: 'Soul Protection, ZKP Privacy, WORM Logs & Covenant Confidentiality',
    scriptureFocus: 'Exodus 31:1–5 • Proverbs 11:13 • Proverbs 4:23',
    estimatedMinutes: 11,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Backup Vault & Rules, Terms & Privacy Hub',
    sections: [
      {
        code: '7.1',
        heading: 'Pillar 8 Soul Protection, Unlinkable ZKP & Hash-Only WORM Logs',
        paragraphs: [
          'Crafted under the Bezalel anointing, the portal deploys zero ad trackers, zero behavioral profiling, and zero data brokerage. Membership and eligibility proofs are architected for Zero-Knowledge Proof (ZKP) credentials (Poseidon hashes + Baby JubJub signatures inside two-circuit Groth16 proofs) so members prove standing without cross-session tracking.',
          'Meanwhile, tamper-evident governance events are recorded on an append-only SHA-256 WORM chain storing only cryptographic hashes—never raw personal data—so a departing user’s raw personal records remain erasable without breaking audit math.',
        ],
      },
      {
        code: '7.2',
        heading: '1-Click Device Backups & Sacred Confidentiality',
        paragraphs: [
          'Because Zone 1 lives exclusively on the user’s device, members regularly export their 1-click JSON Backup Vault. Simultaneously, all members and Stewards guard House sharing, conciliation logs, Safeguarding inquiries, and Joseph Storehouse recipients under strict covenant confidentiality.',
        ],
      },
    ],
    table: {
      caption: 'Table 7.2 — The 3-Zone Data Classification Matrix',
      headers: ['Data Zone', 'Storage Scope', 'What Belongs Here', 'Access & Erasure Rule'],
      rows: [
        [
          'Zone 1 — Device-Only Private Vault',
          'Local IndexedDB / OPFS SQLite (never uploaded)',
          'Courts of Heaven prayers, Heart-Mandates, bloodline confessions, local keys, draft baskets',
          '100% owner-controlled; 1-click JSON Backup Vault; erasable anytime',
        ],
        [
          'Zone 2 — House & Chapter Covenant Tier',
          'Role-gated House Steward & counterparty scope',
          'House Vouching codes, probation disclosures, Matt 18 & Safeguarding logs, Storehouse vouchers',
          'Zero public visibility; Safeguarding & welfare isolated under strict RBAC',
        ],
        [
          'Zone 3 — Public & Federated Directory',
          'Federated chapter catalog & /.well-known/jwks.json',
          'Storefront listings, 8-Pillar tags, peer QR badges, public key IDs (kid), SHA-256 WORM hashes',
          'Offline-verifiable; zero raw PII on immutable logs; instant JWKS revocation',
        ],
      ],
    },
    keyTakeaway:
      'Your device owns your private spiritual and family records (Zone 1), while immutable WORM logs hold only cryptographic hashes.',
  },
  {
    number: 8,
    title: 'Role-Specific Readiness & Heart-Check Discernment',
    subtitle: 'Preparing for Track A, Track B & Track C Assessment Gates',
    scriptureFocus: '2 Corinthians 13:5 • Psalm 24:3–4 • 1 Timothy 3:1–13',
    estimatedMinutes: 8,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'Assessment Gate (Tracks A, B & C)',
    sections: [
      {
        code: '8.1',
        heading: 'Joining Spiritual Discernment With Operational Mastery',
        paragraphs: [
          'Before receiving a signed Ed25519 Graduation Credential, every candidate completes two gates: (1) a 4-point Spiritual Readiness Heart-Check Rubric affirmed before their Local House, and (2) an 8-question Role-Specific Prequalification Exam.',
          'Passing Standard: Candidates must achieve at least 85% overall (7 out of 8 correct) AND score 100% on all Zero-Usury and Safeguarding Bypass scenario items.',
        ],
        bullets: [
          {
            title: 'Track A — Certified Covenant Member & Co-op / Chama Participant',
            text: 'Qualifies believers for Local House membership, House Bulk pools, direct community replies, Talent/Enterprise pitches, and Zero-Usury Table Banking.',
          },
          {
            title: 'Track B — Certified Consecrated Product & Service Provider',
            text: 'Prequalifies founders to complete Seller Gate ("Heaven’s Paperwork") and publish Dual-Quality offerings on Goshen Market.',
          },
          {
            title: 'Track C — Certified Local House Steward & Peer Standards Inspector',
            text: 'Commissions leaders to co-sign House vouchers, administer zero-stigma Storehouse care, conduct impartial peer inspections, issue/revoke QR seals, and enforce Safeguarding.',
          },
        ],
      },
    ],
    keyTakeaway:
      'Graduation requires both an honest heart before God and 100% operational clarity on Zero-Usury and Safeguarding protection.',
  },
  {
    number: 9,
    title: 'The Goshen Certification & Credentialing Framework',
    subtitle: 'Offline Ed25519 + COSE/CBOR QR Credentials for People & Offerings',
    scriptureFocus: '1 Peter 2:9 • Proverbs 11:1 • Esther 8:8',
    estimatedMinutes: 10,
    requiredForTracks: ['A', 'B', 'C'],
    portalToolLabel: 'QR Verifier & Official Certificate Templates',
    sections: [
      {
        code: '9.1',
        heading: 'Compact Offline QR Architecture (<550 Chars) & Instant JWKS Revocation',
        paragraphs: [
          'Every personal Graduation Certificate and Product Batch Seal is serialized in CBOR, signed with a 64-byte Ed25519 signature, compressed with ZLIB, and encoded in Base45 (`GOSHEN1:...`). Each token embeds `nbf` (valid-from), `exp` (expiration), and `kid` (Issuer Key ID) so mobile scanners verify authenticity 100% offline during blackouts.',
          'When online or intermittently syncing, apps check `/.well-known/jwks.json` and the revocation registry: removing a compromised or covenant-breaching key immediately invalidates QR verification network-wide.',
        ],
      },
      {
        code: '9.2',
        heading: 'Five-Step Product, Harvest Batch & Service Certification Lifecycle',
        paragraphs: [
          '(1) Track B Provider submits pillar mapping, statutory compliance & seed/input declarations -> (2) Track C Peer Inspector verifies physically/operationally without partiality -> (3) Standards Council signs COSE/CBOR badge (`[Certified Organic / Non-GMO]`, `[Pharmakeia-Free Wellness]`, `[Off-Grid Verified]`, `[Bezalel Tech Verified]`) -> (4) Provider prints 6-up QR batch sticker sheets -> (5) Continuous audit with instant JWKS/revocation enforcement.',
        ],
      },
    ],
    table: {
      caption: 'Table 9.2 — Personal Prequalification Graduation Credentials (Tracks A, B & C)',
      headers: ['Credential Track', 'Embedded CBOR Claims', 'Revocation Triggers'],
      rows: [
        [
          'Track A: Covenant Member & Chama Participant',
          'track: "A", salted member_id, house_id, chapter_id, nbf, exp, kid',
          'Unconfessed slander/gossip, secular lawsuit against brethren, Chama default without Matt 18 restitution, or Safeguarding breach',
        ],
        [
          'Track B: Consecrated Product & Service Provider',
          'track: "B", provider_id, house_voucher_hash, pillar_ids, mountain_id, seller_gate_sha256, nbf, exp, kid',
          'Breach of Dual Quality Guarantee (GMO/chemical/pharmakeia), unverified self-claims, usury pricing, or Safeguarding trigger',
        ],
        [
          'Track C: House Steward & Peer Standards Inspector',
          'track: "C", steward_id, chapter_id, inspection_pillars, nbf, exp, kid',
          'Partiality in peer inspections, Zone 2 confidentiality breach, stigmatizing Storehouse recipients, or failing to trigger Safeguarding Bypass',
        ],
      ],
    },
    keyTakeaway:
      'Passing your track exam immediately mints a real Ed25519 offline-verifiable QR Commissioning Certificate anchored to the SHA-256 WORM chain.',
  },
];

export const PREQUALIFICATION_TRACKS: Record<AcademyTrackId, PrequalificationTrack> = {
  A: {
    id: 'A',
    shortTitle: 'Track A: Covenant Member & Co-op',
    fullTitle: 'Certified Covenant Member & Co-op / Chama Participant',
    unlocksSummary:
      'Unlocks Local House membership, House Bulk cooperative orders, direct community replies, Talent/Business Pitches, and Zero-Usury Table Banking (Chamas).',
    defaultPillarId: 1,
    defaultMountain: 'Family',
    validityDays: 365,
    heartCheckRubric: [
      'I understand and embrace my 1 Peter 2:9 royal priesthood identity within the Body of Christ.',
      'I am connected to (or actively onboarding into) a 5–15 person relational Local House for mutual care and covering.',
      'I renounce gossip, slander, judgmentalism, and filing secular lawsuits against fellow covenant members, committing to Matthew 18 restoration.',
      'I commit to debt-free, zero-usury stewardship, honest trade, and Acts 2–4 mutual care.',
    ],
    revocationTriggers:
      'Unconfessed slander/gossip, secular lawsuit against brethren, Chama default without Matthew 18 restitution, or Safeguarding breach.',
    questions: [
      {
        id: 'A1',
        number: 1,
        prompt:
          'Why does the Goshen portal warn against concentrating all food and financial provision under a single central gatekeeper, referencing Genesis 47:13–26?',
        options: [
          { key: 'A', text: "Because Joseph's storage plan failed during the seven years of plenty" },
          {
            key: 'B',
            text: 'Because crisis-driven centralization eventually stripped Egyptians of money, livestock, land, and freedom',
          },
          { key: 'C', text: 'Because agriculture should only be practiced by Diaspora chapters' },
          { key: 'D', text: 'Because digital marketplaces cannot process grain trades' },
        ],
        correctKey: 'B',
        explanation:
          'Genesis 47:13–26 warns that centralizing survival resources under one gatekeeper reduces free families into servitude; Goshen decentralizes storehouses across Houses.',
      },
      {
        id: 'A2',
        number: 2,
        prompt:
          'How large should a relational Local House be to maintain personal care and accountability?',
        options: [
          { key: 'A', text: '50–100 members' },
          { key: 'B', text: '200+ members in a single chat group' },
          {
            key: 'C',
            text: '5–15 persons (or 6–10 member households), multiplying when it outgrows that range',
          },
          { key: 'D', text: '1–2 persons operating anonymously' },
        ],
        correctKey: 'C',
        explanation:
          'Keeping Local Houses at 5–15 persons ensures every member is personally known, covered in prayer, and relationally accountable.',
      },
      {
        id: 'A3',
        number: 3,
        prompt:
          'Which of the following is an approved settlement rail in the Non-Custodial Covenant Basket?',
        options: [
          { key: 'A', text: 'High-interest payday credit' },
          { key: 'B', text: 'Direct Commodity Barter and 0% Covenant Trust Clearing' },
          { key: 'C', text: 'Platform-held escrow earning commercial bank interest' },
          { key: 'D', text: 'Unsecured speculative margin loans' },
        ],
        correctKey: 'B',
        mandatoryZeroTolerance: 'ZERO_USURY',
        explanation:
          'Pillar 7 strictly prohibits usury and custodial bank holding, supporting P2P Direct, Direct Commodity Barter, 0% Covenant Trust Clearing, and House Mutual Credit.',
      },
      {
        id: 'A4',
        number: 4,
        prompt: 'In a Goshen Table Banking (Chama) or savings group, who owns the pooled capital?',
        options: [
          { key: 'A', text: 'The external commercial bank' },
          { key: 'B', text: 'The portal software administrator' },
          {
            key: 'C',
            text: 'The savings group members themselves, building self-reliance without predatory usury',
          },
          { key: 'D', text: 'Public unauthenticated visitors' },
        ],
        correctKey: 'C',
        mandatoryZeroTolerance: 'ZERO_USURY',
        explanation:
          'Chama savings remain 100% member-owned and member-governed without predatory usury or platform custody.',
      },
      {
        id: 'A5',
        number: 5,
        prompt:
          'Scenario: You receive a 100% Joseph Storehouse welfare voucher from your Steward because your household lost income. How does the portal handle checkout?',
        options: [
          { key: 'A', text: 'It posts a public thank-you banner in the Regional Chapter feed' },
          {
            key: 'B',
            text: 'It redeems discreetly at Basket checkout with zero public stigma, honoring Matthew 6:3–4',
          },
          { key: 'C', text: "It deducts the amount from your Local House's bulk discount" },
          { key: 'D', text: 'It converts the voucher into a high-interest loan' },
        ],
        correctKey: 'B',
        explanation:
          'Honoring Matthew 6:3–4, Storehouse Care vouchers redeem privately at checkout so families experience complete dignity and zero public exposure.',
      },
      {
        id: 'A6',
        number: 6,
        prompt:
          'Scenario: You notice a merchant in your Local House delivered underweight grain. What is your first required action under Matthew 18:15–17?',
        options: [
          { key: 'A', text: 'Post a warning on the public Community Requests board' },
          { key: 'B', text: 'File a civil lawsuit immediately' },
          {
            key: 'C',
            text: 'Go directly to the merchant calmly, honestly, and privately one-on-one without prior gossip',
          },
          { key: 'D', text: 'Tell three friends in another House to gather opinions first' },
        ],
        correctKey: 'C',
        explanation:
          'Stage 1 of Matthew 18:15 requires calm, private one-on-one engagement aimed at truth and reconciliation without prior gossip.',
      },
      {
        id: 'A7',
        number: 7,
        prompt:
          'Scenario: During Stage 2 of Matthew 18 conciliation over slander, who should NOT be chosen as the witness?',
        options: [
          { key: 'A', text: 'A neutral, spiritually mature believer' },
          { key: 'B', text: 'A trusted House Leader not involved in the offense' },
          {
            key: 'C',
            text: 'The person who was actually slandered, because involving them escalates hurt and division',
          },
          { key: 'D', text: 'An impartial Elder from a sister House' },
        ],
        correctKey: 'C',
        explanation:
          'Stage 2 requires a neutral, impartial mature witness—never an aggrieved or slandered party—so hurt and division are minimized.',
      },
      {
        id: 'A8',
        number: 8,
        prompt:
          'Where are your private family records and personal Zone 1 vault stored, and how do you protect them against device loss?',
        options: [
          { key: 'A', text: 'In third-party cloud ad trackers' },
          {
            key: 'B',
            text: "In your device's local IndexedDB/OPFS SQLite vault, protected by exporting the 1-click JSON Backup Vault",
          },
          { key: 'C', text: 'In the public /.well-known/jwks.json file' },
          { key: 'D', text: 'On the immutable SHA-256 WORM audit log as plain text' },
        ],
        correctKey: 'B',
        explanation:
          'Zone 1 records live local-first on your own device and are backed up under your control via the 1-click JSON Backup Vault.',
      },
    ],
  },
  B: {
    id: 'B',
    shortTitle: 'Track B: Consecrated Provider',
    fullTitle: 'Certified Consecrated Product & Service Provider',
    unlocksSummary:
      'Prequalifies founders & practitioners to pass through Seller Gate ("Heaven’s Paperwork") and publish Dual-Quality offerings across the 8 Pillars.',
    defaultPillarId: 4,
    defaultMountain: 'Business & Finance',
    validityDays: 365,
    heartCheckRubric: [
      'I dedicate my enterprise as a ministry pulpit serving believers first and all humanity & creation—not an instrument of mammon.',
      'I commit to completing all 4 steps of Courts of Heaven Spiritual Legislation ("Heaven’s Paperwork") and authoring a genuine Heart-Mandate.',
      'I guarantee both full civil statutory compliance (honest weights, safety, warranties) AND higher 8-Pillar Sons of God purity without unverified self-claims.',
      'I consent to independent peer inspection, zero-usury pricing, and immediate QR/JWKS revocation if I breach covenant quality or safeguarding standards.',
    ],
    revocationTriggers:
      'Breach of Dual Quality Guarantee, unverified self-claims, usury/debt-trap pricing, or Safeguarding Bypass trigger.',
    questions: [
      {
        id: 'B1',
        number: 1,
        prompt: 'Before a storefront can be published in Seller Gate, what must the founder complete?',
        options: [
          { key: 'A', text: 'Only a business name and bank account form' },
          {
            key: 'B',
            text: 'The 4-step Courts of Heaven Administrative Clearance, a Written Heart-Mandate, a Local House Voucher Code, Dual Quality & Charter signatures, and a Joseph Storehouse Firstfruits commitment',
          },
          { key: 'C', text: 'A commercial ad-tracking pixel installation' },
          { key: 'D', text: 'A secular court affidavit' },
        ],
        correctKey: 'B',
        explanation:
          'Consecrated onboarding unites Courts of Heaven spiritual clearance, Local House vouching, Dual Quality & Provider Charter covenants, and Storehouse stewardship.',
      },
      {
        id: 'B2',
        number: 2,
        prompt:
          'Which of the following correctly describes the Three Matrices of Bondage dismantled in Step 2 of Seller Gate?',
        options: [
          { key: 'A', text: 'Marketing, Sales, and Logistics' },
          {
            key: 'B',
            text: 'Generational Iniquities/DNA Programming, Emotional Trauma/Soul Fractures, and the Environmental & Relational Matrix',
          },
          { key: 'C', text: 'Zone 1, Zone 2, and Zone 3 databases' },
          { key: 'D', text: 'Service Workers, IndexedDB, and Sync Engines' },
        ],
        correctKey: 'B',
        explanation:
          'Step 2 judicially annuls generational bloodline iniquities, soul fractures/trauma, and environmental/territorial or mammon altars through Yeshua’s blood.',
      },
      {
        id: 'B3',
        number: 3,
        prompt:
          'Where is the full text of your personal Courts of Heaven prayers and Heart-Mandate stored?',
        options: [
          { key: 'A', text: 'Published on your public storefront card' },
          { key: 'B', text: 'Uploaded to the global WORM audit log in plain text' },
          {
            key: 'C',
            text: 'Strictly in Zone 1 (Device-Only Private Vault), with only a SHA-256 commitment hash anchoring accountability',
          },
          { key: 'D', text: 'Shared in the public Requests thread' },
        ],
        correctKey: 'C',
        explanation:
          'Sacred prayers remain private on the founder’s own device in Zone 1 while a SHA-256 commitment hash anchors verification.',
      },
      {
        id: 'B4',
        number: 4,
        prompt:
          'Under Pillar 4 (Harmonized Agriculture & Food Security), which practice disqualifies a crop from earning the [Certified Organic / Non-GMO] badge?',
        options: [
          { key: 'A', text: 'Praying over seeds prior to planting' },
          { key: 'B', text: 'Using non-GMO organic seed banks' },
          {
            key: 'C',
            text: 'Applying synthetic pesticides, herbicides, or chemical insecticides—even if legally permitted in secular markets',
          },
          { key: 'D', text: 'Overlapping planting and harvesting cycles' },
        ],
        correctKey: 'C',
        explanation:
          'Sons of God agricultural standards surpass secular minimums—requiring 100% non-GMO seeds, prayer consecration, and zero synthetic chemical inputs.',
      },
      {
        id: 'B5',
        number: 5,
        prompt:
          'Under Pillar 3 (Divine Wellness & Healthcare), what is the standard for healthcare and healing services?',
        options: [
          { key: 'A', text: 'Profit-driven pharmaceutical sales and reactive dependency' },
          {
            key: 'B',
            text: 'Preventative, restorative, pharmakeia-free care integrating spiritual diagnostics and natural remedies (with hospitals restricted to maternity delivery)',
          },
          { key: 'C', text: 'Unverified self-claims without peer review' },
          { key: 'D', text: 'Mandatory integration with corporate medical monopolies' },
        ],
        correctKey: 'B',
        explanation:
          'Pillar 3 decouples healing from pharmakeia and mammon monopolies, combining preventative natural remedies with spiritual diagnostics.',
      },
      {
        id: 'B6',
        number: 6,
        prompt: 'What does the Dual Quality Guarantee require of every provider?',
        options: [
          { key: 'A', text: 'Spiritual prayer alone, ignoring civil safety and weights' },
          { key: 'B', text: 'Civil compliance alone, ignoring Kingdom purity' },
          {
            key: 'C',
            text: 'Both full civil/statutory compliance (honest weights, safety, licensing, honored warranties) AND peer-inspected 8-Pillar Kingdom standards',
          },
          { key: 'D', text: 'Self-certified badges printed without inspection' },
        ],
        correctKey: 'C',
        explanation:
          'Every provider upholds BOTH Tier 1 civil statutory integrity (Proverbs 11:1) and Tier 2 peer-inspected Kingdom purity.',
      },
      {
        id: 'B7',
        number: 7,
        prompt:
          'Scenario: A buyer requests a House Bulk cooperative discount for a 12-family Local House, and offers to pay via Direct Commodity Barter. How should a Track B provider respond?',
        options: [
          { key: 'A', text: 'Refuse barter and charge an extra 20% financing fee' },
          {
            key: 'B',
            text: "Honor cooperative House Bulk pricing and process the trade through the portal's approved non-custodial P2P/barter rails",
          },
          { key: 'C', text: 'Demand the buyer open a central bank credit line' },
          {
            key: 'D',
            text: 'Collect deposits in a personal interest-bearing account without delivering goods',
          },
        ],
        correctKey: 'B',
        mandatoryZeroTolerance: 'ZERO_USURY',
        explanation:
          'Providers reject usurious financing fees and honor cooperative House Bulk tiers and approved non-custodial P2P/Barter settlement rails.',
      },
      {
        id: 'B8',
        number: 8,
        prompt:
          'Scenario: A provider discovers a customer is using the portal to launder fraudulent goods or coerce vulnerable buyers. What must the provider do?',
        options: [
          { key: 'A', text: 'Handle it quietly in Stage 1 Matthew 18 chat for 30 days' },
          {
            key: 'B',
            text: 'Trigger the Immediate Safeguarding Bypass so leadership can isolate evidence, protect victims, and escalate to civil authorities',
          },
          { key: 'C', text: 'Post rumors about the buyer in the Regional Chapter chat' },
          { key: 'D', text: 'Ignore it as long as payment cleared' },
        ],
        correctKey: 'B',
        mandatoryZeroTolerance: 'SAFEGUARDING',
        explanation:
          'Criminal fraud and coercion immediately trigger the Safeguarding Bypass—never passive delay or public rumor-mongering.',
      },
    ],
  },
  C: {
    id: 'C',
    shortTitle: 'Track C: Steward & Peer Inspector',
    fullTitle: 'Certified Local House Steward & Peer Standards Inspector',
    unlocksSummary:
      'Commissions leaders to co-sign House vouchers, administer zero-stigma Joseph Storehouse subsidies, inspect providers without partiality, issue/revoke Ed25519 QR seals, and enforce Safeguarding.',
    defaultPillarId: 8,
    defaultMountain: 'Government & Law',
    validityDays: 365,
    heartCheckRubric: [
      'I commit to Proverbs 11:1 honest scales and Matthew 6:3–4 discretion in all House leadership and Joseph Storehouse administration.',
      'I renounce all partiality toward relatives, friends, or prominent donors when conducting peer quality inspections or Stage 2–3 conciliations.',
      'I understand that healthy community is never passive in the face of harm and commit to immediate Safeguarding Bypass escalation when fraud, coercion, or abuse occurs.',
      'I will strictly protect Zone 2 confidentiality across pastoral sharing, conciliation files, Safeguarding evidence, and welfare vouchers.',
    ],
    revocationTriggers:
      'Partiality in inspections, breach of Zone 2 confidentiality, stigmatizing Storehouse recipients, or failure to execute Safeguarding Bypass.',
    questions: [
      {
        id: 'C1',
        number: 1,
        prompt: 'Why are unverified provider self-claims prohibited in Goshen?',
        options: [
          { key: 'A', text: 'Because QR codes cannot store text' },
          {
            key: 'B',
            text: 'Because Goshen quality standards rival Halal and Kosher rigor and require independent peer inspection before badges are issued',
          },
          { key: 'C', text: 'Because only Diaspora chapters can inspect farms' },
          { key: 'D', text: 'Because civil law bans product labels' },
        ],
        correctKey: 'B',
        explanation:
          'Trust worthy of the Kingdom requires independent Track C peer verification prior to cryptographic badge signing.',
      },
      {
        id: 'C2',
        number: 2,
        prompt:
          'When a member placed on probation or a behavior contract joins a Local House, what is required?',
        options: [
          { key: 'A', text: 'Total secrecy from House Leaders' },
          {
            key: 'B',
            text: 'Disclosure to House Leaders first and then House members (at prayer or gathering) to prevent miscommunication',
          },
          { key: 'C', text: 'Immediate permanent exile without pastoral review' },
          { key: 'D', text: 'Public posting in Zone 3' },
        ],
        correctKey: 'B',
        explanation:
          'Care Community Guidelines require transparent disclosure to House Leaders first and then the Local House family—never public Zone 3 shaming or hidden risk.',
      },
      {
        id: 'C3',
        number: 3,
        prompt:
          'Scenario: As a House Steward, you issue a 50% Joseph Storehouse subsidy voucher to a struggling widow. How must you manage the record?',
        options: [
          {
            key: 'A',
            text: 'Announce her name at the next Regional Chapter meeting to inspire giving',
          },
          {
            key: 'B',
            text: 'Keep the household voucher confidential inside the PIN-gated Steward Admin Vault so she redeems it discreetly at checkout with zero stigma',
          },
          { key: 'C', text: 'Store her full financial statement on the public WORM audit log' },
          { key: 'D', text: 'Require her to repay the voucher with 10% monthly interest' },
        ],
        correctKey: 'B',
        mandatoryZeroTolerance: 'ZERO_USURY',
        explanation:
          'Storehouse welfare is interest-free, stigma-free, and strictly confidential inside the Steward Admin Vault (Matthew 6:3–4).',
      },
      {
        id: 'C4',
        number: 4,
        prompt:
          "Scenario: You inspect an agricultural provider's farm and discover undisclosed synthetic herbicide containers behind the barn. What action is required?",
        options: [
          {
            key: 'A',
            text: 'Issue the [Certified Organic / Non-GMO] badge anyway because the farmer is a friend',
          },
          {
            key: 'B',
            text: 'Deny/revoke the badge, trigger key/token revocation in /.well-known/jwks.json and the revocation registry, and initiate covenant accountability',
          },
          { key: 'C', text: 'Wait until the next 7-year Shmita cycle to address it' },
          { key: 'D', text: "Post photos of the farmer's family on social media" },
        ],
        correctKey: 'B',
        explanation:
          'Inspectors act without partiality—revoking/denying compromised badges immediately while handling correction through accountable covenant channels.',
      },
      {
        id: 'C5',
        number: 5,
        prompt:
          'Scenario: A member reports credible evidence that a trusted leader is exercising coercive financial control and physical abuse over a household. Should you require a 3-stage Matthew 18 meeting first?',
        options: [
          {
            key: 'A',
            text: 'Yes, Stage 1 one-on-one is mandatory for all offenses without exception',
          },
          {
            key: 'B',
            text: 'No—coercive control and abuse trigger the Immediate Safeguarding Bypass, overriding conciliation to enforce protective boundaries, isolate evidence confidentially, seek outside help, and escalate to civil authorities',
          },
          { key: 'C', text: 'Only if two witnesses saw the abuse in public' },
          { key: 'D', text: 'Wait 90 days to see if the behavior stops' },
        ],
        correctKey: 'B',
        mandatoryZeroTolerance: 'SAFEGUARDING',
        explanation:
          'Healthy community is never passive in the face of harm: abuse or coercive control overrides Matthew 18 immediately via the Safeguarding Bypass.',
      },
      {
        id: 'C6',
        number: 6,
        prompt:
          "How does the portal's WORM audit chain reconcile immutable tamper-evidence with a member's right to erase personal data?",
        options: [
          { key: 'A', text: 'It refuses to erase any personal data ever' },
          {
            key: 'B',
            text: 'It stores only SHA-256 cryptographic event hashes on the append-only WORM log while keeping raw personal payloads in separately erasable storage',
          },
          { key: 'C', text: 'It deletes the entire WORM chain whenever one user leaves' },
          { key: 'D', text: 'It publishes raw personal IDs on /.well-known/jwks.json' },
        ],
        correctKey: 'B',
        explanation:
          'Decoupling SHA-256 WORM hashes from erasable personal payloads preserves cryptographic audit integrity while honoring the right to erasure.',
      },
      {
        id: 'C7',
        number: 7,
        prompt:
          "In the QR Verifier Studio, what happens immediately when an administrator removes a compromised provider's public key (kid) from /.well-known/jwks.json?",
        options: [
          { key: 'A', text: 'Nothing happens until the QR code expires next year' },
          {
            key: 'B',
            text: "Verification of that provider's QR tokens fails network-wide for compliant verifier apps",
          },
          { key: 'C', text: 'All other providers in the Regional Chapter are also revoked' },
          { key: 'D', text: "The provider's Zone 1 device vault is wiped remotely" },
        ],
        correctKey: 'B',
        explanation:
          'Removing or revoking the key/certificate immediately invalidates verification across all synced verifier endpoints without touching other providers.',
      },
      {
        id: 'C8',
        number: 8,
        prompt:
          'How does a Diaspora "Bless Family / Ekklesia Back Home" order confirm safe final delivery?',
        options: [
          { key: 'A', text: 'By guessing based on shipping date' },
          {
            key: 'B',
            text: 'Through House-Head QR receipt confirmation at the receiving Local House or household',
          },
          { key: 'C', text: 'Through third-party behavioral ad cookies' },
          { key: 'D', text: 'By requiring the recipient to travel to the Diaspora chapter' },
        ],
        correctKey: 'B',
        explanation:
          'Receiving Local House Heads confirm delivery via QR receipt verification, giving Diaspora senders tamper-evident peace of mind.',
      },
    ],
  },
};

export const ACADEMY_STORAGE_KEY = 'goshen-academy-vault-v1';

export interface AcademyLocalVault {
  studiedModules: number[];
  graduations: IssuedGraduationCertificate[];
}

export function loadAcademyVault(): AcademyLocalVault {
  try {
    const raw = localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (!raw) return { studiedModules: [1], graduations: [] };
    const parsed = JSON.parse(raw) as Partial<AcademyLocalVault>;
    return {
      studiedModules: Array.isArray(parsed.studiedModules) ? parsed.studiedModules : [1],
      graduations: Array.isArray(parsed.graduations) ? parsed.graduations : [],
    };
  } catch {
    return { studiedModules: [1], graduations: [] };
  }
}

export function saveAcademyVault(vault: AcademyLocalVault): void {
  try {
    localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(vault));
  } catch {
    // ignore storage quota errors
  }
}
