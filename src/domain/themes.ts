export type ThemeId =
  | 'rainbow-red'
  | 'rainbow-orange'
  | 'rainbow-yellow'
  | 'rainbow-green'
  | 'rainbow-blue'
  | 'rainbow-indigo'
  | 'rainbow-violet';

export interface CovenantThemeFoundation {
  order: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  rainbowColor: 'Red' | 'Orange' | 'Yellow' | 'Green' | 'Blue' | 'Indigo' | 'Violet';
  spectrumHex: string;
  spiritOfTheLordIsa11_2: string;
  lambVirtueRev5_12: 'Power' | 'Wealth' | 'Wisdom' | 'Might' | 'Honor' | 'Glory' | 'Blessing';
}

export interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  swatches: [string, string, string];
  /**
   * Behind-the-scenes spiritual architecture (Genesis 9:13 / Revelation 4:3 Rainbow,
   * Isaiah 11:2 Seven Spirits of the LORD, and Revelation 5:12 Seven Virtues of the Lamb).
   */
  behindTheScenes: CovenantThemeFoundation;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'rainbow-red',
    name: 'Crimson Ruby (Red)',
    subtitle: 'Deep Ruby, Burnished Gold & Warm Ivory',
    swatches: ['#dc2626', '#6b1422', '#fdf7f7'],
    behindTheScenes: {
      order: 1,
      rainbowColor: 'Red',
      spectrumHex: '#dc2626',
      spiritOfTheLordIsa11_2: 'Spirit of the LORD',
      lambVirtueRev5_12: 'Power',
    },
  },
  {
    id: 'rainbow-orange',
    name: 'Harvest Amber (Orange)',
    subtitle: 'Spiced Amber, Harvest Ochre & Linen',
    swatches: ['#f97316', '#7c2d12', '#fffaf5'],
    behindTheScenes: {
      order: 2,
      rainbowColor: 'Orange',
      spectrumHex: '#f97316',
      spiritOfTheLordIsa11_2: 'Spirit of Wisdom',
      lambVirtueRev5_12: 'Wealth',
    },
  },
  {
    id: 'rainbow-yellow',
    name: 'Sunlit Topaz (Yellow)',
    subtitle: 'Radiant Topaz Gold, Deep Bronze & Sunlight',
    swatches: ['#eab308', '#5c4209', '#fefdf4'],
    behindTheScenes: {
      order: 3,
      rainbowColor: 'Yellow',
      spectrumHex: '#eab308',
      spiritOfTheLordIsa11_2: 'Spirit of Understanding',
      lambVirtueRev5_12: 'Wisdom',
    },
  },
  {
    id: 'rainbow-green',
    name: 'Emerald Goshen (Green)',
    subtitle: 'Emerald Pasture, Olive Gold & Linen',
    swatches: ['#22c55e', '#14432a', '#f4fbf6'],
    behindTheScenes: {
      order: 4,
      rainbowColor: 'Green',
      spectrumHex: '#22c55e',
      spiritOfTheLordIsa11_2: 'Spirit of Counsel',
      lambVirtueRev5_12: 'Might',
    },
  },
  {
    id: 'rainbow-blue',
    name: 'Sapphire Waters (Blue)',
    subtitle: 'Sapphire Blue, Sanctuary Gold & Pearl',
    swatches: ['#3b82f6', '#0c4a6e', '#f3f9fd'],
    behindTheScenes: {
      order: 5,
      rainbowColor: 'Blue',
      spectrumHex: '#3b82f6',
      spiritOfTheLordIsa11_2: 'Spirit of Might',
      lambVirtueRev5_12: 'Honor',
    },
  },
  {
    id: 'rainbow-indigo',
    name: 'Royal Tabernacle (Indigo)',
    subtitle: 'Deep Royal Indigo, Crown Gold & Mist',
    swatches: ['#6366f1', '#262161', '#f5f5fc'],
    behindTheScenes: {
      order: 6,
      rainbowColor: 'Indigo',
      spectrumHex: '#6366f1',
      spiritOfTheLordIsa11_2: 'Spirit of Knowledge',
      lambVirtueRev5_12: 'Glory',
    },
  },
  {
    id: 'rainbow-violet',
    name: 'Amethyst Crown (Violet)',
    subtitle: 'Royal Amethyst, Anointing Gold & Silk',
    swatches: ['#a855f7', '#4a1d66', '#faf6fd'],
    behindTheScenes: {
      order: 7,
      rainbowColor: 'Violet',
      spectrumHex: '#a855f7',
      spiritOfTheLordIsa11_2: 'Spirit of the Fear of the LORD',
      lambVirtueRev5_12: 'Blessing',
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'rainbow-blue';

export function resolveThemeId(raw: string | null | undefined): ThemeId {
  if (raw && THEME_OPTIONS.some((t) => t.id === raw)) {
    return raw as ThemeId;
  }
  return DEFAULT_THEME_ID;
}

export function getThemeById(id: ThemeId): ThemeOption {
  return THEME_OPTIONS.find((t) => t.id === id) ?? THEME_OPTIONS[4];
}
