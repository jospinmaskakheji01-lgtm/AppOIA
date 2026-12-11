export type NomTheme = 'clair' | 'sombre' | 'sepia';
export type ChoixTheme = NomTheme | 'systeme';

export interface Palette {
  nom: NomTheme;
  sombre: boolean;
  fond: string;
  surface: string;
  surface2: string;
  texte: string;
  texteDoux: string;
  bordure: string;
  primaire: string;
  primaireTexte: string;
  accent: string;
  danger: string;
}

export const PALETTES: Record<NomTheme, Palette> = {
  clair: {
    nom: 'clair',
    sombre: false,
    fond: '#F6F4EF',
    surface: '#FFFFFF',
    surface2: '#EEEAE0',
    texte: '#1F2430',
    texteDoux: '#6B6F7A',
    bordure: '#E2DDD2',
    primaire: '#2F4A7A',
    primaireTexte: '#FFFFFF',
    accent: '#C8922E',
    danger: '#B3261E',
  },
  sombre: {
    nom: 'sombre',
    sombre: true,
    fond: '#12151C',
    surface: '#1B2029',
    surface2: '#252B36',
    texte: '#ECEDEF',
    texteDoux: '#9AA0AC',
    bordure: '#2E3542',
    primaire: '#8FB0E8',
    primaireTexte: '#0E1420',
    accent: '#E0B15A',
    danger: '#F2B8B5',
  },
  sepia: {
    nom: 'sepia',
    sombre: false,
    fond: '#F3E9D6',
    surface: '#FBF4E6',
    surface2: '#EADBC0',
    texte: '#3B2F22',
    texteDoux: '#7A6A55',
    bordure: '#DCCBAA',
    primaire: '#7A4E2A',
    primaireTexte: '#FFF8EE',
    accent: '#A8742F',
    danger: '#9C2B1E',
  },
};

/** Couleurs de surlignage : fond en mode clair / en mode sombre. */
export const SURLIGNAGES: { id: string; clair: string; sombre: string }[] = [
  { id: 'jaune', clair: '#FFF0A8', sombre: '#5C5220' },
  { id: 'vert', clair: '#CDEFC4', sombre: '#2E4F2A' },
  { id: 'bleu', clair: '#C9E2FA', sombre: '#24405C' },
  { id: 'rose', clair: '#F8CFE0', sombre: '#5A2A40' },
  { id: 'orange', clair: '#FFD9B0', sombre: '#5E3C1C' },
];

export const couleurSurlignage = (id: string, p: Palette): string => {
  const s = SURLIGNAGES.find((x) => x.id === id) ?? SURLIGNAGES[0];
  return p.sombre ? s.sombre : s.clair;
};

export interface Police {
  id: string;
  nom: string;
  /** Nom de famille chargé par expo-font, ou undefined pour la police système. */
  famille?: string;
  familleGras?: string;
}

export const POLICES: Police[] = [
  { id: 'systeme', nom: 'Système' },
  { id: 'lora', nom: 'Lora', famille: 'Lora_400Regular', familleGras: 'Lora_700Bold' },
  { id: 'merriweather', nom: 'Merriweather', famille: 'Merriweather_400Regular', familleGras: 'Merriweather_700Bold' },
  { id: 'nunito', nom: 'Nunito', famille: 'Nunito_400Regular', familleGras: 'Nunito_700Bold' },
];

export const policeParId = (id: string) => POLICES.find((p) => p.id === id) ?? POLICES[0];
