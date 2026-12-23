import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  GraduationCap,
  KeyRound,
  Lock,
  Pause,
  Play,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import {
  ACADEMY_MODULES,
  PREQUALIFICATION_TRACKS,
  type AcademyTrackId,
  type IssuedGraduationCertificate,
} from '../domain/academy';
import {
  ACADEMY_UI_STRINGS,
  LOCALIZED_MODULES,
  MODULE_CHECKPOINTS,
  SPEECH_LOCALE_BY_LANG,
  buildModuleSpeechText,
  getExpectedCheckpointKeysMap,
  getMinStudySecondsMap,
} from '../domain/academyI18n';
import { LANGUAGE_LIST, type LanguageCode } from '../domain/i18n';
import type { MountainId, PillarId } from '../domain/pillars';
import {
  createVerifiedModuleSeal,
  decryptAesGcmPayload,
  encryptAesGcmPayload,
  loadEncryptedAcademyVault,
  saveEncryptedAcademyVault,
  type ModuleCompletionSeal,
} from '../crypto/academyCrypto';
import { sha256Hex } from '../crypto/trust';
import type { LocalHouse, MarketplaceListing } from '../storage/localDb';

type AcademyTab = 'curriculum' | 'exam' | 'certificates';

interface PrequalificationAcademyViewProps {
  houses: LocalHouse[];
  listings: MarketplaceListing[];
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  activeChapterName: string;
  certifierKid: string;
  latestAuditHash: string;
  initialTrack?: AcademyTrackId;
  onIssueGraduationQr: (input: {
    merchantName: string;
    houseName: string;
    pillarId: PillarId;
    mountain: MountainId;
    batchCode: string;
    validDays: number;
  }) => string;
  onVerifyQrToken: (token: string) => void;
  onOpenSellerGate: () => void;
}

export function PrequalificationAcademyView({
  houses,
  listings,
  language,
  onChangeLanguage,
  activeChapterName,
  certifierKid,
  latestAuditHash,
  initialTrack = 'B',
  onIssueGraduationQr,
  onVerifyQrToken,
  onOpenSellerGate,
}: PrequalificationAcademyViewProps) {
  const [subTab, setSubTab] = useState<AcademyTab>('curriculum');
  const [seals, setSeals] = useState<ModuleCompletionSeal[]>([]);
  const [graduations, setGraduations] = useState<IssuedGraduationCertificate[]>([]);
  const [vaultLoaded, setVaultLoaded] = useState(false);

  const [activeModuleNum, setActiveModuleNum] = useState<number>(1);
  const [activeTrackId, setActiveTrackId] = useState<AcademyTrackId>(initialTrack);

  // Real AES-256-GCM lesson encryption/decryption envelope preview
  const [lockedCipherPreview, setLockedCipherPreview] = useState<string>('');
  const [decryptedSealTag, setDecryptedSealTag] = useState<string>('');

  // Per-lesson Anti-Shortcut state (active dwell timer, scroll-to-bottom, TTS listen, checkpoint)
  const [activeSeconds, setActiveSeconds] = useState<number>(0);
  const [scrolledToBottom, setScrolledToBottom] = useState<boolean>(false);
  const [listenedAudio, setListenedAudio] = useState<boolean>(false);
  const [checkpointChoice, setCheckpointChoice] = useState<'A' | 'B' | 'C' | null>(null);
  const [checkpointFeedback, setCheckpointFeedback] = useState<string | null>(null);
  const readerScrollRef = useRef<HTMLDivElement | null>(null);

  // Automated Text-to-Speech ("Listen to Lesson") state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);

  // Candidate enrollment & final exam state
  const [graduateName, setGraduateName] = useState('');
  const [selectedHouseName, setSelectedHouseName] = useState(
    houses[0]?.name ?? 'Bethany Valley House',
  );
  const [stewardSigner, setStewardSigner] = useState('Elder Samuel K. (Standards Council)');
  const [checkedHeartItems, setCheckedHeartItems] = useState<number[]>([]);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState<{
    passed: boolean;
    scorePct: number;
    correctCount: number;
    totalCount: number;
    failedZeroTolerance: string[];
    mintedCert?: IssuedGraduationCertificate;
  } | null>(null);

  // Certificate view QR images
  const [selectedGradCertId, setSelectedGradCertId] = useState<string | null>(null);
  const [gradQrDataUrl, setGradQrDataUrl] = useState<string>('');
  const [selectedBatchListingId, setSelectedBatchListingId] = useState<string>(
    listings[0]?.id ?? '',
  );
  const [batchQrDataUrl, setBatchQrDataUrl] = useState<string>('');

  const ui = ACADEMY_UI_STRINGS[language];
  const minSecondsMap = getMinStudySecondsMap();
  const expectedCheckpointsMap = getExpectedCheckpointKeysMap();

  // Load AES-256-GCM encrypted Academy vault on mount
  useEffect(() => {
    let mounted = true;
    loadEncryptedAcademyVault(minSecondsMap, expectedCheckpointsMap).then((loaded) => {
      if (!mounted) return;
      setSeals(loaded.seals);
      setGraduations(loaded.graduations);
      if (loaded.graduations[0]) {
        setSelectedGradCertId(loaded.graduations[0].certId);
      }
      const nextUnfinished = Math.min(9, loaded.studiedModules.length + 1);
      setActiveModuleNum(nextUnfinished);
      setVaultLoaded(true);
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setActiveTrackId(initialTrack);
  }, [initialTrack]);

  // Stop speech synthesis on module/language switch or unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, [activeModuleNum, language, subTab]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const studiedModuleNums = seals.map((s) => s.moduleNumber);
  const isCurrentModuleAlreadySealed = studiedModuleNums.includes(activeModuleNum);
  const isCurrentModuleUnlocked =
    activeModuleNum === 1 || studiedModuleNums.includes(activeModuleNum - 1);

  const activeModule =
    ACADEMY_MODULES.find((m) => m.number === activeModuleNum) ?? ACADEMY_MODULES[0];
  const activeCheckpoint = MODULE_CHECKPOINTS[activeModule.number];
  const minRequiredSec = activeCheckpoint?.minActiveSeconds ?? 20;

  // Reset anti-shortcut trackers when switching to a new module (or populate from existing verified seal)
  useEffect(() => {
    const existing = seals.find((s) => s.moduleNumber === activeModuleNum);
    if (existing) {
      setActiveSeconds(existing.activeSeconds);
      setScrolledToBottom(existing.scrolledToBottom);
      setListenedAudio(existing.listenedAudio);
      setCheckpointChoice(existing.checkpointAnswer as 'A' | 'B' | 'C');
      setCheckpointFeedback(null);
    } else {
      setActiveSeconds(0);
      setScrolledToBottom(false);
      setListenedAudio(false);
      setCheckpointChoice(null);
      setCheckpointFeedback(null);
    }
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0;
    }
  }, [activeModuleNum, seals]);

  // Real AES-256-GCM encryption/decryption proof for the active module
  useEffect(() => {
    let active = true;
    const prevSeal =
      activeModuleNum === 1
        ? 'GENESIS-SEAL-GOSHEN'
        : seals.find((s) => s.moduleNumber === activeModuleNum - 1)?.sealHash ?? null;

    const lessonSummaryJson = JSON.stringify({
      mod: activeModule.number,
      title: activeModule.title,
      takeaway: activeModule.keyTakeaway,
    });

    if (!prevSeal) {
      // Module is locked: generate real AES-256-GCM ciphertext envelope so raw content stays sealed
      encryptAesGcmPayload(lessonSummaryJson, `LOCKED-MOD-${activeModuleNum}`).then((enc) => {
        if (active) {
          setLockedCipherPreview(enc);
          setDecryptedSealTag('');
        }
      });
    } else {
      encryptAesGcmPayload(lessonSummaryJson, prevSeal)
        .then((enc) => decryptAesGcmPayload(enc, prevSeal))
        .then((dec) => {
          if (active && dec) {
            setLockedCipherPreview('');
            setDecryptedSealTag(prevSeal.slice(0, 16));
          }
        });
    }

    return () => {
      active = false;
    };
  }, [activeModule, activeModuleNum, seals]);

  // Tab-focus-aware Active Study Timer (pauses if user switches browser tabs or minimizes!)
  useEffect(() => {
    if (subTab !== 'curriculum' || !isCurrentModuleUnlocked || isCurrentModuleAlreadySealed) {
      return;
    }
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setActiveSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [subTab, isCurrentModuleUnlocked, isCurrentModuleAlreadySealed, activeModuleNum]);

  // Check if content fits without scrollbar after initial render
  useEffect(() => {
    if (!isCurrentModuleUnlocked) return;
    const el = readerScrollRef.current;
    if (el && el.scrollHeight <= el.clientHeight + 28) {
      setScrolledToBottom(true);
    }
  }, [activeModuleNum, language, isCurrentModuleUnlocked]);

  function handleReaderScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 28) {
      setScrolledToBottom(true);
    }
  }

  function handlePlayOrResumeSpeech() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setCheckpointFeedback('Browser speech synthesis is unavailable on this device.');
      return;
    }
    const synth = window.speechSynthesis;
    if (isSpeaking && isPaused) {
      synth.resume();
      setIsPaused(false);
      return;
    }
    synth.cancel();
    const script = buildModuleSpeechText(activeModule, language);
    const utter = new SpeechSynthesisUtterance(script);
    const targetLocale = SPEECH_LOCALE_BY_LANG[language];
    utter.lang = targetLocale;
    utter.rate = speechRate;

    const voices = synth.getVoices();
    const langPrefix = targetLocale.split('-')[0].toLowerCase();
    const matchedVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matchedVoice) {
      utter.voice = matchedVoice;
    }

    utter.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };
    utter.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setListenedAudio(true);
      setScrolledToBottom(true);
    };
    utter.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    synth.speak(utter);
  }

  function handlePauseSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }

  function handleStopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }
  }

  async function handleSealAndUnlockNext() {
    if (!checkpointChoice) {
      setCheckpointFeedback('Select an answer for the Lesson Comprehension Check first.');
      return;
    }
    if (activeSeconds < minRequiredSec) {
      setCheckpointFeedback(
        `Please finish reading or listening (${activeSeconds}s / ${minRequiredSec}s active study time).`,
      );
      return;
    }
    if (!scrolledToBottom && !listenedAudio) {
      setCheckpointFeedback(
        'Scroll to the bottom of the lesson (or finish listening to the audio narration) before sealing.',
      );
      return;
    }
    if (checkpointChoice !== activeCheckpoint.correctKey) {
      setCheckpointFeedback(
        'That answer does not match the teaching above—re-read or listen carefully and try again.',
      );
      return;
    }

    const mintedSeal = createVerifiedModuleSeal({
      existingSeals: seals,
      moduleNumber: activeModule.number,
      minRequiredSeconds: minRequiredSec,
      activeSeconds,
      scrolledToBottom,
      listenedAudio,
      checkpointAnswer: checkpointChoice,
      expectedCheckpointKey: activeCheckpoint.correctKey,
    });

    if (!mintedSeal) {
      setCheckpointFeedback('Cryptographic seal check failed—complete lessons sequentially.');
      return;
    }

    const nextSeals = [
      ...seals.filter((s) => s.moduleNumber !== activeModule.number),
      mintedSeal,
    ].sort((a, b) => a.moduleNumber - b.moduleNumber);

    setSeals(nextSeals);
    await saveEncryptedAcademyVault(nextSeals, graduations);
    setCheckpointFeedback(null);

    if (activeModule.number < ACADEMY_MODULES.length) {
      setActiveModuleNum(activeModule.number + 1);
    } else {
      setSubTab('exam');
    }
  }

  const activeTrack = PREQUALIFICATION_TRACKS[activeTrackId];
  const selectedHouse = houses.find((h) => h.name === selectedHouseName) ?? houses[0];
  const houseHeadSigner = selectedHouse ? selectedHouse.houseHead : 'House Elder Co-Signer';
  const allNineLessonsSealed = studiedModuleNums.length === ACADEMY_MODULES.length;

  const activeGradCert =
    graduations.find((g) => g.certId === selectedGradCertId) ?? graduations[0] ?? null;

  const selectedBatchListing =
    listings.find((l) => l.id === selectedBatchListingId) ?? listings[0] ?? null;

  useEffect(() => {
    let mounted = true;
    if (activeGradCert?.qrToken) {
      QRCode.toDataURL(activeGradCert.qrToken, { width: 170, margin: 1 })
        .then((url) => {
          if (mounted) setGradQrDataUrl(url);
        })
        .catch(() => {
          if (mounted) setGradQrDataUrl('');
        });
    } else {
      setGradQrDataUrl('');
    }
    return () => {
      mounted = false;
    };
  }, [activeGradCert]);

  useEffect(() => {
    let mounted = true;
    if (selectedBatchListing?.certToken) {
      QRCode.toDataURL(selectedBatchListing.certToken, { width: 160, margin: 1 })
        .then((url) => {
          if (mounted) setBatchQrDataUrl(url);
        })
        .catch(() => {
          if (mounted) setBatchQrDataUrl('');
        });
    } else {
      setBatchQrDataUrl('');
    }
    return () => {
      mounted = false;
    };
  }, [selectedBatchListing]);

  function handleSwitchTrack(nextTrack: AcademyTrackId) {
    setActiveTrackId(nextTrack);
    setCheckedHeartItems([]);
    setAnswers({});
    setExamSubmitted(false);
    setLastEvaluation(null);
  }

  function toggleHeartItem(idx: number) {
    setCheckedHeartItems((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  }

  async function handleSubmitExam(e: React.FormEvent) {
    e.preventDefault();
    if (!allNineLessonsSealed || !graduateName.trim()) return;
    const totalCount = activeTrack.questions.length;
    if (checkedHeartItems.length < activeTrack.heartCheckRubric.length) return;
    if (Object.keys(answers).length < totalCount) return;

    let correctCount = 0;
    const failedZeroTolerance: string[] = [];

    for (const q of activeTrack.questions) {
      const chosen = answers[q.id];
      if (chosen === q.correctKey) {
        correctCount += 1;
      } else if (q.mandatoryZeroTolerance) {
        failedZeroTolerance.push(
          `Q${q.number} (${
            q.mandatoryZeroTolerance === 'SAFEGUARDING'
              ? 'Mandatory Safeguarding Bypass'
              : 'Mandatory Zero-Usury Standard'
          })`,
        );
      }
    }

    const scorePct = Math.round((correctCount / totalCount) * 100);
    const passed = scorePct >= 85 && failedZeroTolerance.length === 0;
    setExamSubmitted(true);

    if (!passed) {
      setLastEvaluation({
        passed: false,
        scorePct,
        correctCount,
        totalCount,
        failedZeroTolerance,
      });
      return;
    }

    const cleanName = graduateName.trim();
    const now = new Date();
    const exp = new Date(now.getTime() + activeTrack.validityDays * 86400 * 1000);
    const saltedHash = sha256Hex(`${cleanName}|${selectedHouseName}|${now.toISOString()}`);
    const saltedCovenantId = `GSH-ID-${saltedHash.slice(0, 10).toUpperCase()}`;
    const batchCode = `PREQUAL-TRACK-${activeTrack.id}-${saltedCovenantId}`;

    const qrToken = onIssueGraduationQr({
      merchantName: `${cleanName} (Track ${activeTrack.id})`,
      houseName: selectedHouseName,
      pillarId: activeTrack.defaultPillarId,
      mountain: activeTrack.defaultMountain,
      batchCode,
      validDays: activeTrack.validityDays,
    });

    const certId = `PREQ-T${activeTrack.id}-${now.getFullYear()}-${String(
      graduations.length + 1,
    ).padStart(3, '0')}`;

    const wormDigest = sha256Hex(`${latestAuditHash}|${certId}|${qrToken}`);

    const mintedCert: IssuedGraduationCertificate = {
      certId,
      trackId: activeTrack.id,
      trackTitle: activeTrack.fullTitle,
      graduateName: cleanName,
      saltedCovenantId,
      houseName: selectedHouseName,
      chapterName: activeChapterName,
      houseHeadSigner,
      stewardSigner: stewardSigner.trim() || 'Regional Standards Steward',
      scorePct,
      issuedAtIso: now.toISOString().slice(0, 10),
      expiresAtIso: exp.toISOString().slice(0, 10),
      issuerKid: certifierKid,
      wormDigest,
      qrToken,
    };

    const nextGrads = [mintedCert, ...graduations];
    setGraduations(nextGrads);
    await saveEncryptedAcademyVault(seals, nextGrads);
    setSelectedGradCertId(mintedCert.certId);
    setLastEvaluation({
      passed: true,
      scorePct,
      correctCount,
      totalCount,
      failedZeroTolerance: [],
      mintedCert,
    });
  }

  const allHeartChecked = checkedHeartItems.length === activeTrack.heartCheckRubric.length;
  const allQuestionsAnswered = Object.keys(answers).length === activeTrack.questions.length;

  const localizedOverlay =
    language !== 'EN' ? LOCALIZED_MODULES[language][activeModule.number] : null;
  const displayTitle = localizedOverlay ? localizedOverlay.title : activeModule.title;
  const displaySubtitle = localizedOverlay ? localizedOverlay.subtitle : activeModule.subtitle;
  const displayTakeaway = localizedOverlay
    ? localizedOverlay.keyTakeaway
    : activeModule.keyTakeaway;
  const checkpointLang = activeCheckpoint.byLang[language];

  const timeMet = activeSeconds >= minRequiredSec;
  const engagementMet = scrolledToBottom || listenedAudio;
  const checkpointReady =
    isCurrentModuleAlreadySealed ||
    (timeMet && engagementMet && checkpointChoice !== null);

  return (
    <div
      className="space-y-6 select-none"
      onCopy={(e) => {
        if (subTab === 'exam') e.preventDefault();
      }}
    >
      {/* ACADEMY HERO & LANGUAGE BAR */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0b1f3b] via-[#13315c] to-[#1a3f73] p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2.5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                <GraduationCap className="h-3.5 w-3.5" />
                {ui.badgeTitle}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#f4e6c8]">
                <Lock className="h-3 w-3 text-[#f4d08a]" />
                {ui.encryptedNotice}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Automated Read / Listen Teachings, Anti-Shortcut Gate &amp;{' '}
              <span className="text-[#f4d08a]">Encrypted QR Certification</span>
            </h2>
            <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
              Read or listen to each lesson in sequence, complete the active study timer and
              comprehension check to decrypt the next module, and pass your assessment to unlock
              consecrated shop creation.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl bg-white/10 p-3.5 text-xs ring-1 ring-white/15">
            <div className="font-bold text-[#f4d08a]">AES-256-GCM Encrypted Progress</div>
            <div className="text-slate-200">
              Sealed Modules:{' '}
              <span className="font-extrabold text-white">
                {vaultLoaded ? studiedModuleNums.length : '…'} / {ACADEMY_MODULES.length}
              </span>
            </div>
            <div className="text-slate-200">
              Signed QR Certificates:{' '}
              <span className="font-extrabold text-emerald-300">{graduations.length}</span>
            </div>
          </div>
        </div>

        {/* MULTI-LANGUAGE LESSON & AUDIO SWITCHER (ENGLISH DEFAULT) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-2.5 text-xs ring-1 ring-white/15">
          <div className="inline-flex items-center gap-2 font-bold text-[#f4e6c8]">
            <Globe2 className="h-4 w-4 text-[#f4d08a]" />
            <span>{ui.languageLabel}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGE_LIST.map((lp) => {
              const active = language === lp.code;
              return (
                <button
                  key={lp.code}
                  type="button"
                  onClick={() => onChangeLanguage(lp.code)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'bg-[#c8963e] text-white shadow-xs'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {lp.label}
                  {lp.code === 'EN' ? ' (Default)' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* SUB-NAVIGATION */}
        <div className="mt-5 flex flex-wrap gap-2">
          {[
            {
              id: 'curriculum' as const,
              label: `1. Automated Lessons (${studiedModuleNums.length}/9 Sealed)`,
              icon: BookOpen,
            },
            {
              id: 'exam' as const,
              label: allNineLessonsSealed
                ? '2. Assessment Gate (Unlocked ✓)'
                : `2. Assessment Gate (Locked ${studiedModuleNums.length}/9)`,
              icon: allNineLessonsSealed ? ClipboardCheck : Lock,
            },
            {
              id: 'certificates' as const,
              label: `3. Encrypted QR Certificates (${graduations.length})`,
              icon: Award,
            },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? 'bg-[#c8963e] text-white shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: AUTOMATED SEQUENTIAL READ / LISTEN CURRICULUM */}
      {subTab === 'curriculum' && (
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Sequential Encrypted Module Sidebar */}
          <aside className="space-y-2 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Sequential Encrypted Chain (1 → 9)
              </div>
              <div className="mt-3 space-y-1.5">
                {ACADEMY_MODULES.map((mod) => {
                  const sealed = studiedModuleNums.includes(mod.number);
                  const unlocked = mod.number === 1 || studiedModuleNums.includes(mod.number - 1);
                  const active = activeModuleNum === mod.number;
                  const modLoc =
                    language !== 'EN' ? LOCALIZED_MODULES[language][mod.number] : null;
                  return (
                    <button
                      key={mod.number}
                      type="button"
                      onClick={() => setActiveModuleNum(mod.number)}
                      className={`flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left text-xs transition ${
                        active
                          ? 'bg-[#13315c] text-white shadow-xs'
                          : unlocked
                            ? 'text-slate-800 hover:bg-slate-100'
                            : 'bg-slate-50 text-slate-400'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          sealed
                            ? 'bg-emerald-600 text-white'
                            : unlocked
                              ? active
                                ? 'bg-[#c8963e] text-white'
                                : 'bg-amber-100 text-[#8a5d14]'
                              : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {sealed ? '✓' : unlocked ? mod.number : '🔒'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold leading-snug">
                          Module {mod.number}: {modLoc ? modLoc.title : mod.title}
                        </div>
                        <div
                          className={`mt-0.5 text-[10px] ${
                            active ? 'text-[#f4d08a]' : 'text-slate-500'
                          }`}
                        >
                          {sealed
                            ? 'Cryptographically Sealed ✓'
                            : unlocked
                              ? 'Decrypted & Ready'
                              : 'AES-256-GCM Locked'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Encrypted / Decrypted Lesson Reader & Audio Player */}
          <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
            {!isCurrentModuleUnlocked ? (
              <div className="space-y-4 rounded-2xl border-2 border-dashed border-amber-300 bg-[#fbf8f1] p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#13315c] text-[#f4d08a]">
                  <Lock className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-extrabold text-[#13315c]">
                  Module {activeModule.number}: {ui.lockedModuleTitle}
                </h3>
                <p className="mx-auto max-w-lg text-xs leading-relaxed text-slate-700">
                  {ui.lockedModuleDesc}
                </p>
                {lockedCipherPreview && (
                  <div className="mx-auto max-w-xl overflow-hidden rounded-xl bg-slate-900 p-3 text-left font-mono text-[10px] break-all text-emerald-400">
                    {lockedCipherPreview.slice(0, 220)}…
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setActiveModuleNum(Math.min(9, studiedModuleNums.length + 1))}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#13315c] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1b4378]"
                >
                  <KeyRound className="h-4 w-4 text-[#f4d08a]" />
                  Go to Next Active Lesson (Module {Math.min(9, studiedModuleNums.length + 1)})
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-[#13315c] px-2.5 py-1 text-xs font-extrabold text-[#f4d08a]">
                      Module {activeModule.number} of {ACADEMY_MODULES.length}
                    </span>
                    <span className="rounded-full bg-amber-50 px-3 py-0.5 text-xs font-bold text-[#8a5d14] ring-1 ring-[#c8963e]/30">
                      {activeModule.scriptureFocus}
                    </span>
                  </div>
                  {decryptedSealTag && (
                    <span className="font-mono text-[10px] font-semibold text-emerald-700">
                      AES-256-GCM Unsealed ({decryptedSealTag}…)
                    </span>
                  )}
                </div>

                {/* AUTOMATED AUDIO NARRATION ("LISTEN TO LESSON") BAR */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#13315c]/15 bg-[#f8f6f1] p-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#13315c] text-[#f4d08a]">
                      <Volume2 className="h-4 w-4" />
                    </div>
                    <div className="text-xs">
                      <div className="font-extrabold text-[#13315c]">
                        {isSpeaking && !isPaused ? ui.listeningActive : ui.listenBtn}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        Voice Locale: <strong>{SPEECH_LOCALE_BY_LANG[language]}</strong> • Read or
                        Listen to complete lesson
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={speechRate}
                      onChange={(e) => setSpeechRate(Number(e.target.value))}
                      aria-label="Audio speed"
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-[#13315c]"
                    >
                      <option value={0.9}>0.9x</option>
                      <option value={1}>1.0x</option>
                      <option value={1.15}>1.15x</option>
                    </select>

                    {!isSpeaking || isPaused ? (
                      <button
                        type="button"
                        onClick={handlePlayOrResumeSpeech}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1b4378]"
                      >
                        <Play className="h-3.5 w-3.5 text-[#f4d08a]" />
                        {isPaused ? 'Resume' : ui.listenBtn}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePauseSpeech}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#c8963e] px-3.5 py-2 text-xs font-extrabold text-white"
                      >
                        <Pause className="h-3.5 w-3.5" />
                        {ui.pauseBtn}
                      </button>
                    )}

                    {isSpeaking && (
                      <button
                        type="button"
                        onClick={handleStopSpeech}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        <Square className="h-3 w-3" />
                        {ui.stopBtn}
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-[#13315c] sm:text-2xl">
                    {displayTitle}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#8a5d14]">{displaySubtitle}</p>
                </div>

                {/* SCROLL-TRACKED LESSON CONTENT CONTAINER */}
                <div
                  ref={readerScrollRef}
                  onScroll={handleReaderScroll}
                  className="max-h-[430px] space-y-5 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5"
                >
                  {localizedOverlay && (
                    <div className="space-y-3 rounded-xl border border-[#c8963e]/40 bg-white p-4">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8a5d14]">
                        {LANGUAGE_LIST.find((l) => l.code === language)?.label} Lesson Translation
                      </div>
                      {localizedOverlay.paragraphs.map((p, idx) => (
                        <p key={idx} className="text-sm leading-relaxed text-slate-800">
                          {p}
                        </p>
                      ))}
                    </div>
                  )}

                  {activeModule.sections.map((sec) => (
                    <div key={sec.code} className="space-y-2.5">
                      <h4 className="text-base font-extrabold text-[#13315c]">
                        {sec.code} {sec.heading}
                      </h4>
                      {sec.paragraphs.map((p, idx) => (
                        <p key={idx} className="text-sm leading-relaxed text-slate-700">
                          {p}
                        </p>
                      ))}
                      {sec.bullets && (
                        <div className="mt-3 grid gap-2.5">
                          {sec.bullets.map((b, bIdx) => (
                            <div
                              key={bIdx}
                              className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed"
                            >
                              <div className="font-extrabold text-[#13315c]">{b.title}</div>
                              <p className="mt-1 text-slate-700">{b.text}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {activeModule.table && (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                      <div className="border-b border-slate-200 bg-[#0b1f3b] px-4 py-2.5 text-xs font-extrabold text-[#f4d08a]">
                        {activeModule.table.caption}
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
                          <tr>
                            {activeModule.table.headers.map((h) => (
                              <th key={h} className="px-3.5 py-2.5 font-extrabold">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {activeModule.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="align-top hover:bg-slate-50/70">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-3.5 py-2.5 leading-relaxed ${
                                    cIdx === 0 ? 'font-bold text-[#13315c]' : 'text-slate-700'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#c8963e]/40 bg-[#fbf8f1] p-4 text-xs">
                    <div className="font-extrabold uppercase tracking-wider text-[#8a5d14]">
                      Module {activeModule.number} Covenant Takeaway
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#13315c]">{displayTakeaway}</p>
                  </div>
                </div>

                {/* ANTI-SHORTCUT VERIFICATION + PER-MODULE CHECKPOINT QUESTION */}
                <div className="space-y-4 rounded-2xl border-2 border-[#13315c]/20 bg-[#fbf8f1] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#13315c]">
                      <ShieldCheck className="h-4 w-4 text-[#c8963e]" />
                      {ui.antiShortcutTitle}
                    </div>
                    {isCurrentModuleAlreadySealed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Lesson Seal Verified
                      </span>
                    )}
                  </div>

                  {/* Two Progress Bars: Active Study Time & Scroll/Audio Reach */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-600">{ui.studyTimeLabel}</span>
                        <span className={timeMet ? 'text-emerald-700' : 'text-[#8a5d14]'}>
                          {Math.min(activeSeconds, minRequiredSec)}s / {minRequiredSec}s{' '}
                          {timeMet ? '✓' : ''}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full transition-all ${
                            timeMet ? 'bg-emerald-600' : 'bg-[#c8963e]'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.round((activeSeconds / minRequiredSec) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-600">{ui.scrollOrListenLabel}</span>
                        <span className={engagementMet ? 'text-emerald-700' : 'text-[#8a5d14]'}>
                          {engagementMet ? ui.scrollDone : ui.scrollPending}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full transition-all ${
                            engagementMet ? 'w-full bg-emerald-600' : 'w-1/3 bg-[#c8963e]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Comprehension Checkpoint Question */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="text-xs font-extrabold uppercase text-[#8a5d14]">
                      {ui.checkpointTitle}
                    </div>
                    <p className="mt-1 text-sm font-bold text-[#13315c]">
                      {checkpointLang.question}
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {checkpointLang.options.map((opt) => {
                        const selected = checkpointChoice === opt.key;
                        return (
                          <label
                            key={opt.key}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition ${
                              selected
                                ? 'border-[#13315c] bg-amber-50/50 font-bold ring-1 ring-[#13315c]'
                                : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`chk-mod-${activeModule.number}`}
                              checked={selected}
                              onChange={() => {
                                setCheckpointChoice(opt.key);
                                setCheckpointFeedback(null);
                              }}
                              className="mt-0.5 accent-[#13315c]"
                            />
                            <span>
                              <strong>{opt.key})</strong> {opt.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {checkpointFeedback && (
                      <p className="mt-2.5 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">
                        {checkpointFeedback}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      disabled={activeModule.number === 1}
                      onClick={() => setActiveModuleNum((n) => Math.max(1, n - 1))}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      ← Previous
                    </button>

                    <button
                      type="button"
                      disabled={!checkpointReady}
                      onClick={() => void handleSealAndUnlockNext()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#c8963e] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#b08030] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <KeyRound className="h-4 w-4" />
                      {ui.unlockNextBtn}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>
        </section>
      )}

      {/* TAB 2: ROLE-SPECIFIC ASSESSMENT GATE (LOCKED UNTIL ALL 9 ENCRYPTED SEALS EXIST) */}
      {subTab === 'exam' && (
        <section className="space-y-6">
          {!allNineLessonsSealed ? (
            <div className="rounded-3xl border-2 border-amber-300 bg-[#fbf8f1] p-8 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#13315c] text-[#f4d08a]">
                <Lock className="h-7 w-7" />
              </div>
              <h3 className="mt-3 text-xl font-extrabold text-[#13315c]">{ui.examLockedTitle}</h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-slate-700 sm:text-sm">
                {ui.examLockedDesc}
              </p>
              <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-1.5">
                {ACADEMY_MODULES.map((m) => {
                  const done = studiedModuleNums.includes(m.number);
                  return (
                    <span
                      key={m.number}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                        done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {done ? '✓' : m.number}
                    </span>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveModuleNum(Math.min(9, studiedModuleNums.length + 1));
                  setSubTab('curriculum');
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#13315c] px-5 py-3 text-xs font-extrabold text-white hover:bg-[#1b4378]"
              >
                <BookOpen className="h-4 w-4 text-[#f4d08a]" />
                Continue Module {Math.min(9, studiedModuleNums.length + 1)} Now →
              </button>
            </div>
          ) : (
            <>
              {/* Track Selector Cards */}
              <div className="grid gap-3 md:grid-cols-3">
                {(['A', 'B', 'C'] as AcademyTrackId[]).map((tid) => {
                  const tr = PREQUALIFICATION_TRACKS[tid];
                  const selected = activeTrackId === tid;
                  const earned = graduations.some((g) => g.trackId === tid);
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => handleSwitchTrack(tid)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        selected
                          ? 'border-[#c8963e] bg-[#13315c] text-white shadow-md ring-2 ring-[#c8963e]'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            selected ? 'bg-[#c8963e] text-white' : 'bg-slate-100 text-[#13315c]'
                          }`}
                        >
                          Track {tid} • 8 Questions
                        </span>
                        {earned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            Certified
                          </span>
                        )}
                      </div>
                      <div className="mt-2 text-sm font-extrabold">{tr.fullTitle}</div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          selected ? 'text-slate-200' : 'text-slate-600'
                        }`}
                      >
                        {tr.unlocksSummary}
                      </p>
                    </button>
                  );
                })}
              </div>

              {lastEvaluation && (
                <div
                  className={`rounded-2xl border p-5 ${
                    lastEvaluation.passed
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                      : 'border-amber-300 bg-amber-50 text-amber-950'
                  }`}
                >
                  {lastEvaluation.passed && lastEvaluation.mintedCert ? (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-base font-extrabold text-emerald-900">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          Commissioned &amp; Encrypted! {lastEvaluation.mintedCert.trackTitle} (
                          {lastEvaluation.scorePct}%)
                        </div>
                        <p className="text-xs text-emerald-900/90">
                          Ed25519 + COSE/CBOR QR Credential{' '}
                          <strong className="font-mono">{lastEvaluation.mintedCert.certId}</strong>{' '}
                          is signed, encrypted in your AES-256-GCM vault, and anchored to the WORM
                          chain.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSubTab('certificates')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-900"
                        >
                          <Award className="h-4 w-4" />
                          View Official QR Certificate
                        </button>
                        {activeTrackId === 'B' && (
                          <button
                            type="button"
                            onClick={onOpenSellerGate}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1b4378]"
                          >
                            <Sparkles className="h-4 w-4 text-[#f4d08a]" />
                            Open Your Consecrated Shop Now →
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                        <AlertTriangle className="h-5 w-5 text-amber-700" />
                        Score: {lastEvaluation.scorePct}% ({lastEvaluation.correctCount}/
                        {lastEvaluation.totalCount}) — Review Required Before Certification
                      </div>
                      <p className="text-xs text-amber-900/90">
                        Passing requires at least <strong>85% (7/8)</strong> overall AND{' '}
                        <strong>100% accuracy</strong> on Zero-Usury &amp; Safeguarding Bypass items.
                        {lastEvaluation.failedZeroTolerance.length > 0 && (
                          <>
                            {' '}
                            Missed mandatory guardrail(s):{' '}
                            <strong>{lastEvaluation.failedZeroTolerance.join(', ')}</strong>.
                          </>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={(e) => void handleSubmitExam(e)} className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#13315c]">
                      Step 1 — Candidate Covenant Identity &amp; Local House Covering
                    </h3>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Lock className="h-3.5 w-3.5" />
                      AES-256-GCM Encrypted Vault + Salted Covenant ID
                    </span>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500">
                        Candidate Full Name
                      </label>
                      <input
                        required
                        value={graduateName}
                        onChange={(e) => setGraduateName(e.target.value)}
                        placeholder="e.g., Deborah Wanjiku"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500">
                        5–15 Person Local House
                      </label>
                      <select
                        value={selectedHouseName}
                        onChange={(e) => setSelectedHouseName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                      >
                        {houses.map((h) => (
                          <option key={h.id} value={h.name}>
                            {h.name} (Head: {h.houseHead})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500">
                        Commissioning Standards Steward
                      </label>
                      <input
                        value={stewardSigner}
                        onChange={(e) => setStewardSigner(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#c8963e]/40 bg-white p-5">
                  <h3 className="text-base font-extrabold text-[#13315c]">
                    Step 2 — Spiritual Readiness Heart-Check Rubric ({activeTrack.shortTitle})
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {activeTrack.heartCheckRubric.map((item, idx) => {
                      const checked = checkedHeartItems.includes(idx);
                      return (
                        <label
                          key={idx}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition ${
                            checked
                              ? 'border-[#c8963e] bg-[#fbf8f1]'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleHeartItem(idx)}
                            className="mt-0.5 h-4 w-4 accent-[#13315c]"
                          />
                          <span className="font-semibold leading-relaxed text-slate-800">
                            {item}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-[#13315c]">
                      Step 3 — {activeTrack.fullTitle} Assessment (8 Questions)
                    </h3>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#13315c]">
                      Pass Threshold: 85%+ (7/8) &amp; 100% on Safeguarding / Zero-Usury
                    </span>
                  </div>

                  <div className="space-y-4">
                    {activeTrack.questions.map((q) => {
                      const chosen = answers[q.id];
                      const isCorrect = chosen === q.correctKey;
                      return (
                        <div
                          key={q.id}
                          className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold uppercase text-[#8a5d14]">
                              Question {q.number} of {activeTrack.questions.length}
                            </span>
                            {q.mandatoryZeroTolerance && (
                              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-900">
                                {q.mandatoryZeroTolerance === 'SAFEGUARDING'
                                  ? '100% Required: Safeguarding Guardrail'
                                  : '100% Required: Zero-Usury Guardrail'}
                              </span>
                            )}
                          </div>
                          <p className="mt-1.5 text-sm font-bold leading-relaxed text-[#13315c]">
                            {q.prompt}
                          </p>

                          <div className="mt-3 space-y-2">
                            {q.options.map((opt) => {
                              const selected = chosen === opt.key;
                              return (
                                <label
                                  key={opt.key}
                                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                                    selected
                                      ? 'border-[#13315c] bg-white font-semibold ring-1 ring-[#13315c]'
                                      : 'border-slate-200 bg-white hover:border-slate-300'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`q-${q.id}`}
                                    checked={selected}
                                    onChange={() =>
                                      setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                                    }
                                    className="mt-0.5 accent-[#13315c]"
                                  />
                                  <span>
                                    <strong className="text-[#13315c]">{opt.key})</strong>{' '}
                                    {opt.text}
                                  </span>
                                </label>
                              );
                            })}
                          </div>

                          {examSubmitted && chosen && (
                            <div
                              className={`mt-3 rounded-xl p-3 text-xs ${
                                isCorrect
                                  ? 'bg-emerald-100/80 text-emerald-950'
                                  : 'bg-amber-100/90 text-amber-950'
                              }`}
                            >
                              <div className="font-extrabold">
                                {isCorrect
                                  ? '✓ Verified Correct'
                                  : '✕ Needs Review — Study Explanation Below'}
                              </div>
                              <p className="mt-0.5">{q.explanation}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={!graduateName.trim() || !allHeartChecked || !allQuestionsAnswered}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8963e] px-5 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#b08030] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {!graduateName.trim()
                      ? 'Enter Candidate Full Name Above'
                      : !allHeartChecked
                        ? `Affirm All Heart-Check Rubric Items (${checkedHeartItems.length}/4)`
                        : !allQuestionsAnswered
                          ? `Answer All 8 Questions (${Object.keys(answers).length}/8)`
                          : `Grade Track ${activeTrack.id} & Mint Encrypted Ed25519 QR Certificate`}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      )}

      {/* TAB 3: OFFICIAL CERTIFICATES & DUAL-QUALITY BATCH SEALS (TEMPLATES 1 & 2) */}
      {subTab === 'certificates' && (
        <section className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#13315c]">
                  Template 1 — Official Prequalification &amp; Commissioning Certificate
                </h3>
                <p className="text-xs text-slate-600">
                  AES-256-GCM vault-encrypted &amp; Ed25519 signed inside a ZLIB-compressed
                  COSE/CBOR QR token.
                </p>
              </div>
              {graduations.length > 1 && (
                <select
                  value={activeGradCert?.certId ?? ''}
                  onChange={(e) => setSelectedGradCertId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#13315c]"
                >
                  {graduations.map((g) => (
                    <option key={g.certId} value={g.certId}>
                      {g.certId} — {g.graduateName} (Track {g.trackId})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!activeGradCert ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <GraduationCap className="mx-auto h-10 w-10 text-[#c8963e]" />
                <h4 className="mt-2 text-base font-extrabold text-[#13315c]">
                  No Encrypted Graduation Certificate Minted Yet
                </h4>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
                  Read or listen through all 9 encrypted lessons sequentially and pass Track A, B,
                  or C to mint your Ed25519 QR Commissioning Certificate.
                </p>
                <button
                  type="button"
                  onClick={() => setSubTab(allNineLessonsSealed ? 'exam' : 'curriculum')}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#13315c] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1b4378]"
                >
                  <BookOpen className="h-4 w-4 text-[#f4d08a]" />
                  {allNineLessonsSealed
                    ? 'Take Assessment Now'
                    : `Continue Encrypted Lesson ${Math.min(9, studiedModuleNums.length + 1)}`}
                </button>
              </div>
            ) : (
              <div className="rounded-3xl border-4 border-double border-[#c8963e] bg-[#fdfbf7] p-6 shadow-md sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#c8963e]/40 pb-5">
                  <div className="space-y-1">
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#8a5d14]">
                      Goshen Christian Commerce &amp; Stewardship Portal
                    </div>
                    <h4 className="text-xl font-extrabold tracking-tight text-[#0b1f3b] sm:text-2xl">
                      OFFICIAL PREQUALIFICATION &amp; COMMISSIONING CERTIFICATE
                    </h4>
                    <p className="text-xs italic text-slate-700">
                      Covenant Seal: &ldquo;But you are a chosen people, a royal priesthood, a holy
                      nation, God&apos;s special possession...&rdquo; — 1 Peter 2:9
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 print:hidden">
                    <button
                      type="button"
                      onClick={() => onVerifyQrToken(activeGradCert.qrToken)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378]"
                    >
                      <QrCode className="h-3.5 w-3.5 text-[#f4d08a]" />
                      Verify Offline in QR Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#13315c]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#13315c] hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5 text-[#c8963e]" />
                      Print / Save PDF
                    </button>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-12">
                  <div className="space-y-4 text-xs leading-relaxed text-slate-800 md:col-span-8">
                    <p className="text-sm leading-relaxed">
                      This certifies that{' '}
                      <strong className="text-base text-[#0b1f3b]">
                        {activeGradCert.graduateName}
                      </strong>{' '}
                      (<span className="font-mono text-xs">{activeGradCert.saltedCovenantId}</span>)
                      of <strong className="text-[#13315c]">{activeGradCert.houseName}</strong>{' '}
                      (5–15 Member Relational Unit) within{' '}
                      <strong className="text-[#13315c]">{activeGradCert.chapterName}</strong> has
                      completed all 9 AES-256-GCM Encrypted Lessons, passed the{' '}
                      <strong className="text-[#8a5d14]">
                        Track {activeGradCert.trackId}: {activeGradCert.trackTitle}
                      </strong>{' '}
                      Assessment Gate ({activeGradCert.scorePct}%), and affirmed the Spiritual
                      Readiness Heart-Check Rubric.
                    </p>

                    <blockquote className="rounded-2xl border border-[#c8963e]/40 bg-white p-4 italic text-slate-800">
                      <strong className="not-italic text-[#13315c]">Covenant Pledge:</strong>{' '}
                      &ldquo;I commit before the Righteous Judge and my Local House to conduct all
                      commerce and stewardship in truth, honest weights (Proverbs 11:1), zero usury,
                      and Bezalel integrity—serving humanity as a pulpit of Christ, rejecting gossip,
                      slander, and secular litigation, submitting to Matthew 18 restoration, and
                      honoring immediate Safeguarding accountability whenever harm occurs.&rdquo;
                    </blockquote>

                    <div className="rounded-xl bg-[#0b1f3b] p-3.5 font-mono text-[11px] text-slate-200">
                      <div>
                        <span className="text-[#f4d08a]">Credential ID:</span>{' '}
                        {activeGradCert.certId} |{' '}
                        <span className="text-[#f4d08a]">Track:</span> {activeGradCert.trackId} |{' '}
                        <span className="text-[#f4d08a]">nbf:</span> {activeGradCert.issuedAtIso} |{' '}
                        <span className="text-[#f4d08a]">exp:</span> {activeGradCert.expiresAtIso}
                      </div>
                      <div className="mt-1 truncate">
                        <span className="text-[#f4d08a]">Ed25519 kid:</span>{' '}
                        {activeGradCert.issuerKid}
                      </div>
                      <div className="mt-1 truncate">
                        <span className="text-[#f4d08a]">WORM SHA-256 Digest:</span>{' '}
                        {activeGradCert.wormDigest}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#c8963e]/40 bg-white p-4 text-center md:col-span-4">
                    {gradQrDataUrl ? (
                      <img
                        src={gradQrDataUrl}
                        alt="Offline Ed25519 Commissioning QR"
                        className="h-40 w-40 rounded-lg"
                      />
                    ) : (
                      <div className="flex h-40 w-40 items-center justify-center text-xs text-slate-400">
                        Rendering QR…
                      </div>
                    )}
                    <div className="mt-2 text-[11px] font-extrabold text-[#13315c]">
                      Ed25519 + AES-256-GCM Sealed
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {activeGradCert.qrToken.length} chars • Offline Verifiable
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[#c8963e]/40 pt-5 text-xs sm:grid-cols-3">
                  <div>
                    <div className="font-serif text-sm font-bold italic text-[#0b1f3b]">
                      {activeGradCert.graduateName}
                    </div>
                    <div className="mt-1 border-t border-slate-400 pt-1 text-[11px] text-slate-600">
                      Graduate Signature • {activeGradCert.issuedAtIso}
                    </div>
                  </div>
                  <div>
                    <div className="font-serif text-sm font-bold italic text-[#0b1f3b]">
                      {activeGradCert.houseHeadSigner}
                    </div>
                    <div className="mt-1 border-t border-slate-400 pt-1 text-[11px] text-slate-600">
                      Local House Head (Vouching Co-Signer) • {activeGradCert.issuedAtIso}
                    </div>
                  </div>
                  <div>
                    <div className="font-serif text-sm font-bold italic text-[#0b1f3b]">
                      {activeGradCert.stewardSigner}
                    </div>
                    <div className="mt-1 border-t border-slate-400 pt-1 text-[11px] text-slate-600">
                      Regional Standards Steward • {activeGradCert.issuedAtIso}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {selectedBatchListing && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-[#13315c]">
                    Template 2 — Consecrated Product, Harvest Batch &amp; Service Quality Seal
                  </h3>
                  <p className="text-xs text-slate-600">
                    Accompanies peer-inspected marketplace offerings and 6-up printable QR batch
                    sticker sheets.
                  </p>
                </div>
                <select
                  value={selectedBatchListing.id}
                  onChange={(e) => setSelectedBatchListingId(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#13315c]"
                >
                  {listings.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} ({l.merchantName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-3xl border-2 border-[#13315c] bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-widest text-[#8a5d14]">
                      Goshen Standards Council — Dual Quality Certification
                    </div>
                    <h4 className="mt-0.5 text-xl font-extrabold text-[#13315c]">
                      PEER-INSPECTED OFFERING &amp; BATCH CERTIFICATE
                    </h4>
                    <p className="mt-0.5 text-xs italic text-slate-600">
                      Covenant Seal: &ldquo;The Lord detests dishonest scales, but accurate weights
                      find favor with him.&rdquo; — Proverbs 11:1
                    </p>
                  </div>
                  {selectedBatchListing.certToken && (
                    <button
                      type="button"
                      onClick={() => onVerifyQrToken(selectedBatchListing.certToken!)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#13315c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1b4378] print:hidden"
                    >
                      <QrCode className="h-3.5 w-3.5 text-[#f4d08a]" />
                      Inspect Batch QR Token
                    </button>
                  )}
                </div>

                <div className="mt-5 grid gap-6 md:grid-cols-12">
                  <div className="space-y-3.5 text-xs leading-relaxed text-slate-800 md:col-span-8">
                    <p className="text-sm leading-relaxed">
                      This certifies that{' '}
                      <strong className="text-[#0b1f3b]">{selectedBatchListing.title}</strong>,
                      produced by{' '}
                      <strong className="text-[#13315c]">{selectedBatchListing.merchantName}</strong>{' '}
                      (Steward: {selectedBatchListing.ownerName}, Mountain:{' '}
                      <strong>{selectedBatchListing.mountain}</strong>, Pillar #
                      {selectedBatchListing.pillarId}), has satisfied both full civil statutory
                      compliance and peer-inspected Kingdom purity standards for:{' '}
                      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-900">
                        [{selectedBatchListing.badges.join(' • ')}]
                      </span>
                    </p>

                    <div className="rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-slate-200">
                      Batch ID: {selectedBatchListing.id.toUpperCase()} | Consecrated (nbf):{' '}
                      {selectedBatchListing.consecratedDate} | Registry: /.well-known/jwks.json (kid:{' '}
                      {certifierKid})
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center md:col-span-4">
                    {batchQrDataUrl ? (
                      <img
                        src={batchQrDataUrl}
                        alt="Batch Dual Quality QR Seal"
                        className="h-36 w-36 rounded-lg bg-white p-1"
                      />
                    ) : (
                      <div className="flex h-36 w-36 items-center justify-center text-xs text-slate-400">
                        Verified Batch Seal
                      </div>
                    )}
                    <div className="mt-2 text-[11px] font-extrabold text-[#13315c]">
                      Dual-Quality Batch QR Seal
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
