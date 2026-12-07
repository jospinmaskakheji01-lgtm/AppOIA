import { fusionner, versFichier } from '../src/lib/fusion';
const base: any = { reglages: { theme: 'clair', taille: 19 }, position: { livre: 43, chapitre: 1 }, surlignages: {}, favoris: {}, notes: [], meditations: [], activite: [], chapitresLus: {}, jours: {}, utilisateur: null, premiereOuverture: 100, supprimes: {}, majReglages: 0, majPosition: 0, sauvegarde: { active: true } };
// appareil A
const A = { ...base, notes: [{ id: 'n1', texte: 'A', maj: 10, date: 10, ref: {} }, { id: 'n2', texte: 'à supprimer', maj: 5, date: 5, ref: {} }], surlignages: { '1.1.1': { couleur: 'jaune', date: 10 } }, favoris: { '43.3.16': 20 }, jours: { '2026-12-07': { secondes: 100, chapitres: 1, meditations: 0 } }, chapitresLus: { '1.1': 10 }, reglages: { theme: 'sombre', taille: 22 }, majReglages: 50, activite: [{ type: 'lecture', date: 10 }] };
// appareil B (a supprimé n2, modifié n1 plus tard, retiré le favori, autre activité)
const B = { ...base, notes: [{ id: 'n1', texte: 'B (plus récent)', maj: 30, date: 10, ref: {} }], supprimes: { 'note:n2': 40, 'fav:43.3.16': 25 }, meditations: [{ id: 'm1', type: 'perso', champs: { titre: 'M' }, date: 15 }], jours: { '2026-12-07': { secondes: 300, chapitres: 0, meditations: 1 }, '2026-12-06': { secondes: 60, chapitres: 2, meditations: 0 } }, chapitresLus: { '1.2': 12 }, reglages: { theme: 'sepia', taille: 18 }, majReglages: 40, activite: [{ type: 'meditation', date: 15 }, { type: 'lecture', date: 10 }], position: { livre: 19, chapitre: 23 }, majPosition: 60 };
const f = fusionner(A, versFichier(B).donnees);
let echecs = 0;
const ok = (c: boolean, m: string) => { console.log(c ? 'OK ' : 'ÉCHEC ', m); if (!c) echecs++; };
ok(f.notes.length === 1 && f.notes[0].texte.startsWith('B'), 'note la plus récente gagne, note supprimée reste supprimée');
ok(!f.favoris['43.3.16'], 'favori retiré sur B reste retiré');
ok(!!f.surlignages['1.1.1'], 'surlignage de A conservé');
ok(f.meditations.length === 1, 'méditation de B récupérée');
ok(f.jours['2026-12-07'].secondes === 300 && f.jours['2026-12-07'].chapitres === 1 && f.jours['2026-12-07'].meditations === 1 && !!f.jours['2026-12-06'], 'statistiques par jour fusionnées');
ok(Object.keys(f.chapitresLus).length === 2, 'chapitres lus unis');
ok(f.reglages.theme === 'sombre', 'réglages les plus récents (A) gardés');
ok(f.position.livre === 19, 'position la plus récente (B)');
ok(f.activite.length === 2, 'historique sans doublon');
ok(f.sauvegarde.active === true, 'état de sauvegarde local conservé');
const f2 = fusionner(f, versFichier(f).donnees);
ok(JSON.stringify(f2) === JSON.stringify(f), 'fusion idempotente');
if (echecs) process.exit(1);
