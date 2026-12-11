/**
 * Génération de méditations hors ligne.
 *
 * Une méditation est construite à partir d'un verset : on repère le thème
 * principal du texte (mots-clés), le genre littéraire du livre, puis on
 * assemble des réflexions, applications et prières rédigées pour l'app.
 * Le résultat est déterministe : le même verset donne la même méditation.
 */
import { formaterRef, hacher, normaliser, Ref, texteRef } from '../lib/bible';
import { Genre, livreParId } from './livres';

/**
 * Réponses d'une méditation : `titre` plus une entrée par question (voir ETAPES).
 * Les anciennes méditations (observation, reflexion, application, priere,
 * resolution) sont converties à l'ouverture par `migrerChamps`.
 */
export type ChampsMeditation = { titre: string } & Record<string, string>;

export interface Question {
  cle: string;
  texte: string;
}

export interface Etape {
  id: string;
  lettre: string;
  label: string;
  consigne: string;
  questions: Question[];
  /** false pour les prolongements (Priez, Obéissez). */
  oia: boolean;
}

/**
 * Méthode O.I.A simplifiée (École d'Apollos).
 * Questions A : observation et interprétation ; questions B : application.
 * Puis « Priez » et « Obéissez ».
 */
export const ETAPES: Etape[] = [
  {
    id: 'observation',
    lettre: 'O',
    label: 'Observation',
    consigne: 'Questions A : que dit le passage ?',
    oia: true,
    questions: [
      { cle: 'o_qui', texte: 'De qui ou de quoi parlent ces versets ?' },
      { cle: 'o_exemple', texte: 'Y a-t-il un exemple à suivre ou à ne pas suivre ?' },
      { cle: 'o_ordre', texte: 'Y a-t-il un ordre auquel obéir ?' },
      { cle: 'o_promesse', texte: 'Y a-t-il une promesse ?' },
      { cle: 'o_avertissement', texte: 'Y a-t-il un avertissement ?' },
    ],
  },
  {
    id: 'interpretation',
    lettre: 'I',
    label: 'Interprétation',
    consigne: 'Questions A : que veut dire le passage ?',
    oia: true,
    questions: [
      { cle: 'i_dieu', texte: 'Ce passage m’apprend-il quelque chose sur Dieu le Père, Dieu le Fils et Dieu le Saint-Esprit ?' },
      { cle: 'i_verite', texte: 'Quelle vérité Dieu me révèle-t-il ?' },
      { cle: 'i_passages', texte: 'Y a-t-il d’autres passages de la Bible qui m’aident à comprendre ce que j’ai lu ?' },
    ],
  },
  {
    id: 'application',
    lettre: 'A',
    label: 'Application',
    consigne: 'Questions B : pour ma prière, y a-t-il quelque chose que Dieu me montre ?',
    oia: true,
    questions: [
      { cle: 'a_verset', texte: 'Quel est le verset qui m’interpelle le plus ? (le plus beau verset)' },
      { cle: 'a_repentir', texte: 'Dont j’ai à me repentir ?' },
      { cle: 'a_croire', texte: 'Auquel croire et obéir ?' },
      { cle: 'a_louer', texte: 'Pour lequel le remercier et le louer ?' },
      { cle: 'a_demande', texte: 'Pour lequel lui formuler une demande ?' },
    ],
  },
  {
    id: 'priez',
    lettre: 'P',
    label: 'Priez',
    consigne: 'Transforme en prière tout ce que tu as médité.',
    oia: false,
    questions: [
      { cle: 'p_priere', texte: 'Ma prière' },
      { cle: 'p_proclamation', texte: 'Mes proclamations, sur la base de cette méditation' },
      { cle: 'p_memoriser', texte: 'Le verset que je mémorise' },
    ],
  },
  {
    id: 'obeissez',
    lettre: '✓',
    label: 'Obéissez',
    consigne: 'Va et mets en pratique ce que Dieu t’a dit.',
    oia: false,
    questions: [{ cle: 'ob_pratique', texte: 'Ce que je vais mettre en pratique' }],
  },
];

export const TOUTES_QUESTIONS = ETAPES.flatMap((e) => e.questions);

/** Convertit une méditation enregistrée avec l'ancien format. */
export function migrerChamps(c: Record<string, string>): ChampsMeditation {
  if (!('observation' in c) && !('reflexion' in c)) return c as ChampsMeditation;
  const { observation = '', reflexion = '', application = '', priere = '', resolution = '', titre = '', ...reste } = c;
  return { ...reste, titre, o_qui: observation, i_verite: reflexion, ob_pratique: application, p_priere: priere, p_memoriser: resolution };
}

interface Theme {
  id: string;
  nom: string;
  mots: string[];
  reflexions: string[];
  applications: string[];
  prieres: string[];
}

const THEMES: Theme[] = [
  {
    id: 'amour',
    nom: 'L’amour de Dieu',
    mots: ['amour', 'aime', 'aimé', 'charite', 'bien-aime', 'compassion', 'tendresse'],
    reflexions: [
      'Ce texte rappelle que l’amour de Dieu vient en premier. Il ne répond pas à nos efforts : il les précède. Avant d’être une exigence, l’amour est un don reçu.',
      'L’amour dont parle ce passage n’est pas un sentiment passager, mais une décision fidèle. Dieu aime d’une manière qui agit, qui se donne et qui persévère.',
    ],
    applications: [
      'Pense à une personne qu’il t’est difficile d’aimer. Choisis aujourd’hui un geste concret de bonté envers elle, même discret.',
      'Prends un moment pour recevoir cet amour avant de chercher à le mériter. Écris une chose pour laquelle tu te sais aimé de Dieu.',
      'Exprime ton affection à quelqu’un de proche par un message, un appel ou un service rendu.',
    ],
    prieres: [
      'Père, merci de m’avoir aimé le premier. Apprends-moi à recevoir ton amour et à le laisser couler vers les autres, surtout vers ceux qui me sont difficiles. Amen.',
      'Seigneur, que ton amour devienne la source de mes paroles et de mes gestes aujourd’hui. Là où je suis dur, rends-moi tendre. Amen.',
    ],
  },
  {
    id: 'foi',
    nom: 'La confiance',
    mots: ['foi', 'confie', 'confiance', 'croit', 'crois', 'croire', 'assurance', 'appuie'],
    reflexions: [
      'La foi décrite ici ne nie pas les difficultés : elle choisit de s’appuyer sur Dieu au milieu d’elles. Croire, c’est déplacer son poids de soi-même vers lui.',
      'Ce verset invite à une confiance qui ne dépend pas de ce que l’on voit. Dieu reste digne de confiance même quand la route n’est pas encore claire.',
    ],
    applications: [
      'Nomme une inquiétude précise que tu portes en ce moment, puis remets-la à Dieu dans une courte prière, à voix haute si possible.',
      'Avant une décision importante aujourd’hui, arrête-toi une minute pour demander à Dieu sa direction.',
      'Souviens-toi d’une fois où Dieu a été fidèle dans ta vie. Raconte-la à quelqu’un ou écris-la.',
    ],
    prieres: [
      'Seigneur, je choisis de m’appuyer sur toi plutôt que sur ma propre compréhension. Fortifie ma foi là où elle est fragile. Amen.',
      'Dieu fidèle, tu connais mes doutes. Je te les confie et je décide de marcher avec toi aujourd’hui, un pas après l’autre. Amen.',
    ],
  },
  {
    id: 'paix',
    nom: 'La paix',
    mots: ['paix', 'repos', 'inquiet', 'inquietez', 'trouble', 'tranquille', 'calme', 'soucis', 'souci'],
    reflexions: [
      'La paix promise ici n’est pas l’absence de problèmes, mais la présence de Dieu au cœur de ceux-ci. Elle garde le cœur comme une sentinelle garde une ville.',
      'Ce texte montre que l’inquiétude peut devenir une invitation à la prière. Ce qui nous pèse peut être déposé devant Dieu.',
    ],
    applications: [
      'Prends trois minutes de silence. Respire lentement et répète ce verset intérieurement jusqu’à ce qu’il habite ta respiration.',
      'Écris la liste de ce qui t’inquiète, puis transforme chaque ligne en une demande adressée à Dieu.',
      'Cherche aujourd’hui à apporter la paix dans une relation tendue par une parole douce.',
    ],
    prieres: [
      'Prince de la paix, calme ce qui s’agite en moi. Je dépose devant toi mes soucis et je reçois ta paix qui dépasse ma compréhension. Amen.',
      'Seigneur, garde mon cœur et mes pensées aujourd’hui. Quand l’inquiétude revient, ramène-moi vers toi. Amen.',
    ],
  },
  {
    id: 'force',
    nom: 'La force et le courage',
    mots: ['force', 'fort', 'fortifie', 'courage', 'crains', 'craindre', 'crainte', 'puissance', 'secours', 'soutiens'],
    reflexions: [
      'La force dont parle ce texte ne vient pas de nous. Dieu ne nous demande pas d’être forts seuls ; il promet d’être notre force.',
      'Ce passage répond à la peur par une présence : « je suis avec toi ». Le courage naît moins de nos capacités que de la compagnie de Dieu.',
    ],
    applications: [
      'Identifie une situation qui t’effraie aujourd’hui. Affronte-la en te rappelant ce verset au moment précis où tu y entres.',
      'Encourage quelqu’un qui traverse un moment difficile en lui envoyant ce verset.',
      'Fais aujourd’hui le petit pas que tu repousses depuis longtemps, en comptant sur l’aide de Dieu.',
    ],
    prieres: [
      'Seigneur, je reconnais ma faiblesse. Sois ma force aujourd’hui. Là où j’ai peur, rappelle-moi que tu es avec moi. Amen.',
      'Dieu tout-puissant, revêts-moi de courage pour faire ce qui est juste, même quand c’est difficile. Amen.',
    ],
  },
  {
    id: 'pardon',
    nom: 'Le pardon',
    mots: ['pardon', 'pardonne', 'peche', 'peches', 'iniquite', 'purifie', 'misericorde', 'grace', 'grâce', 'offense', 'confesse'],
    reflexions: [
      'Ce texte révèle un Dieu qui ne garde pas le compte de nos fautes. Sa miséricorde est plus grande que nos échecs, et elle ouvre un chemin nouveau.',
      'Le pardon reçu de Dieu devient une source pour pardonner à notre tour. On ne donne bien que ce que l’on a soi-même reçu.',
    ],
    applications: [
      'Prends un moment pour confesser honnêtement à Dieu ce qui pèse sur ta conscience, puis reçois son pardon sans te condamner davantage.',
      'Pense à quelqu’un contre qui tu gardes une rancune. Demande à Dieu la force de faire un premier pas vers le pardon.',
      'Si tu as blessé quelqu’un, cherche aujourd’hui à réparer ou à demander pardon.',
    ],
    prieres: [
      'Père miséricordieux, merci de pardonner et de purifier. Je reçois ta grâce. Donne-moi aussi un cœur qui pardonne. Amen.',
      'Seigneur, je te confie mes fautes et mes rancunes. Libère-moi de ce qui m’enferme et fais de moi un artisan de réconciliation. Amen.',
    ],
  },
  {
    id: 'priere',
    nom: 'La prière',
    mots: ['prie', 'priez', 'priere', 'demandez', 'invoque', 'supplications', 'cherchez', 'frappez', 'ecoute'],
    reflexions: [
      'Ce passage présente la prière comme une relation plus que comme une technique. Dieu invite à venir à lui avec simplicité, comme un enfant vers son père.',
      'Prier, selon ce texte, c’est persévérer dans la confiance. Dieu entend, même quand la réponse prend une forme que nous n’attendions pas.',
    ],
    applications: [
      'Choisis un moment fixe aujourd’hui (au réveil, à midi ou le soir) pour cinq minutes de prière sans distraction.',
      'Prie pour trois personnes précises en les nommant devant Dieu.',
      'Note une demande de prière aujourd’hui, pour pouvoir te souvenir plus tard de la manière dont Dieu y a répondu.',
    ],
    prieres: [
      'Père, apprends-moi à prier. Que ma prière ne soit pas une liste, mais une rencontre avec toi. Amen.',
      'Seigneur, merci de m’écouter. Je viens à toi avec confiance, avec mes demandes et ma reconnaissance. Amen.',
    ],
  },
  {
    id: 'parole',
    nom: 'La Parole de Dieu',
    mots: ['parole', 'loi', 'commandements', 'ecrit', 'lampe', 'medite', 'ordonnances', 'preceptes', 'enseignement'],
    reflexions: [
      'Ce verset montre la Parole comme une lumière pour le chemin. Elle n’éclaire pas toujours tout l’horizon, mais assez pour le prochain pas.',
      'La Parole de Dieu est vivante : elle ne se contente pas d’informer, elle transforme celui qui la reçoit avec un cœur ouvert.',
    ],
    applications: [
      'Apprends ce verset par cœur aujourd’hui. Répète-le trois fois : le matin, à midi et le soir.',
      'Lis le chapitre entier autour de ce verset pour mieux en saisir le contexte.',
      'Partage ce verset avec une personne qui pourrait en avoir besoin aujourd’hui.',
    ],
    prieres: [
      'Seigneur, que ta Parole soit une lampe à mes pieds. Ouvre mon intelligence et mon cœur pour que je la comprenne et la vive. Amen.',
      'Dieu qui parles, donne-moi faim de ta Parole. Que je ne sois pas seulement un auditeur, mais quelqu’un qui la met en pratique. Amen.',
    ],
  },
  {
    id: 'esperance',
    nom: 'L’espérance',
    mots: ['esperance', 'espere', 'attente', 'avenir', 'promesse', 'gloire', 'eternelle', 'eternel', 'renouvellent', 'nouveau'],
    reflexions: [
      'Ce texte tourne le regard vers ce que Dieu prépare. L’espérance chrétienne n’est pas un optimisme vague : elle repose sur le caractère fidèle de Dieu.',
      'Le passage rappelle que l’histoire n’est pas terminée. Ce qui semble fini peut devenir le lieu d’un recommencement entre les mains de Dieu.',
    ],
    applications: [
      'Regarde une situation qui te décourage et demande-toi : « Que pourrait faire Dieu ici ? » Écris une phrase d’espérance.',
      'Remercie Dieu pour une promesse de sa Parole qui te porte en ce moment.',
      'Apporte de l’espérance à quelqu’un de découragé par un mot d’encouragement.',
    ],
    prieres: [
      'Dieu d’espérance, remplis-moi de joie et de paix dans la foi. Que mon regard ne s’arrête pas aux difficultés, mais s’élève vers toi. Amen.',
      'Seigneur, tes compassions se renouvellent chaque matin. Merci pour ce jour neuf. Je le commence avec toi. Amen.',
    ],
  },
  {
    id: 'sagesse',
    nom: 'La sagesse',
    mots: ['sagesse', 'sage', 'intelligence', 'conseil', 'discernement', 'connaissance', 'instruction', 'voies', 'sentiers'],
    reflexions: [
      'La sagesse biblique n’est pas d’abord une affaire d’intelligence, mais de relation : elle commence par la crainte respectueuse de Dieu.',
      'Ce verset invite à reconnaître Dieu dans nos choix, même les plus ordinaires. La sagesse se construit dans les petites décisions quotidiennes.',
    ],
    applications: [
      'Avant de parler ou d’agir dans une situation délicate aujourd’hui, prends le temps de demander à Dieu sa sagesse.',
      'Demande conseil à une personne mûre dans la foi sur une décision que tu dois prendre.',
      'Relis tes choix d’hier : lequel aurait été plus sage ? Que veux-tu faire autrement aujourd’hui ?',
    ],
    prieres: [
      'Seigneur, je manque de sagesse : donne-m’en généreusement, comme tu l’as promis. Guide mes choix aujourd’hui. Amen.',
      'Dieu de vérité, aplanis mes sentiers. Que je te reconnaisse dans toutes mes voies. Amen.',
    ],
  },
  {
    id: 'service',
    nom: 'Servir et aimer le prochain',
    mots: ['prochain', 'servir', 'serviteur', 'pauvre', 'freres', 'bonnes oeuvres', 'lumiere du monde', 'autres', 'veuve'],
    reflexions: [
      'Ce texte rappelle que la foi se voit dans la manière de traiter les autres. L’amour de Dieu prend corps dans nos gestes envers le prochain.',
      'Jésus lui-même est venu pour servir. Ce passage invite à suivre son exemple dans les tâches simples et cachées.',
    ],
    applications: [
      'Rends aujourd’hui un service concret à quelqu’un sans rien attendre en retour.',
      'Remarque une personne souvent oubliée autour de toi et prends le temps de l’écouter.',
      'Donne un peu de ton temps ou de tes biens à quelqu’un dans le besoin cette semaine.',
    ],
    prieres: [
      'Seigneur Jésus, toi qui es venu pour servir, donne-moi un cœur de serviteur. Ouvre mes yeux sur les besoins autour de moi. Amen.',
      'Père, que ma lumière brille devant les autres, non pour ma gloire, mais pour la tienne. Amen.',
    ],
  },
  {
    id: 'joie',
    nom: 'La joie et la louange',
    mots: ['joie', 'rejouis', 'rejouissez', 'louez', 'louange', 'chante', 'celebrez', 'benis', 'benir', 'actions de graces', 'allegresse'],
    reflexions: [
      'La joie dont parle ce texte ne dépend pas des circonstances : elle s’enracine dans la présence de Dieu et dans ce qu’il a fait.',
      'Louer Dieu, c’est se souvenir de qui il est. La reconnaissance ouvre les yeux sur des grâces que l’on ne voyait plus.',
    ],
    applications: [
      'Écris cinq raisons de remercier Dieu aujourd’hui, même pour des choses très simples.',
      'Écoute ou chante un chant de louange en prenant le temps de penser aux paroles.',
      'Partage avec quelqu’un une bonne nouvelle ou une grâce reçue récemment.',
    ],
    prieres: [
      'Seigneur, je te loue pour ta bonté. Que ma vie entière devienne un chant de reconnaissance. Amen.',
      'Père, merci pour les joies de ce jour. Apprends-moi à me réjouir en toi en toute circonstance. Amen.',
    ],
  },
  {
    id: 'presence',
    nom: 'La présence de Dieu',
    mots: ['avec toi', 'avec vous', 'berger', 'refuge', 'abri', 'demeure', 'habite', 'pres', 'ombre', 'garde'],
    reflexions: [
      'Ce texte décrit un Dieu proche, qui accompagne et protège. Sa présence ne dépend pas de nos émotions : elle est une promesse.',
      'Comme un berger pour ses brebis, Dieu connaît, guide et garde. Ce passage invite à vivre la journée sous son regard bienveillant.',
    ],
    applications: [
      'Plusieurs fois aujourd’hui, arrête-toi un instant pour dire simplement : « Seigneur, tu es là. »',
      'Dans un moment de solitude, rappelle-toi ce verset et parle à Dieu comme à un ami présent.',
      'Prends un temps dehors, dans la création, pour prendre conscience de la présence de Dieu.',
    ],
    prieres: [
      'Seigneur, tu es mon berger. Merci d’être avec moi aujourd’hui, dans chaque pièce, chaque rencontre et chaque difficulté. Amen.',
      'Dieu présent, sois mon refuge. Quand j’oublie que tu es là, rappelle-toi à moi. Amen.',
    ],
  },
];

const THEME_GENERAL: Theme = {
  id: 'general',
  nom: 'Marcher avec Dieu',
  mots: [],
  reflexions: [
    'Ce passage révèle quelque chose du caractère de Dieu et de sa manière d’agir avec les hommes. Prends le temps de te demander ce qu’il dit de lui, avant ce qu’il dit de toi.',
    'Chaque parole de l’Écriture a été donnée pour nous instruire et nous fortifier. Ce verset, même s’il semble simple, porte une invitation personnelle pour aujourd’hui.',
  ],
  applications: [
    'Relis lentement ce verset et souligne le mot qui te touche le plus. Garde-le en tête toute la journée.',
    'Lis le chapitre entier pour comprendre où se situe ce verset, puis note une chose que tu veux vivre aujourd’hui.',
    'Partage ce verset avec quelqu’un et explique-lui en une phrase ce qu’il t’inspire.',
  ],
  prieres: [
    'Seigneur, merci pour ta Parole. Parle-moi à travers ce texte et donne-moi la force de vivre ce que tu me montres. Amen.',
    'Père, ouvre mes yeux pour voir les merveilles de ta Parole. Que ce verset m’accompagne aujourd’hui. Amen.',
  ],
};

const CONTEXTE_GENRE: Record<Genre, string> = {
  loi: 'Ce texte appartient aux livres de la Loi : Dieu y forme un peuple et lui révèle comment vivre avec lui.',
  histoire: 'Ce texte est un récit : observe les personnages, leurs choix et la manière dont Dieu agit à travers les événements.',
  poesie: 'Ce texte est poétique : il exprime des émotions, des prières et de la sagesse. Laisse les images parler à ton cœur.',
  prophetes: 'Ce texte est prophétique : Dieu interpelle son peuple, l’appelle à revenir à lui et annonce ses promesses.',
  evangiles: 'Ce texte vient des Évangiles : regarde Jésus, ce qu’il dit, ce qu’il fait et comment les gens réagissent.',
  epitres: 'Ce texte vient d’une lettre apostolique : il enseigne la foi et montre comment la vivre concrètement en communauté.',
  apocalypse: 'Ce texte appartient à l’Apocalypse : par des images, il dévoile la victoire finale de Dieu et nourrit l’espérance.',
};

function choisir<T>(liste: T[], graine: number, decalage = 0): T {
  return liste[(graine + decalage) % liste.length];
}

/** Vrai si le texte (normalisé) contient un mot commençant par `mot`. */
function contientMot(texteNormalise: string, mot: string): boolean {
  const m = normaliser(mot).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z])${m}`).test(texteNormalise);
}

export function detecterTheme(texte: string): Theme {
  const t = normaliser(texte);
  let meilleur: Theme = THEME_GENERAL;
  let score = 0;
  for (const th of THEMES) {
    const s = th.mots.reduce((acc, m) => acc + (contientMot(t, m) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      meilleur = th;
    }
  }
  return meilleur;
}

/** Compléments par thème pour les questions de la méthode O.I.A simplifiée. */
interface Complement {
  exemple: string;
  dieu: string;
  passages: string;
  repentir: string;
  croire: string;
  louer: string;
  demande: string;
  proclamation: string;
}

const COMPLEMENTS: Record<string, Complement> = {
  amour: {
    exemple: 'Suivre l’exemple de Dieu qui aime le premier, sans attendre d’être aimé en retour.',
    dieu: 'Le Père aime le monde au point de donner son Fils ; le Fils se donne lui-même ; l’Esprit répand cet amour dans nos cœurs.',
    passages: '1 Jean 4:9-10 ; Romains 5:8 ; 1 Corinthiens 13:4-7',
    repentir: 'D’un amour sélectif : je n’aime facilement que ceux qui m’aiment.',
    croire: 'Croire que je suis aimé de Dieu, et obéir au commandement de m’aimer les uns les autres.',
    louer: 'Pour son amour gratuit, manifesté à la croix.',
    demande: 'Qu’il me donne d’aimer une personne qui m’est difficile.',
    proclamation: 'Je proclame que rien ne peut me séparer de l’amour de Dieu manifesté en Jésus-Christ.',
  },
  foi: {
    exemple: 'Suivre l’exemple de celui qui s’appuie sur Dieu plutôt que sur sa propre intelligence ; ne pas suivre celui qui doute et se décourage.',
    dieu: 'Dieu est fidèle et digne de confiance : il tient ce qu’il promet.',
    passages: 'Hébreux 11:1, 6 ; Proverbes 3:5-6 ; Romains 10:17',
    repentir: 'De l’inquiétude et des moments où je me suis appuyé sur mes propres forces.',
    croire: 'Croire que Dieu est fidèle, et lui remettre mes décisions.',
    louer: 'Pour sa fidélité passée dans ma vie.',
    demande: 'Qu’il augmente ma foi dans la situation qui me préoccupe.',
    proclamation: 'Je proclame que Dieu est fidèle et que je peux m’appuyer sur lui de tout mon cœur.',
  },
  paix: {
    exemple: 'Suivre l’exemple de celui qui dépose ses soucis devant Dieu au lieu de les porter seul.',
    dieu: 'Dieu donne une paix qui surpasse toute intelligence ; Jésus laisse sa paix à ses disciples.',
    passages: 'Philippiens 4:6-7 ; Jean 14:27 ; Ésaïe 26:3',
    repentir: 'De l’inquiétude qui m’a fait oublier de prier.',
    croire: 'Croire que Dieu garde mon cœur, et obéir à l’appel à lui faire connaître mes besoins.',
    louer: 'Pour la paix qu’il donne au milieu des difficultés.',
    demande: 'Qu’il calme ce qui s’agite en moi et dans ma famille.',
    proclamation: 'Je proclame que la paix de Dieu garde mon cœur et mes pensées en Jésus-Christ.',
  },
  force: {
    exemple: 'Suivre l’exemple de celui qui affronte la peur en comptant sur la présence de Dieu.',
    dieu: 'Dieu est avec les siens : il fortifie, secourt et soutient.',
    passages: 'Ésaïe 41:10 ; Philippiens 4:13 ; 2 Corinthiens 12:9',
    repentir: 'D’avoir laissé la peur décider à ma place.',
    croire: 'Croire que Dieu est avec moi, et obéir à l’ordre de ne pas craindre.',
    louer: 'Pour son secours dans les moments où j’étais faible.',
    demande: 'Qu’il me donne du courage pour la situation qui m’effraie.',
    proclamation: 'Je proclame que je puis tout par celui qui me fortifie.',
  },
  pardon: {
    exemple: 'Suivre l’exemple de celui qui confesse sa faute et reçoit la grâce ; ne pas suivre celui qui cache son péché.',
    dieu: 'Le Père est miséricordieux ; par le sacrifice du Fils, il pardonne et purifie.',
    passages: '1 Jean 1:9 ; Psaume 103:12 ; Éphésiens 4:32',
    repentir: 'Du péché que Dieu me montre aujourd’hui, et des rancunes que je garde.',
    croire: 'Croire que je suis pardonné, et obéir à l’appel à pardonner à mon tour.',
    louer: 'Pour sa grâce plus grande que mes fautes.',
    demande: 'Qu’il me donne la force de pardonner ou de demander pardon.',
    proclamation: 'Je proclame que le sang de Jésus me purifie de tout péché.',
  },
  priere: {
    exemple: 'Suivre l’exemple de celui qui prie avec persévérance et confiance.',
    dieu: 'Dieu écoute ses enfants ; Jésus intercède pour nous et l’Esprit nous aide dans notre faiblesse.',
    passages: 'Matthieu 7:7-8 ; 1 Thessaloniciens 5:17 ; Romains 8:26',
    repentir: 'De la négligence de la prière.',
    croire: 'Croire que Dieu entend, et obéir à l’appel à demander, chercher et frapper.',
    louer: 'Pour les prières qu’il a déjà exaucées.',
    demande: 'Qu’il m’apprenne à prier et qu’il réponde aux besoins que je lui confie.',
    proclamation: 'Je proclame que Dieu entend mes prières et y répond selon sa volonté.',
  },
  parole: {
    exemple: 'Suivre l’exemple de celui qui médite la Parole et la met en pratique.',
    dieu: 'Dieu parle : sa Parole est vivante, efficace, et elle éclaire le chemin.',
    passages: 'Psaume 119:105 ; 2 Timothée 3:16-17 ; Josué 1:8',
    repentir: 'D’avoir écouté la Parole sans la mettre en pratique.',
    croire: 'Croire que la Parole de Dieu est vraie, et obéir à ce qu’elle me demande aujourd’hui.',
    louer: 'Pour sa Parole qui guide et nourrit.',
    demande: 'Qu’il ouvre mon intelligence pour comprendre et vivre sa Parole.',
    proclamation: 'Je proclame que la Parole de Dieu est une lampe à mes pieds et une lumière sur mon sentier.',
  },
  esperance: {
    exemple: 'Suivre l’exemple de celui qui garde les yeux fixés sur les promesses de Dieu.',
    dieu: 'Dieu est le Dieu de l’espérance : ses compassions se renouvellent chaque matin.',
    passages: 'Romains 15:13 ; Lamentations 3:22-23 ; 1 Pierre 1:3',
    repentir: 'Du découragement qui m’a fait douter de l’avenir que Dieu prépare.',
    croire: 'Croire que Dieu achèvera ce qu’il a commencé.',
    louer: 'Pour l’espérance vivante qu’il donne par la résurrection de Jésus.',
    demande: 'Qu’il remplisse de joie et de paix ceux qui sont découragés autour de moi.',
    proclamation: 'Je proclame que mon espérance est en Dieu et qu’elle ne sera pas confondue.',
  },
  sagesse: {
    exemple: 'Suivre l’exemple de celui qui demande la sagesse à Dieu ; ne pas suivre celui qui se croit sage à ses propres yeux.',
    dieu: 'Dieu est la source de la sagesse ; il la donne généreusement à qui la demande.',
    passages: 'Jacques 1:5 ; Proverbes 9:10 ; Proverbes 3:5-6',
    repentir: 'D’avoir pris des décisions sans le consulter.',
    croire: 'Croire que Dieu dirige mes pas, et obéir à l’appel à le reconnaître dans toutes mes voies.',
    louer: 'Pour sa direction dans mes choix passés.',
    demande: 'Qu’il me donne la sagesse pour la décision que je dois prendre.',
    proclamation: 'Je proclame que Dieu aplanit mes sentiers quand je le reconnais dans toutes mes voies.',
  },
  service: {
    exemple: 'Suivre l’exemple de Jésus, venu non pour être servi mais pour servir.',
    dieu: 'Le Fils s’est fait serviteur ; Dieu voit et récompense le service fait en secret.',
    passages: 'Marc 10:45 ; Galates 5:13 ; Matthieu 25:40',
    repentir: 'De l’indifférence envers les besoins de mon prochain.',
    croire: 'Croire que servir les autres, c’est servir Christ, et obéir en rendant un service concret.',
    louer: 'Pour ceux qu’il a placés sur ma route pour me servir.',
    demande: 'Qu’il ouvre mes yeux sur une personne à aider aujourd’hui.',
    proclamation: 'Je proclame que ma vie est au service de Dieu et de mon prochain.',
  },
  joie: {
    exemple: 'Suivre l’exemple de celui qui loue Dieu en toute circonstance.',
    dieu: 'Dieu est la source de la vraie joie ; il y a d’abondantes joies devant sa face.',
    passages: 'Philippiens 4:4 ; Psaume 16:11 ; Néhémie 8:10',
    repentir: 'De l’ingratitude et des plaintes.',
    croire: 'Croire que la joie de l’Éternel est ma force, et obéir à l’appel à me réjouir en lui.',
    louer: 'Pour cinq grâces précises reçues cette semaine.',
    demande: 'Qu’il renouvelle ma joie et celle de ceux qui sont dans la tristesse.',
    proclamation: 'Je proclame que la joie de l’Éternel est ma force.',
  },
  presence: {
    exemple: 'Suivre l’exemple de celui qui marche avec Dieu et se confie en sa protection.',
    dieu: 'Dieu est présent : comme un berger, il conduit, protège et ne quitte pas les siens.',
    passages: 'Psaume 23:4 ; Matthieu 28:20 ; Hébreux 13:5',
    repentir: 'D’avoir vécu comme si Dieu était loin.',
    croire: 'Croire que Dieu est avec moi chaque jour, et marcher selon sa présence.',
    louer: 'Pour sa présence fidèle, même dans les vallées sombres.',
    demande: 'Qu’il me fasse sentir sa présence dans ce que je traverse.',
    proclamation: 'Je proclame que l’Éternel est mon berger et que je ne manquerai de rien.',
  },
  general: {
    exemple: 'Observe l’attitude de chaque personne du passage : laquelle imiter, laquelle éviter ?',
    dieu: 'Ce passage montre un Dieu qui parle et agit pour son peuple ; cherche ce qu’il révèle de son caractère.',
    passages: 'Psaume 119:18 ; 2 Timothée 3:16-17 ; Josué 1:8',
    repentir: 'De ce que ce passage met en lumière dans ma vie.',
    croire: 'Croire ce que ce passage affirme de Dieu, et obéir à ce qu’il demande.',
    louer: 'Pour ce que ce passage révèle de sa bonté.',
    demande: 'Qu’il m’aide à vivre ce que j’ai compris aujourd’hui.',
    proclamation: 'Je proclame que la Parole de Dieu est vraie et qu’elle s’accomplit dans ma vie.',
  },
};

const NOMS_DIVINS = new Set(['Dieu', 'Eternel', 'Éternel', 'Seigneur', 'Jésus', 'Christ', 'Esprit', 'Père', 'Fils', 'Agneau', 'Saint', 'Très', 'Tout', 'Car', 'Et', 'Mais', 'Or', 'Ainsi', 'Je', 'Tu', 'Il', 'Elle', 'Nous', 'Vous', 'Ils', 'Que', 'Qui', 'Ne', 'Oui', 'Voici', 'Heureux', 'Ô', 'Amen', 'Alors', 'Quand', 'Si', 'Le', 'La', 'Les', 'Un', 'Une', 'Ce', 'Cette', 'Mon', 'Ma', 'Mes', 'Ton', 'Ta', 'Tes', 'Son', 'Sa', 'Ses']);

/** Découpe le texte en propositions (sans la ponctuation finale). */
const propositions = (texte: string) =>
  texte
    .split(/(?<=[.;:!?])\s+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 3);

const IMPERATIFS = ['crains', 'sois', 'va', 'viens', 'prends', 'garde', 'cherche', 'demande', 'reconnais', 'fais', 'ecoute', 'souviens', 'rejouis', 'benis', 'loue', 'aime', 'confie', 'regarde', 'conduis', 'sonde', 'eprouve', 'lave', 'cree', 'rends', 'enseigne', 'dis', 'remets', 'recommande', 'fortifie', 'attends'];

function estImperatif(p: string): boolean {
  const n = normaliser(p).replace(/^[«"\s-]+/, '');
  const premier = n.match(/^(?:ne\s+|n'|et\s+|mais\s+)?([a-z]+)/)?.[1] ?? '';
  if (n.endsWith('?')) return false;
  return (
    /(ez|ons)$/.test(premier) ||
    /^(ne |n')?(vous |te |t'|nous )?[a-z]+ez\b/.test(n) ||
    /^[a-z]+-(toi|moi|nous|vous|le|la|les|lui|en)\b/.test(n) ||
    /\b(faites|soyez|priez|aimez|venez|allez|ayez|veillez|demandez|cherchez|frappez|rejouissez-vous|repentez-vous)\b/.test(n) ||
    IMPERATIFS.includes(premier)
  );
}

const FAUX_FUTURS = new Set(['vers', 'terre', 'contre', 'entre', 'notre', 'votre', 'autre', 'pierre', 'guerre', 'livre', 'encore', 'bras', 'gras', 'ira', 'tira', 'sara', 'impura', 'environs', 'marrons', 'larrons', 'chair']);

function estPromesse(p: string): boolean {
  const n = normaliser(p);
  if (/je suis avec|je te |je vous |il te |il vous |heureux|vie eternelle|sera sauve|afin que/.test(n)) return true;
  return (n.match(/\b[a-z]{3,}(rai|ras|ra|rons|rez|ront)\b/g) ?? []).some((m) => !FAUX_FUTURS.has(m));
}

const MOTS_AVERTISSEMENT = ['malheur', 'prenez garde', 'gardez-vous', 'garde-toi', 'jugement', 'perira', 'periront', 'perissent', 'colere', 'chatiment', 'trompez', 'mechant', 'insense', 'mauvaise voie', 'condamn', 'feu eternel'];

const citer = (p: string) => `« ${p.replace(/^[«"\s]+|[»"\s]+$/g, '')} »`;

export function genererMeditation(ref: Ref, version = 'lsg'): ChampsMeditation {
  const fin = ref.fin ?? ref.verset;
  const versets = Array.from({ length: fin - ref.verset + 1 }, (_, i) => texteRef({ ...ref, verset: ref.verset + i, fin: undefined }, version));
  const texte = versets.join(' ');
  const n = normaliser(texte);
  const livre = livreParId(ref.livre);
  const theme = detecterTheme(texte);
  const c = COMPLEMENTS[theme.id] ?? COMPLEMENTS.general;
  const graine = hacher(formaterRef(ref));
  const props = propositions(texte);

  // De qui ou de quoi ?
  const sujets: string[] = [];
  if (/\b(dieu|l'eternel|eternel|seigneur|tres-haut|tout-puissant)\b/.test(n) && !/seigneur jesus/.test(n)) sujets.push('Dieu');
  if (/\b(jesus|christ|fils de l'homme|agneau)\b/.test(n)) sujets.push('Jésus-Christ');
  if (/\besprit\b/.test(n)) sujets.push('le Saint-Esprit');
  const noms = [
    ...new Set(
      (texte.match(/(?<=[\p{Ll},] )\p{Lu}[\p{Ll}]{2,}(?![\p{L}-])/gu) ?? []).filter((m) => !NOMS_DIVINS.has(m) && !IMPERATIFS.includes(normaliser(m)) && !/ez$/.test(m)),
    ),
  ];
  sujets.push(...noms.slice(0, 3));
  if (/\b(je|moi|mon|ma|mes)\b/.test(n)) sujets.push(livre.genre === 'poesie' ? 'le psalmiste ou l’auteur, qui parle à la première personne' : 'celui qui parle');
  if (/\b(vous|nous)\b/.test(n)) sujets.push(livre.genre === 'epitres' ? 'les croyants à qui la lettre est adressée' : 'le peuple ou les auditeurs');
  const oQui = `${sujets.length ? `Ces versets parlent de ${sujets.join(', ')}.` : 'Relis le passage pour repérer les personnes et les choses dont il parle.'} Le sujet principal : ${theme.nom.toLowerCase()}.\n${CONTEXTE_GENRE[livre.genre]}`;

  // Exemple, ordre, promesse, avertissement.
  const acteur = livre.genre === 'evangiles' && /\bjesus\b/.test(n) ? 'Jésus' : noms[0];
  const oExemple = acteur && (livre.genre === 'histoire' || livre.genre === 'evangiles') ? `Observe l’attitude de ${acteur} : qu’a-t-il fait, et que faut-il imiter ou éviter ?\n${c.exemple}` : c.exemple;
  const ordres = props.filter(estImperatif).slice(0, 2);
  const oOrdre = ordres.length ? `Oui : ${ordres.map(citer).join(' ')}` : 'Pas d’ordre direct dans ces versets. Demande-toi quelle attitude ils appellent à adopter.';
  const promesses = props.filter(estPromesse).slice(0, 2);
  const oPromesse = promesses.length ? `Oui : ${promesses.map(citer).join(' ')}` : 'Pas de promesse explicite ici. Cherche-en une dans le reste du chapitre.';
  const avert = props.filter((p) => MOTS_AVERTISSEMENT.some((m) => normaliser(p).includes(m))).slice(0, 1);
  const oAvert = avert.length ? `Oui : ${citer(avert[0])}` : 'Pas d’avertissement direct dans ces versets.';

  // Trinité.
  const personnes = [
    /\b(dieu|l'eternel|eternel|pere|tres-haut)\b/.test(n) && 'Dieu le Père',
    /\b(jesus|christ|fils|agneau)\b/.test(n) && 'Dieu le Fils',
    /\besprit\b/.test(n) && 'le Saint-Esprit',
  ].filter(Boolean);
  const iDieu = personnes.length ? `Oui, ce passage parle de ${personnes.join(', ')}. ${c.dieu}` : `Ce passage ne nomme pas directement Dieu, mais il montre que ${c.dieu.charAt(0).toLowerCase()}${c.dieu.slice(1)}`;

  // Plus beau verset : celui qui contient le plus de mots du thème.
  const scores = versets.map((v) => theme.mots.reduce((a, m) => a + (normaliser(v).includes(normaliser(m)) ? 1 : 0), 0));
  const iBeau = scores.indexOf(Math.max(...scores));
  const refBeau = { ...ref, verset: ref.verset + iBeau, fin: undefined };
  const beau = versets[iBeau] ?? texte;

  return {
    titre: theme.nom,
    o_qui: oQui,
    o_exemple: oExemple,
    o_ordre: oOrdre,
    o_promesse: oPromesse,
    o_avertissement: oAvert,
    i_dieu: iDieu,
    i_verite: choisir(theme.reflexions, graine),
    i_passages: c.passages,
    a_verset: `${formaterRef(refBeau)} : « ${courte(beau)} »`,
    a_repentir: c.repentir,
    a_croire: c.croire,
    a_louer: c.louer,
    a_demande: c.demande,
    p_priere: choisir(theme.prieres, graine, 2),
    p_proclamation: `${c.proclamation} (${formaterRef(ref)})`,
    p_memoriser: `${formaterRef(refBeau)} : « ${courte(beau)} »`,
    ob_pratique: choisir(theme.applications, graine, 1),
  };
}

function courte(texte: string): string {
  if (texte.length <= 160) return texte;
  const coupe = texte.slice(0, 160);
  return coupe.slice(0, coupe.lastIndexOf(' ')) + '…';
}

export const meditationVide = (): ChampsMeditation => {
  const c: ChampsMeditation = { titre: '' };
  TOUTES_QUESTIONS.forEach((q) => (c[q.cle] = ''));
  return c;
};

/** Résumé court d'une méditation, pour les listes. */
export const resumeMeditation = (c: ChampsMeditation): string => c.ob_pratique || c.i_verite || c.a_verset || '';
