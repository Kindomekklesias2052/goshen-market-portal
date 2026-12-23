import { ACADEMY_MODULES, type TeachingModule } from './academy';
import type { LanguageCode } from './i18n';

export interface ModuleCheckpoint {
  moduleNumber: number;
  minActiveSeconds: number;
  correctKey: 'A' | 'B' | 'C';
  byLang: Record<
    LanguageCode,
    {
      question: string;
      options: { key: 'A' | 'B' | 'C'; text: string }[];
    }
  >;
}

export const SPEECH_LOCALE_BY_LANG: Record<LanguageCode, string> = {
  EN: 'en-US',
  SW: 'sw-KE',
  FR: 'fr-FR',
  ES: 'es-ES',
};

export interface LocalizedModuleOverlay {
  title: string;
  subtitle: string;
  paragraphs: string[];
  keyTakeaway: string;
}

export interface AcademyUiStrings {
  badgeTitle: string;
  encryptedNotice: string;
  languageLabel: string;
  listenBtn: string;
  pauseBtn: string;
  stopBtn: string;
  listeningActive: string;
  antiShortcutTitle: string;
  studyTimeLabel: string;
  scrollOrListenLabel: string;
  scrollDone: string;
  scrollPending: string;
  checkpointTitle: string;
  unlockNextBtn: string;
  lockedModuleTitle: string;
  lockedModuleDesc: string;
  examLockedTitle: string;
  examLockedDesc: string;
}

export const ACADEMY_UI_STRINGS: Record<LanguageCode, AcademyUiStrings> = {
  EN: {
    badgeTitle: 'Automated Encrypted Academy • No Shortcuts',
    encryptedNotice: 'AES-256-GCM Encrypted Lessons & Ed25519 Signed Certifications',
    languageLabel: 'Lesson & Audio Language (English Default):',
    listenBtn: 'Listen to Lesson (Audio)',
    pauseBtn: 'Pause Audio',
    stopBtn: 'Stop',
    listeningActive: 'Automated Voice Narration Playing…',
    antiShortcutTitle: 'Anti-Shortcut Verification Gate (Required to Decrypt Next Lesson)',
    studyTimeLabel: 'Active Study / Listen Time',
    scrollOrListenLabel: 'Read to End or Finish Audio',
    scrollDone: 'Verified ✓',
    scrollPending: 'Scroll through lesson or listen',
    checkpointTitle: 'Lesson Comprehension Check (Required)',
    unlockNextBtn: 'Seal Lesson Cryptographically & Decrypt Next →',
    lockedModuleTitle: 'Encrypted Lesson Payload (AES-256-GCM Sealed)',
    lockedModuleDesc:
      'Shortcuts are disabled. Read or listen through the preceding lesson and answer its comprehension check to derive the decryption seal for this module.',
    examLockedTitle: 'Assessment Gate Locked — Complete All 9 Encrypted Lessons First',
    examLockedDesc:
      'No one can skip straight to certification or opening a shop. Complete every module sequentially (read or listen + comprehension check) to unlock the Assessment Gate.',
  },
  SW: {
    badgeTitle: 'Chuo cha Mafunzo Kilichosimbwa • Hakuna Njia za Mkato',
    encryptedNotice: 'Masomo na Vyeti Vimesimbwa kwa AES-256-GCM & Sahihi ya Ed25519',
    languageLabel: 'Lugha ya Somo na Sauti:',
    listenBtn: 'Sikiliza Somo (Sauti)',
    pauseBtn: 'Sitisha Sauti',
    stopBtn: 'Simamisha',
    listeningActive: 'Usomaji wa Sauti Unacheza…',
    antiShortcutTitle: 'Lango la Uhakiki Dhidi ya Njia za Mkato',
    studyTimeLabel: 'Muda Halisi wa Kusoma / Kusikiliza',
    scrollOrListenLabel: 'Soma Hadi Mwisho au Sikiliza',
    scrollDone: 'Imethibitishwa ✓',
    scrollPending: 'Sogeza chini usome yote au sikiliza sauti',
    checkpointTitle: 'Swali la Uhakiki wa Somo (Lazima)',
    unlockNextBtn: 'Funga Somo Kiusalama & Fungua Linalofuata →',
    lockedModuleTitle: 'Somo Limesimbwa kwa AES-256-GCM',
    lockedModuleDesc:
      'Njia za mkato zimezuiwa. Soma au sikiliza somo lililotangulia na ujibu swali lake ili kufungua somo hili.',
    examLockedTitle: 'Mtihani Umefungwa — Kamilisha Masomo Yote 9 Kwanza',
    examLockedDesc:
      'Hakuna anayeweza kuruka moja kwa moja kufungua duka au kupata cheti. Kamilisha masomo yote 9 kwa mpangilio kwanza.',
  },
  FR: {
    badgeTitle: 'Académie Automatisée Chiffrée • Aucun Raccourci',
    encryptedNotice: 'Leçons Chiffrées AES-256-GCM & Certificats Signés Ed25519',
    languageLabel: 'Langue de la Leçon et Audio :',
    listenBtn: 'Écouter la Leçon (Audio)',
    pauseBtn: 'Pause Audio',
    stopBtn: 'Arrêter',
    listeningActive: 'Narration Vocale Automatisée en Cours…',
    antiShortcutTitle: 'Vérification Anti-Raccourci (Requise pour Déchiffrer la Suite)',
    studyTimeLabel: "Temps d'Étude / Écoute Actif",
    scrollOrListenLabel: "Lire jusqu'à la fin ou Écouter",
    scrollDone: 'Vérifié ✓',
    scrollPending: 'Faites défiler toute la leçon ou écoutez',
    checkpointTitle: 'Question de Compréhension de la Leçon (Obligatoire)',
    unlockNextBtn: 'Sceller la Leçon & Déchiffrer la Suivante →',
    lockedModuleTitle: 'Leçon Chiffrée (Scellée par AES-256-GCM)',
    lockedModuleDesc:
      'Les raccourcis sont désactivés. Lisez ou écoutez la leçon précédente et répondez à sa question pour déchiffrer ce module.',
    examLockedTitle: "Examen Verrouillé — Terminez d'abord les 9 Leçons Chiffrées",
    examLockedDesc:
      "Personne ne peut contourner l'étude pour ouvrir une boutique. Terminez les 9 modules dans l'ordre pour déverrouiller la certification.",
  },
  ES: {
    badgeTitle: 'Academia Automatizada Cifrada • Sin Atajos',
    encryptedNotice: 'Lecciones Cifradas AES-256-GCM y Certificados Firmados Ed25519',
    languageLabel: 'Idioma de Lección y Audio:',
    listenBtn: 'Escuchar Lección (Audio)',
    pauseBtn: 'Pausar Audio',
    stopBtn: 'Detener',
    listeningActive: 'Narración de Voz Automatizada Activa…',
    antiShortcutTitle: 'Verificación Anti-Atajos (Requerida para Descifrar la Siguiente)',
    studyTimeLabel: 'Tiempo Activo de Estudio / Escucha',
    scrollOrListenLabel: 'Leer hasta el final o Escuchar',
    scrollDone: 'Verificado ✓',
    scrollPending: 'Desplácese hasta el final o escuche el audio',
    checkpointTitle: 'Pregunta de Comprensión de la Lección (Obligatoria)',
    unlockNextBtn: 'Sellar Lección y Descifrar la Siguiente →',
    lockedModuleTitle: 'Lección Cifrada (Sellada con AES-256-GCM)',
    lockedModuleDesc:
      'Los atajos están bloqueados. Lea o escuche la lección anterior y responda su verificación para descifrar este módulo.',
    examLockedTitle: 'Evaluación Bloqueada — Complete Primero las 9 Lecciones Cifradas',
    examLockedDesc:
      'Nadie puede usar atajos para abrir una tienda. Complete los 9 módulos en orden secuencial primero.',
  },
};

export const LOCALIZED_MODULES: Record<
  Exclude<LanguageCode, 'EN'>,
  Record<number, LocalizedModuleOverlay>
> = {
  SW: {
    1: {
      title: 'Theolojia na Agizo la Goshen',
      subtitle: 'Kwa Nini Biashara Iliyowekwa Wakfu ya Ufalme Ipo',
      paragraphs: [
        'Katika Maandiko, Misri na Babeli huwakilisha mifumo ya kiuchumi inayojengwa juu ya madeni ya riba, ukiritimba wa lango moja, na utumwa wa kiuchumi. Mpango wa Mungu kwa watu Wake si kujificha kwa hofu, bali kujenga maeneo ya agano yenye ulinzi kama nchi ya Goshen ambapo Israeli walipata nuru na riziki.',
        'Katika Mwanzo 41, Yusufu aliunganisha ufunuo wa kinabii na usimamizi bora wa ghala. Lakini Mwanzo 47:13–26 inatoa tahadhari: Wamisri walipoteza fedha, mifugo, ardhi, na uhuru wao kwa msimamizi mmoja mkuu. Soko la Goshen linatunza akiba ya Yusufu huku likikataa ukiritimba wa Mwanzo 47—kila biashara ni mimbari ya kumtumikia Kristo, ikianza na waumini na kubariki wanadamu wote.',
      ],
      keyTakeaway:
        'Goshen huwalinda waumini dhidi ya madeni na ukiritimba ili biashara takatifu iwahudumie waumini kwanza na kuwabariki wanadamu wote.',
    },
    2: {
      title: 'Misingi ya Mahusiano: Nyumba za Watu 5–15 na Uwajibikaji',
      subtitle: 'Nyumba za Kimaeneo, Ekklesia na Ulinzi wa Agano',
      paragraphs: [
        'Masoko ya kidunia yanaruhusu wauzaji wasiojulikana kujificha bila uwajibikaji. Goshen inakataza biashara ya upweke isiyo na uwajibikaji na kupanga maisha ya kiuchumi ndani ya Nyumba za Mahusiano za watu 5 hadi 15 (kama mfumo wa Matendo 2–4).',
        'Hakuna mtoa huduma anayeweza kufungua duka bila Nambari ya Udhamini wa Nyumba (House Voucher Code). Aidha, mwanachama aliye chini ya uangalizi wa kichungaji anapaswa kujulisha viongozi na wananyumba kwa uwazi ili kujenga uaminifu na urejesho.',
      ],
      keyTakeaway:
        'Uaminifu wa kidijitali huanza na mahusiano ya kweli ndani ya Nyumba ya watu 5–15.',
    },
    3: {
      title: 'Mahakama za Mbinguni na Sheria za Kiroho',
      subtitle: '"Nyaraka za Mbinguni" Kabla ya Kufungua Biashara',
      paragraphs: [
        'Waebrania 12:23 inamfunua Mungu kama Hakimu wa Haki na Yeshua kama Wakili wetu wa Milele. Kabla ya kufungua duka kwenye Lango la Muuzaji (Seller Gate), mwanzilishi hukamilisha hatua 4 za usafi wa kisheria katika Mahakama za Mbinguni.',
        'Hatua hizo huvunja madhabahu za ukoo, maagano ya mamoni, majeraha ya nafsi, na kuweka agizo la Moyo (Heart-Mandate) juu ya Milima 7 ya Ushawishi. Maombi yako binafsi huhifadhiwa kwenye Kanda ya 1 (Kifaa Chako Pekee) bila kupakiwa kwenye seva.',
      ],
      keyTakeaway:
        'Biashara iliyowekwa wakfu husimama juu ya ardhi iliyosafishwa kiroho kwa damu ya Yeshua huku maombi ya siri yakibaki kwenye kifaa chako.',
    },
    4: {
      title: 'Dhamana Mbili ya Ubora katika Nguzo 8 za Goshen',
      subtitle: 'Utii wa Sheria za Nchi + Usafi wa Wana wa Mungu',
      paragraphs: [
        'Utakaso wa kiroho si kisingizio cha bidhaa hafifu. Kila bidhaa na huduma lazima itimize Dhamana Mbili ya Ubora: (1) Sheria za nchi, mizani ya haki (Mithali 11:1), usalama na dhamana, na (2) Ubora wa juu wa Ufalme unaokaguliwa na wakaguzi huru (kama viwango vya Halal na Kosher).',
        'Kilimo (Nguzo ya 4) hakiruhusu mbegu za GMO wala kemikali za sumu; Afya (Nguzo ya 3) haina pharmakeia; Nyumba (Nguzo ya 2) zinajitegemea kwa nishati safi; na Teknolojia (Nguzo ya 8) haina ufuatiliaji wa siri.',
      ],
      keyTakeaway:
        'Madai binafsi bila ukaguzi hayaruhusiwi—kila bidhaa lazima itimize sheria za nchi na ukaguzi wa usafi wa Ufalme.',
    },
    5: {
      title: 'Uhuru wa Kiuchumi wa Ufalme na Ghala la Yusufu',
      subtitle: 'Sifuri Riba, Kubadilishana Bidhaa (Barter), Chama na Ustawi Wenye Heshima',
      paragraphs: [
        'Ili kuepuka mtego wa Mwanzo 47, jukwaa hili halishikilii amana za benki za wateja na halitozi riba (usury). Kikapu cha Agano hutumia njia 4: Malipo ya Moja kwa Moja (P2P), Kubadilishana Bidhaa (Barter), Uaminifu wa Agano 0%, na Mikopo ya Pamoja ya Nyumba.',
        'Vyama vya Akiba (Table Banking / Chamas) vinamilikiwa na wanachama wenyewe bila riba kandamizi, huku vocha za Ghala la Yusufu (50% au 100%) zikitumika kwa siri wakati wa malipo bila aibu yoyote ya hadharani (Mathayo 6:3–4).',
      ],
      keyTakeaway:
        'Mtaji hubaki mikononi mwa wanachama bila riba, na msaada wa Ghala la Yusufu hulinda heshima na siri ya familia.',
    },
    6: {
      title: 'Upatanisho wa Amani, Maadili ya Ulimi na Ulinzi wa Haraka',
      subtitle: 'Hatua 3 za Mathayo 18 + Njia ya Haraka ya Ulinzi (Safeguarding Bypass)',
      paragraphs: [
        'Masengenyo, kashfa, na kupeleka ndugu mahakama za kidunia kwa migogoro ya kawaida kumekatazwa. Migogoro ya oda hutatuliwa kwa hatua 3 za Mathayo 18:15–17: (1) Mazungumzo ya faragha wawili, (2) Shahidi mkomavu asiye na upendeleo, na (3) Uamuzi wa Viongozi wa Nyumba.',
        'Hata hivyo, jamii yenye afya haikai kimya mbele ya ukatili: ulaghai wa jinai, utapeli, udhibiti wa kikatili, au unyanyasaji wa aina yoyote hufungua mara moja Njia ya Ulinzi (Safeguarding Bypass) na kuripotiwa kwenye mamlaka za sheria.',
      ],
      keyTakeaway:
        'Migogoro ya kibiashara huponywa kwa Mathayo 18, lakini utapeli na unyanyasaji hushughulikiwa mara moja kupitia Safeguarding Bypass.',
    },
    7: {
      title: 'Usimamizi wa Kidijitali na Uhuru wa Data wa Kanda 3',
      subtitle: 'Ulinzi wa Nafsi, ZKP, Kumbukumbu za WORM na Usiri wa Agano',
      paragraphs: [
        'Chini ya upako wa Bezaleli (Kutoka 31:1–5), mfumo hauna matangazo ya kufuatilia tabia wala uuzaji wa data. Data imegawanywa katika Kanda 3: Kanda ya 1 (Kifaa chako pekee), Kanda ya 2 (Nyumba na Viongozi kwa siri), na Kanda ya 3 (Orodha ya Umma na Funguo za QR).',
        'Mnyororo wa ukaguzi wa SHA-256 WORM huhifadhi alama za kriptografia (hashes) pekee bila majina au taarifa ghafi za siri, na kila mwanachama anahimizwa kuhifadhi nakala ya Backup Vault yake.',
      ],
      keyTakeaway:
        'Kifaa chako kinamiliki data yako ya siri (Kanda ya 1), huku kumbukumbu za WORM zikihifadhi alama za SHA-256 pekee.',
    },
    8: {
      title: 'Utayari wa Majukumu na Mizani ya Moyo',
      subtitle: 'Maandalizi ya Lango la Mtihani kwa Mkondo A, B na C',
      paragraphs: [
        'Kabla ya kupokea Cheti cha QR cha Ed25519, mtahiniwa huthibitisha vipengele 4 vya Mizani ya Moyo mbele ya Nyumba yake na kufanya mtihani wa maswali 8.',
        'Kiwango cha kufaulu ni angalau 85% (maswali 7 kati ya 8) PAMOJA na kupata 100% kwenye maswali yote ya Sifuri-Riba na Ulinzi wa Safeguarding. Mkondo B ni lazima kabla ya kufungua duka.',
      ],
      keyTakeaway:
        'Kuhitimu kunahitaji moyo safi mbele za Mungu na ufahamu wa 100% juu ya Sifuri-Riba na Ulinzi dhidi ya dhuluma.',
    },
    9: {
      title: 'Mfumo wa Vyeti na Mihuri ya QR ya Goshen',
      subtitle: 'Vyeti vya Ed25519 + COSE/CBOR Vinavyohakikiwa Bila Mtandao (Offline)',
      paragraphs: [
        'Kila cheti cha mhitimu na muhuri wa kundi la bidhaa husainiwa kwa Ed25519 ndani ya COSE/CBOR iliyobanwa kwa ZLIB na Base45 (`GOSHEN1:...`), kikiwa na tarehe ya kuanza (`nbf`) na kuisha (`exp`) ili kihakikiwe kwa kamera hata umeme na mtandao vikikatika.',
        'Mtoa huduma akivunja viwango vya usafi (kama kuingiza GMO au kemikali), ufunguo wake huondolewa mara moja kwenye `/.well-known/jwks.json` na kubatilisha vyeti vyake kote mtandaoni.',
      ],
      keyTakeaway:
        'Kufaulu mtihani wako kunatengeneza Cheti halisi cha Ed25519 QR kinachofungua uwezo wa kufungua duka lako.',
    },
  },
  FR: {
    1: {
      title: 'La Théologie et le Mandat de Goshen',
      subtitle: "Pourquoi le Commerce Consacré du Royaume Existe",
      paragraphs: [
        "Dans l'Écriture, l'Égypte et Babylone représentent des économies fondées sur l'endettement usuraire, la centralisation et la servitude. Le plan de Dieu n'est pas l'isolement craintif, mais des territoires d'alliance inspirés de Goshen où Israël jouissait de la lumière et de la provision.",
        "Dans Genèse 41, Joseph unit la révélation prophétique à une intendance rigoureuse, tandis que Genèse 47:13–26 met en garde contre la concentration des vivres entre les mains d'un seul intermédiaire central. En Goshen, chaque entreprise est une chaire de service : croyants d'abord, toute l'humanité et la création bénies.",
      ],
      keyTakeaway:
        'Goshen protège les familles de la dette et des monopoles afin que le commerce consacré serve le Corps du Christ et bénisse toute la création.',
    },
    2: {
      title: 'Fondations Relationnelles : Maisons Locales de 5 à 15 Personnes',
      subtitle: "Maisons Locales, Ekklesia et Redevabilité d'Alliance",
      paragraphs: [
        "Le commerce solitaire et anonyme est disqualifié en Goshen. Inspiré du kibboutz et d'Actes 2–4, l'écosystème s'organise en Maisons Locales relationnelles de 5 à 15 membres qui se multiplient lorsqu'elles grandissent.",
        "Aucune boutique ne peut ouvrir sans un Code de Parrainage de Maison Locale (House Voucher Code), et toute mesure de probation pastorale est partagée honnêtement au sein de la Maison pour préserver la confiance.",
      ],
      keyTakeaway:
        "La confiance cryptographique repose d'abord sur la redevabilité fraternelle au sein d'une Maison Locale de 5 à 15 personnes.",
    },
    3: {
      title: 'Les Cours Célestes et la Législation Spirituelle',
      subtitle: '« Les Documents du Ciel » Avant toute Occupation Commerciale',
      paragraphs: [
        "Hébreux 12:23 présente Dieu comme le Juste Juge et Yeshua comme notre Avocat Éternel. Avant d'ouvrir une boutique dans le Seller Gate, chaque fondateur accomplit 4 étapes de purification juridique dans les Cours Célestes.",
        "Ce protocole révoque les autels générationnels, les alliances avec Mammon et les trois matrices de servitude, tout en rédigeant un Mandat de Cœur sur les 7 Montagnes. Vos prières personnelles restent strictement dans la Zone 1 sur votre propre appareil.",
      ],
      keyTakeaway:
        "L'entreprise consacrée repose sur un terrain spirituel purifié par le sang de Yeshua, tandis que les prières privées demeurent dans votre coffre local Zone 1.",
    },
    4: {
      title: 'La Double Garantie de Qualité sur les 8 Piliers',
      subtitle: 'Conformité Légale Civile + Pureté des Fils de Dieu',
      paragraphs: [
        "La consécration spirituelle n'excuse jamais la médiocrité. Chaque produit ou service doit respecter (1) la loi civile, des poids justes (Proverbes 11:1) et des garanties honorées, ET (2) la pureté supérieure du Royaume vérifiée par des inspecteurs pairs (comparable à la rigueur Halal et Casher).",
        "L'agriculture exclut tout OGM et pesticide de synthèse ; la santé est sans pharmakeia ; l'habitat est autonome hors-réseau ; et la technologie Bezalel bannit tout pistage.",
      ],
      keyTakeaway:
        "Les auto-déclarations non vérifiées sont interdites : chaque sceau exige une conformité légale et une inspection par les pairs.",
    },
    5: {
      title: 'Souveraineté Économique du Royaume et Greniers de Joseph',
      subtitle: 'Zéro Usure, Troc, Chamas et Solidarité Sans Stigmatisation',
      paragraphs: [
        "Pour éviter le piège de Genèse 47, le portail n'est jamais une banque dépositaire et interdit l'usure. Le Panier d'Alliance prend en charge 4 voies : règlement P2P direct, troc de marchandises, compensation d'alliance à 0 % et crédit mutuel de Maison.",
        "Les groupes d'épargne (Chamas) restent la propriété exclusive de leurs membres, et les bons d'aide du Grenier de Joseph (50 % ou 100 %) s'appliquent en toute discrétion au panier (Matthieu 6:3–4).",
      ],
      keyTakeaway:
        "Le capital reste sans usure aux mains des membres, et l'aide du Grenier de Joseph préserve une dignité totale.",
    },
    6: {
      title: 'Restauration Paisible, Éthique de la Parole et Sauvegarde Active',
      subtitle: 'Conciliation Matthieu 18 en 3 Étapes + Contournement de Sauvegarde Immédiat',
      paragraphs: [
        "La médisance, la calomnie et les procès séculiers entre frères sont proscrits. Les différends commerciaux suivent Matthieu 18:15–17 : (1) échange privé face à face, (2) témoin mûr et impartial, (3) arbitrage réparateur des responsables de Maison.",
        "Mais une communauté saine n'est jamais passive face au mal : toute fraude criminelle, coercition, violence ou abus déclenche immédiatement le Contournement de Sauvegarde (Safeguarding Bypass) et le signalement aux autorités civiles.",
      ],
      keyTakeaway:
        'Les litiges ordinaires se règlent selon Matthieu 18, tandis que la fraude ou les abus déclenchent immédiatement la protection de Sauvegarde.',
    },
    7: {
      title: 'Intendance Numérique et Souveraineté des Données en 3 Zones',
      subtitle: "Protection de l'Âme, Preuves ZKP, Chaîne WORM et Confidentialité",
      paragraphs: [
        "Sous l'onction de Bezalel (Exode 31:1–5), le portail applique zéro pistage publicitaire et zéro revente de données. Les données sont séparées en Zone 1 (coffre privé sur appareil), Zone 2 (cercle de Maison protégé) et Zone 3 (annuaire public fédéré).",
        "La chaîne d'audit immuable SHA-256 WORM n'enregistre que des empreintes cryptographiques (jamais de données personnelles brutes), permettant l'effacement propre en cas de départ.",
      ],
      keyTakeaway:
        'Votre appareil détient vos données privées (Zone 1) et la chaîne WORM ne stocke que des condensés SHA-256.',
    },
    8: {
      title: 'Préparation par Rôle et Examen du Cœur',
      subtitle: 'Se Préparer aux Évaluations des Parcours A, B et C',
      paragraphs: [
        "Avant l'émission d'un Certificat QR Ed25519, chaque candidat valide les 4 engagements spirituels devant sa Maison Locale et réussit l'examen de 8 questions.",
        "Seuil de réussite : 85 % minimum (7/8) ET 100 % aux questions Zéro-Usure et Sauvegarde. Le Parcours B est obligatoire pour ouvrir une boutique.",
      ],
      keyTakeaway:
        "La certification exige l'intégrité du cœur et 100 % de maîtrise sur le Zéro-Usure et la Sauvegarde.",
    },
    9: {
      title: 'Cadre de Certification et Sceaux QR Hors-Ligne Goshen',
      subtitle: 'Certificats Ed25519 + COSE/CBOR Vérifiables Hors-Ligne',
      paragraphs: [
        "Chaque certificat de diplômé et sceau de lot est signé avec Ed25519 dans une enveloppe COSE/CBOR compressée ZLIB + Base45 (`GOSHEN1:...`), vérifiable à 100 % hors-ligne par caméra.",
        "En cas de fraude ou d'usage d'OGM/produits chimiques, la révocation dans `/.well-known/jwks.json` invalide instantanément les sceaux sur tout le réseau.",
      ],
      keyTakeaway:
        'Réussir votre examen génère un véritable Certificat QR Ed25519 qui déverrouille la création de votre boutique.',
    },
  },
  ES: {
    1: {
      title: 'La Teología y el Mandato de Gosén',
      subtitle: 'Por Qué Existe el Comercio Consagrado del Reino',
      paragraphs: [
        'En las Escrituras, Egipto y Babilonia representan sistemas económicos basados en deuda usuraria y servidumbre. El diseño de Dios no es el aislamiento temeroso, sino territorios de pacto como Gosén donde Israel tuvo luz y provisión.',
        'Génesis 41 une la revelación profética con la buena administración, mientras Génesis 47:13–26 advierte contra concentrar toda la provisión en un solo intermediario central. En Gosén, cada empresa es un púlpito de servicio: creyentes primero y bendición para toda la humanidad.',
      ],
      keyTakeaway:
        'Gosén protege a las familias de la deuda y los monopolios para que la empresa consagrada sirva al Cuerpo y bendiga a toda la creación.',
    },
    2: {
      title: 'Fundamentos Relacionales: Casas Locales de 5 a 15 Personas',
      subtitle: 'Casas Locales, Ekklesia y Rendición de Cuentas',
      paragraphs: [
        'El comercio anónimo y solitario queda descalificado en Gosén. Inspirado en Hechos 2–4, toda actividad se ancla en Casas Locales relacionales de 5 a 15 personas.',
        'Ningún proveedor puede publicar una tienda sin un Código de Aval de Casa Local, garantizando carácter y cobertura comunitaria real.',
      ],
      keyTakeaway:
        'La confianza criptográfica comienza con la verdad relacional en una Casa Local de 5 a 15 miembros.',
    },
    3: {
      title: 'Cortes del Cielo y Legislación Espiritual',
      subtitle: '"El Papeleo del Cielo" Antes de Abrir una Empresa',
      paragraphs: [
        'Hebreos 12:23 revela a Dios como Juez Justo y a Yeshua como nuestro Abogado Eterno. Antes de abrir tienda en Seller Gate, cada fundador completa 4 pasos de limpieza legal espiritual.',
        'Se anulan pactos con Mammón y altares generacionales, redactando un Mandato de Corazón en los 7 Montes. Sus oraciones privadas permanecen exclusivamente en la Zona 1 de su dispositivo.',
      ],
      keyTakeaway:
        'El comercio consagrado opera sobre terreno espiritual limpio, guardando las oraciones privadas únicamente en su dispositivo (Zona 1).',
    },
    4: {
      title: 'La Doble Garantía de Calidad en los 8 Pilares',
      subtitle: 'Cumplimiento Legal Civil + Pureza de los Hijos de Dios',
      paragraphs: [
        'Todo producto o servicio debe cumplir tanto la ley civil y pesas justas (Proverbios 11:1) como los estándares superiores del Reino verificados por inspectores pares (sin autodeclaraciones).',
        'Agricultura 100 % libre de transgénicos y pesticidas sintéticos, salud libre de pharmakeia, vivienda autónoma y tecnología Bezalel sin rastreo.',
      ],
      keyTakeaway:
        'Se prohíben las autodeclaraciones: cada sello requiere cumplimiento legal e inspección independiente por pares.',
    },
    5: {
      title: 'Soberanía Económica del Reino y Alfolíes de José',
      subtitle: 'Cero Usura, Trueque, Chamas y Bienestar Digno',
      paragraphs: [
        'El portal jamás actúa como banco custodio ni cobra usura, operando mediante liquidación P2P directa, trueque de bienes, compensación 0 % y crédito mutuo.',
        'Los grupos de ahorro pertenecen a sus miembros y los vales del Alfolí de José (50 % o 100 %) se canjean en privado sin estigma público (Mateo 6:3–4).',
      ],
      keyTakeaway:
        'El capital permanece libre de usura y la ayuda del Alfolí de José protege la dignidad familiar.',
    },
    6: {
      title: 'Restauración Pacífica y Salvaguarda Activa',
      subtitle: 'Conciliación Mateo 18 en 3 Etapas + Derivación Inmediata de Salvaguarda',
      paragraphs: [
        'El chisme, la calumnia y los litigios seculares entre hermanos están prohibidos; las disputas comerciales siguen las 3 etapas restaurativas de Mateo 18:15–17.',
        'Pero ante fraude criminal, coerción o abuso físico, espiritual, emocional o financiero, se activa de inmediato el Bypass de Salvaguarda y el reporte a las autoridades civiles.',
      ],
      keyTakeaway:
        'Las disputas comerciales se sanan por Mateo 18, pero el fraude o abuso activa protección y escalamiento civil inmediato.',
    },
    7: {
      title: 'Mayordomía Digital y Soberanía de Datos en 3 Zonas',
      subtitle: 'Protección del Alma, ZKP, Cadena WORM y Confidencialidad',
      paragraphs: [
        'Bajo la unción de Bezalel (Éxodo 31:1–5), hay cero rastreadores publicitarios. Los datos se dividen en Zona 1 (dispositivo privado), Zona 2 (Casa Local protegida) y Zona 3 (directorio público).',
        'La cadena SHA-256 WORM guarda solo hashes criptográficos sin datos personales crudos.',
      ],
      keyTakeaway:
        'Su dispositivo es dueño de sus registros privados (Zona 1) y el registro WORM solo contiene hashes SHA-256.',
    },
    8: {
      title: 'Preparación por Rol y Examen del Corazón',
      subtitle: 'Preparación para las Evaluaciones de las Rutas A, B y C',
      paragraphs: [
        'Para graduarse se requiere afirmar la Rúbrica del Corazón ante su Casa Local y aprobar el examen de 8 preguntas con al menos 85 % (7/8) y 100 % en Cero-Usura y Salvaguarda.',
      ],
      keyTakeaway:
        'La certificación requiere rectitud de corazón y 100 % de claridad en Cero-Usura y Salvaguarda.',
    },
    9: {
      title: 'Marco de Certificación y Sellos QR Sin Conexión',
      subtitle: 'Credenciales Ed25519 + COSE/CBOR Verificables Offline',
      paragraphs: [
        'Cada certificado personal y sello de lote se firma con Ed25519 en formato compacto COSE/CBOR + Base45 verificable sin internet, con revocación instantánea mediante `/.well-known/jwks.json`.',
      ],
      keyTakeaway:
        'Aprobar la Ruta B emite su Certificado QR Ed25519 firmado y desbloquea la apertura de su tienda.',
    },
  },
};

export const MODULE_CHECKPOINTS: Record<number, ModuleCheckpoint> = {
  1: {
    moduleNumber: 1,
    minActiveSeconds: 20,
    correctKey: 'B',
    byLang: {
      EN: {
        question:
          'What sobering economic lesson from Genesis 47:13–26 does Goshen Commerce guard families against?',
        options: [
          { key: 'A', text: 'Storing grain during years of plenty' },
          {
            key: 'B',
            text: 'Surrendering money, livestock, land, and freedom to a single centralized gatekeeper',
          },
          { key: 'C', text: 'Serving neighbors outside the local House' },
        ],
      },
      SW: {
        question:
          'Ni mtego gani wa kiuchumi katika Mwanzo 47:13–26 ambao Biashara ya Goshen inazuia?',
        options: [
          { key: 'A', text: 'Kuhifadhi nafaka wakati wa neema' },
          {
            key: 'B',
            text: 'Kusalimisha fedha, mifugo, ardhi na uhuru kwa msimamizi mmoja mkuu wa kati',
          },
          { key: 'C', text: 'Kuwahudumia majirani kwa upendo' },
        ],
      },
      FR: {
        question:
          'Contre quel piège économique de Genèse 47:13–26 le commerce de Goshen protège-t-il les familles ?',
        options: [
          { key: 'A', text: "Stocker du grain pendant les années d'abondance" },
          {
            key: 'B',
            text: 'Céder argent, bétail, terres et liberté à un seul intermédiaire centralisé',
          },
          { key: 'C', text: 'Servir les clients avec intégrité' },
        ],
      },
      ES: {
        question:
          '¿Contra qué trampa económica de Génesis 47:13–26 protege Gosén a las familias?',
        options: [
          { key: 'A', text: 'Almacenar grano en años de abundancia' },
          {
            key: 'B',
            text: 'Entregar dinero, ganado, tierras y libertad a un único intermediario centralizado',
          },
          { key: 'C', text: 'Servir al prójimo con excelencia' },
        ],
      },
    },
  },
  2: {
    moduleNumber: 2,
    minActiveSeconds: 20,
    correctKey: 'B',
    byLang: {
      EN: {
        question:
          'Why is lone-ranger, anonymous selling disqualified in Goshen Market?',
        options: [
          { key: 'A', text: 'Because small shops cannot use QR codes' },
          {
            key: 'B',
            text: 'Every participant must be relationally known and vouched within a 5–15 person Local House',
          },
          { key: 'C', text: 'Because only corporations of 500+ staff may trade' },
        ],
      },
      SW: {
        question: 'Kwa nini biashara ya upweke isiyojulikana imekatazwa ndani ya Goshen?',
        options: [
          { key: 'A', text: 'Kwa sababu maduka madogo hayawezi kutumia QR' },
          {
            key: 'B',
            text: 'Kila mshiriki lazima ajulikane na kudhaminiwa ndani ya Nyumba ya watu 5–15',
          },
          { key: 'C', text: 'Kwa sababu kampuni kubwa pekee ndizo zinazoruhusiwa' },
        ],
      },
      FR: {
        question: 'Pourquoi le commerce anonyme et solitaire est-il disqualifié en Goshen ?',
        options: [
          { key: 'A', text: 'Parce que les petites boutiques ne peuvent pas créer de QR' },
          {
            key: 'B',
            text: 'Chaque membre doit être connu et parrainé au sein d’une Maison Locale de 5 à 15 personnes',
          },
          { key: 'C', text: 'Parce que seules les grandes multinationales sont admises' },
        ],
      },
      ES: {
        question: '¿Por qué está descalificado el comercio anónimo y solitario en Gosén?',
        options: [
          { key: 'A', text: 'Porque los pequeños talleres no usan códigos QR' },
          {
            key: 'B',
            text: 'Todo participante debe ser conocido y avalado en una Casa Local de 5 a 15 personas',
          },
          { key: 'C', text: 'Porque solo grandes corporaciones pueden vender' },
        ],
      },
    },
  },
  3: {
    moduleNumber: 3,
    minActiveSeconds: 20,
    correctKey: 'C',
    byLang: {
      EN: {
        question:
          'Where are a founder’s private Courts of Heaven prayers and personal bloodline confessions stored?',
        options: [
          { key: 'A', text: 'On the public storefront banner' },
          { key: 'B', text: 'In plain text on external advertising servers' },
          {
            key: 'C',
            text: 'Strictly in Zone 1 (Device-Only Private Vault), with only a SHA-256 hash anchoring completion',
          },
        ],
      },
      SW: {
        question:
          'Maombi binafsi ya Mahakama za Mbinguni ya mwanzilishi huhifadhiwa wapi?',
        options: [
          { key: 'A', text: 'Kwenye tangazo la hadharani la duka' },
          { key: 'B', text: 'Kwenye seva za matangazo za nje' },
          {
            key: 'C',
            text: 'Ndani ya Kanda ya 1 pekee (kwenye kifaa chako), huku alama ya SHA-256 pekee ikithibitisha',
          },
        ],
      },
      FR: {
        question:
          'Où sont stockées les prières personnelles des Cours Célestes du fondateur ?',
        options: [
          { key: 'A', text: 'Sur la vitrine publique de la boutique' },
          { key: 'B', text: 'En clair sur des serveurs publicitaires tiers' },
          {
            key: 'C',
            text: 'Strictement en Zone 1 (coffre privé sur votre appareil), avec seule une empreinte SHA-256',
          },
        ],
      },
      ES: {
        question:
          '¿Dónde se guardan las oraciones privadas de las Cortes del Cielo del fundador?',
        options: [
          { key: 'A', text: 'En el anuncio público de la tienda' },
          { key: 'B', text: 'En servidores publicitarios externos' },
          {
            key: 'C',
            text: 'Estrictamente en la Zona 1 (bóveda privada en su dispositivo), anclando solo un hash SHA-256',
          },
        ],
      },
    },
  },
  4: {
    moduleNumber: 4,
    minActiveSeconds: 20,
    correctKey: 'A',
    byLang: {
      EN: {
        question:
          'What does the Dual Quality Guarantee require before a listing can carry a Goshen quality badge?',
        options: [
          {
            key: 'A',
            text: 'Both full civil/statutory compliance (honest weights, safety, warranties) AND independent peer-inspected Kingdom purity',
          },
          { key: 'B', text: 'Unverified self-claims typed by the seller alone' },
          { key: 'C', text: 'Synthetic pesticides as long as price is cheap' },
        ],
      },
      SW: {
        question:
          'Dhamana Mbili ya Ubora inahitaji nini kabla ya bidhaa kupewa muhuri wa ubora wa Goshen?',
        options: [
          {
            key: 'A',
            text: 'Utii kamili wa sheria za nchi (mizani ya haki na usalama) PAMOJA na ukaguzi huru wa usafi wa Ufalme',
          },
          { key: 'B', text: 'Madai binafsi yasiyokaguliwa' },
          { key: 'C', text: 'Kutumia kemikali za sumu ili kupunguza bei' },
        ],
      },
      FR: {
        question:
          'Qu’exige la Double Garantie de Qualité avant qu’une offre reçoive un badge Goshen ?',
        options: [
          {
            key: 'A',
            text: 'La conformité légale civile (poids justes, sécurité) ET la pureté du Royaume inspectée par des pairs',
          },
          { key: 'B', text: 'Une simple auto-déclaration sans inspection' },
          { key: 'C', text: 'Des pesticides chimiques si le prix est bas' },
        ],
      },
      ES: {
        question:
          '¿Qué exige la Doble Garantía de Calidad para otorgar una insignia de Gosén?',
        options: [
          {
            key: 'A',
            text: 'Cumplimiento legal civil completo (pesas justas y seguridad) MÁS pureza del Reino verificada por pares',
          },
          { key: 'B', text: 'Autodeclaraciones sin verificación' },
          { key: 'C', text: 'Uso de químicos sintéticos para abaratar costos' },
        ],
      },
    },
  },
  5: {
    moduleNumber: 5,
    minActiveSeconds: 20,
    correctKey: 'B',
    byLang: {
      EN: {
        question:
          'How are Joseph Storehouse welfare subsidy vouchers (50% / 100%) redeemed in the portal?',
        options: [
          { key: 'A', text: 'With a public announcement naming the recipient family' },
          {
            key: 'B',
            text: 'Privately at Basket checkout with zero public stigma and zero interest (Matthew 6:3–4)',
          },
          { key: 'C', text: 'As a high-interest commercial payday loan' },
        ],
      },
      SW: {
        question:
          'Vocha za msaada wa Ghala la Yusufu (50% / 100%) hutumikaje ndani ya mfumo?',
        options: [
          { key: 'A', text: 'Kwa kutangaza jina la familia hadharani' },
          {
            key: 'B',
            text: 'Kwa siri wakati wa malipo kwenye Kikapu bila aibu wala riba (Mathayo 6:3–4)',
          },
          { key: 'C', text: 'Kama mkopo wenye riba kubwa ya kibiashara' },
        ],
      },
      FR: {
        question:
          'Comment les bons de solidarité du Grenier de Joseph (50 % / 100 %) sont-ils utilisés ?',
        options: [
          { key: 'A', text: 'Avec une annonce publique du nom de la famille aidée' },
          {
            key: 'B',
            text: 'En toute confidentialité au panier, sans stigmatisation ni intérêt (Matthieu 6:3–4)',
          },
          { key: 'C', text: 'Comme un prêt commercial à taux usuraires' },
        ],
      },
      ES: {
        question:
          '¿Cómo se canjean los vales de ayuda del Alfolí de José (50 % / 100 %) en el portal?',
        options: [
          { key: 'A', text: 'Publicando el nombre de la familia públicamente' },
          {
            key: 'B',
            text: 'En privado al pagar la canasta, con cero estigma y cero interés (Mateo 6:3–4)',
          },
          { key: 'C', text: 'Como un préstamo con intereses comerciales' },
        ],
      },
    },
  },
  6: {
    moduleNumber: 6,
    minActiveSeconds: 20,
    correctKey: 'C',
    byLang: {
      EN: {
        question:
          'What happens when a case involves criminal fraud, coercive control, or abuse?',
        options: [
          { key: 'A', text: 'It must stay in private Stage 1 chat for 6 months' },
          { key: 'B', text: 'It is ignored to preserve community image' },
          {
            key: 'C',
            text: 'The Immediate Safeguarding Bypass overrides mediation to protect victims, isolate evidence, and escalate to civil authorities',
          },
        ],
      },
      SW: {
        question:
          'Nini hufanyika pale kisa kinapohusisha utapeli wa jinai, udhibiti wa kikatili, au unyanyasaji?',
        options: [
          { key: 'A', text: 'Kinabaki kwenye mazungumzo ya siri kwa miezi 6' },
          { key: 'B', text: 'Kinafumbiwa macho ili kulinda jina la kikundi' },
          {
            key: 'C',
            text: 'Njia ya Haraka ya Ulinzi (Safeguarding Bypass) husimamisha upatanisho wa kawaida, kulinda waathirika na kuripoti kwa mamlaka za sheria',
          },
        ],
      },
      FR: {
        question:
          'Que se passe-t-il en cas de fraude criminelle, d’emprise coercitive ou d’abus ?',
        options: [
          { key: 'A', text: 'On attend 6 mois en discussion privée' },
          { key: 'B', text: 'On garde le silence pour protéger la réputation du groupe' },
          {
            key: 'C',
            text: 'Le Contournement de Sauvegarde Immédiat suspend la médiation, protège les victimes et saisit les autorités civiles',
          },
        ],
      },
      ES: {
        question:
          '¿Qué ocurre cuando un caso involucra fraude criminal, control coercitivo o abuso?',
        options: [
          { key: 'A', text: 'Permanece en charla privada por 6 meses' },
          { key: 'B', text: 'Se ignora para cuidar la apariencia del grupo' },
          {
            key: 'C',
            text: 'El Bypass Inmediato de Salvaguarda suspende la mediación, protege a las víctimas y escala a las autoridades civiles',
          },
        ],
      },
    },
  },
  7: {
    moduleNumber: 7,
    minActiveSeconds: 20,
    correctKey: 'B',
    byLang: {
      EN: {
        question:
          'How does the SHA-256 WORM audit chain protect privacy when a user exercises their right to erase personal records?',
        options: [
          { key: 'A', text: 'It publishes everyone’s phone numbers permanently' },
          {
            key: 'B',
            text: 'It stores only cryptographic SHA-256 hashes on the immutable log while keeping raw personal data separately erasable',
          },
          { key: 'C', text: 'It sells backups to ad brokers' },
        ],
      },
      SW: {
        question:
          'Mnyororo wa SHA-256 WORM hulindaje faragha mtu anapoamua kufuta taarifa zake binafsi?',
        options: [
          { key: 'A', text: 'Huonyesha namba za simu za kila mtu hadharani' },
          {
            key: 'B',
            text: 'Huhifadhi alama za kriptografia (SHA-256 hashes) pekee huku taarifa binafsi ghafi zikiweza kufutwa',
          },
          { key: 'C', text: 'Huuza nakala za data kwa kampuni za matangazo' },
        ],
      },
      FR: {
        question:
          'Comment la chaîne SHA-256 WORM protège-t-elle la vie privée lors de l’effacement des données personnelles ?',
        options: [
          { key: 'A', text: 'En publiant les numéros de téléphone de tous' },
          {
            key: 'B',
            text: 'En ne stockant que des empreintes SHA-256 sur le journal immuable tandis que les données brutes restent effaçables séparément',
          },
          { key: 'C', text: 'En revendant les archives à des courtiers publicitaires' },
        ],
      },
      ES: {
        question:
          '¿Cómo protege la privacidad la cadena SHA-256 WORM cuando alguien borra sus datos personales?',
        options: [
          { key: 'A', text: 'Publicando los teléfonos de todos permanentemente' },
          {
            key: 'B',
            text: 'Guardando únicamente hashes SHA-256 en el registro inmutable mientras los datos personales crudos se borran por separado',
          },
          { key: 'C', text: 'Vendiendo copias a agencias de publicidad' },
        ],
      },
    },
  },
  8: {
    moduleNumber: 8,
    minActiveSeconds: 18,
    correctKey: 'A',
    byLang: {
      EN: {
        question:
          'What score and guardrail accuracy are required to pass a Track A, B, or C Prequalification Exam?',
        options: [
          {
            key: 'A',
            text: 'At least 85% overall (7/8) AND 100% accuracy on all Zero-Usury and Safeguarding items',
          },
          { key: 'B', text: '25% overall with shortcuts enabled' },
          { key: 'C', text: 'No exam is required to open a shop' },
        ],
      },
      SW: {
        question:
          'Ni alama gani inayohitajika kufaulu Mtihani wa Uhitimu wa Mkondo A, B, au C?',
        options: [
          {
            key: 'A',
            text: 'Angalau 85% kwa jumla (7/8) PAMOJA na 100% kwenye maswali yote ya Sifuri-Riba na Ulinzi wa Safeguarding',
          },
          { key: 'B', text: '25% pekee kwa kutumia njia za mkato' },
          { key: 'C', text: 'Hakuna mtihani unaohitajika kufungua duka' },
        ],
      },
      FR: {
        question:
          'Quel score est requis pour réussir l’examen de préqualification des Parcours A, B ou C ?',
        options: [
          {
            key: 'A',
            text: 'Au moins 85 % au total (7/8) ET 100 % aux questions Zéro-Usure et Sauvegarde',
          },
          { key: 'B', text: '25 % avec des raccourcis' },
          { key: 'C', text: 'Aucun examen requis pour ouvrir une boutique' },
        ],
      },
      ES: {
        question:
          '¿Qué puntaje se exige para aprobar el examen de precalificación de las Rutas A, B o C?',
        options: [
          {
            key: 'A',
            text: 'Al menos 85 % en total (7/8) Y 100 % de exactitud en Cero-Usura y Salvaguarda',
          },
          { key: 'B', text: '25 % usando atajos' },
          { key: 'C', text: 'No hace falta examen para abrir tienda' },
        ],
      },
    },
  },
  9: {
    moduleNumber: 9,
    minActiveSeconds: 18,
    correctKey: 'C',
    byLang: {
      EN: {
        question:
          'Which cryptographic credential must be verified before a founder can unlock Seller Gate and open a shop?',
        options: [
          { key: 'A', text: 'An unverified social media profile' },
          { key: 'B', text: 'A commercial bank loan approval' },
          {
            key: 'C',
            text: 'An authentic, unrevoked Ed25519-signed Track B Consecrated Provider QR Certificate backed by all 9 encrypted lesson seals',
          },
        ],
      },
      SW: {
        question:
          'Ni cheti gani cha kriptografia kinachohitajika kabla ya mwanzilishi kufungua duka kwenye Seller Gate?',
        options: [
          { key: 'A', text: 'Akaunti ya mitandao ya kijamii isiyohakikiwa' },
          { key: 'B', text: 'Mkopo wa riba kutoka benki ya biashara' },
          {
            key: 'C',
            text: 'Cheti halisi cha Ed25519 QR cha Mkondo B (Mtoa Huduma Aliyewekwa Wakfu) baada ya kukamilisha masomo yote 9 yaliyosimbwa',
          },
        ],
      },
      FR: {
        question:
          'Quel certificat cryptographique est obligatoire avant de déverrouiller Seller Gate et d’ouvrir une boutique ?',
        options: [
          { key: 'A', text: 'Un simple profil sur les réseaux sociaux' },
          { key: 'B', text: 'Un prêt bancaire commercial' },
          {
            key: 'C',
            text: 'Un Certificat QR Ed25519 Parcours B valide et non révoqué, appuyé par les 9 sceaux de leçons chiffrées',
          },
        ],
      },
      ES: {
        question:
          '¿Qué credencial criptográfica debe verificarse antes de desbloquear Seller Gate y abrir una tienda?',
        options: [
          { key: 'A', text: 'Un perfil de redes sociales sin verificar' },
          { key: 'B', text: 'Un préstamo bancario comercial' },
          {
            key: 'C',
            text: 'Un Certificado QR Ed25519 de Ruta B auténtico y no revocado, respaldado por los 9 sellos de lecciones cifradas',
          },
        ],
      },
    },
  },
};

export function getMinStudySecondsMap(): Record<number, number> {
  const out: Record<number, number> = {};
  for (const mod of ACADEMY_MODULES) {
    out[mod.number] = MODULE_CHECKPOINTS[mod.number]?.minActiveSeconds ?? 20;
  }
  return out;
}

export function getExpectedCheckpointKeysMap(): Record<number, string> {
  const out: Record<number, string> = {};
  for (const mod of ACADEMY_MODULES) {
    out[mod.number] = MODULE_CHECKPOINTS[mod.number]?.correctKey ?? 'B';
  }
  return out;
}

/**
 * Builds the full spoken audio narration script for a module in the selected language.
 */
export function buildModuleSpeechText(mod: TeachingModule, lang: LanguageCode): string {
  if (lang !== 'EN') {
    const loc = LOCALIZED_MODULES[lang][mod.number];
    if (loc) {
      return `${loc.title}. ${loc.subtitle}. ${loc.paragraphs.join(' ')} ${loc.keyTakeaway}`;
    }
  }
  const sectionTexts = mod.sections
    .map((sec) => {
      const bullets = sec.bullets ? sec.bullets.map((b) => `${b.title}: ${b.text}`).join(' ') : '';
      return `${sec.heading}. ${sec.paragraphs.join(' ')} ${bullets}`;
    })
    .join(' ');
  return `Module ${mod.number}: ${mod.title}. ${mod.subtitle}. ${sectionTexts} Key takeaway: ${mod.keyTakeaway}`;
}
