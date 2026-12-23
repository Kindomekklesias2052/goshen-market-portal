export type GovernanceDocId = 'provider-rules' | 'terms' | 'privacy' | 'tbd-register';

export interface GovernanceClause {
  id: string;
  areaNumber: number;
  sectionCode: string;
  title: string;
  coreMandate: string;
  scriptureRef?: string;
  lead: string;
  bullets: { heading: string; detail: string; isTbd?: boolean }[];
}

export interface PillarQualityStandardRow {
  pillar: string;
  kingdomStandard: string;
  statutoryStandard: string;
}

export interface ArchitectureLayerRow {
  layer: string;
  implementation: string;
  ownershipAndConflictRule: string;
}

export interface DataZoneMatrixRow {
  zone: string;
  storageBoundary: string;
  recordsIncluded: string;
  syncAndExposureRule: string;
}

export interface VisitorBoundaryRow {
  capability: string;
  publicVisitor: string;
  houseVouchedMember: string;
}

export interface LeadershipTbdItem {
  id: string;
  documentLabel: string;
  docId: Exclude<GovernanceDocId, 'tbd-register'>;
  sectionCode: string;
  openParameter: string;
  proposedBaseline: string;
}

export const PILLAR_DUAL_QUALITY_TABLE: PillarQualityStandardRow[] = [
  {
    pillar: 'Pillar 4: Harmonized Agriculture',
    kingdomStandard:
      '100% non-GMO organic seed banks; zero synthetic pesticides, herbicides, or chemical insecticides; spiritual consecration of seeds and crops through prayer; compliance with the Christian Food Standard (comparable to Halal and Kosher frameworks).',
    statutoryStandard:
      'National food safety & hygiene compliance (e.g., KEBS / Food, Drugs & Chemical Substances Act), calibrated Weights & Measures verification, and batch traceability.',
  },
  {
    pillar: 'Pillar 3: Divine Wellness',
    kingdomStandard:
      'Preventative and restorative wellness decoupled from pharmakeia (soul-trading pharmaceuticals) and mammon monopolies; spiritual diagnostics, Courts of Heaven legal cleansings, and natural remedies (with hospitals restricted to maternity delivery).',
    statutoryStandard:
      'Practitioner registration where applicable, sanitary preparation standards, botanical ingredient disclosure, and explicit non-pharmaceutical consumer safety disclaimers.',
  },
  {
    pillar: 'Pillar 2: Integrated Housing',
    kingdomStandard:
      'Dual-layered, eco-friendly, off-grid architecture (autonomous solar/micro-grid power, deep-water wells) paired with 24/7 spiritual altars, natural cleanliness, and atmospheric order.',
    statutoryStandard:
      'Local structural & electrical safety codes, licensed engineering sign-offs, environmental stewardship compliance, and written workmanship/equipment warranties.',
  },
  {
    pillar: 'Pillar 5: Holistic Education',
    kingdomStandard:
      'Christ-centered dynamic discipleship (such as Accelerated Christian Education) aligned with the 7 Mountains of Influence rather than secular indoctrination.',
    statutoryStandard:
      'Verified tutor child-safeguarding clearance, transparent learning outcomes, and applicable homeschool/alternative curriculum accreditation disclosures.',
  },
  {
    pillar: 'Pillar 8: Technological Stewardship',
    kingdomStandard:
      'Software and digital tools crafted under the Bezalel anointing (Exodus 31:1–5) strictly for human flourishing and Kingdom governance, with zero soul-tracking or manipulation.',
    statutoryStandard:
      'Cryptographic key integrity, offline-first PWA availability, clear security vulnerability disclosure, and published support SLAs.',
  },
];

export const PROVIDER_RULES_CLAUSES: GovernanceClause[] = [
  {
    id: 'provider-1-1',
    areaNumber: 1,
    sectionCode: '1.1',
    title: 'Spiritual Alignment & Provider Onboarding',
    coreMandate: "Heaven's Paperwork, Heart-Mandate, 7-Mountain tagging, Local House vouching",
    scriptureRef: 'Hebrews 12:23 • 1 Peter 2:9',
    lead:
      'Participation is a covenant stewardship commitment: enterprise within Goshen operates as a ministry and pulpit to serve humanity with integrity rather than as an instrument of mammon or self-enrichment.',
    bullets: [
      {
        heading: 'Courts of Heaven Administrative Clearance ("Heaven’s Paperwork")',
        detail:
          'Prior to commercial occupation, Providers engage in administrative intercession before the Righteous Judge through Yeshua’s advocacy to secure spiritual permits and title deeds—judicially dismantling unrighteous bloodline altars, mammon covenants, and the Three Matrices of Bondage (generational iniquities, emotional trauma/soul fractures, and environmental/territorial altars), while enacting Corporate Identification Repentance, Financial Legal Cleansing, Co-Heirship Inheritance, and decrees of Co-Ownership, Co-Inheritance, and Co-Rulership with Christ.',
      },
      {
        heading: 'Heart-Mandate & 7-Mountain Alignment',
        detail:
          'Every Provider submits a written Heart-Mandate articulating how the enterprise serves humanity and tags all listings under their primary Mountain of Influence (Agriculture, Business & Finance, Healthcare/Wellness, Education, Media, Governance, or Technology).',
      },
      {
        heading: 'Local House Relational Vouching',
        detail:
          'Onboarding is anchored in 5–15 person relational Houses modeled on the Israeli kibbutz and Acts 2–4 community life under 1 Peter 2:9 Covenant Community standards. Baseline parameter pending Leadership sign-off: 1 House Head + 2 House co-signers after 90 days active fellowship.',
        isTbd: true,
      },
    ],
  },
  {
    id: 'provider-1-2',
    areaNumber: 2,
    sectionCode: '1.2',
    title: 'Dual Quality Guarantee Across the Eight Pillars',
    coreMandate: '8-Pillar Kingdom standards, non-GMO, pharmakeia-free, off-grid + statutory compliance',
    scriptureRef: 'Proverbs 11:1 • Romans 8:19',
    lead:
      'Providers must uphold both applicable civil statutory standards and the higher "Sons of God" Kingdom standards across the Eight Pillars. Self-declared quality claims without peer verification are prohibited.',
    bullets: [
      {
        heading: 'Civil & Statutory Integrity',
        detail:
          'Honest weights and measures, truthful labeling, applicable health/safety licensing, and honored warranties across every listing (jurisdiction-specific statutory citations finalized in Leadership Register 1.2).',
        isTbd: true,
      },
      {
        heading: 'Higher Sons of God Kingdom Excellence',
        detail:
          'Mandatory compliance with the 8-Pillar Dual Quality Matrix below—ensuring consecrated seeds/harvests, pharmakeia-free wellness, off-grid resilient housing, Christ-centered education, and Bezalel-grade zero-tracking technology.',
      },
    ],
  },
  {
    id: 'provider-1-3',
    areaNumber: 3,
    sectionCode: '1.3',
    title: 'Peer Inspection, QR Certification & Revocation',
    coreMandate: 'Visual badges, Ed25519 + CBOR QR codes, /.well-known/jwks.json revocation',
    scriptureRef: '2 Corinthians 8:20–21',
    lead:
      'To rival established religious certification systems such as Halal and Kosher, Goshen verifies Provider compliance through peer audits, visual badges, and offline cryptographic trust rather than unverified self-promotion.',
    bullets: [
      {
        heading: 'Verified Visual Quality Badges',
        detail:
          'Approved listings display peer-verified Goshen Quality Certification Badges: [Certified Organic / Non-GMO], [Pharmakeia-Free Wellness], and [Off-Grid Verified].',
      },
      {
        heading: 'Peer Inspection & Renewal Cadence',
        detail:
          'Inspected by the Goshen Peer Standards Council via on-site/batch and virtual audits. Baseline parameter pending Leadership sign-off: semi-annual (6-month) renewal for agricultural/wellness batches and annual (12-month) renewal for durables and services.',
        isTbd: true,
      },
      {
        heading: 'Offline-Verifiable Ed25519 + CBOR QR Certificates',
        detail:
          'Certified Providers and harvest batches receive compact, offline-verifiable QR certificates signed with Ed25519 digital signatures inside ZLIB-compressed CBOR containers carrying explicit nbf (not-before) and exp (expiration) timestamps—paired with /.well-known/jwks.json and the Central Trust Registry.',
      },
      {
        heading: 'Immediate Cryptographic Revocation Triggers',
        detail:
          'If an endpoint is compromised, if a Provider introduces GMO/chemical inputs or pharmakeia, or if covenant standing is revoked, stewards immediately remove the public key or revoke the token in /.well-known/jwks.json, instantaneously invalidating QR scans across the network.',
      },
    ],
  },
  {
    id: 'provider-1-4',
    areaNumber: 4,
    sectionCode: '1.4',
    title: 'Pricing, Bulk Tiers & Prohibited Practices',
    coreMandate: 'Zero usury, debt independence, prohibited items, House Bulk cooperative tiers',
    scriptureRef: 'Exodus 22:25 • Nehemiah 5:7–11',
    lead:
      'Commerce within Goshen is governed by transparent fairness, debt independence, and absolute refusal of predatory or spiritually compromised practices.',
    bullets: [
      {
        heading: 'Zero Usury & Debt-Free Operations',
        detail:
          'Enterprises operate independently of predatory debt leverage and exploitative pricing. Where community savings groups extend internal microloans, they deploy accumulated internal savings on non-predatory, flexible terms.',
      },
      {
        heading: 'Strictly Prohibited Goods & Conduct',
        detail:
          'Providers are strictly barred from listing pharmakeia-based pharmaceuticals, GMOs, chemically treated produce, or goods tied to unrighteous mammon covenants, and from engaging in gossip, slander, or secular litigation against community members.',
      },
      {
        heading: 'Fair Pricing & House Bulk Cooperatives',
        detail:
          'Providers publish transparent unit pricing alongside cooperative House Bulk tiers for 5–15 family Local House orders. Baseline parameter pending Leadership sign-off: 10%–25% cooperative bulk tier discount and anti-gouging margin caps on essential staples.',
        isTbd: true,
      },
    ],
  },
  {
    id: 'provider-1-5',
    areaNumber: 5,
    sectionCode: '1.5',
    title: 'Stewardship, Firstfruits & Storehouse Allocations',
    coreMandate: 'Joseph Storehouse ("storm houses"), Shmita allocations, Acts 2–4 mutual care',
    scriptureRef: 'Genesis 41:48–49 • Acts 2:44–45',
    lead:
      'Portal commerce directly sustains the physical and spiritual safety net of the Goshen community so that no household lacks.',
    bullets: [
      {
        heading: 'Joseph Storehouse & Shmita Allocations',
        detail:
          'A designated percentage of participating portal transactions routes into community Joseph Storehouses ("storm houses") to fund emergency grain/staple reserves, Shmita debt release, and dignified household welfare.',
      },
      {
        heading: 'Acts 2–4 Mutual Care & Voluntary Firstfruits',
        detail:
          'Ecosystem commerce surpluses strengthen community emergency care networks, distinct from local church tithes. Baseline parameter pending Leadership sign-off: 2.5%–5% standard storehouse allocation plus voluntary Provider firstfruits pledges (5%–10%+).',
        isTbd: true,
      },
    ],
  },
];

export const VISITOR_MEMBER_MATRIX: VisitorBoundaryRow[] = [
  {
    capability: 'Browse public consecrated catalog & verify Ed25519 QR certificates offline',
    publicVisitor: 'Allowed (Zero tracking)',
    houseVouchedMember: 'Allowed (Full access)',
  },
  {
    capability: 'Purchase verified goods & services / Diaspora "Bless Back Home" orders',
    publicVisitor: 'Allowed under Covenant Terms',
    houseVouchedMember: 'Allowed + House Bulk Co-op Pools',
  },
  {
    capability: 'Request merchant referrals via Goshen Market Office ticket',
    publicVisitor: 'Allowed (Routed via Office Stewards)',
    houseVouchedMember: 'Allowed + Direct Peer Replies',
  },
  {
    capability: 'Reply directly on Community Requests, post Talent/Enterprise Pitches',
    publicVisitor: 'Restricted (Requires House Vouching)',
    houseVouchedMember: 'Allowed (Accountable to Local House)',
  },
  {
    capability: 'Join Zero-Usury Table Banking (Chamas), Investment Circles & List as Provider',
    publicVisitor: 'Restricted (1 Peter 2:9 Covenant Gate)',
    houseVouchedMember: 'Allowed (With Heaven’s Paperwork)',
  },
];

export const TERMS_AND_CONDITIONS_CLAUSES: GovernanceClause[] = [
  {
    id: 'terms-2-1',
    areaNumber: 6,
    sectionCode: '2.1',
    title: 'Platform Role & Non-Custodial Settlement (Pillar 7)',
    coreMandate: 'Insulated P2P settlement, commodity barter, savings groups, Genesis 47 guardrail',
    scriptureRef: 'Genesis 47:13–26',
    lead:
      'The platform operates strictly as an insulated Kingdom exchange and relational coordination engine—never as a commercial bank, custodial depository, or speculative financial intermediary.',
    bullets: [
      {
        heading: 'Insulated P2P & Direct Commodity Barter',
        detail:
          'All trades settle via peer-to-peer autonomous transfers, covenant trust clearing, local mutual credit, or direct commodity barter (such as exchanging non-GMO heirloom grain for off-grid solar equipment or skilled services).',
      },
      {
        heading: 'Member-Governed Savings Groups & Genesis 47 Guardrail',
        detail:
          'In table banking (chamas) and covenant investment circles, funds remain owned and governed directly by participating members—never held on the platform’s balance sheet. In alignment with Genesis 47:13–26, concentrating community provision under a single centralized gatekeeper is prohibited.',
      },
      {
        heading: 'Non-Custodial Statutory Disclaimer',
        detail:
          'Jurisdiction-specific legal notice confirming non-custodial software coordination status under Kenyan (CBK / Co-operative Societies frameworks) and applicable international regulations (final wording tracked in Leadership Register 2.1).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'terms-2-2',
    areaNumber: 7,
    sectionCode: '2.2',
    title: 'Fulfillment, Sovereign Couriers (Pillar 6) & Refunds',
    coreMandate: 'Pillar 6 Sovereign Logistics routing, Diaspora delivery, inspection & restitution',
    scriptureRef: 'Luke 16:10',
    lead:
      'Order fulfillment leverages Pillar 6 (Strategic Mobility & Transport), connecting buyers and Providers to independent Christian logistics networks and regional Local House pickup hubs.',
    bullets: [
      {
        heading: 'Sovereign Courier Dispatch & House Hubs',
        detail:
          'Providers dispatch verified goods through approved Sovereign Logistics corridors or designated Local House distribution hubs with tamper-evident batch QR seals.',
      },
      {
        heading: 'Diaspora ("Bless Back Home"), Returns & Restitution',
        detail:
          'Baseline SLA pending Leadership sign-off: 48-hour dispatch window; verified House-Head delivery confirmation for Diaspora gifts; 24-hour inspection window for fresh produce (7 days for durable goods); and full replacement, monetary refund, or agreed barter restitution within 5 business days for damaged or non-conforming items.',
        isTbd: true,
      },
    ],
  },
  {
    id: 'terms-2-3',
    areaNumber: 8,
    sectionCode: '2.3',
    title: 'Visitor vs. Registered Member Boundaries',
    coreMandate: '1 Peter 2:9 covenant gating, Local House accountability, tiered visitor access',
    scriptureRef: '1 Peter 2:9 • Galatians 6:10',
    lead:
      'Access to the ecosystem is tiered to protect relational trust, safety, and covenant integrity while welcoming public clients and referrals with honor.',
    bullets: [
      {
        heading: 'Covenant Access & Local House Accountability',
        detail:
          'Full participation in community threads, Secretariat channels, Kinship Capital pools, and Provider storefronts requires 1 Peter 2:9 Covenant Community verification and active membership in an accountable 5–15 person Local House.',
      },
      {
        heading: 'Public Visitor & Office Referral Pathway',
        detail:
          'Unauthenticated public visitors may browse verified offerings, verify QR badges offline, purchase goods/services, and request vetted referrals through the Goshen Market Office without exposing internal member directories (see Permission Matrix below; final sign-off in Register 2.3).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'terms-2-4',
    areaNumber: 9,
    sectionCode: '2.4',
    title: 'Dispute Resolution (Matthew 18) & Safeguarding Bypass',
    coreMandate: '3-stage restorative Matthew 18 conciliation + non-passive Safeguarding escalation',
    scriptureRef: 'Matthew 18:15–17',
    lead:
      '"Healthy community is not passive in the face of harm." — Care Community Guidelines. Interpersonal and commercial disagreements are resolved through restorative biblical conciliation rather than gossip, slander, or secular litigation, paired with an immediate Safeguarding override.',
    bullets: [
      {
        heading: 'Stage 1 — Private One-on-One Resolution (Matthew 18:15)',
        detail:
          'The aggrieved party approaches the other party calmly, honestly, and privately without prior gossip, seeking understanding, truth, and prompt commercial or relational reconciliation.',
      },
      {
        heading: 'Stage 2 — Impartial Mature Witness (Matthew 18:16)',
        detail:
          'If unresolved in Stage 1, the parties invite one or two neutral, spiritually mature witnesses who were not personally aggrieved or slandered in the matter to establish facts and mediate peace.',
      },
      {
        heading: 'Stage 3 — House & Covenant Leadership Review (Matthew 18:17)',
        detail:
          'If still unresolved, House Heads and covenant elders review the evidence and issue binding restorative determinations or commercial restitutions.',
      },
      {
        heading: 'Immediate Safeguarding Bypass (Zero Tolerance for Abuse or Fraud)',
        detail:
          'Conciliation is immediately bypassed whenever a case involves criminal fraud, imminent danger, coercive control, manipulation, or emotional, spiritual, physical, or financial abuse. Leadership enforces immediate protective boundaries, isolates confidential evidence gathering, and escalates to civil law enforcement or child/vulnerable-adult protection authorities per statutory mandates (Register 2.4).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'terms-2-5',
    areaNumber: 10,
    sectionCode: '2.5',
    title: 'Suspension, Probation & Covenant Breach',
    coreMandate: 'Slander/abuse/quality triggers, mandatory House probation disclosure, safety exclusion',
    scriptureRef: 'Titus 3:10 • Galatians 6:1',
    lead:
      'Preserving a redeemed, high-trust community requires clear restorative accountability when members, Providers, or Houses violate covenant standards.',
    bullets: [
      {
        heading: 'Grounds for Covenant Breach',
        detail:
          'Judgmentalism, slander, gossip, sowing division, repeated harmful behavior, manipulation, abuse, counterfeiting or violating Dual Quality standards, or refusing restorative restitution constitutes a covenant breach.',
      },
      {
        heading: 'Probation & Mandatory House Disclosure',
        detail:
          'Any member placed on probation, a behavior contract, or limited privileges must disclose that status to House Leaders first and then to their Local House members to prevent miscommunication or vulnerability.',
      },
      {
        heading: 'Suspension, Removal & Appeal Protocol',
        detail:
          'While restoration remains the primary goal, platform access, QR signing keys, or House charters may be suspended or permanently revoked for community safety. Baseline appeal protocol (14-day review before uninvolved Covenant Elders) is tracked in Leadership Register 2.5.',
        isTbd: true,
      },
    ],
  },
];

export const PWA_ARCHITECTURE_LAYERS: ArchitectureLayerRow[] = [
  {
    layer: 'Layer 1: Service Worker',
    implementation: 'Caches application shell and static assets for instant offline loading during blackouts.',
    ownershipAndConflictRule: 'Owns runtime availability; stores zero private personal or kinship records.',
  },
  {
    layer: 'Layer 2: Local Database',
    implementation: '3-Zone IndexedDB / OPFS-backed SQLite (WASM) directly on the User’s device.',
    ownershipAndConflictRule: 'Holds primary User-owned vault, private prayers, kinship records, and offline receipts.',
  },
  {
    layer: 'Layer 3: Sync Engine',
    implementation: 'Reconciles local replicas with authorized peers when connectivity returns.',
    ownershipAndConflictRule:
      'Structural fields use field-level Last-Write-Wins; collaborative notes use CRDTs; ACID inventory/booking conflicts trigger validation and user-resolvable prompts.',
  },
];

export const THREE_ZONE_CLASSIFICATION_MATRIX: DataZoneMatrixRow[] = [
  {
    zone: 'Zone 1: Device-Only Private Vault',
    storageBoundary: ' strictly local IndexedDB / OPFS on User device (Never uploaded)',
    recordsIncluded:
      'Personal Courts of Heaven prayers & decrees, Ed25519 private signing keys, active Welfare Voucher codes, draft Covenant Basket, theme/language preferences.',
    syncAndExposureRule: 'Zero network transmission; portable solely via User-initiated encrypted/JSON Vault Backup.',
  },
  {
    zone: 'Zone 2: House & Chapter Covenant Tier',
    storageBoundary: 'Access-controlled Local House & Steward scope',
    recordsIncluded:
      'House membership vouching co-signatures, active P2P/House Bulk delivery orders, registered member community replies, Table Banking (Chama) ledgers, isolated Conciliation/Safeguarding files.',
    syncAndExposureRule:
      'Shared only with authorized trade counterparties, Local House heads, or isolated Safeguarding stewards under strict RBAC.',
  },
  {
    zone: 'Zone 3: Public & Federated Directory',
    storageBoundary: 'Cross-chapter federated catalog & /.well-known/jwks.json',
    recordsIncluded:
      'Published Provider storefronts, 8-Pillar Dual Quality badges, public Ed25519 verification keys, compact QR batch certificates, and hash-only SHA-256 WORM audit anchors.',
    syncAndExposureRule: 'Publicly verifiable offline and across federated regional chapters; contains zero raw sensitive PII.',
  },
];

export const PRIVACY_POLICY_CLAUSES: GovernanceClause[] = [
  {
    id: 'privacy-3-1',
    areaNumber: 11,
    sectionCode: '3.1',
    title: '3-Zone Data Architecture & Local-First Ownership',
    coreMandate: 'Local-first PWA (Service Worker, IndexedDB/OPFS SQLite, Sync Engine) & 3-Zone Matrix',
    scriptureRef: 'Exodus 31:1–5',
    lead:
      'Engineered as a three-layer local-first Progressive Web App (PWA), the User’s own device—never a centralized surveillance server—holds the primary, authoritative copy of personal and household data.',
    bullets: [
      {
        heading: 'Device-Primary Sovereignty',
        detail:
          'All application state operates offline-first through the 3-Layer PWA stack below, ensuring uninterrupted commerce and QR verification even during grid or internet blackouts.',
      },
      {
        heading: 'Formal 3-Zone Data Classification Matrix',
        detail:
          'Data is strictly partitioned across Zone 1 (Device-Only Vault), Zone 2 (House & Chapter Covenant Tier), and Zone 3 (Public & Federated Directory) as detailed in the matrix below (tracked for final Leadership sign-off in Register 3.1).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'privacy-3-2',
    areaNumber: 12,
    sectionCode: '3.2',
    title: 'Zero-Surveillance Mandate ("Soul Protection")',
    coreMandate: 'Pillar 8 Soul Protection, zero ad-tracking, ZKP-native unlinkable credentials',
    scriptureRef: 'Proverbs 4:23 • Psalm 121:7',
    lead:
      'Grounded in Pillar 8 (Technological Stewardship) and the Bezalel anointing, Goshen enforces an absolute prohibition against behavioral surveillance, attention harvesting, and data monetization.',
    bullets: [
      {
        heading: 'Zero Tracking, Zero Dark Patterns & Zero Data Brokerage',
        detail:
          'The platform deploys zero third-party ad trackers, zero behavioral profiling pixels, and zero manipulative dark patterns, and will never sell, rent, or monetize community data.',
      },
      {
        heading: 'Unlinkable Zero-Knowledge Proof (ZKP) Verification',
        detail:
          'Membership standing, House affiliation, age, and eligibility claims are designed for ZKP-native credentials using Poseidon hashes and Baby JubJub signatures inside modular two-circuit Groth16 proofs (Circuit 1 for credential validity; Circuit 2 for claim predicates linked by a fresh random session nonce) so presentations remain untraceable across sessions.',
      },
    ],
  },
  {
    id: 'privacy-3-3',
    areaNumber: 13,
    sectionCode: '3.3',
    title: 'Federated Sync & Cryptographic Audit (WORM Chain)',
    coreMandate: 'SHA-256 hash chains, WORM storage, signed key rollovers, erasable personal payloads',
    scriptureRef: 'Daniel 6:8 (Immutable Seal, Protected Person)',
    lead:
      'To guarantee tamper-evident accountability across certifications, referrals, and storehouse allocations without sacrificing personal privacy, immutable proofs are strictly decoupled from erasable personal payloads.',
    bullets: [
      {
        heading: 'Tamper-Evident SHA-256 WORM Audit Stack',
        detail:
          'Critical governance and certificate events are anchored to an append-only SHA-256 hash chain backed by Merkle commitments, Ed25519 batch signatures, WORM storage, signed key-rollover events, and RFC 3161 timestamps.',
      },
      {
        heading: 'Zero Raw PII on Immutable Logs',
        detail:
          'The WORM chain commits exclusively to cryptographic SHA-256 hashes and event references—never raw personal data. Sensitive QR attributes use salted one-way hashes or encryption, while cross-chapter sync transmits only minimal Zone 3 catalog/trust envelopes (Register 3.3).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'privacy-3-4',
    areaNumber: 14,
    sectionCode: '3.4',
    title: 'Sensitive Records Confidentiality & Dignified Welfare',
    coreMandate: 'Covenant confidentiality, isolated Safeguarding files, stigma-free Joseph Storehouse care',
    scriptureRef: 'Proverbs 11:13 • Matthew 6:3–4',
    lead:
      'Personal pastoral sharing, dispute mediation, and household welfare assistance are shielded by strict technical isolation and covenant confidentiality.',
    bullets: [
      {
        heading: 'House Covenant Confidentiality',
        detail:
          'Personal matters shared within Local Houses are held in sacred trust and may never be broadcast or disclosed outside the House without explicit consent, subject only to mandatory Safeguarding protection.',
      },
      {
        heading: 'Isolated Conciliation & Safeguarding Records',
        detail:
          'Matthew 18 dispute notes and Safeguarding investigations are partitioned from general community views; leadership conducts sensitive inquiries separately and confidentially.',
      },
      {
        heading: 'Zero-Stigma Dignified Welfare (Joseph Storehouse)',
        detail:
          'Storehouse Care subsidy vouchers (50% / 100% coverage) apply privately at basket checkout and remain locked inside the PIN-protected Steward Admin Vault so recipient families experience zero public exposure (RBAC retention schedule tracked in Register 3.4).',
        isTbd: true,
      },
    ],
  },
  {
    id: 'privacy-3-5',
    areaNumber: 15,
    sectionCode: '3.5',
    title: 'User Data Rights (Portability, Key Rotation & Erasure)',
    coreMandate: '1-click Local Vault export, Ed25519 key rotation/revocation, payload erasure right',
    scriptureRef: '2 Corinthians 3:17',
    lead:
      'Because data resides local-first on the User’s device and is separated from hash-only audit anchors, Users retain direct technical sovereignty over their digital identity.',
    bullets: [
      {
        heading: 'Self-Service Local Vault Portability & Backup',
        detail:
          'Users can export and back up their complete local IndexedDB replica at any time via the 1-click "Backup Vault" JSON export in the portal header or below.',
      },
      {
        heading: 'Cryptographic Key Rotation & Instant Revocation',
        detail:
          'Users and Certifiers rotate keys across distinct Ed25519 key pairs via signed key-rollover events; compromised keys are immediately invalidated via /.well-known/jwks.json.',
      },
      {
        heading: 'Right to Leave & Personal Payload Erasure',
        detail:
          'Upon leaving the ecosystem, a User’s raw personal payload records are purged from erasable storage (proposed 72-hour SLA in Register 3.5) and cleared locally on device. Because the WORM chain holds only SHA-256 hashes, audit integrity survives while personal data reconstruction becomes mathematically impossible.',
        isTbd: true,
      },
    ],
  },
];

export const LEADERSHIP_TBD_REGISTER: LeadershipTbdItem[] = [
  {
    id: 'TBD-1.1',
    documentLabel: 'Doc 1: Provider Rules',
    docId: 'provider-rules',
    sectionCode: '1.1',
    openParameter:
      'Number of House co-signers, minimum membership tenure, and onboarding waiting period for Provider vouching.',
    proposedBaseline:
      '1 Local House Head + 2 mature House members co-signing; 90-day active House fellowship tenure; 14-day prayer & peer-verification window.',
  },
  {
    id: 'TBD-1.2',
    documentLabel: 'Doc 1: Provider Rules',
    docId: 'provider-rules',
    sectionCode: '1.2',
    openParameter:
      'Specific Kenyan/national statutory laws, weights/measures citations, licenses, and warranty durations per Pillar.',
    proposedBaseline:
      'KEBS / Food, Drugs & Chemical Substances Act (Cap 254), Weights & Measures Act (Cap 513), NCA/EPRA off-grid installation compliance, and 12-month minimum durable equipment warranty.',
  },
  {
    id: 'TBD-1.3',
    documentLabel: 'Doc 1: Provider Rules',
    docId: 'provider-rules',
    sectionCode: '1.3',
    openParameter:
      'Composition of the peer Standards Council, physical/virtual audit checklist, and mandatory QR renewal interval.',
    proposedBaseline:
      '3-steward Peer Standards Panel (1 domain specialist + 1 uninvolved House Head + 1 Certifier); 6-month renewal for harvest/wellness batches, 12-month renewal for durables & services.',
  },
  {
    id: 'TBD-1.4',
    documentLabel: 'Doc 1: Provider Rules',
    docId: 'provider-rules',
    sectionCode: '1.4',
    openParameter:
      'Fair-pricing guidelines, anti-gouging thresholds, and standardized House Bulk cooperative discount tiers.',
    proposedBaseline:
      'Transparent cost-plus margin ethics (anti-gouging cap on staple foods) and standardized 10%–25% cooperative discount for 5–15 family House Bulk orders.',
  },
  {
    id: 'TBD-1.5',
    documentLabel: 'Doc 1: Provider Rules',
    docId: 'provider-rules',
    sectionCode: '1.5',
    openParameter:
      'Exact Joseph Storehouse / Shmita transaction allocation percentage and voluntary firstfruits tiers.',
    proposedBaseline:
      '2.5%–5% automatic storehouse & ministry sustenance allocation on settled trades, plus optional 5%–10%+ Provider Firstfruits covenant pledge.',
  },
  {
    id: 'TBD-2.1',
    documentLabel: 'Doc 2: Terms & Conditions',
    docId: 'terms',
    sectionCode: '2.1',
    openParameter:
      'Jurisdiction-specific legal disclaimers confirming non-custodial status under Kenyan and international financial law.',
    proposedBaseline:
      'Explicit non-custodial software directory disclaimer confirming zero deposit-taking under CBK Banking Act / National Payment System Act; member-owned Chama governance.',
  },
  {
    id: 'TBD-2.2',
    documentLabel: 'Doc 2: Terms & Conditions',
    docId: 'terms',
    sectionCode: '2.2',
    openParameter:
      'Fulfillment SLAs, diaspora ("Bless Back Home") delivery terms, inspection windows, and restitution formulas.',
    proposedBaseline:
      '48-hour dispatch SLA; House-Head QR receipt confirmation for Diaspora deliveries; 24h perishable / 7-day durable inspection window; full refund, replacement, or barter restitution within 5 business days.',
  },
  {
    id: 'TBD-2.3',
    documentLabel: 'Doc 2: Terms & Conditions',
    docId: 'terms',
    sectionCode: '2.3',
    openParameter:
      'Formal permission matrix separating unauthenticated public visitors from House-vouched registered members.',
    proposedBaseline:
      'Public visitors can shop, verify QR badges, and submit Goshen Market Office referral tickets; direct peer replies, talent pitches, Chamas, and selling require Local House vouching.',
  },
  {
    id: 'TBD-2.4',
    documentLabel: 'Doc 2: Terms & Conditions',
    docId: 'terms',
    sectionCode: '2.4',
    openParameter:
      'Statutory triggers for mandatory civil authority reporting in Safeguarding Bypass cases and commercial restitution rules.',
    proposedBaseline:
      'Mandatory immediate escalation to civil law enforcement / child & vulnerable-adult protection under Kenyan Children Act & Penal Code for physical/sexual harm, criminal fraud, or imminent danger.',
  },
  {
    id: 'TBD-2.5',
    documentLabel: 'Doc 2: Terms & Conditions',
    docId: 'terms',
    sectionCode: '2.5',
    openParameter:
      'Formal appeal/reinstatement procedures and protocol for suspending or dissolving an entire Local House.',
    proposedBaseline:
      '14-day written appeal to an independent 3-Elder Covenant Council; restorative milestone review; House charter suspension requires unanimous Regional Presbytery sign-off.',
  },
  {
    id: 'TBD-3.1',
    documentLabel: 'Doc 3: Privacy Policy',
    docId: 'privacy',
    sectionCode: '3.1',
    openParameter:
      'Formal field-by-field 3-Zone Data Classification Matrix (Zone 1 Device / Zone 2 House / Zone 3 Federated).',
    proposedBaseline:
      'Published in Table 3.1b: Zone 1 holds prayers, private keys & welfare codes locally; Zone 2 holds House orders & Chama ledgers; Zone 3 holds public listings, JWKS keys & SHA-256 WORM hashes.',
  },
  {
    id: 'TBD-3.3',
    documentLabel: 'Doc 3: Privacy Policy',
    docId: 'privacy',
    sectionCode: '3.3',
    openParameter:
      'Minimal metadata schema permitted in cross-chapter federated sync payloads.',
    proposedBaseline:
      'Strictly listingId, pillarId, chapterRegion, publicMerchantTitle, cborQrToken, jwksKeyId, and sha256EventHash (zero residential addresses, phone numbers, or welfare data).',
  },
  {
    id: 'TBD-3.4',
    documentLabel: 'Doc 3: Privacy Policy',
    docId: 'privacy',
    sectionCode: '3.4',
    openParameter:
      'Technical RBAC matrix and retention periods for Matthew 18, Safeguarding, and Storehouse subsidy records.',
    proposedBaseline:
      'PIN + Steward-key gated isolation; resolved Matt 18 notes purged after 24 months; Storehouse voucher usage anonymized after annual audit; Safeguarding files retained per statutory duty.',
  },
  {
    id: 'TBD-3.5',
    documentLabel: 'Doc 3: Privacy Policy',
    docId: 'privacy',
    sectionCode: '3.5',
    openParameter:
      'Self-service UI workflows for local vault export/backup and account-closure erasure SLAs.',
    proposedBaseline:
      'Live 1-click JSON Vault Export in top header & Privacy tab + immediate local IndexedDB wipe + 72-hour federated erasable-payload purge SLA.',
  },
];

export function buildGovernanceMarkdownExport(): string {
  const lines: string[] = [
    '# Goshen Ecosystem Platform Governance Suite',
    `_Generated: ${new Date().toISOString().slice(0, 10)}_`,
    '',
    '## Document 1: Provider Rules & Quality Standards Charter',
  ];

  for (const c of PROVIDER_RULES_CLAUSES) {
    lines.push(``, `### ${c.sectionCode} ${c.title}`, `_${c.coreMandate}_`, '', c.lead, '');
    for (const b of c.bullets) {
      lines.push(`- **${b.heading}:** ${b.detail}`);
    }
  }

  lines.push('', '## Document 2: Platform Terms & Conditions');
  for (const c of TERMS_AND_CONDITIONS_CLAUSES) {
    lines.push(``, `### ${c.sectionCode} ${c.title}`, `_${c.coreMandate}_`, '', c.lead, '');
    for (const b of c.bullets) {
      lines.push(`- **${b.heading}:** ${b.detail}`);
    }
  }

  lines.push('', '## Document 3: Privacy & Soul-Protection Policy');
  for (const c of PRIVACY_POLICY_CLAUSES) {
    lines.push(``, `### ${c.sectionCode} ${c.title}`, `_${c.coreMandate}_`, '', c.lead, '');
    for (const b of c.bullets) {
      lines.push(`- **${b.heading}:** ${b.detail}`);
    }
  }

  lines.push('', '## Section 4: Leadership Finalization Register ([TBD] Parameters)');
  for (const item of LEADERSHIP_TBD_REGISTER) {
    lines.push(
      `- **${item.id} (${item.documentLabel} §${item.sectionCode}):** ${item.openParameter}`,
      `  - _Proposed Baseline:_ ${item.proposedBaseline}`,
    );
  }

  return lines.join('\n');
}
