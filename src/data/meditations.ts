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

export interface ChampsMeditation {
  titre: string;
  observation: string;
  reflexion: string;
  application: string;
  priere: string;
  resolution: string;
}

/**
 * Méthode OIA : Observation, Interprétation, Application.
 * La prière et la phrase à retenir sont des prolongements facultatifs.
 * (Les clés internes restent stables pour ne pas perdre les méditations déjà enregistrées.)
 */
export const CHAMPS: { cle: keyof Omit<ChampsMeditation, 'titre'>; label: string; aide: string; oia: boolean }[] = [
  {
    cle: 'observation',
    label: 'Observation',
    aide: 'Que dit le texte ? Qui parle, à qui, où, quand ? Quels mots reviennent ou ressortent ?',
    oia: true,
  },
  {
    cle: 'reflexion',
    label: 'Interprétation',
    aide: 'Que veut dire le texte ? Que signifiait-il pour ses premiers lecteurs, et que révèle-t-il de Dieu ?',
    oia: true,
  },
  {
    cle: 'application',
    label: 'Application',
    aide: 'Que vais-je faire ? Une promesse à croire, un exemple à suivre, un changement concret aujourd’hui.',
    oia: true,
  },
  { cle: 'priere', label: 'Prière', aide: 'Facultatif : réponds à Dieu avec tes propres mots.', oia: false },
  { cle: 'resolution', label: 'À retenir', aide: 'Facultatif : une phrase ou un engagement à garder aujourd’hui.', oia: false },
];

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

/** Mot le plus significatif du verset, pour la question d'observation. */
function motCle(texte: string, theme: Theme): string | null {
  const t = normaliser(texte);
  const trouve = theme.mots.find((m) => contientMot(t, m));
  if (trouve) {
    const n = normaliser(trouve);
    const idx = t.search(new RegExp(`(^|[^a-z])${n}`)) + (t.startsWith(n) ? 0 : 1);
    const mot = texte.slice(idx).match(/^[\p{L}-]+/u);
    return mot ? mot[0] : trouve;
  }
  return null;
}

export function genererMeditation(ref: Ref, version = 'lsg'): ChampsMeditation {
  const texte = texteRef(ref, version);
  const livre = livreParId(ref.livre);
  const theme = detecterTheme(texte);
  const graine = hacher(formaterRef(ref));
  const mot = motCle(texte, theme);
  const observation = [
    `${CONTEXTE_GENRE[livre.genre]}`,
    mot
      ? `Remarque le mot « ${mot} » : il porte le cœur du verset. Relis la phrase en t’y arrêtant.`
      : 'Relis le verset lentement et repère qui parle, à qui, et quel verbe porte l’action principale.',
    `Thème principal : ${theme.nom.toLowerCase()}.`,
  ].join('\n\n');
  return {
    titre: theme.nom,
    observation,
    reflexion: choisir(theme.reflexions, graine),
    application: choisir(theme.applications, graine, 1),
    priere: choisir(theme.prieres, graine, 2),
    resolution: `Aujourd’hui, je garde dans mon cœur : « ${courte(texte)} » (${formaterRef(ref)}).`,
  };
}

function courte(texte: string): string {
  if (texte.length <= 140) return texte;
  const coupe = texte.slice(0, 140);
  return coupe.slice(0, coupe.lastIndexOf(' ')) + '…';
}

export const meditationVide = (): ChampsMeditation => ({
  titre: '',
  observation: '',
  reflexion: '',
  application: '',
  priere: '',
  resolution: '',
});
