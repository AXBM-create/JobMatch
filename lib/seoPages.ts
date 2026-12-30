/**
 * Contenu des pages publiques /emploi. Peu de pages, chacune rédigée à la main :
 * n'en ajouter une que si le site a réellement des offres à y montrer.
 */
import type { Country } from "./jobMatching.js";

export interface SeoSection {
  title: string;
  text?: string[];
  list?: string[];
}

export interface SeoPage {
  path: string;
  kind: "role" | "city" | "guide";
  /** Nom court, pour les liens entre pages */
  label: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Métiers recherchés (role) */
  titles?: string[];
  /** Ville affichée (city) */
  city?: string;
  country?: Country;
  sections: SeoSection[];
}

export const SEO_PAGES: SeoPage[] = [
  {
    path: "/emploi/developpeur",
    kind: "role",
    label: "Développeur",
    title: "Offres d'emploi développeur, France et Canada | JobMatch",
    description: "Offres de développeur et d'ingénieur logiciel en France et au Canada, prises sur les pages carrières des entreprises. Trie-les en swipant.",
    h1: "Offres d'emploi développeur en France et au Canada",
    intro: "Back-end, front-end, mobile, infrastructure : voici des postes ouverts dans des entreprises qui publient elles-mêmes leurs annonces. Tu peux les lire ici ou les trier en swipant selon ton CV.",
    titles: ["Développeur"],
    sections: [
      {
        title: "Quels intitulés chercher ?",
        text: ["Le même travail porte plusieurs noms. En France, beaucoup d'entreprises tech publient en anglais, même pour un poste à Paris. Si tu ne cherches que « développeur », tu rates une bonne partie des annonces."],
        list: [
          "Software Engineer, Software Developer : l'équivalent le plus courant de développeur",
          "Backend, Frontend ou Full Stack Engineer : la spécialité est dans l'intitulé",
          "Site Reliability ou Platform Engineer : plus proche de l'infrastructure que du produit",
          "Staff ou Principal Engineer : au-dessus de senior, sans forcément encadrer une équipe",
        ],
      },
      {
        title: "Lire une annonce technique sans se décourager",
        text: [
          "Une liste de quinze technologies décrit rarement un minimum obligatoire. Cherche ce qui revient dans les missions : c'est là que tu passeras tes journées. Un langage cité une seule fois, à la fin, pèse moins.",
          "Regarde aussi ce que l'annonce dit du quotidien : astreintes, revue de code, taille de l'équipe, place du télétravail. Si rien n'est écrit, note la question pour le premier échange.",
        ],
      },
      {
        title: "Ce qui aide ton CV",
        list: [
          "Dis ce que tu as construit et pour qui, avant de lister les outils",
          "Garde les technologies que tu saurais défendre en entretien",
          "Ajoute un lien vers du code ou un projet seulement s'il est à jour",
          "N'écris un chiffre que si tu peux expliquer d'où il vient",
        ],
      },
    ],
  },
  {
    path: "/emploi/product-manager",
    kind: "role",
    label: "Product Manager",
    title: "Offres Product Manager et chef de produit | JobMatch",
    description: "Offres de Product Manager, Product Owner et chef de produit en France et au Canada, avec le lien direct vers l'annonce de l'entreprise.",
    h1: "Offres d'emploi Product Manager et chef de produit",
    intro: "Product Manager, Product Owner, chef de produit : trois intitulés proches, mais pas interchangeables. Voici les postes ouverts en ce moment et de quoi repérer ceux qui te ressemblent.",
    titles: ["Chef de produit"],
    sections: [
      {
        title: "Product Manager, Product Owner ou chef de produit ?",
        list: [
          "Product Manager : décide quoi construire et pourquoi, avec les clients et les données",
          "Product Owner : travaille au plus près de l'équipe technique et tient le backlog",
          "Chef de produit : dans l'industrie ou la grande consommation, le poste est souvent plus marketing",
          "Growth Product Manager : centré sur l'acquisition, l'activation ou la rétention",
        ],
        text: ["Ces frontières changent d'une entreprise à l'autre. Lis les missions avant l'intitulé : elles disent qui fixe les priorités."],
      },
      {
        title: "Les questions à poser avant d'accepter",
        list: [
          "Qui a le dernier mot quand le commerce et le produit ne sont pas d'accord ?",
          "Combien de développeurs et de designers travaillent avec le poste ?",
          "Comment une décision récente a-t-elle été prise, du problème à la livraison ?",
          "À quoi saura-t-on que la première année est réussie ?",
        ],
      },
      {
        title: "Montrer ton expérience produit",
        text: [
          "Un recruteur produit cherche des décisions, pas une liste de fonctionnalités. Pour chaque expérience, raconte un problème, ce que tu as choisi de ne pas faire et ce qui a changé ensuite.",
          "Si tu viens d'un autre métier, comme le support, le conseil ou le développement, mets en avant les moments où tu as arbitré entre plusieurs demandes. C'est le cœur du poste.",
        ],
      },
    ],
  },
  {
    path: "/emploi/chef-de-projet",
    kind: "role",
    label: "Chef de projet",
    title: "Offres d'emploi chef de projet, France et Canada | JobMatch",
    description: "Offres de chef de projet, chargé de projet et Project Manager en France et au Canada. Vois les postes ouverts et trie-les selon ton CV.",
    h1: "Offres d'emploi chef de projet en France et au Canada",
    intro: "Un chef de projet peut lancer un site web, déployer un logiciel chez un client ou réorganiser un service financier. Voici les postes ouverts, avec quelques repères pour viser juste.",
    titles: ["Chef de projet"],
    sections: [
      {
        title: "Élargir la recherche aux bons intitulés",
        text: ["Chargé de projet, responsable de projet, gestionnaire de projet au Québec, Project Manager ou Program Manager en anglais : la recherche JobMatch les rapproche pour toi."],
        list: [
          "Project Manager : un projet, un calendrier, un budget",
          "Program Manager : plusieurs projets liés entre eux",
          "Implementation ou Professional Services : des projets menés chez les clients",
          "PMO : méthode, suivi et coordination entre les projets",
        ],
      },
      {
        title: "Le secteur compte autant que la méthode",
        text: [
          "Savoir planifier s'applique partout, mais beaucoup d'annonces demandent de connaître le domaine : finance, logiciel, design, achats. Repère ce mot-là en premier. C'est souvent lui qui fait la différence entre deux candidats organisés.",
          "Les certifications comme PMP, Prince2 ou Scrum apparaissent parfois en « atout ». Si tu n'en as pas, une expérience claire de projet livré reste ton meilleur argument.",
        ],
      },
      {
        title: "Décrire un projet en trois lignes",
        list: [
          "Le but : ce que le projet devait changer, et pour qui",
          "Ton rôle : ce que tu décidais, et avec combien de personnes",
          "La fin : ce qui a été livré, et ce que tu ferais autrement",
        ],
      },
    ],
  },
  {
    path: "/emploi/commercial",
    kind: "role",
    label: "Commercial",
    title: "Offres d'emploi commercial et Account Executive | JobMatch",
    description: "Offres de commercial, Account Executive, Account Manager et business developer en France et au Canada, avec lien direct vers l'employeur.",
    h1: "Offres d'emploi commercial en France et au Canada",
    intro: "La vente est l'un des métiers les plus présents sur JobMatch. Derrière les intitulés anglais se cachent des rythmes de travail très différents : voici comment les distinguer.",
    titles: ["Commercial"],
    sections: [
      {
        title: "Traduire les intitulés de vente",
        list: [
          "SDR ou BDR : prospection et prise de rendez-vous, souvent la porte d'entrée du métier",
          "Account Executive : mène la vente du premier rendez-vous à la signature",
          "Account Manager : développe des clients existants",
          "SMB, Mid-Market, Enterprise : la taille des clients, qui change la durée des ventes",
          "Pre-Sales ou Sales Engineer : l'appui technique de la vente",
        ],
      },
      {
        title: "Comprendre la rémunération annoncée",
        text: [
          "Le salaire se compose souvent d'un fixe et d'un variable. Les annonces parlent parfois d'OTE, pour « on-target earnings » : c'est le total si tu atteins tous tes objectifs, pas un montant garanti.",
          "Demande la part de fixe, la façon dont les objectifs sont fixés et la proportion de l'équipe qui les a atteints l'an dernier. Une entreprise à l'aise avec ses chiffres répondra simplement.",
        ],
      },
      {
        title: "Un CV de commercial qui sonne vrai",
        text: ["Précise ce que tu vendais, à qui, et comment tu trouvais tes clients. Un résultat chiffré est utile s'il a un contexte : un objectif, une période, une équipe. Sans contexte, il soulève plus de questions qu'il n'apporte de réponses."],
      },
    ],
  },
  {
    path: "/emploi/comptable",
    kind: "role",
    label: "Comptable",
    title: "Offres d'emploi comptable et contrôle de gestion | JobMatch",
    description: "Offres de comptable, contrôleur de gestion et Accountant, surtout en France. Consulte les postes et prépare ta candidature sur JobMatch.",
    h1: "Offres d'emploi comptable en France et au Canada",
    intro: "Comptabilité fournisseurs, notes de frais, clôture, comptabilité internationale : les entreprises de croissance recrutent aussi sur ces métiers. Les offres sont surtout en France pour l'instant.",
    titles: ["Comptable"],
    sections: [
      {
        title: "Quel poste derrière l'annonce ?",
        list: [
          "Comptable fournisseurs ou Accounts Payable : factures, paiements et relances",
          "Comptable clients ou Accounts Receivable : encaissements et suivi des impayés",
          "Comptable général ou General Ledger : écritures, rapprochements et clôtures",
          "Contrôleur de gestion : budget, analyse des écarts, dialogue avec les équipes",
          "Comptable produit : dans les éditeurs de logiciels, ton expertise aide à concevoir l'outil",
        ],
      },
      {
        title: "France et Canada : attention aux titres réglementés",
        text: [
          "Les règles et les diplômes ne sont pas les mêmes d'un pays à l'autre. Au Canada, le titre CPA est protégé et délivré par les ordres professionnels. En France, l'expertise comptable est encadrée par l'Ordre des experts-comptables.",
          "Beaucoup de postes en entreprise restent ouverts sans ces titres. Lis bien si l'annonce écrit « exigé » ou « souhaité ».",
        ],
      },
      {
        title: "Ce qu'il faut préciser dans ton CV",
        list: [
          "Les logiciels que tu utilises vraiment, et depuis combien de temps",
          "Les clôtures auxquelles tu participes : mensuelles, trimestrielles, annuelles",
          "Le périmètre : nombre de sociétés, pays, devises",
          "Ton niveau d'anglais si l'équipe est internationale",
        ],
      },
    ],
  },
  {
    path: "/emploi/marketing",
    kind: "role",
    label: "Marketing",
    title: "Offres d'emploi marketing, France et Canada | JobMatch",
    description: "Offres en marketing produit, contenu, acquisition, CRM et marque en France et au Canada. Les annonces viennent directement des entreprises.",
    h1: "Offres d'emploi marketing en France et au Canada",
    intro: "« Marketing » recouvre des métiers qui n'ont parfois presque rien en commun. Voici les postes ouverts et une carte rapide pour savoir où te placer.",
    titles: ["Marketing"],
    sections: [
      {
        title: "Les grandes familles de postes",
        list: [
          "Product Marketing : expliquer le produit et accompagner les lancements",
          "Acquisition, Performance ou Growth : campagnes payantes, référencement, tests",
          "Contenu et marque : articles, vidéos, réseaux sociaux, identité",
          "CRM ou Lifecycle : e-mails et parcours des clients existants",
          "Field ou Event Marketing : salons et événements, souvent liés à une région",
        ],
      },
      {
        title: "Choisir un mot-clé plus précis",
        text: ["Si tu cherches seulement « marketing », tu verras tout. Ajoute ta spécialité dans tes métiers recherchés et indique les outils que tu maîtrises dans tes compétences. Les cartes les plus proches de ton profil passeront devant."],
      },
      {
        title: "Montrer ton travail",
        text: [
          "Choisis deux ou trois réalisations et explique la contrainte de départ : budget, délai, public difficile. Un exemple modeste et bien raconté vaut mieux qu'une longue liste de campagnes.",
          "Si tes résultats sont confidentiels, dis-le et décris ta démarche. Personne ne te reprochera de protéger les données d'un ancien employeur.",
        ],
      },
    ],
  },
  {
    path: "/emploi/data",
    kind: "role",
    label: "Data",
    title: "Offres data analyst, engineer et scientist | JobMatch",
    description: "Offres de data analyst, data engineer et data scientist en France et au Canada. Vois les postes ouverts et ceux qui correspondent à ton CV.",
    h1: "Offres d'emploi data en France et au Canada",
    intro: "Analyst, engineer, scientist : trois métiers voisins et trois quotidiens différents. Voici les postes ouverts et de quoi savoir lequel viser.",
    titles: ["Data analyst", "Data engineer", "Data scientist"],
    sections: [
      {
        title: "Trois métiers, trois journées types",
        list: [
          "Data analyst : répond à des questions métier, construit des tableaux de bord, explique les chiffres",
          "Data engineer : fait circuler des données fiables et construit les tables que les autres utilisent",
          "Data scientist : crée et évalue des modèles, ou mène des expériences",
          "Analytics engineer : entre les deux premiers, avec beaucoup de SQL et de modélisation",
        ],
      },
      {
        title: "Le même titre, un autre métier",
        text: [
          "Dans une petite entreprise, un data scientist passe parfois l'essentiel de son temps à préparer des données. Dans une grande, un data analyst peut rester sur un seul sujet. Les missions te renseignent mieux que le titre.",
          "Cherche aussi à qui le poste est rattaché : produit, finance ou technique. Cela annonce les questions que tu traiteras.",
        ],
      },
      {
        title: "Se préparer aux entretiens",
        list: [
          "Révise les jointures et les fenêtres en SQL, souvent demandées",
          "Prépare une analyse que tu peux raconter en cinq minutes, sans jargon",
          "Sois prêt à dire ce que tes données ne permettaient pas de conclure",
        ],
      },
    ],
  },
  {
    path: "/emploi/support-client",
    kind: "role",
    label: "Support client",
    title: "Offres d'emploi support et service client | JobMatch",
    description: "Offres en support client, service client et support technique en France et au Canada, avec le lien direct vers l'annonce de l'employeur.",
    h1: "Offres d'emploi support et service client",
    intro: "Le support est une bonne façon d'entrer dans une entreprise et d'en apprendre vite le produit. Voici les postes ouverts en France et au Canada, du premier contact au support technique.",
    titles: ["Service client"],
    sections: [
      {
        title: "Les niveaux de support",
        list: [
          "Customer Support ou conseiller client : répond aux demandes par téléphone, chat ou e-mail",
          "Technical Support : enquête sur les problèmes et parle avec les développeurs",
          "Customer Experience : améliore les parcours et les processus",
          "Customer Success : suit des clients dans la durée, avec un objectif de fidélisation",
        ],
      },
      {
        title: "Vérifier les conditions de travail",
        text: ["Dans ce métier, les horaires font une grande partie de la qualité de vie. Avant de postuler, cherche dans l'annonce :"],
        list: [
          "les plages horaires, les soirs et les week-ends",
          "les canaux utilisés et le volume de demandes",
          "les langues demandées, et si une langue donne droit à une prime",
          "les évolutions possibles vers le produit, la formation ou l'encadrement",
        ],
      },
      {
        title: "Tu viens de la restauration, de l'hôtellerie ou du commerce ?",
        text: ["Tu as déjà géré des clients pressés, des imprévus et des réclamations. Écris-le avec un exemple précis : la situation, ce que tu as fait et comment elle s'est terminée. Ajoute les outils que tu connais, même simples, comme une caisse ou un logiciel de réservation."],
      },
    ],
  },
  {
    path: "/emploi/paris",
    kind: "city",
    label: "Paris",
    title: "Offres d'emploi à Paris, tech, vente et finance | JobMatch",
    description: "Offres d'emploi à Paris et en proche banlieue, prises sur les pages carrières des entreprises : tech, vente, finance, marketing, support.",
    h1: "Offres d'emploi à Paris et en proche banlieue",
    intro: "Paris est la ville où JobMatch a le plus d'offres en France. Tu y trouveras surtout des entreprises du logiciel, de la santé numérique, de la finance et du commerce en ligne.",
    city: "Paris",
    country: "fr",
    sections: [
      {
        title: "Ne te limite pas à Paris intra-muros",
        text: ["La recherche « Paris » inclut aussi des communes voisines comme Saint-Denis, Levallois-Perret, Boulogne-Billancourt ou La Défense. Compare le temps de trajet porte à porte : une ville voisine bien desservie peut être plus proche qu'un arrondissement opposé."],
      },
      {
        title: "Annonces en anglais, équipes françaises",
        text: [
          "Beaucoup d'entreprises parisiennes publient en anglais parce qu'elles recrutent à l'international. Cela ne veut pas toujours dire que l'on travaille en anglais toute la journée. Regarde si l'annonce demande un niveau précis.",
          "Tu peux postuler dans la langue de l'annonce. JobMatch prépare le CV et la lettre dans la langue du site que tu as choisie.",
        ],
      },
      {
        title: "Les points à vérifier avant de postuler",
        list: [
          "Le nombre de jours au bureau, souvent écrit à la fin de l'annonce",
          "Le type de contrat : CDI, CDD, stage ou alternance",
          "Le statut cadre ou non-cadre, qui change le temps de travail",
          "Le salaire : s'il n'est pas affiché, demande la fourchette dès le premier échange",
        ],
      },
    ],
  },
  {
    path: "/emploi/lyon",
    kind: "city",
    label: "Lyon",
    title: "Offres d'emploi à Lyon et télétravail | JobMatch",
    description: "Offres d'emploi à Lyon et Villeurbanne, et postes en télétravail ouverts depuis la France. Annonces prises directement chez les employeurs.",
    h1: "Offres d'emploi à Lyon et en télétravail",
    intro: "Il y a moins d'offres lyonnaises que parisiennes sur JobMatch, mais plusieurs entreprises ouvrent leurs postes à Lyon ou à distance. Cette page réunit les deux.",
    city: "Lyon",
    country: "fr",
    sections: [
      {
        title: "Une même offre, plusieurs villes",
        text: ["Certaines entreprises affichent Lyon parmi une liste de villes possibles. Cela peut vouloir dire un bureau sur place, un espace partagé ou du télétravail complet. Pose la question tôt : l'équipe que tu rejoindras est peut-être à Paris."],
      },
      {
        title: "Travailler à distance depuis Lyon",
        list: [
          "Demande à quelle fréquence il faut venir au siège, et qui paie le trajet",
          "Vérifie si le salaire dépend de ta ville",
          "Demande comment l'équipe intègre les personnes à distance",
          "Assure-toi que le télétravail est écrit dans le contrat ou dans un accord",
        ],
      },
      {
        title: "Élargir sans déménager",
        text: ["Si tu vois peu d'offres, ajoute un deuxième intitulé ou retire un critère. Tu peux aussi laisser la ville vide et cocher « Je cherche du télétravail » : JobMatch écartera les postes annoncés uniquement sur place et te dira quand le télétravail reste à confirmer."],
      },
    ],
  },
  {
    path: "/emploi/montreal",
    kind: "city",
    label: "Montréal",
    title: "Offres d'emploi à Montréal, tech et bureau | JobMatch",
    description: "Offres d'emploi à Montréal et postes en télétravail au Canada : développement, produit, vente, marketing, support. Liens directs vers l'employeur.",
    h1: "Offres d'emploi à Montréal",
    intro: "Développement, produit, vente et marketing : voici les postes ouverts à Montréal ou accessibles en télétravail depuis le Canada, publiés par les employeurs eux-mêmes.",
    city: "Montréal",
    country: "ca",
    sections: [
      {
        title: "Français, anglais ou les deux ?",
        text: ["Les annonces montréalaises sont rédigées dans l'une ou l'autre langue, et la langue de l'annonce ne dit pas tout du quotidien. Cherche une phrase sur le bilinguisme, puis demande avec qui tu parlerais chaque jour : les clients, l'équipe locale ou un siège situé ailleurs."],
      },
      {
        title: "Les mots des annonces québécoises",
        list: [
          "Poste permanent : l'équivalent courant du CDI",
          "Poste contractuel ou temporaire : une durée est prévue",
          "Gestionnaire de projet : chef de projet",
          "REER collectif : un régime d'épargne-retraite auquel l'employeur peut cotiser",
          "Mode hybride : une partie de la semaine au bureau",
        ],
      },
      {
        title: "Tu postules depuis la France ?",
        text: [
          "Vérifie d'abord ton droit de travailler au Canada. Les conditions et les permis changent : le site officiel d'Immigration, Réfugiés et Citoyenneté Canada est la bonne source, et le Québec a aussi ses propres programmes.",
          "Indique ta situation clairement dans ta candidature. Un recruteur préfère savoir dès le départ si tu as déjà un permis ou si tu cherches un employeur qui accompagne la démarche.",
        ],
      },
    ],
  },
  {
    path: "/emploi/toronto",
    kind: "city",
    label: "Toronto",
    title: "Offres d'emploi à Toronto pour francophones | JobMatch",
    description: "Offres d'emploi à Toronto et dans sa région : tech, vente, finance, marketing. Une page en français pour préparer ta recherche en Ontario.",
    h1: "Offres d'emploi à Toronto",
    intro: "Toronto est la ville où JobMatch a le plus d'offres au Canada. La plupart des annonces sont en anglais : cette page t'aide à t'y retrouver en français.",
    city: "Toronto",
    country: "ca",
    sections: [
      {
        title: "Ton français peut être un avantage",
        text: ["Des entreprises de Toronto vendent et assistent leurs clients au Québec, en France ou en Belgique. Ajoute « French » ou « bilingual » à tes compétences dans JobMatch : les annonces qui citent ces mots remonteront."],
      },
      {
        title: "Adapter ton CV au Canada anglophone",
        list: [
          "On parle de « resume », en général d'une ou deux pages",
          "Laisse de côté la photo, l'âge et la situation familiale",
          "Traduis tes diplômes avec une courte explication, sans inventer d'équivalence officielle",
          "Écris ton niveau d'anglais honnêtement : l'entretien le montrera vite",
        ],
      },
      {
        title: "Lire le salaire et les avantages",
        text: [
          "Les annonces affichent souvent un salaire annuel brut en dollars canadiens, ou un taux horaire pour les contrats. Ne le convertis pas simplement en euros : le loyer, les impôts et les congés ne sont pas les mêmes.",
          "Compare aussi les semaines de vacances, l'assurance santé complémentaire et l'épargne-retraite. Et vérifie ton droit de travailler au Canada sur le site officiel d'Immigration, Réfugiés et Citoyenneté Canada.",
        ],
      },
    ],
  },
  {
    path: "/swipe-emploi",
    kind: "guide",
    label: "Chercher un emploi en swipant",
    title: "Chercher un emploi en swipant : mode d'emploi | JobMatch",
    description: "Comment marche une recherche d'emploi par swipe, ce qu'elle fait bien, ses limites et cinq réglages pour voir de meilleures offres.",
    h1: "Chercher un emploi en swipant : comment ça marche vraiment",
    intro: "Une offre par écran, un geste pour décider. Le swipe rend la recherche d'emploi plus rapide, à condition de bien régler ses critères et de ne pas décider trop vite.",
    sections: [
      {
        title: "Le principe en quatre étapes",
        list: [
          "Tu importes ton CV, et tes compétences sont lues",
          "Tu indiques tes métiers, ta ville, ton contrat et ton salaire minimum",
          "Tu swipes : à gauche tu passes, à droite tu gardes",
          "Pour chaque offre gardée, un CV et une lettre sont préparés, et tu postules sur le site de l'entreprise",
        ],
      },
      {
        title: "Ce que le swipe fait bien",
        text: [
          "Tu regardes une offre à la fois, sans quinze onglets ouverts. Tu élimines vite ce qui ne te convient pas et tu gardes une liste courte.",
          "Sur JobMatch, chaque carte explique son pourcentage : intitulé, compétences, contrat, salaire. Tu sais pourquoi une offre est proposée, et ce que l'annonce ne dit pas.",
        ],
      },
      {
        title: "Ses limites, pour ne pas être déçu",
        list: [
          "Un pourcentage compare des mots et des critères : il ne mesure ni l'ambiance ni ton envie",
          "Swiper à droite n'envoie aucune candidature : le recruteur ne sait pas que tu es là",
          "Un geste rapide peut te faire rater une bonne offre au titre étrange",
          "JobMatch lit les pages carrières d'une sélection d'entreprises, pas tout le marché",
        ],
      },
      {
        title: "Cinq réglages pour voir de meilleures offres",
        list: [
          "Entre deux ou trois intitulés, dont un en anglais si ton secteur l'utilise",
          "Corrige la liste de compétences lue dans ton CV",
          "Commence sans salaire minimum, puis resserre",
          "Utilise « Mots à éviter » pour écarter un secteur ou une tâche",
          "Si la pile est vide, retire la ville avant de changer de métier",
        ],
      },
      {
        title: "Après le swipe",
        text: ["Bloque un moment pour relire tes matchs au calme. Garde-en trois ou quatre, ouvre chaque annonce, corrige la lettre avec tes mots, puis postule. Peu de candidatures soignées valent mieux qu'une longue liste envoyée d'un trait."],
      },
    ],
  },
];

export const SEO_HUB: SeoPage = {
  path: "/emploi",
  kind: "guide",
  label: "Toutes les offres",
  title: "Offres d'emploi en France et au Canada | JobMatch",
  description: "Parcours les offres d'emploi de JobMatch par métier ou par ville, en France et au Canada. Les annonces viennent des pages carrières des entreprises.",
  h1: "Offres d'emploi en France et au Canada",
  intro: "Choisis un métier ou une ville pour voir les postes ouverts. Toutes les annonces viennent des pages carrières publiques des entreprises, et chaque lien mène à l'annonce d'origine.",
  sections: [
    {
      title: "Quelles offres trouve-t-on ici ?",
      text: [
        "Surtout des métiers de bureau : développement, produit, vente, marketing, finance, support. Les entreprises sont en majorité dans le numérique, avec quelques acteurs du commerce, de la santé et du voyage.",
        "Il y a encore très peu d'offres dans la santé, le bâtiment, la logistique ou la restauration. Pour ces métiers, France Travail et le Guichet-Emplois du Canada restent de meilleurs points de départ.",
      ],
    },
    {
      title: "Comment les offres sont mises à jour",
      text: ["Les pages carrières sont relues régulièrement. Une offre peut tout de même être fermée entre deux lectures : si le lien ne marche plus, c'est que l'entreprise l'a retirée."],
    },
  ],
};
