/** Politique de confidentialité : même texte dans la fenêtre du site et sur /confidentialite. */
export const PRIVACY_UPDATED = "30 décembre 2026";

export const PRIVACY: { title: string; text?: string[]; list?: string[] }[] = [
  {
    title: "Qui est responsable de tes données ?",
    text: ["Alain-Xavier Braud-Mensah, entrepreneur individuel (EI), éditeur de JobMatch. Ses coordonnées sont dans les mentions légales."],
  },
  {
    title: "Quelles données utilisons-nous ?",
    list: [
      "Ton CV et ce qu'il contient : identité, coordonnées, parcours, compétences",
      "Tes critères de recherche et les offres que tu gardes",
      "Ton compte : adresse e-mail, nom et photo si tu passes par Google",
      "Tes candidatures préparées : CV et lettres",
      "Ton abonnement et tes paiements. Ton numéro de carte est saisi chez Stripe : nous ne le voyons pas",
      "Des données de visite et de publicité, selon tes choix de cookies",
    ],
  },
  {
    title: "Pourquoi ?",
    list: [
      "Te proposer des offres et préparer tes candidatures : c'est le service que tu demandes",
      "Gérer ton compte, tes paiements et les limites de ta formule : c'est nécessaire au contrat",
      "Éviter les abus : c'est notre intérêt légitime",
      "Mesurer l'audience et afficher des annonces personnalisées : avec ton consentement là où il est requis",
    ],
  },
  {
    title: "Où sont-elles, et qui les reçoit ?",
    text: [
      "Ton CV importé, tes critères et tes matchs sont gardés dans ton navigateur. Si tu as un compte, tes candidatures préparées y sont aussi enregistrées.",
      "Nous ne vendons pas ton CV. Pour fonctionner, le site fait appel à ces prestataires :",
    ],
    list: [
      "Google (Gemini) : lecture du CV et rédaction du CV adapté et de la lettre. Le contenu du CV lui est envoyé",
      "Google (Firebase) : comptes et candidatures enregistrées",
      "Stripe : paiements et abonnements",
      "Vercel : hébergement du site",
      "Google Analytics : mesure d'audience",
      "Google AdSense et ses partenaires : annonces sur les pages d'offres publiques. Ton CV ne leur est pas transmis",
    ],
  },
  {
    title: "Cookies et publicité",
    text: [
      "Google et d'autres fournisseurs peuvent utiliser des cookies pour afficher des annonces en fonction de tes visites sur ce site ou sur d'autres.",
      "En Europe, au Royaume-Uni et en Suisse, la mesure d'audience et les annonces personnalisées sont refusées par défaut, tant que tu ne les acceptes pas. Tu peux aussi gérer les annonces personnalisées dans les paramètres des annonces de Google : https://adssettings.google.com",
      "Pour en savoir plus : https://policies.google.com/technologies/partner-sites",
    ],
  },
  {
    title: "Transferts hors d'Europe",
    text: ["Certains de ces prestataires, comme Google, Stripe et Vercel, peuvent traiter des données aux États-Unis. Ces transferts sont encadrés par leurs engagements contractuels ou par une décision d'adéquation."],
  },
  {
    title: "Combien de temps ?",
    text: [
      "Les données de ton navigateur restent jusqu'à ce que tu les effaces. Celles de ton compte restent tant qu'il existe, ou jusqu'à ta demande de suppression.",
      "Les données de paiement sont gardées aussi longtemps que la loi l'exige.",
    ],
  },
  {
    title: "Tes droits",
    text: [
      "Tu peux demander à voir tes données, les corriger, les récupérer ou les supprimer, t'opposer à leur utilisation et retirer ton consentement. Tu peux supprimer toi-même une candidature depuis « Mes matchs ».",
      "Pour le reste, y compris la suppression de ton compte, écris à l'adresse indiquée dans les mentions légales. Tu peux aussi saisir la CNIL (cnil.fr) ou, au Canada, l'autorité de protection des données compétente.",
    ],
  },
];
