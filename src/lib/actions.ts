import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

import { versionParId } from '../data/versions';
import { formaterRef, Ref, texteRef } from './bible';

/** Regroupe des versets consécutifs d'un même chapitre en une référence « Jean 3:16-18 ». */
export function citation(refs: Ref[], version: string): string {
  const tri = [...refs].sort((a, b) => a.verset - b.verset);
  const premier = tri[0];
  const consecutifs = tri.every((r, i) => i === 0 || r.verset === tri[i - 1].verset + 1);
  const texte = tri.map((r) => texteRef(r, version)).join(consecutifs ? ' ' : ' … ');
  const ref = consecutifs
    ? formaterRef({ ...premier, fin: tri[tri.length - 1].verset })
    : `${formaterRef(premier)}, ${tri.slice(1).map((r) => r.verset).join(', ')}`;
  return `« ${texte} »\n— ${ref} (${versionParId(version).abrev})`;
}

export async function copier(texte: string): Promise<void> {
  await Clipboard.setStringAsync(texte);
}

export async function partager(texte: string): Promise<void> {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !(navigator as any).share) {
      await Clipboard.setStringAsync(texte);
      return;
    }
    await Share.share({ message: texte });
  } catch {
    // L'utilisateur a fermé la feuille de partage.
  }
}

export const LIEN_DEPOT = 'https://github.com/jospinmaskakheji01-lgtm/AppOIA';
/** Fiche Play Store, partagée depuis le profil. */
export const LIEN_APP = 'https://play.google.com/store/apps/details?id=com.lumiere.meditationbiblique';
export const LIEN_CONFIDENTIALITE = 'https://jospinmaskakheji01-lgtm.github.io/AppOIA/confidentialite.html';
export const LIEN_CONDITIONS = 'https://jospinmaskakheji01-lgtm.github.io/AppOIA/conditions.html';
