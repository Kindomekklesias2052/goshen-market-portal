export type PillarId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type MountainId =
  | 'Family'
  | 'Religion'
  | 'Education'
  | 'Media'
  | 'Arts & Entertainment'
  | 'Business & Finance'
  | 'Government & Law';

export type BadgeCode =
  | 'HOUSE_VOUCHED'
  | 'OFF_GRID_VERIFIED'
  | 'PHARMAKEIA_FREE'
  | 'CERTIFIED_ORGANIC_NONGMO'
  | 'BEZALEL_TECH_EDU'
  | 'SOVEREIGN_COURIER'
  | 'STOREHOUSE_STEWARD';

export interface PillarDefinition {
  id: PillarId;
  name: string;
  scripture: string;
  role: 'Platform Backbone' | 'Marketplace Docket' | 'Checkout & Logistics Engine';
  mandate: string;
  badgeCode: BadgeCode;
  badgeLabel: string;
  complianceCriteria: string[];
  verificationMethod: string;
}

export const MOUNTAINS: MountainId[] = [
  'Business & Finance',
  'Family',
  'Education',
  'Religion',
  'Media',
  'Arts & Entertainment',
  'Government & Law',
];

export const EIGHT_PILLARS: PillarDefinition[] = [
  {
    id: 1,
    name: 'The Covenant Community',
    scripture: '1 Peter 2:9',
    role: 'Platform Backbone',
    mandate:
      'A peer-focused ecosystem of matured believers operating as a royal priesthood and holy nation modeled on the kibbutz and Acts 2–4.',
    badgeCode: 'HOUSE_VOUCHED',
    badgeLabel: '[House Vouched]',
    complianceCriteria: [
      'Kingdom Identity Verification via Local House referral voucher',
      'Signed Matthew 18 & Ephesians 4 Conciliation Covenant',
      'Active participation in a 5–15 person relational House',
    ],
    verificationMethod: 'Local House Head cryptographic vouching + referral hash chain.',
  },
  {
    id: 2,
    name: 'Integrated Housing Systems',
    scripture: 'Psalm 91:1',
    role: 'Marketplace Docket',
    mandate:
      'Dual-layered, off-grid physical architecture pairing eco-friendly sustainable building with 24/7 spiritual altars and resource independence.',
    badgeCode: 'OFF_GRID_VERIFIED',
    badgeLabel: '[Off-Grid Verified]',
    complianceCriteria: [
      'Sustainable, non-toxic eco-materials',
      'Off-grid water and autonomous power independence',
      '24/7 family altar & sanctuary readiness',
    ],
    verificationMethod: 'Technical site checklist + regional House Head sign-off.',
  },
  {
    id: 3,
    name: 'Divine Wellness & Healthcare',
    scripture: 'Exodus 15:26',
    role: 'Marketplace Docket',
    mandate:
      'Preventative and restorative wellness decoupled from profit-driven pharmakeia and mammon monopolies, integrating natural remedies and spiritual diagnostics.',
    badgeCode: 'PHARMAKEIA_FREE',
    badgeLabel: '[Pharmakeia-Free Wellness]',
    complianceCriteria: [
      'Decoupled from profit-driven pharmaceutical exploitation',
      'Zero involvement with soul-trading or occult entities',
      'Natural restorative care & biblical spiritual diagnostics',
    ],
    verificationMethod: 'Practitioner covenant audit + Christian Wellness Council credential.',
  },
  {
    id: 4,
    name: 'Harmonized Agriculture & Food Security',
    scripture: 'Amos 9:13',
    role: 'Marketplace Docket',
    mandate:
      '100% food independence through organic, non-GMO seed banks, cultivation free from synthetic chemicals, and spiritual consecration of seeds and crops.',
    badgeCode: 'CERTIFIED_ORGANIC_NONGMO',
    badgeLabel: '[Certified Organic / Non-GMO]',
    complianceCriteria: [
      'Verified non-GMO organic seed banks',
      '100% free from synthetic pesticides, herbicides, and chemical insecticides',
      'Documented spiritual consecration of seeds, soil, and harvest',
    ],
    verificationMethod: 'Signed Ed25519 QR batch certificate + peer farm inspection & revocation registry.',
  },
  {
    id: 5,
    name: 'Holistic Human Development / Education',
    scripture: 'Ephesians 4:13',
    role: 'Marketplace Docket',
    mandate:
      'Dynamic discipleship nurturing spirit, soul, and body while equipping believers to govern their assigned Mountain of Influence.',
    badgeCode: 'BEZALEL_TECH_EDU',
    badgeLabel: '[Bezalel Tech & Edu]',
    complianceCriteria: [
      'Christ-centered curricula, mentorship, or vocational apprenticeships',
      'Explicit 7-Mountain jurisdictional alignment',
      'Zero ideological subversion or behavioral manipulation',
    ],
    verificationMethod: 'Peer educator review + open privacy & curriculum attestation.',
  },
  {
    id: 6,
    name: 'Strategic Mobility & Transport',
    scripture: 'Isaiah 60:8',
    role: 'Checkout & Logistics Engine',
    mandate:
      'A sovereign, dedicated logistical network designed for prophetic speed, safe movement, and resource distribution without relying on compromised infrastructure.',
    badgeCode: 'SOVEREIGN_COURIER',
    badgeLabel: '[Sovereign Courier]',
    complianceCriteria: [
      'Vetted Christian courier or regional hub steward',
      'Support for Local House group-delivery and farmstead routes',
      'Chain-of-custody QR handoff verification',
    ],
    verificationMethod: 'Local House vouching + courier covenant & route verification.',
  },
  {
    id: 7,
    name: 'Economic Sovereignty',
    scripture: 'Deuteronomy 8:18',
    role: 'Checkout & Logistics Engine',
    mandate:
      'A self-sustaining, debt-free spiritual economy operating independently from debt leverage, supporting P2P settlement, barter, and Joseph Storehouses.',
    badgeCode: 'STOREHOUSE_STEWARD',
    badgeLabel: '[Debt-Free / Storehouse Steward]',
    complianceCriteria: [
      'Operates free from bribery, exploitation, and debt leverage',
      'Supports P2P autonomous settlement or direct commodity barter',
      'Commits voluntary Joseph Storehouse & Shmita allocation',
    ],
    verificationMethod: 'Non-custodial stewardship attestation + transparent Storehouse ledger.',
  },
  {
    id: 8,
    name: 'Technological Stewardship',
    scripture: 'Exodus 31:1–5',
    role: 'Platform Backbone',
    mandate:
      'Software and digital systems crafted under the Bezalel anointing strictly for human flourishing—never to track, manipulate, or enslave human souls.',
    badgeCode: 'BEZALEL_TECH_EDU',
    badgeLabel: '[Bezalel Tech & Edu]',
    complianceCriteria: [
      'Zero behavioral ad-tracking or third-party telemetry',
      'Local-first user data ownership & off-grid resilience',
      'Cryptographically auditable privacy & zero-knowledge readiness',
    ],
    verificationMethod: 'Open privacy audit + CSP verification & ZKP compliance attestation.',
  },
];

export const SPIRITUAL_LEGISLATION_STEPS = [
  {
    step: 1,
    title: 'Enter the Court & Establish Co-Partnership',
    scripture: 'Hebrews 12:23',
    summary:
      'Acknowledge God as Righteous Judge and Yeshua Hamashiach as Eternal Advocate. Present your enterprise not as private self-enrichment, but as a co-partnership altar dedicated to serving humanity in your assigned Mountain of Influence.',
  },
  {
    step: 2,
    title: 'Confront the Three Matrices of Bondage',
    scripture: 'Colossians 2:14',
    summary:
      'Judicially repent for and annul: (1) Generational Iniquities & bloodline cycles of stagnation, (2) Soul Fractures & fear, and (3) Environmental/Mammon Altars, soul trades, or unrighteous business covenants.',
  },
  {
    step: 3,
    title: 'Consecrate Seeds, Inputs & Operations',
    scripture: 'Amos 9:13',
    summary:
      'Pray over physical seeds, raw materials, digital tools, and facilities, realigning workflows and supply chains in Christ Jesus for purity, excellence, and continuous harvest.',
  },
  {
    step: 4,
    title: 'Release Co-Inheritance & Abundance Decrees',
    scripture: '2 Corinthians 9:7–8',
    summary:
      'Enact the Financial Legal Cleansing & Co-Heirship Decree—uprooting lack and closed doors, shifting assets into Covenant Jurisdiction, and committing a voluntary Covenant Seed to Joseph Storehouses.',
  },
];

export function buildModelPrayer(businessName: string): string {
  const safeName = businessName.trim() || '[Business Name]';
  return `Righteous Judge and Father of Lights, I enter the Courts of Heaven through the Blood and Advocacy of Yeshua Hamashiach. I present ${safeName} before Your throne. I repent for any generational iniquity, mammon covenant, soul trade, or unrighteous altar connected to my bloodline, land, or industry, and I ask for a full legal cleansing and annulment by the Cross. Today I shift this enterprise out of fallen worldly systems into Covenant Jurisdiction. I consecrate our seeds, raw inputs, digital tools, and labor to You. I declare that Christ Jesus is Senior Co-Partner, Co-Owner, and King over this business—that it shall operate as a pulpit of genuine service to humanity, free from pharmakeia, deceit, and debt. I decree open doors, divine wisdom (Bezalel anointing), faithful helpers, and Joseph Storehouse abundance for the glory of Your Name. Amen.`;
}

export function getPillarById(id: PillarId): PillarDefinition {
  return EIGHT_PILLARS.find((p) => p.id === id) ?? EIGHT_PILLARS[0];
}
