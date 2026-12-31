import { joursTexte, normaliserPlanning, PLANNING_INITIAL, prochainTexte, rappelsAProgrammer, SEMAINE } from '../src/lib/planning';
let echecs = 0;
const ok = (c: boolean, m: string) => { console.log(c ? 'OK ' : 'ÉCHEC ', m); if (!c) echecs++; };

// Jeudi 31 décembre 2026, 05:00
const maintenant = new Date(2026, 11, 31, 5, 0);
const p = { ...PLANNING_INITIAL, meditation: { ...PLANNING_INITIAL.meditation, actif: true }, lecture: { ...PLANNING_INITIAL.lecture, actif: true, chapitres: 2 } };
const rien = { jour: '2026-12-31', meditation: false, lecture: false };

const r = rappelsAProgrammer(p, rien, { maintenant, jours: 7, passage: 'Jean 3' });
ok(r.length === 7 * 4, 'méditation et lecture, chacune avec sa relance : 4 par jour');
ok(r[0].type === 'meditation' && r[0].date.getHours() === 6 && r[0].date.getMinutes() === 30, 'premier rappel : méditation à 06:30');
ok(r.some((x) => x.type === 'meditation' && x.relance && x.date.getHours() === 8 && x.date.getMinutes() === 30), 'relance de méditation à 08:30');
ok(r.some((x) => x.type === 'lecture' && x.relance && x.date.getHours() === 22), 'relance de lecture à 22:00');
ok(rappelsAProgrammer({ ...p, lecture: { ...p.lecture, heure: 21 } }, rien, { maintenant, jours: 1 }).filter((x) => x.type === 'lecture').length === 1, 'pas de relance après 22h30');
ok(r.find((x) => x.type === 'lecture')!.corps.includes('2 chapitres') && r.find((x) => x.type === 'lecture')!.corps.includes('Jean 3'), 'texte de lecture : objectif et passage');
ok(r.every((x, i) => i === 0 || x.date >= r[i - 1].date), 'rappels triés par date');

const fait = rappelsAProgrammer(p, { ...rien, meditation: true }, { maintenant, jours: 7 });
ok(!fait.some((x) => x.type === 'meditation' && x.date.getDate() === 31), 'méditation faite : plus de rappel de méditation aujourd’hui');
ok(fait.some((x) => x.type === 'meditation' && x.date.getDate() === 1), 'mais le rappel de demain reste');

const tard = rappelsAProgrammer(p, rien, { maintenant: new Date(2026, 11, 31, 7, 0), jours: 1 });
ok(tard.length === 3 && tard[0].relance && tard[0].type === 'meditation', 'à 07:00 : la relance de méditation et la lecture (avec relance) restent aujourd’hui');

const semaine = rappelsAProgrammer({ ...p, lecture: { ...p.lecture, actif: false }, meditation: { ...p.meditation, jours: SEMAINE } }, rien, { maintenant, jours: 7 });
ok(semaine.every((x) => x.date.getDay() >= 1 && x.date.getDay() <= 5) && semaine.length === 10, 'lundi au vendredi seulement');

ok(rappelsAProgrammer(p, rien, { maintenant, max: 60 }).length === 60, 'limite du nombre de rappels respectée');
ok(rappelsAProgrammer(PLANNING_INITIAL, rien, { maintenant }).length === 0, 'aucun rappel si rien n’est activé');

const migre = normaliserPlanning(undefined, { actif: true, heure: 8, minute: 0 });
ok(migre.meditation.actif && migre.meditation.heure === 8 && !migre.lecture.actif, 'ancien rappel quotidien repris comme rappel de méditation');
ok(normaliserPlanning({ relance: false } as any).lecture.chapitres === 1, 'programme incomplet complété');
ok(joursTexte(SEMAINE) === 'Du lundi au vendredi' && joursTexte([1, 3, 5]) === 'lun., mer., ven.', 'jours en clair');
ok(prochainTexte(p.meditation, true, maintenant) === 'Prochain rappel demain à 06:30', 'prochain rappel affiché');
if (echecs) process.exit(1);
