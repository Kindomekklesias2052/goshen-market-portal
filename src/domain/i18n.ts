export type LanguageCode = 'EN' | 'SW' | 'FR' | 'ES';

export interface LanguagePack {
  code: LanguageCode;
  label: string;
  tagline: string;
  searchPlaceholder: string;
  nav: {
    marketplace: string;
    requests: string;
    talents: string;
    houses: string;
    declaration: string;
    legislation: string;
    qrTrust: string;
    standards: string;
    governance: string;
    academy: string;
    shopCockpit: string;
    memberBarter: string;
    chamaLedger: string;
    courierHub: string;
    harvestEvents: string;
    plansReceipts: string;
  };
  heroBadge: string;
  heroTitleStart: string;
  heroTitleHighlight: string;
  exploreDeals: string;
  becomeSeller: string;
  readDeclaration: string;
}

export const LANGUAGE_PACKS: Record<LanguageCode, LanguagePack> = {
  EN: {
    code: 'EN',
    label: 'English',
    tagline: 'Believers First, Serving All Humanity & Creation',
    searchPlaceholder:
      'Search consecrated food, off-grid solar, wellness, skilled services, owners...',
    nav: {
      marketplace: 'Marketplace',
      requests: 'Requests & Referrals',
      talents: 'Talents & Workshops',
      houses: 'Houses, Ekklesia & Co-ops',
      declaration: 'Our Declaration',
      legislation: 'Seller Gate',
      qrTrust: 'QR Verifier',
      standards: '8 Pillars',
      governance: 'Rules, Terms & Privacy',
      academy: 'Academy & Certify',
      shopCockpit: 'My Shop Cockpit',
      memberBarter: 'Orders & Barter',
      chamaLedger: 'Chama Ledger',
      courierHub: 'Courier Dispatch',
      harvestEvents: 'Harvest & Events',
      plansReceipts: 'Plans & Receipts',
    },
    heroBadge: 'First-Stop Kingdom Marketplace',
    heroTitleStart: 'Shop Consecrated Products & Services Guaranteed by',
    heroTitleHighlight: 'Legal & Kingdom Excellence',
    exploreDeals: 'Explore Verified Deals',
    becomeSeller: 'Become a Consecrated Seller',
    readDeclaration: 'Read Our Declaration',
  },
  SW: {
    code: 'SW',
    label: 'Kiswahili',
    tagline: 'Waumini Kwanza, Kutumikia Wanadamu Wote na Uumbaji',
    searchPlaceholder:
      'Tafuta chakula hai, umeme wa jua, afya asilia, huduma, wamiliki...',
    nav: {
      marketplace: 'Soko la Goshen',
      requests: 'Maombi & Rufaa',
      talents: 'Vipaji & Mafunzo',
      houses: 'Nyumba, Ekklesia & Chama',
      declaration: 'Tamko Letu',
      legislation: 'Kuwa Muuzaji',
      qrTrust: 'Hakiki QR',
      standards: 'Nguzo 8',
      governance: 'Kanuni & Faragha',
      academy: 'Chuo & Vyeti',
      shopCockpit: 'Duka Langu',
      memberBarter: 'Oda & Barter',
      chamaLedger: 'Daftari la Chama',
      courierHub: 'Usafirishaji',
      harvestEvents: 'Mavuno & Matukio',
      plansReceipts: 'Ada & Risiti',
    },
    heroBadge: 'Soko la Kwanza la Ufalme',
    heroTitleStart: 'Nunua Bidhaa na Huduma Zilizowekwa Wakfu kwa',
    heroTitleHighlight: 'Ubora wa Kisheria na Kiufalme',
    exploreDeals: 'Tazama Bidhaa Zilizohakikiwa',
    becomeSeller: 'Jiunge kama Muuzaji',
    readDeclaration: 'Soma Tamko Letu',
  },
  FR: {
    code: 'FR',
    label: 'Français',
    tagline: "Croyants d'Abord, Au Service de Toute l'Humanité et la Création",
    searchPlaceholder:
      'Rechercher produits bio, solaire hors-réseau, santé naturelle, services...',
    nav: {
      marketplace: 'Marché',
      requests: 'Demandes & Références',
      talents: 'Talents & Ateliers',
      houses: 'Maisons, Ekklesia & Co-ops',
      declaration: 'Notre Déclaration',
      legislation: 'Devenir Vendeur',
      qrTrust: 'Vérifier QR',
      standards: '8 Piliers',
      governance: 'Règles & Confidentialité',
      academy: 'Académie & Certif',
      shopCockpit: 'Ma Boutique',
      memberBarter: 'Commandes & Troc',
      chamaLedger: 'Registre Chama',
      courierHub: 'Logistique',
      harvestEvents: 'Récoltes & Événements',
      plansReceipts: 'Plans & Reçus',
    },
    heroBadge: 'Marché du Royaume — Premier Choix',
    heroTitleStart: 'Achetez des Produits et Services Consacrés Garantis par',
    heroTitleHighlight: "l'Excellence Légale & du Royaume",
    exploreDeals: 'Explorer les Offres',
    becomeSeller: 'Devenir Vendeur Consacré',
    readDeclaration: 'Lire Notre Déclaration',
  },
  ES: {
    code: 'ES',
    label: 'Español',
    tagline: 'Creyentes Primero, Sirviendo a Toda la Humanidad y la Creación',
    searchPlaceholder:
      'Buscar alimentos orgánicos, solar autónomo, salud natural, servicios...',
    nav: {
      marketplace: 'Mercado',
      requests: 'Pedidos y Referencias',
      talents: 'Talentos y Talleres',
      houses: 'Casas, Ekklesia y Co-ops',
      declaration: 'Nuestra Declaración',
      legislation: 'Ser Vendedor',
      qrTrust: 'Verificar QR',
      standards: '8 Pilares',
      governance: 'Reglas y Privacidad',
      academy: 'Academia y Certif',
      shopCockpit: 'Mi Tienda',
      memberBarter: 'Pedidos y Trueque',
      chamaLedger: 'Libro Chama',
      courierHub: 'Mensajería',
      harvestEvents: 'Cosechas y Eventos',
      plansReceipts: 'Planes y Recibos',
    },
    heroBadge: 'Mercado del Reino — Primera Parada',
    heroTitleStart: 'Compra Productos y Servicios Consagrados Garantizados por',
    heroTitleHighlight: 'Excelencia Legal y del Reino',
    exploreDeals: 'Explorar Ofertas',
    becomeSeller: 'Ser Vendedor Consagrado',
    readDeclaration: 'Leer Nuestra Declaración',
  },
};

export const LANGUAGE_LIST: LanguagePack[] = Object.values(LANGUAGE_PACKS);

export interface RegionalChapter {
  id: string;
  name: string;
  regionTag: string;
  hubCity: string;
}

export const REGIONAL_CHAPTERS: RegionalChapter[] = [
  { id: 'GLOBAL', name: 'Global Federated Hub', regionTag: 'All Chapters', hubCity: 'Cross-Border' },
  { id: 'EAST_AFRICA', name: 'Goshen East Africa', regionTag: 'KE / UG / TZ', hubCity: 'Nairobi • Machakos • Kampala' },
  { id: 'WEST_AFRICA', name: 'Goshen West Africa', regionTag: 'NG / GH', hubCity: 'Lagos • Accra' },
  { id: 'SOUTHERN_AFRICA', name: 'Goshen Southern Africa', regionTag: 'ZA / ZW', hubCity: 'Johannesburg • Cape Town' },
  { id: 'NORTH_AMERICA', name: 'Goshen North America', regionTag: 'US / CA', hubCity: 'Dallas • Columbus' },
  { id: 'EUROPE_DIASPORA', name: 'Goshen Europe & Diaspora', regionTag: 'UK / EU', hubCity: 'London • Diaspora Hub' },
];
