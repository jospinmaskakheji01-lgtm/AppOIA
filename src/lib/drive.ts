/**
 * Sauvegarde dans Google Drive, dans le dossier caché propre à l'application
 * (« appDataFolder », autorisation drive.appdata). L'utilisateur ne voit pas ce
 * fichier dans son Drive et l'application n'a accès à aucun autre fichier.
 * Aucun serveur intermédiaire : l'app parle directement à l'API Google Drive.
 */
import { FichierSauvegarde } from './fusion';

export const SCOPE_DRIVE = 'https://www.googleapis.com/auth/drive.appdata';
const NOM_FICHIER = 'appoia-sauvegarde.json';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';

export class ErreurDrive extends Error {
  constructor(
    message: string,
    public statut: number,
  ) {
    super(message);
  }
}

async function appel(jeton: string, url: string, init: RequestInit = {}): Promise<Response> {
  const r = await fetch(url, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${jeton}` } });
  if (!r.ok) throw new ErreurDrive(`Google Drive a répondu ${r.status}`, r.status);
  return r;
}

export async function trouverFichier(jeton: string): Promise<string | null> {
  const q = encodeURIComponent(`name='${NOM_FICHIER}'`);
  const r = await appel(jeton, `${API}/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`);
  const j = (await r.json()) as { files?: { id: string }[] };
  return j.files?.[0]?.id ?? null;
}

export async function lireSauvegarde(jeton: string, id: string): Promise<FichierSauvegarde | null> {
  const r = await appel(jeton, `${API}/files/${id}?alt=media`);
  const j = (await r.json()) as FichierSauvegarde;
  return j?.app === 'appoia' && j.donnees ? j : null;
}

/** Crée le fichier (id absent) ou le remplace. Retourne son id. */
export async function ecrireSauvegarde(jeton: string, contenu: FichierSauvegarde, id: string | null): Promise<string> {
  const limite = 'appoia' + Math.random().toString(36).slice(2);
  const meta = id ? { name: NOM_FICHIER } : { name: NOM_FICHIER, parents: ['appDataFolder'] };
  const corps =
    `--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${limite}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(contenu)}\r\n--${limite}--`;
  const url = id ? `${UPLOAD}/files/${id}?uploadType=multipart&fields=id` : `${UPLOAD}/files?uploadType=multipart&fields=id`;
  const r = await appel(jeton, url, {
    method: id ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${limite}` },
    body: corps,
  });
  const j = (await r.json()) as { id: string };
  return j.id;
}

export async function supprimerSauvegarde(jeton: string): Promise<void> {
  const id = await trouverFichier(jeton);
  if (id) await appel(jeton, `${API}/files/${id}`, { method: 'DELETE' });
}
