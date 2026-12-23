import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  ClipboardEdit,
  FileCheck2,
  ImagePlus,
  MessageCircle,
  Send,
  Sparkles,
  Store,
  Upload,
  X,
} from 'lucide-react';
import {
  EIGHT_PILLARS,
  buildModelPrayer,
  type MountainId,
  type PillarId,
} from '../domain/pillars';
import { getExpectedCheckpointKeysMap, getMinStudySecondsMap } from '../domain/academyI18n';
import { verifyCryptographicShopEligibility } from '../crypto/academyCrypto';
import {
  SHOP_DOC_CATEGORY_LABELS,
  buildDocumentFromCameraDataUrl,
  compressImageFileToDataUrl,
  processDocumentFile,
  saveShopMedia,
  type SellerApplicationDraft,
  type ShopDocCategory,
  type VerifiedShopDocument,
} from '../domain/shopMedia';
import type {
  BoardPostKind,
  FellowshipGroup,
  FellowshipGroupKind,
  ListingCategory,
  LocalHouse,
  MarketplaceListing,
  PitchKind,
  TalentPitchPost,
} from '../storage/localDb';
import { buildBusinessDirectory } from './BusinessDirectoryStrip';
import { CameraCaptureModal } from './MediaCaptureModal';

export type NavTarget =
  | 'marketplace'
  | 'requests'
  | 'talents'
  | 'declaration'
  | 'legislation'
  | 'qr-trust'
  | 'houses'
  | 'standards'
  | 'governance'
  | 'academy'
  | 'shop-cockpit'
  | 'member-barter'
  | 'chama-ledger'
  | 'courier-hub'
  | 'harvest-events'
  | 'plans-receipts'
  | 'admin';

export interface BotAction {
  label: string;
  onClick: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: BotAction[];
}

type ActiveWizard =
  | {
      kind: 'SHOP_SETUP';
      step: 1 | 2 | 3 | 4 | 5 | 6;
      draft: SellerApplicationDraft;
    }
  | {
      kind: 'BUYING_REQUEST';
      step: 1 | 2 | 3;
      title: string;
      body: string;
    }
  | {
      kind: 'TALENT_PITCH';
      step: 1 | 2 | 3 | 4;
      pitchKind: PitchKind;
      title: string;
      personAndRole: string;
    }
  | {
      kind: 'FELLOWSHIP_GROUP';
      step: 1 | 2 | 3 | 4;
      groupKind: FellowshipGroupKind;
      name: string;
      leaderAndSchedule: string;
    };

interface GoshenConciergeBotProps {
  listings: MarketplaceListing[];
  houses: LocalHouse[];
  onNavigateTab: (tab: NavTarget) => void;
  onVisitShop: (merchantName: string) => void;
  onOpenListing: (listing: MarketplaceListing) => void;
  onOpenBasket: () => void;
  onPrefillSellerGate?: (draft: SellerApplicationDraft) => void;
  onPublishShopDirect?: (input: {
    businessName: string;
    founderName: string;
    houseVoucherCode: string;
    pillarId: PillarId;
    mountain: MountainId;
    category: ListingCategory;
    unitPriceUsd: number;
    completedSteps: number[];
    legalGuaranteeSigned: boolean;
    kingdomExcellenceSigned: boolean;
    prayerText: string;
    storehousePledgePct: number;
    publishToMarketplace: boolean;
    offeringTitle?: string;
    description?: string;
    customImageUrl?: string;
    verifiedLegalDocs?: string[];
  }) => void;
  onCreateBoardPost?: (input: {
    kind: BoardPostKind;
    title: string;
    body: string;
    authorName: string;
    pillarId: PillarId;
  }) => void;
  onContactOffice?: (input: {
    postId: string;
    postTitle: string;
    visitorName: string;
    visitorContact: string;
    note: string;
  }) => void;
  onAddTalentPitch?: (input: Omit<TalentPitchPost, 'id' | 'createdAt'>) => void;
  onAddFellowshipGroup?: (input: Omit<FellowshipGroup, 'id'>) => void;
}

const QUICK_PROMPTS = [
  'Help me set up my shop & upload photos/permits',
  'Help me fill a Buying Request or Referral',
  'Help me pitch my talent or business proposal',
  'What is available to buy?',
  'List all businesses & owners',
];

function createEmptyShopDraft(defaultHouse?: LocalHouse): SellerApplicationDraft {
  const houseCode = defaultHouse
    ? `${defaultHouse.name.split(' ')[0].toUpperCase()}-HOUSE-2026`
    : 'BETHANY-HOUSE-2026';
  return {
    businessName: '',
    founderName: '',
    offeringTitle: '',
    description: '',
    houseVoucherCode: houseCode,
    pillarId: 4,
    mountain: 'Business & Finance',
    category: 'PRODUCT',
    unitPriceUsd: 45,
    storehousePledgePct: 10,
    photos: [],
    documents: [],
  };
}

export function GoshenConciergeBot({
  listings,
  houses,
  onNavigateTab,
  onVisitShop,
  onOpenListing,
  onOpenBasket,
  onPrefillSellerGate,
  onPublishShopDirect,
  onCreateBoardPost,
  onContactOffice,
  onAddTalentPitch,
  onAddFellowshipGroup,
}: GoshenConciergeBotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [wizard, setWizard] = useState<ActiveWizard | null>(null);
  const [docCategory, setDocCategory] = useState<ShopDocCategory>('BUSINESS_LICENSE');
  const [docRefNumber, setDocRefNumber] = useState('');
  const [cameraMode, setCameraMode] = useState<'PHOTO' | 'DOCUMENT' | null>(null);
  const photoFileRef = useRef<HTMLInputElement | null>(null);
  const docFileRef = useRef<HTMLInputElement | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Peace and grace! I am the Goshen Shop Concierge (100% local & zero-tracking). I can guide you to consecrated shops, OR walk you step-by-step through setting up your shop, taking/uploading product photos, attaching licenses & permits, and filling portal forms.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, wizard]);

  function pushBotMessage(text: string, actions?: BotAction[]) {
    setMessages((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        sender: 'bot',
        text,
        actions,
      },
    ]);
  }

  function startShopWizard() {
    const draft = createEmptyShopDraft(houses[0]);
    setWizard({ kind: 'SHOP_SETUP', step: 1, draft });
    pushBotMessage(
      'Shop & Permit Onboarding Wizard (Step 1 of 5):\nWhat is the name of your Business, Farm, or Service Shop? (Type it below, e.g., "Shiloh Organic Apiary")',
    );
  }

  function startRequestWizard() {
    setWizard({ kind: 'BUYING_REQUEST', step: 1, title: '', body: '' });
    pushBotMessage(
      'Buying Request & Office Referral Wizard (Step 1 of 3):\nWhat product or skilled service are you looking for? (e.g., "50 bags of non-GMO maize" or "Off-grid solar borehole installer")',
    );
  }

  function startPitchWizard() {
    setWizard({
      kind: 'TALENT_PITCH',
      step: 1,
      pitchKind: 'BUSINESS_PROPOSAL',
      title: '',
      personAndRole: '',
    });
    pushBotMessage('Talent & Business Pitch Wizard (Step 1 of 4):\nChoose what you are pitching:', [
      {
        label: '1. Debt-Free Business Proposal',
        onClick: () => {
          setWizard({
            kind: 'TALENT_PITCH',
            step: 2,
            pitchKind: 'BUSINESS_PROPOSAL',
            title: '',
            personAndRole: '',
          });
          pushBotMessage(
            'Step 2 of 4: Type a clear headline/title for your Business Proposal:',
          );
        },
      },
      {
        label: '2. Talent, Career or Profession',
        onClick: () => {
          setWizard({
            kind: 'TALENT_PITCH',
            step: 2,
            pitchKind: 'TALENT_CAREER',
            title: '',
            personAndRole: '',
          });
          pushBotMessage(
            'Step 2 of 4: Type a headline for your Talent, Career, or Profession:',
          );
        },
      },
      {
        label: '3. 7-Mountain Partnership / Networking',
        onClick: () => {
          setWizard({
            kind: 'TALENT_PITCH',
            step: 2,
            pitchKind: 'NETWORKING',
            title: '',
            personAndRole: '',
          });
          pushBotMessage('Step 2 of 4: Type a headline for your Networking Collaboration:');
        },
      },
    ]);
  }

  function startGroupWizard() {
    setWizard({
      kind: 'FELLOWSHIP_GROUP',
      step: 1,
      groupKind: 'TABLE_BANKING',
      name: '',
      leaderAndSchedule: '',
    });
    pushBotMessage(
      'Group & Co-op Registration Wizard (Step 1 of 4):\nSelect the type of group to register:',
      [
        {
          label: 'Zero-Usury Table Banking (Chama)',
          onClick: () => {
            setWizard({
              kind: 'FELLOWSHIP_GROUP',
              step: 2,
              groupKind: 'TABLE_BANKING',
              name: '',
              leaderAndSchedule: '',
            });
            pushBotMessage('Step 2 of 4: What is the name of your Table Banking Chama?');
          },
        },
        {
          label: 'Covenant Investment Circle',
          onClick: () => {
            setWizard({
              kind: 'FELLOWSHIP_GROUP',
              step: 2,
              groupKind: 'INVESTMENT_CIRCLE',
              name: '',
              leaderAndSchedule: '',
            });
            pushBotMessage('Step 2 of 4: What is the name of your Covenant Investment Circle?');
          },
        },
        {
          label: 'Ekklesia / Welfare / Ministry Gathering',
          onClick: () => {
            setWizard({
              kind: 'FELLOWSHIP_GROUP',
              step: 2,
              groupKind: 'EKKLESIA',
              name: '',
              leaderAndSchedule: '',
            });
            pushBotMessage('Step 2 of 4: What is the name of your Ekklesia or Fellowship Group?');
          },
        },
      ],
    );
  }

  function finalizeShopWizardPrompt(draft: SellerApplicationDraft) {
    setWizard({ kind: 'SHOP_SETUP', step: 6, draft });
    pushBotMessage(
      `Ready to Launch "${draft.businessName}"!\n• Founder: ${draft.founderName} (${draft.houseVoucherCode})\n• Offering: ${draft.offeringTitle || draft.businessName} ($${draft.unitPriceUsd}, Pillar ${draft.pillarId})\n• Attached Photos: ${draft.photos.length}\n• Sealed Licenses/Permits/Certs: ${draft.documents.length}\n\nChoose how you would like to complete your application:`,
      [
        {
          label: "Review Pre-Filled in Seller Gate (Heaven's Paperwork)",
          onClick: () => {
            onPrefillSellerGate?.(draft);
            setWizard(null);
            onNavigateTab('legislation');
            setOpen(false);
          },
        },
        {
          label: 'Affirm Covenant & Publish Shop Immediately',
          onClick: () => {
            void (async () => {
              const check = await verifyCryptographicShopEligibility({
                minSecondsByModule: getMinStudySecondsMap(),
                expectedCheckpoints: getExpectedCheckpointKeysMap(),
              });
              if (!check.eligible) {
                onPrefillSellerGate?.(draft);
                setWizard(null);
                pushBotMessage(
                  `Your shop draft, ${draft.photos.length} photo(s), and ${draft.documents.length} permit(s) have been saved to Seller Gate!\n\nBecause shortcuts are disabled, please complete the automated encrypted lessons (${check.verifiedModulesCount}/9 sealed) and pass Track B Certification first to unlock live publishing:`,
                  [
                    {
                      label: 'Open Automated Lessons & Track B Certification',
                      onClick: () => {
                        onNavigateTab('academy');
                        setOpen(false);
                      },
                    },
                  ],
                );
                return;
              }
              if (draft.photos.length > 0 || draft.documents.length > 0) {
                saveShopMedia({
                  merchantName: draft.businessName,
                  photos: draft.photos,
                  documents: draft.documents,
                  updatedAtIso: new Date().toISOString(),
                });
              }
              const verifiedLegalDocs = draft.documents.map(
                (d) =>
                  `${d.title}${d.issuerOrNumber ? ` (${d.issuerOrNumber})` : ''} — SHA-256: ${d.sha256Digest.slice(0, 12)}`,
              );
              onPublishShopDirect?.({
                businessName: draft.businessName,
                founderName: draft.founderName,
                houseVoucherCode: draft.houseVoucherCode,
                pillarId: draft.pillarId,
                mountain: draft.mountain,
                category: draft.category,
                unitPriceUsd: draft.unitPriceUsd,
                completedSteps: [1, 2, 3, 4],
                legalGuaranteeSigned: true,
                kingdomExcellenceSigned: true,
                prayerText: buildModelPrayer(draft.businessName),
                storehousePledgePct: draft.storehousePledgePct,
                publishToMarketplace: true,
                offeringTitle: draft.offeringTitle,
                description: draft.description,
                customImageUrl: draft.photos[0],
                verifiedLegalDocs: verifiedLegalDocs.length > 0 ? verifiedLegalDocs : undefined,
              });
              setWizard(null);
              pushBotMessage(
                `"${draft.businessName}" is now consecrated and published on Goshen Market with ${draft.photos.length} photo(s) and ${draft.documents.length} sealed compliance document(s)!`,
                [
                  {
                    label: `Visit ${draft.businessName}`,
                    onClick: () => {
                      onVisitShop(draft.businessName);
                      setOpen(false);
                    },
                  },
                ],
              );
            })();
          },
        },
      ],
    );
  }

  async function handleWizardPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!wizard || wizard.kind !== 'SHOP_SETUP') return;
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const urls: string[] = [];
    for (const f of files.slice(0, 4)) {
      const url = await compressImageFileToDataUrl(f, 880, 0.8);
      urls.push(url);
    }
    const nextPhotos = [...wizard.draft.photos, ...urls].slice(0, 6);
    setWizard({
      ...wizard,
      draft: { ...wizard.draft, photos: nextPhotos },
    });
    e.target.value = '';
  }

  async function handleWizardDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!wizard || wizard.kind !== 'SHOP_SETUP') return;
    const file = e.target.files?.[0];
    if (!file) return;
    const doc: VerifiedShopDocument = await processDocumentFile({
      file,
      category: docCategory,
      issuerOrNumber: docRefNumber,
    });
    const nextDocs = [doc, ...wizard.draft.documents];
    setWizard({
      ...wizard,
      draft: { ...wizard.draft, documents: nextDocs },
    });
    setDocRefNumber('');
    e.target.value = '';
  }

  function handleWizardCameraCapture(jpegDataUrl: string) {
    if (!wizard || wizard.kind !== 'SHOP_SETUP') return;
    if (cameraMode === 'PHOTO') {
      const nextPhotos = [...wizard.draft.photos, jpegDataUrl].slice(0, 6);
      setWizard({
        ...wizard,
        draft: { ...wizard.draft, photos: nextPhotos },
      });
    } else if (cameraMode === 'DOCUMENT') {
      const doc = buildDocumentFromCameraDataUrl({
        dataUrl: jpegDataUrl,
        category: docCategory,
        issuerOrNumber: docRefNumber,
      });
      const nextDocs = [doc, ...wizard.draft.documents];
      setWizard({
        ...wizard,
        draft: { ...wizard.draft, documents: nextDocs },
      });
      setDocRefNumber('');
    }
  }

  function handleWizardTextTurn(cleanText: string): boolean {
    if (!wizard) return false;
    if (cleanText.toLowerCase() === 'cancel' || cleanText.toLowerCase() === 'exit') {
      setWizard(null);
      pushBotMessage('Exited guided application wizard. How else can I assist you?');
      return true;
    }

    if (wizard.kind === 'SHOP_SETUP') {
      if (wizard.step === 1) {
        const nextDraft = { ...wizard.draft, businessName: cleanText };
        setWizard({ kind: 'SHOP_SETUP', step: 2, draft: nextDraft });
        pushBotMessage(
          `Great — "${cleanText}"! Step 2 of 5:\nType the Founder / Steward Name (optionally followed by your House Voucher Code, e.g., "Ruth M., BETHANY-HOUSE-2026"):`,
        );
        return true;
      }
      if (wizard.step === 2) {
        const parts = cleanText.split(',').map((s) => s.trim());
        const founderName = parts[0] || 'Steward Founder';
        const houseVoucherCode = parts[1] || wizard.draft.houseVoucherCode;
        const nextDraft = { ...wizard.draft, founderName, houseVoucherCode };
        setWizard({ kind: 'SHOP_SETUP', step: 3, draft: nextDraft });
        pushBotMessage(
          `Recorded Founder ${founderName} (${houseVoucherCode}).\nStep 3 of 5: Type your main Product/Service Title and Price in USD separated by a comma (e.g., "Cold-Pressed Olive Oil 5L, 48") and tap your Pillar if needed:`,
          EIGHT_PILLARS.slice(1, 5).map((p) => ({
            label: `Set Pillar ${p.id}: ${p.name.split(' ')[0]}`,
            onClick: () => {
              setWizard((prev) =>
                prev && prev.kind === 'SHOP_SETUP'
                  ? { ...prev, draft: { ...prev.draft, pillarId: p.id } }
                  : prev,
              );
              pushBotMessage(`Selected Pillar ${p.id} (${p.name}). Now type Title, Price:`);
            },
          })),
        );
        return true;
      }
      if (wizard.step === 3) {
        const parts = cleanText.split(',').map((s) => s.trim());
        const offeringTitle = parts[0] || `${wizard.draft.businessName} Flagship Offering`;
        const parsedPrice = Number((parts[1] ?? '').replace(/[^0-9.]/g, ''));
        const unitPriceUsd = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 45;
        const nextDraft = {
          ...wizard.draft,
          offeringTitle,
          unitPriceUsd,
          description:
            parts.slice(2).join(', ') ||
            `Consecrated ${offeringTitle} by ${wizard.draft.businessName}, verified under Dual Legal & Sons of God Standards.`,
        };
        setWizard({ kind: 'SHOP_SETUP', step: 4, draft: nextDraft });
        pushBotMessage(
          `Step 4 of 5 — Product & Shop Photos:\nUse the "Upload Photo" or "Take Camera Photo" buttons in the green panel below to attach photos of "${offeringTitle}", then tap "Next: Licenses & Permits →".`,
        );
        return true;
      }
      if (wizard.step === 4) {
        setWizard({ ...wizard, step: 5 });
        pushBotMessage(
          'Step 5 of 5 — Licenses, Permits & Certificates:\nUse the panel below to upload PDFs/images or photograph paper permits & certificates (sealed locally with SHA-256), then tap "Finish Draft →".',
        );
        return true;
      }
      if (wizard.step === 5) {
        finalizeShopWizardPrompt(wizard.draft);
        return true;
      }
    }

    if (wizard.kind === 'BUYING_REQUEST') {
      if (wizard.step === 1) {
        setWizard({ ...wizard, step: 2, title: cleanText });
        pushBotMessage(
          'Step 2 of 3: Share any details (quantity, region/chapter, delivery timing, or barter options):',
        );
        return true;
      }
      if (wizard.step === 2) {
        setWizard({ ...wizard, step: 3, body: cleanText });
        pushBotMessage(
          'Step 3 of 3: Type your Name (and optional Phone/Email after a comma if you also want the Goshen Market Office to send you vetted referrals):',
        );
        return true;
      }
      if (wizard.step === 3) {
        const parts = cleanText.split(',').map((s) => s.trim());
        const authorName = parts[0] || 'Community Applicant';
        const contact = parts[1] || '';
        const postId = `post-${Date.now()}`;
        onCreateBoardPost?.({
          kind: 'REQUEST',
          title: wizard.title,
          body: wizard.body,
          authorName,
          pillarId: 4,
        });
        if (contact) {
          onContactOffice?.({
            postId,
            postTitle: wizard.title,
            visitorName: authorName,
            visitorContact: contact,
            note: wizard.body,
          });
        }
        setWizard(null);
        pushBotMessage(
          `Submitted your Buying Request "${wizard.title}"${
            contact ? ' AND dispatched a Goshen Market Office Referral Ticket' : ''
          }!`,
          [
            {
              label: 'View in Requests & Referrals Hub',
              onClick: () => {
                onNavigateTab('requests');
                setOpen(false);
              },
            },
          ],
        );
        return true;
      }
    }

    if (wizard.kind === 'TALENT_PITCH') {
      if (wizard.step === 2) {
        setWizard({ ...wizard, step: 3, title: cleanText });
        pushBotMessage(
          'Step 3 of 4: Type your Name and Profession/Role separated by a comma (e.g., "Daniel O., Off-Grid Civil Engineer"):',
        );
        return true;
      }
      if (wizard.step === 3) {
        setWizard({ ...wizard, step: 4, personAndRole: cleanText });
        pushBotMessage(
          'Step 4 of 4: Briefly describe your pitch and what clients, apprenticeship, or zero-usury investment partnership you are seeking:',
        );
        return true;
      }
      if (wizard.step === 4) {
        const parts = wizard.personAndRole.split(',').map((s) => s.trim());
        onAddTalentPitch?.({
          kind: wizard.pitchKind,
          title: wizard.title,
          personName: parts[0] || 'Covenant Member',
          professionOrRole: parts[1] || '7-Mountain Specialist',
          houseName: houses[0]?.name ?? 'Bethany Valley House',
          pillarId: 5,
          mountain: 'Business & Finance',
          seeking: cleanText.slice(0, 90),
          summary: cleanText,
          tags: ['Concierge Guided', 'Debt-Free'],
        });
        setWizard(null);
        pushBotMessage(`Published your pitch "${wizard.title}" to Talents & Business Pitches!`, [
          {
            label: 'View in Talents & Pitches Hub',
            onClick: () => {
              onNavigateTab('talents');
              setOpen(false);
            },
          },
        ]);
        return true;
      }
    }

    if (wizard.kind === 'FELLOWSHIP_GROUP') {
      if (wizard.step === 2) {
        setWizard({ ...wizard, step: 3, name: cleanText });
        pushBotMessage(
          'Step 3 of 4: Type the Leader Name and Meeting Schedule separated by a comma (e.g., "Elder Naomi, Saturdays 9:00 AM"):',
        );
        return true;
      }
      if (wizard.step === 3) {
        setWizard({ ...wizard, step: 4, leaderAndSchedule: cleanText });
        pushBotMessage('Step 4 of 4: Type a 1-sentence summary of this group’s mission and focus:');
        return true;
      }
      if (wizard.step === 4) {
        const parts = wizard.leaderAndSchedule.split(',').map((s) => s.trim());
        onAddFellowshipGroup?.({
          kind: wizard.groupKind,
          name: wizard.name,
          leaderName: parts[0] || 'House Steward',
          schedule: parts[1] || 'Weekly Fellowship',
          linkedHouse: houses[0]?.name ?? 'Bethany Valley House',
          region: houses[0]?.region ?? 'East Africa Chapter',
          memberCount: 7,
          focusSummary: cleanText,
          entryRequirement: 'Local House Vouching & 1 Peter 2:9 Covenant Alignment',
        });
        setWizard(null);
        pushBotMessage(`Registered "${wizard.name}" in Houses, Ekklesia & Co-ops!`, [
          {
            label: 'View Registered Group',
            onClick: () => {
              onNavigateTab('houses');
              setOpen(false);
            },
          },
        ]);
        return true;
      }
    }

    return false;
  }

  function generateReply(query: string): { text: string; actions: BotAction[] } {
    const q = query.toLowerCase();
    const businesses = buildBusinessDirectory(listings);
    const offers = listings.filter((l) => l.kind === 'OFFER');

    // 6-View Operations Suite shortcuts (Shop Cockpit, Barter Matcher, Chama Ledger, Couriers, Harvest/Events, Plans/Receipts)
    if (q.includes('my shop') || q.includes('inventory') || q.includes('cockpit')) {
      return {
        text: 'Shop owners can add new offerings with camera photos, edit unit & House Bulk prices, and accept incoming barter offers in the Merchant "My Shop & Inventory" Cockpit:',
        actions: [
          {
            label: 'Open My Shop Cockpit',
            onClick: () => {
              onNavigateTab('shop-cockpit');
              setOpen(false);
            },
          },
        ],
      };
    }

    if (q.includes('match') || q.includes('track order') || q.includes('delivery receipt')) {
      return {
        text: 'Track Sovereign Courier deliveries, confirm House-Head QR receipts on Diaspora blessings, and match your produce or skills directly with merchants in the Member & Barter Dashboard:',
        actions: [
          {
            label: 'Open Orders & Smart Barter Matcher',
            onClick: () => {
              onNavigateTab('member-barter');
              setOpen(false);
            },
          },
        ],
      };
    }

    if (q.includes('ledger') || q.includes('shmita')) {
      return {
        text: 'Record 100% member-owned savings shares, 0%-usury rotational payouts, repayments, and Shmita releases in the Chama & Covenant Investment Ledger:',
        actions: [
          {
            label: 'Open Chama & Investment Ledger',
            onClick: () => {
              onNavigateTab('chama-ledger');
              setOpen(false);
            },
          },
        ],
      };
    }

    if (q.includes('courier') || q.includes('logistics') || q.includes('dispatch')) {
      return {
        text: 'Independent Christian couriers and Local House hubs manage cold-chain runs, claim delivery routes, and sign QR proof-of-delivery on the Sovereign Courier Dispatch Board:',
        actions: [
          {
            label: 'Open Sovereign Courier Dispatch',
            onClick: () => {
              onNavigateTab('courier-hub');
              setOpen(false);
            },
          },
        ],
      };
    }

    if (
      q.includes('harvest') ||
      q.includes('pre-order') ||
      q.includes('market day') ||
      q.includes('testimon')
    ) {
      return {
        text: 'Pre-order upcoming consecrated harvests, RSVP or book booths for regional Goshen Market Days, and read verified buyer photo testimonies:',
        actions: [
          {
            label: 'Open Harvest, Market Days & Testimonies',
            onClick: () => {
              onNavigateTab('harvest-events');
              setOpen(false);
            },
          },
        ],
      };
    }

    if (
      q.includes('plan') ||
      q.includes('dues') ||
      q.includes('fee') ||
      q.includes('receipt') ||
      q.includes('pricing')
    ) {
      return {
        text: 'Explore our 3 zero-ad Consecrated Storefront Plans ($10–$45/mo), QR peer inspection fees, and mint official SHA-256 Stewardship Receipts:',
        actions: [
          {
            label: 'Open Stewardship Plans & Receipts',
            onClick: () => {
              onNavigateTab('plans-receipts');
              setOpen(false);
            },
          },
        ],
      };
    }

    // Guided Shop Setup, Photo Capture & Permit/License Upload trigger
    if (
      q.includes('set up my shop') ||
      q.includes('put up my shop') ||
      q.includes('open a shop') ||
      q.includes('upload photo') ||
      q.includes('take photo') ||
      q.includes('licen') ||
      q.includes('permit') ||
      q.includes('fill') ||
      q.includes('application') ||
      q.includes('guide me')
    ) {
      return {
        text: 'I can guide you field-by-field right here in chat! Pick which application or upload you want me to help you complete (including taking/uploading product photos and sealing licenses, permits, and certificates):',
        actions: [
          { label: '1. Put Up My Shop + Photos & Permits', onClick: startShopWizard },
          { label: '2. Fill a Buying Request / Office Referral', onClick: startRequestWizard },
          { label: '3. Fill a Talent or Business Pitch', onClick: startPitchWizard },
          { label: '4. Register a Chama / Ekklesia Group', onClick: startGroupWizard },
        ],
      };
    }

    // 0. Goshen Market Declaration, Values, Standards & Sons of God Mandate
    if (
      q.includes('declaration') ||
      q.includes('values') ||
      q.includes('sons of god') ||
      q.includes('what is goshen') ||
      q.includes('assurance') ||
      q.includes('mandate') ||
      q.includes('mission')
    ) {
      return {
        text: 'Goshen Market is a consecrated Christian commerce marketplace operating under the Sons of God mandate (Romans 8:19). Every merchant passes Spiritual Legislation & upholds BOTH legal/civil standards and higher Kingdom excellence—serving believers first and blessing all humanity and creation.',
        actions: [
          {
            label: 'Read Full Declaration & Assurance',
            onClick: () => {
              onNavigateTab('declaration');
              setOpen(false);
            },
          },
          {
            label: 'Browse Consecrated Marketplace',
            onClick: () => {
              onNavigateTab('marketplace');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 0b. Product/Service Requests, Where to Get Items, Reviews & Member Referrals
    if (
      q.includes('refer') ||
      q.includes('review') ||
      q.includes('where to get') ||
      q.includes('where can i get') ||
      q.includes('office') ||
      q.includes('request')
    ) {
      return {
        text: 'I can fill a Buying Request or Goshen Office Referral Ticket with you step-by-step right here, or take you straight to the Requests & Referrals Hub:',
        actions: [
          { label: 'Fill Request / Referral With Concierge', onClick: startRequestWizard },
          {
            label: 'Open Requests & Referrals Hub',
            onClick: () => {
              onNavigateTab('requests');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 0c. Talents, Careers, Professions, Business Proposals & Networking
    if (
      q.includes('talent') ||
      q.includes('career') ||
      q.includes('profession') ||
      q.includes('pitch') ||
      q.includes('proposal') ||
      q.includes('network') ||
      q.includes('job') ||
      q.includes('apprentice')
    ) {
      return {
        text: 'I can interview you in 4 quick steps to draft and publish your Talent, Career, or Business Proposal Pitch, or open the hub directly:',
        actions: [
          { label: 'Draft My Pitch With Concierge', onClick: startPitchWizard },
          {
            label: 'Open Talents & Business Pitches',
            onClick: () => {
              onNavigateTab('talents');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 0d. Ekklesias, Ministry Services, Gatherings, Welfare, Table Banking & Investment Circles
    if (
      q.includes('ekklesia') ||
      q.includes('ministry') ||
      q.includes('gathering') ||
      q.includes('welfare') ||
      q.includes('table banking') ||
      q.includes('chama') ||
      q.includes('invest')
    ) {
      return {
        text: 'Local Houses (5–15 members) connect into Ekklesias, Acts 2–4 Welfare Groups, Zero-Usury Table Banking (Chamas), and Covenant Investment Circles. I can help you register a group step-by-step:',
        actions: [
          { label: 'Register Group / Chama With Concierge', onClick: startGroupWizard },
          {
            label: 'Open Houses, Ekklesia & Co-ops',
            onClick: () => {
              onNavigateTab('houses');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 0a. Prequalification Academy, Teachings, Exam & Graduation Certificates
    if (
      q.includes('teach') ||
      q.includes('academy') ||
      q.includes('prequal') ||
      q.includes('course') ||
      q.includes('exam') ||
      q.includes('quiz') ||
      q.includes('graduat') ||
      q.includes('curricul')
    ) {
      return {
        text: 'Our 9-Module Prequalification Academy trains and certifies Track A (Covenant Members & Chamas), Track B (Consecrated Providers), and Track C (House Stewards & Peer Inspectors)—minting real offline-verifiable Ed25519 + COSE/CBOR QR Commissioning Certificates.',
        actions: [
          {
            label: 'Open Academy & Certification Gate',
            onClick: () => {
              onNavigateTab('academy');
              setOpen(false);
            },
          },
        ],
      };
    }

    // Governance Suite
    if (
      q.includes('rule') ||
      q.includes('term') ||
      q.includes('condition') ||
      q.includes('privac') ||
      q.includes('policy') ||
      q.includes('policies') ||
      q.includes('zkp') ||
      q.includes('charter')
    ) {
      return {
        text: 'Our 15-area Governance Suite separates the Provider Rules & Quality Standards Charter, Platform Terms & Conditions, and Privacy & Soul-Protection Policy.',
        actions: [
          {
            label: 'Open Rules, Terms & Privacy Suite',
            onClick: () => {
              onNavigateTab('governance');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 1. Seller onboarding / Spiritual Legislation help
    if (
      q.includes('sell') ||
      q.includes('seller') ||
      q.includes('register') ||
      q.includes('legislation') ||
      q.includes('prayer') ||
      q.includes('decree') ||
      q.includes('consecrat')
    ) {
      return {
        text: 'I can walk you step-by-step through setting up your shop—including taking/uploading product photos and attaching licenses, permits, and certificates—or open Seller Gate directly:',
        actions: [
          { label: 'Start Guided Shop & Permit Setup', onClick: startShopWizard },
          {
            label: 'Open Consecrated Seller Gate',
            onClick: () => {
              onNavigateTab('legislation');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 2. QR verification / trust / badges
    if (q.includes('qr') || q.includes('verif') || q.includes('badge') || q.includes('jwks')) {
      return {
        text: 'Every certified product & merchant carries an offline-verifiable Ed25519 + COSE/CBOR QR badge checked against /.well-known/jwks.json and our revocation list.',
        actions: [
          {
            label: 'Open QR Verifier & Studio',
            onClick: () => {
              onNavigateTab('qr-trust');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 3. Matthew 18 / Houses / disputes / bulk buy
    if (
      q.includes('matt') ||
      q.includes('dispute') ||
      q.includes('conciliat') ||
      q.includes('house') ||
      q.includes('storehouse')
    ) {
      const houseNames = houses.map((h) => `${h.name} (${h.memberCount}/${h.maxMembers})`).join(', ');
      return {
        text: `Goshen organizes believers into 5–15 person Local Houses (${houseNames}) for bulk buying and Joseph Storehouses. Order disputes follow the 3-stage Matthew 18 workflow with a Severe-Harm Safeguarding Bypass.`,
        actions: [
          {
            label: 'Open Local Houses & Matt 18',
            onClick: () => {
              onNavigateTab('houses');
              setOpen(false);
            },
          },
        ],
      };
    }

    // 4. Basket / checkout / barter / payment
    if (
      q.includes('cart') ||
      q.includes('basket') ||
      q.includes('checkout') ||
      q.includes('barter') ||
      q.includes('pay')
    ) {
      return {
        text: 'Goshen Market supports 100% non-custodial P2P Direct settlement, Direct Commodity Barter, Covenant Trust Clearing, and Local House Mutual Credit.',
        actions: [
          {
            label: 'Open Covenant Basket',
            onClick: () => {
              onOpenBasket();
              setOpen(false);
            },
          },
        ],
      };
    }

    // 5. Business & Owner directory listing
    if (
      q.includes('business') ||
      q.includes('owner') ||
      q.includes('shop') ||
      q.includes('directory') ||
      q.includes('who sells') ||
      q.includes('all') ||
      q.includes('available')
    ) {
      const summary = businesses
        .map(
          (b) =>
            `• ${b.merchantName} (Owner: ${b.ownerName}) — ${b.offerings[0]?.title} ($${b.offerings[0]?.unitPriceUsd})`,
        )
        .join('\n');

      return {
        text: `Here are the ${businesses.length} consecrated businesses currently open on Goshen Market:\n${summary}\n\nClick any shop below to jump straight to it:`,
        actions: businesses.map((b) => ({
          label: `Visit ${b.merchantName}`,
          onClick: () => {
            onVisitShop(b.merchantName);
            setOpen(false);
          },
        })),
      };
    }

    // 6. Keyword search across live products, services, owners, and pillars
    const tokens = q.split(/\s+/).filter((t) => t.length > 2);
    const matches = offers.filter((item) => {
      const hay =
        `${item.title} ${item.merchantName} ${item.ownerName} ${item.description} ${item.mountain} ${item.category}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    });

    if (matches.length > 0) {
      const lines = matches
        .slice(0, 3)
        .map(
          (m) =>
            `• ${m.title} — $${m.unitPriceUsd} by ${m.merchantName} (Owner: ${m.ownerName}, ${m.houseName})`,
        )
        .join('\n');

      return {
        text: `I found ${matches.length} consecrated match${matches.length === 1 ? '' : 'es'} for "${query}":\n${lines}`,
        actions: matches.slice(0, 3).map((m) => ({
          label: `Go to ${m.merchantName} ($${m.unitPriceUsd})`,
          onClick: () => {
            onOpenListing(m);
            setOpen(false);
          },
        })),
      };
    }

    // 7. Pillar-specific question
    const matchedPillar = EIGHT_PILLARS.find(
      (p) => q.includes(p.name.toLowerCase()) || q.includes(`pillar ${p.id}`),
    );
    if (matchedPillar) {
      return {
        text: `Pillar ${matchedPillar.id}: ${matchedPillar.name} (${matchedPillar.scripture}) — ${matchedPillar.mandate} Badge: ${matchedPillar.badgeLabel}.`,
        actions: [
          {
            label: 'View 8 Pillars Handbook',
            onClick: () => {
              onNavigateTab('standards');
              setOpen(false);
            },
          },
        ],
      };
    }

    return {
      text: `I didn't find an exact catalog match for "${query}" yet—would you like me to help you fill a Buying Request (RFQ) or guide you through setting up a new consecrated shop?`,
      actions: [
        { label: 'Fill Buying Request With Concierge', onClick: startRequestWizard },
        { label: 'Set Up My Shop + Photos & Permits', onClick: startShopWizard },
      ],
    };
  }

  function handleSend(textToSend?: string) {
    const clean = (textToSend ?? input).trim();
    if (!clean) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');

    if (wizard && handleWizardTextTurn(clean)) {
      return;
    }

    const reply = generateReply(clean);
    pushBotMessage(reply.text, reply.actions);
  }

  return (
    <>
      <div className="fixed bottom-5 right-5 z-40">
        {!open ? (
          <button
            onClick={() => setOpen(true)}
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#13315c] px-4 py-3 text-sm font-extrabold text-white shadow-xl ring-2 ring-[#c8963e] transition hover:scale-105 hover:bg-[#1b4378]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c8963e] text-white">
              <MessageCircle className="h-4 w-4" />
            </span>
            <span className="pr-1">Ask Goshen Guide</span>
          </button>
        ) : (
          <div className="flex h-[580px] max-h-[88vh] w-[390px] max-w-[94vw] flex-col overflow-hidden rounded-2xl border border-[#13315c]/20 bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between bg-[#13315c] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c8963e] text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-extrabold leading-tight">Goshen Shop Concierge</div>
                  <div className="flex items-center gap-1 text-[10px] text-[#f4e6c8]">
                    <Sparkles className="h-2.5 w-2.5" />
                    Shop Setup • Photo &amp; Permit Capture • Zero Tracking
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close concierge"
                className="rounded-full p-1 text-slate-200 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 1-Click Guided Form & Shop Setup Bar */}
            <div className="flex items-center justify-between gap-1.5 border-b border-slate-200 bg-[#fbf8f1] px-3 py-2 text-[11px]">
              {wizard ? (
                <>
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#13315c]">
                    <ClipboardEdit className="h-3.5 w-3.5 text-[#c8963e]" />
                    Guided {wizard.kind.replace('_', ' ')} (Step {wizard.step})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setWizard(null);
                      pushBotMessage('Exited guided wizard.');
                    }}
                    className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-300"
                  >
                    Exit Wizard
                  </button>
                </>
              ) : (
                <div className="flex w-full items-center gap-1.5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={startShopWizard}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#13315c] px-2.5 py-1 font-bold text-white hover:bg-[#1b4378]"
                  >
                    <Store className="h-3 w-3 text-[#f4d08a]" />
                    Put Up Shop &amp; Permits
                  </button>
                  <button
                    type="button"
                    onClick={startRequestWizard}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 font-bold text-[#13315c] hover:bg-slate-100"
                  >
                    Fill Request
                  </button>
                  <button
                    type="button"
                    onClick={startPitchWizard}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 font-bold text-[#13315c] hover:bg-slate-100"
                  >
                    Pitch Form
                  </button>
                </div>
              )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f8f6f1] p-3.5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      msg.sender === 'user'
                        ? 'rounded-br-xs bg-[#13315c] text-white'
                        : 'rounded-bl-xs border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                      {msg.actions.map((act, idx) => (
                        <button
                          key={idx}
                          onClick={act.onClick}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#c8963e]/50 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#13315c] shadow-2xs transition hover:bg-[#f4e6c8]/50"
                        >
                          <span>{act.label}</span>
                          <ArrowRight className="h-3 w-3 text-[#c8963e]" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* INLINE STEP 4 PHOTO UPLOAD / CAMERA WIDGET */}
              {wizard && wizard.kind === 'SHOP_SETUP' && wizard.step === 4 && (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 p-3 text-xs">
                  <div className="font-extrabold text-emerald-950">
                    Attach Shop / Product Photos ({wizard.draft.photos.length}/6)
                  </div>
                  <input
                    ref={photoFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleWizardPhotoUpload}
                    className="hidden"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => photoFileRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 font-bold text-[#13315c] ring-1 ring-emerald-300 hover:bg-emerald-100"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-emerald-700" />
                      Upload Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraMode('PHOTO')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#13315c] px-2.5 py-1.5 font-bold text-white hover:bg-[#1b4378]"
                    >
                      <Camera className="h-3.5 w-3.5 text-[#f4d08a]" />
                      Take Camera Photo
                    </button>
                  </div>
                  {wizard.draft.photos.length > 0 && (
                    <div className="mt-2 flex gap-1.5 overflow-x-auto">
                      {wizard.draft.photos.map((src, i) => (
                        <img
                          key={i}
                          src={src}
                          alt={`Preview ${i + 1}`}
                          className="h-12 w-12 shrink-0 rounded-lg border border-emerald-300 object-cover"
                        />
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setWizard({ ...wizard, step: 5 });
                      pushBotMessage(
                        'Step 5 of 5 — Licenses, Permits & Certificates:\nUpload PDFs/images or snap camera photos of your permits & certificates below (sealed locally with SHA-256), then tap "Finish Draft →".',
                      );
                    }}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-800 py-2 font-extrabold text-white hover:bg-emerald-900"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Next: Licenses, Permits &amp; Certificates →
                  </button>
                </div>
              )}

              {/* INLINE STEP 5 LICENSE / PERMIT / CERTIFICATE UPLOAD & CAMERA WIDGET */}
              {wizard && wizard.kind === 'SHOP_SETUP' && wizard.step === 5 && (
                <div className="space-y-2 rounded-2xl border border-[#c8963e] bg-[#fbf8f1] p-3 text-xs">
                  <div className="font-extrabold text-[#13315c]">
                    Attach Licenses, Permits &amp; Certificates ({wizard.draft.documents.length})
                  </div>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as ShopDocCategory)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px]"
                  >
                    {(Object.keys(SHOP_DOC_CATEGORY_LABELS) as ShopDocCategory[]).map((cat) => (
                      <option key={cat} value={cat}>
                        {SHOP_DOC_CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                  <input
                    value={docRefNumber}
                    onChange={(e) => setDocRefNumber(e.target.value)}
                    placeholder="License / Permit # or Issuer (optional)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px]"
                  />
                  <input
                    ref={docFileRef}
                    type="file"
                    accept="image/*,.pdf,application/pdf"
                    onChange={handleWizardDocUpload}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => docFileRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 font-bold text-[#13315c] ring-1 ring-slate-300 hover:bg-slate-100"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#c8963e]" />
                      Upload PDF / Image
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraMode('DOCUMENT')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#c8963e] px-2.5 py-1.5 font-bold text-white hover:bg-[#b08030]"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Snap Permit Photo
                    </button>
                  </div>
                  {wizard.draft.documents.length > 0 && (
                    <div className="space-y-1">
                      {wizard.draft.documents.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center gap-1.5 rounded bg-white px-2 py-1 text-[10px] font-semibold text-emerald-900 ring-1 ring-emerald-200"
                        >
                          <FileCheck2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span className="truncate">
                            {d.title} (SHA-256: {d.sha256Digest.slice(0, 8)}…)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => finalizeShopWizardPrompt(wizard.draft)}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#13315c] py-2 font-extrabold text-white hover:bg-[#1b4378]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#f4d08a]" />
                    Finish Application Draft →
                  </button>
                </div>
              )}
            </div>

            {/* Quick Prompt Chips (hidden while actively in a wizard step) */}
            {!wizard && (
              <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200 bg-white px-3 py-2">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    onClick={() => handleSend(qp)}
                    className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    {qp}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  wizard
                    ? 'Type your answer (or "cancel" to exit)...'
                    : 'Ask for products, shop setup, or form help...'
                }
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#13315c] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#c8963e] text-white transition hover:bg-[#b08030]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      <CameraCaptureModal
        open={cameraMode !== null}
        title={
          cameraMode === 'DOCUMENT'
            ? `Photograph ${SHOP_DOC_CATEGORY_LABELS[docCategory]}`
            : 'Take Live Product or Shop Photo'
        }
        subtitle="Captured locally on your device — zero third-party cloud upload."
        onClose={() => setCameraMode(null)}
        onCaptureDataUrl={handleWizardCameraCapture}
      />
    </>
  );
}
