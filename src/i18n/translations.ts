export type Language = "fr" | "en" | "es" | "de" | "it" | "pt";

export interface LanguageOption {
  code: Language;
  label: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
];

export const translations = {
  fr: {
    // Nav
    hero_proof_account: "Sans compte pour commencer",
    features_badge: "Pourquoi JobMatch",
    features_title: "Moins chercher, mieux choisir",
    feature_match_title: "Une affinité que tu comprends",
    feature_match_desc: "Métier, compétences, contrat, salaire : chaque carte montre ce qui correspond et ce qui reste à vérifier.",
    feature_speed_title: "Des offres prises à la source",
    feature_speed_desc: "Les annonces viennent des pages carrières des entreprises. Tu postules directement chez elles.",
    feature_multilang_title: "France et Canada",
    feature_multilang_desc: "Cherche dans les deux pays. « Chef de projet » trouve aussi « Project Manager ».",
    feature_edit_title: "Une candidature par offre gardée",
    feature_edit_desc: "Un CV et une lettre préparés à partir de ton vrai parcours, que tu peux relire et modifier.",
    faq_q1: "D'où viennent les offres ?",
    faq_a1: "Des pages carrières publiques d'entreprises en France et au Canada. Le bouton « Postuler » t'emmène sur l'annonce de l'entreprise.",
    faq_q2: "Comment est calculée l'affinité ?",
    faq_a2: "On compare l'intitulé, tes compétences, le contrat et le salaire à tes critères. Quand l'annonce ne donne pas une information, la carte le dit.",
    faq_q3: "Que se passe-t-il quand je swipe à droite ?",
    faq_a3: "L'offre rejoint tes matchs et JobMatch prépare un CV et une lettre à partir de ton parcours. Rien n'est envoyé : c'est toi qui postules.",
    faq_q4: "JobMatch peut-il inventer des choses dans mon CV ?",
    faq_a4: "Tes employeurs, tes diplômes et tes certifications sont repris de ton CV. Les textes sont reformulés par une IA : relis-les toujours avant de postuler.",
    faq_q5: "Où sont mes données ?",
    faq_a5: "Tes préférences et tes matchs restent dans ton navigateur. Si tu te connectes, tes candidatures sont aussi enregistrées sur ton compte. Ton CV est transmis à l'IA de Google pour être lu et adapté.",
    faq_q6: "Est-ce gratuit ?",
    faq_a6: "Oui : 20 swipes par jour et 3 candidatures offertes. Ensuite, un pass de 7 jours ou un abonnement débloque le reste.",
    pricing_starter_desc: "Pour trouver et préparer tes premières candidatures.",
    steps_badge: "Comment ça marche",
    step_3_note: "CV et lettre modifiables",
    step_2_note: "Affinité expliquée, critère par critère",
    step_1_note: "PDF ou Word",
    nav_swipe: "Offres",
    nav_home: "Accueil",
    nav_how_it_works: "Comment ça marche",
    nav_pricing: "Tarifs",
    nav_faq: "FAQ",
    nav_login: "Connexion",
    nav_logout: "Se déconnecter",
    nav_try_free: "Essayer gratuitement",

    // Hero Section
    hero_badge_confidence: "Offres en France et au Canada",
    hero_h1_main: "Swipe les offres qui te ressemblent",
    hero_h1_highlight: "Ton CV et ta lettre se préparent tout seuls",
    hero_desc: "Dis-nous ce que tu cherches et ce que tu sais faire. JobMatch fait remonter les offres qui correspondent. Tu swipes à droite, ta candidature est prête.",
    hero_cta_free: "Trouver mes offres",
    hero_proof_count: "Swipes gratuits chaque jour",

    // Steps Section
    steps_title: "De ton CV à ta candidature, en trois gestes",
    steps_subtitle: "Plus de recherches à refaire sur dix sites : les offres viennent à toi.",
    step_1_title: "Importe ton CV",
    step_1_desc: "Tes expériences et tes compétences sont lues, puis tu ajoutes tes critères : métier, ville, contrat, salaire, télétravail.",
    step_2_title: "Swipe tes offres",
    step_2_desc: "Chaque carte montre ton affinité avec l'offre et les raisons. À gauche tu passes, à droite tu gardes.",
    step_3_title: "Postule",
    step_3_desc: "Pour chaque offre gardée, un CV et une lettre adaptés t'attendent. Relis-les, puis postule sur l'annonce.",

    // FAQ
    faq_badge: "Foire Aux Questions",
    faq_title: "Toutes les réponses à vos questions",

    // CTA Banner
    cta_banner_title: "Ta prochaine offre est peut-être déjà là",
    cta_banner_desc: "Importe ton CV, choisis tes critères et commence à swiper.",
    cta_banner_btn: "Trouver mes offres",

    // Dashboard Creator
    hero_badge: "Générateur IA de CV & Lettres sur-mesure",

    form_email: "Adresse e-mail",

    // Generated Docs View
    docs_title: "Documents de Candidature Générés",
    docs_subtitle: "Vérifiez et affinez vos documents avant de les télécharger.",
    docs_edit_mode_active: "Mode Édition Actif",
    docs_edit_inline: "Éditer en direct",
    docs_regenerate: "Régénérer",
    docs_send: "Envoyer",
    docs_download_pdf: "Télécharger PDF",

    // Pricing



    // Auth
    auth_title_login: "Connexion à JobMatch",
    auth_title_register: "Créer un compte JobMatch",
    auth_subtitle: "Accédez à vos candidatures sauvegardées et gérez votre abonnement",
    auth_google: "Continuer avec Google",
    auth_or: "ou avec votre e-mail",
    auth_email_placeholder: "votre.email@exemple.com",
    auth_password_placeholder: "Mot de passe",
    auth_submit_login: "Se connecter",
    auth_submit_register: "Créer mon compte",
    auth_toggle_to_register: "Pas encore de compte ? S'inscrire gratuitement",
    auth_toggle_to_login: "Déjà un compte ? Se connecter",

    // Footer
    footer_rights: "Tous droits réservés.",
    footer_cgv: "Conditions Générales",
    footer_privacy: "Confidentialité & RGPD",
    footer_legal: "Mentions Légales",

    // Language selector
  },
  en: {
    // Nav
    hero_proof_account: "No account needed to start",
    features_badge: "Why JobMatch",
    features_title: "Search less, choose better",
    feature_match_title: "A fit you can understand",
    feature_match_desc: "Role, skills, contract, salary: each card shows what matches and what still needs checking.",
    feature_speed_title: "Jobs straight from the source",
    feature_speed_desc: "Listings come from companies' own career pages. You apply directly with them.",
    feature_multilang_title: "France and Canada",
    feature_multilang_desc: "Search in both countries. “Chef de projet” also finds “Project Manager”.",
    feature_edit_title: "One application per job you keep",
    feature_edit_desc: "A resume and letter built from your real experience, ready for you to review and edit.",
    faq_q1: "Where do the jobs come from?",
    faq_a1: "From the public career pages of companies in France and Canada. The Apply button takes you to the company's own listing.",
    faq_q2: "How is the fit calculated?",
    faq_a2: "We compare the job title, your skills, the contract and the salary with your criteria. When a listing leaves something out, the card says so.",
    faq_q3: "What happens when I swipe right?",
    faq_a3: "The job joins your matches and JobMatch prepares a resume and letter from your experience. Nothing is sent: you do the applying.",
    faq_q4: "Can JobMatch make things up in my resume?",
    faq_a4: "Your employers, degrees and certifications are taken from your resume. The wording is rewritten by AI, so always review it before applying.",
    faq_q5: "Where is my data?",
    faq_a5: "Your preferences and matches stay in your browser. If you sign in, your applications are also saved to your account. Your resume is sent to Google's AI to be read and adapted.",
    faq_q6: "Is it free?",
    faq_a6: "Yes: 20 swipes a day and 3 free applications. After that, a 7-day pass or a subscription unlocks the rest.",
    pricing_starter_desc: "To find jobs and prepare your first applications.",
    steps_badge: "How it works",
    step_3_note: "Editable resume and letter",
    step_2_note: "Fit explained, one criterion at a time",
    step_1_note: "PDF or Word",
    nav_swipe: "Jobs",
    nav_home: "Home",
    nav_how_it_works: "How it Works",
    nav_pricing: "Pricing",
    nav_faq: "FAQ",
    nav_login: "Sign In",
    nav_logout: "Sign Out",
    nav_try_free: "Try for Free",

    // Hero Section
    hero_badge_confidence: "Jobs in France and Canada",
    hero_h1_main: "Swipe the jobs that fit you",
    hero_h1_highlight: "Your resume and letter write themselves",
    hero_desc: "Tell us what you want and what you can do. JobMatch brings up the jobs that match. Swipe right and your application is ready.",
    hero_cta_free: "Find my jobs",
    hero_proof_count: "Free swipes every day",

    // Steps Section
    steps_title: "From resume to application in three moves",
    steps_subtitle: "No more repeating the same search on ten sites: the jobs come to you.",
    step_1_title: "Import your resume",
    step_1_desc: "We read your experience and skills, then you add your criteria: role, city, contract, salary, remote work.",
    step_2_title: "Swipe your jobs",
    step_2_desc: "Each card shows how well the job fits you and why. Left to pass, right to keep.",
    step_3_title: "Apply",
    step_3_desc: "For every job you keep, a tailored resume and letter are waiting. Review them, then apply on the listing.",

    // FAQ
    faq_badge: "Frequently Asked Questions",
    faq_title: "All the answers to your questions",

    // CTA Banner
    cta_banner_title: "Your next job may already be here",
    cta_banner_desc: "Import your resume, set your criteria and start swiping.",
    cta_banner_btn: "Find my jobs",

    // Dashboard Creator
    hero_badge: "Tailored AI Resume & Cover Letter Generator",

    form_email: "Email Address",

    // Generated Docs View
    docs_title: "Application Documents Generated",
    docs_subtitle: "Review and refine your materials before downloading.",
    docs_edit_mode_active: "Editing Mode Active",
    docs_edit_inline: "Edit Inline",
    docs_regenerate: "Regenerate",
    docs_send: "Send",
    docs_download_pdf: "Download PDF",

    // Pricing



    // Auth
    auth_title_login: "Sign In to JobMatch",
    auth_title_register: "Create your JobMatch Account",
    auth_subtitle: "Access your saved applications and manage your subscription",
    auth_google: "Continue with Google",
    auth_or: "or with your email",
    auth_email_placeholder: "your.email@example.com",
    auth_password_placeholder: "Password",
    auth_submit_login: "Sign In",
    auth_submit_register: "Create Account",
    auth_toggle_to_register: "Don't have an account? Sign up for free",
    auth_toggle_to_login: "Already have an account? Sign in",

    // Footer
    footer_rights: "All rights reserved.",
    footer_cgv: "Terms of Service",
    footer_privacy: "Privacy & GDPR",
    footer_legal: "Legal Notice",

    // Language selector
  },
  es: {
    // Nav
    hero_proof_account: "Sin cuenta para empezar",
    features_badge: "Por qué JobMatch",
    features_title: "Buscar menos, elegir mejor",
    feature_match_title: "Una afinidad que se entiende",
    feature_match_desc: "Puesto, competencias, contrato, salario: cada tarjeta muestra lo que encaja y lo que falta comprobar.",
    feature_speed_title: "Ofertas directas de la fuente",
    feature_speed_desc: "Los anuncios vienen de las páginas de empleo de las empresas. Postulas directamente con ellas.",
    feature_multilang_title: "Francia y Canadá",
    feature_multilang_desc: "Busca en los dos países. «Chef de projet» también encuentra «Project Manager».",
    feature_edit_title: "Una candidatura por oferta guardada",
    feature_edit_desc: "Un CV y una carta basados en tu experiencia real, que puedes revisar y modificar.",
    faq_q1: "¿De dónde vienen las ofertas?",
    faq_a1: "De las páginas de empleo públicas de empresas en Francia y Canadá. El botón «Postuler» te lleva al anuncio de la empresa.",
    faq_q2: "¿Cómo se calcula la afinidad?",
    faq_a2: "Comparamos el puesto, tus competencias, el contrato y el salario con tus criterios. Si el anuncio no da un dato, la tarjeta lo indica.",
    faq_q3: "¿Qué pasa cuando deslizo a la derecha?",
    faq_a3: "La oferta se une a tus matches y JobMatch prepara un CV y una carta con tu experiencia. No se envía nada: postulas tú.",
    faq_q4: "¿Puede JobMatch inventar cosas en mi CV?",
    faq_a4: "Tus empresas, títulos y certificaciones se toman de tu CV. Una IA reformula los textos: revísalos siempre antes de postular.",
    faq_q5: "¿Dónde están mis datos?",
    faq_a5: "Tus preferencias y matches se quedan en tu navegador. Si inicias sesión, tus candidaturas también se guardan en tu cuenta. Tu CV se envía a la IA de Google para leerlo y adaptarlo.",
    faq_q6: "¿Es gratis?",
    faq_a6: "Sí: 20 deslizamientos al día y 3 candidaturas gratis. Después, un pase de 7 días o una suscripción desbloquea el resto.",
    pricing_starter_desc: "Para encontrar ofertas y preparar tus primeras candidaturas.",
    steps_badge: "Cómo funciona",
    step_3_note: "CV y carta editables",
    step_2_note: "Afinidad explicada, criterio a criterio",
    step_1_note: "PDF o Word",
    nav_swipe: "Ofertas",
    nav_home: "Inicio",
    nav_how_it_works: "Cómo funciona",
    nav_pricing: "Precios",
    nav_faq: "Preguntas frecuentes",
    nav_login: "Iniciar sesión",
    nav_logout: "Cerrar sesión",
    nav_try_free: "Probar gratis",

    // Hero Section
    hero_badge_confidence: "Ofertas en Francia y Canadá",
    hero_h1_main: "Desliza las ofertas que encajan contigo",
    hero_h1_highlight: "Tu CV y tu carta se preparan solos",
    hero_desc: "Dinos qué buscas y qué sabes hacer. JobMatch te muestra las ofertas que encajan. Desliza a la derecha y tu candidatura está lista.",
    hero_cta_free: "Encontrar mis ofertas",
    hero_proof_count: "Deslizamientos gratis cada día",

    // Steps Section
    steps_title: "De tu CV a tu candidatura en tres gestos",
    steps_subtitle: "Se acabó repetir la misma búsqueda en diez sitios: las ofertas vienen a ti.",
    step_1_title: "Importa tu CV",
    step_1_desc: "Leemos tu experiencia y tus competencias, y añades tus criterios: puesto, ciudad, contrato, salario, teletrabajo.",
    step_2_title: "Desliza tus ofertas",
    step_2_desc: "Cada tarjeta muestra tu afinidad con la oferta y los motivos. Izquierda para pasar, derecha para guardar.",
    step_3_title: "Postula",
    step_3_desc: "Para cada oferta guardada te esperan un CV y una carta adaptados. Revísalos y postula en el anuncio.",

    // FAQ
    faq_badge: "Preguntas Frecuentes",
    faq_title: "Todas las respuestas a tus dudas",

    // CTA Banner
    cta_banner_title: "Tu próxima oferta quizá ya esté aquí",
    cta_banner_desc: "Importa tu CV, elige tus criterios y empieza a deslizar.",
    cta_banner_btn: "Encontrar mis ofertas",

    // Dashboard Creator
    hero_badge: "Generador de CV y Cartas con IA a Medida",

    form_email: "Correo electrónico",

    // Generated Docs View
    docs_title: "Documentos de Candidatura Generados",
    docs_subtitle: "Revisa y perfecciona tus documentos antes de descargarlos.",
    docs_edit_mode_active: "Modo Edición Activo",
    docs_edit_inline: "Editar en directo",
    docs_regenerate: "Regenerar",
    docs_send: "Enviar",
    docs_download_pdf: "Descargar PDF",

    // Pricing



    // Auth
    auth_title_login: "Iniciar sesión en JobMatch",
    auth_title_register: "Crear una cuenta en JobMatch",
    auth_subtitle: "Accede a tus candidaturas guardadas y gestiona tu suscripción",
    auth_google: "Continuar con Google",
    auth_or: "o con tu correo",
    auth_email_placeholder: "tu.email@ejemplo.com",
    auth_password_placeholder: "Contraseña",
    auth_submit_login: "Iniciar sesión",
    auth_submit_register: "Crear cuenta",
    auth_toggle_to_register: "¿No tienes cuenta? Regístrate gratis",
    auth_toggle_to_login: "¿Ya tienes cuenta? Inicia sesión",

    // Footer
    footer_rights: "Todos los derechos reservados.",
    footer_cgv: "Términos del Servicio",
    footer_privacy: "Privacidad y RGPD",
    footer_legal: "Aviso Legal",

    // Language selector
  },
  de: {
    // Nav
    hero_proof_account: "Start ohne Konto",
    features_badge: "Warum JobMatch",
    features_title: "Weniger suchen, besser wählen",
    feature_match_title: "Eine Passung, die du verstehst",
    feature_match_desc: "Beruf, Fähigkeiten, Vertrag, Gehalt: Jede Karte zeigt, was passt und was noch zu prüfen ist.",
    feature_speed_title: "Jobs direkt von der Quelle",
    feature_speed_desc: "Die Anzeigen stammen von den Karriereseiten der Unternehmen. Du bewirbst dich direkt dort.",
    feature_multilang_title: "Frankreich und Kanada",
    feature_multilang_desc: "Suche in beiden Ländern. „Chef de projet“ findet auch „Project Manager“.",
    feature_edit_title: "Eine Bewerbung pro gemerkter Stelle",
    feature_edit_desc: "Lebenslauf und Anschreiben auf Basis deiner echten Erfahrung, zum Prüfen und Bearbeiten.",
    faq_q1: "Woher kommen die Jobs?",
    faq_a1: "Von den öffentlichen Karriereseiten von Unternehmen in Frankreich und Kanada. Der Button „Postuler“ führt zur Anzeige des Unternehmens.",
    faq_q2: "Wie wird die Passung berechnet?",
    faq_a2: "Wir vergleichen Jobtitel, Fähigkeiten, Vertrag und Gehalt mit deinen Kriterien. Fehlt eine Angabe in der Anzeige, sagt es die Karte.",
    faq_q3: "Was passiert, wenn ich nach rechts swipe?",
    faq_a3: "Die Stelle kommt zu deinen Matches und JobMatch erstellt Lebenslauf und Anschreiben aus deiner Erfahrung. Es wird nichts verschickt: Du bewirbst dich selbst.",
    faq_q4: "Kann JobMatch etwas in meinem Lebenslauf erfinden?",
    faq_a4: "Arbeitgeber, Abschlüsse und Zertifikate stammen aus deinem Lebenslauf. Die Texte formuliert eine KI um: Prüfe sie immer, bevor du dich bewirbst.",
    faq_q5: "Wo sind meine Daten?",
    faq_a5: "Deine Kriterien und Matches bleiben in deinem Browser. Wenn du dich anmeldest, werden deine Bewerbungen auch in deinem Konto gespeichert. Dein Lebenslauf wird zum Lesen und Anpassen an die KI von Google gesendet.",
    faq_q6: "Ist es kostenlos?",
    faq_a6: "Ja: 20 Swipes pro Tag und 3 kostenlose Bewerbungen. Danach schaltet ein 7-Tage-Pass oder ein Abo den Rest frei.",
    pricing_starter_desc: "Um Jobs zu finden und erste Bewerbungen vorzubereiten.",
    steps_badge: "So funktioniert's",
    step_3_note: "Lebenslauf und Brief bearbeitbar",
    step_2_note: "Passung erklärt, Kriterium für Kriterium",
    step_1_note: "PDF oder Word",
    nav_swipe: "Jobs",
    nav_home: "Startseite",
    nav_how_it_works: "So funktioniert's",
    nav_pricing: "Preise",
    nav_faq: "FAQ",
    nav_login: "Anmelden",
    nav_logout: "Abmelden",
    nav_try_free: "Kostenlos testen",

    // Hero Section
    hero_badge_confidence: "Jobs in Frankreich und Kanada",
    hero_h1_main: "Swipe die Jobs, die zu dir passen",
    hero_h1_highlight: "Lebenslauf und Anschreiben entstehen von selbst",
    hero_desc: "Sag uns, was du suchst und was du kannst. JobMatch zeigt dir passende Stellen. Swipe nach rechts und deine Bewerbung ist bereit.",
    hero_cta_free: "Meine Jobs finden",
    hero_proof_count: "Jeden Tag kostenlose Swipes",

    // Steps Section
    steps_title: "Vom Lebenslauf zur Bewerbung in drei Schritten",
    steps_subtitle: "Nie wieder dieselbe Suche auf zehn Seiten: Die Jobs kommen zu dir.",
    step_1_title: "Lebenslauf importieren",
    step_1_desc: "Wir lesen deine Erfahrung und Fähigkeiten, du ergänzt deine Kriterien: Beruf, Stadt, Vertrag, Gehalt, Homeoffice.",
    step_2_title: "Jobs swipen",
    step_2_desc: "Jede Karte zeigt, wie gut die Stelle passt und warum. Links zum Überspringen, rechts zum Merken.",
    step_3_title: "Bewerben",
    step_3_desc: "Für jede gemerkte Stelle warten ein angepasster Lebenslauf und ein Anschreiben. Prüfe sie und bewirb dich über die Anzeige.",

    // FAQ
    faq_badge: "Häufig gestellte Fragen",
    faq_title: "Alle Antworten auf deine Fragen",

    // CTA Banner
    cta_banner_title: "Dein nächster Job ist vielleicht schon da",
    cta_banner_desc: "Importiere deinen Lebenslauf, wähle deine Kriterien und swipe los.",
    cta_banner_btn: "Meine Jobs finden",

    // Dashboard Creator
    hero_badge: "KI-Generator für maßgeschneiderte Lebensläufe & Anschreiben",

    form_email: "E-Mail-Adresse",

    // Generated Docs View
    docs_title: "Erstellte Bewerbungsunterlagen",
    docs_subtitle: "Prüfe und verfeinere deine Unterlagen vor dem Download.",
    docs_edit_mode_active: "Bearbeitungsmodus aktiv",
    docs_edit_inline: "Direkt bearbeiten",
    docs_regenerate: "Neu generieren",
    docs_send: "Senden",
    docs_download_pdf: "PDF herunterladen",

    // Pricing



    // Auth
    auth_title_login: "Bei JobMatch anmelden",
    auth_title_register: "JobMatch-Konto erstellen",
    auth_subtitle: "Auf gespeicherte Bewerbungen zugreifen und Abo verwalten",
    auth_google: "Mit Google fortfahren",
    auth_or: "oder mit E-Mail",
    auth_email_placeholder: "deine.email@beispiel.de",
    auth_password_placeholder: "Passwort",
    auth_submit_login: "Anmelden",
    auth_submit_register: "Konto erstellen",
    auth_toggle_to_register: "Noch kein Konto? Kostenlos registrieren",
    auth_toggle_to_login: "Bereits registriert? Anmelden",

    // Footer
    footer_rights: "Alle Rechte vorbehalten.",
    footer_cgv: "AGB",
    footer_privacy: "Datenschutz & DSGVO",
    footer_legal: "Impressum",

    // Language selector
  },
  it: {
    // Nav
    hero_proof_account: "Senza account per iniziare",
    features_badge: "Perché JobMatch",
    features_title: "Cercare meno, scegliere meglio",
    feature_match_title: "Un'affinità che si capisce",
    feature_match_desc: "Ruolo, competenze, contratto, stipendio: ogni scheda mostra cosa corrisponde e cosa resta da verificare.",
    feature_speed_title: "Offerte direttamente dalla fonte",
    feature_speed_desc: "Gli annunci arrivano dalle pagine carriera delle aziende. Ti candidi direttamente da loro.",
    feature_multilang_title: "Francia e Canada",
    feature_multilang_desc: "Cerca nei due paesi. «Chef de projet» trova anche «Project Manager».",
    feature_edit_title: "Una candidatura per ogni offerta salvata",
    feature_edit_desc: "Un CV e una lettera basati sulla tua esperienza reale, da rileggere e modificare.",
    faq_q1: "Da dove vengono le offerte?",
    faq_a1: "Dalle pagine carriera pubbliche di aziende in Francia e in Canada. Il pulsante «Postuler» ti porta all'annuncio dell'azienda.",
    faq_q2: "Come si calcola l'affinità?",
    faq_a2: "Confrontiamo il titolo, le tue competenze, il contratto e lo stipendio con i tuoi criteri. Se l'annuncio non indica un dato, la scheda lo dice.",
    faq_q3: "Cosa succede quando scorro a destra?",
    faq_a3: "L'offerta si aggiunge ai tuoi match e JobMatch prepara un CV e una lettera dalla tua esperienza. Non viene inviato nulla: sei tu a candidarti.",
    faq_q4: "JobMatch può inventare qualcosa nel mio CV?",
    faq_a4: "Datori di lavoro, titoli e certificazioni sono presi dal tuo CV. I testi sono riformulati da un'IA: rileggili sempre prima di candidarti.",
    faq_q5: "Dove sono i miei dati?",
    faq_a5: "Preferenze e match restano nel tuo browser. Se accedi, le candidature vengono salvate anche sul tuo account. Il tuo CV viene inviato all'IA di Google per essere letto e adattato.",
    faq_q6: "È gratuito?",
    faq_a6: "Sì: 20 swipe al giorno e 3 candidature gratis. Poi un pass di 7 giorni o un abbonamento sblocca il resto.",
    pricing_starter_desc: "Per trovare offerte e preparare le prime candidature.",
    steps_badge: "Come funziona",
    step_3_note: "CV e lettera modificabili",
    step_2_note: "Affinità spiegata, criterio per criterio",
    step_1_note: "PDF o Word",
    nav_swipe: "Offerte",
    nav_home: "Home",
    nav_how_it_works: "Come funziona",
    nav_pricing: "Prezzi",
    nav_faq: "FAQ",
    nav_login: "Accedi",
    nav_logout: "Esci",
    nav_try_free: "Prova gratis",

    // Hero Section
    hero_badge_confidence: "Offerte in Francia e in Canada",
    hero_h1_main: "Scorri le offerte adatte a te",
    hero_h1_highlight: "CV e lettera si preparano da soli",
    hero_desc: "Dicci cosa cerchi e cosa sai fare. JobMatch ti mostra le offerte giuste. Scorri a destra e la candidatura è pronta.",
    hero_cta_free: "Trova le mie offerte",
    hero_proof_count: "Swipe gratuiti ogni giorno",

    // Steps Section
    steps_title: "Dal CV alla candidatura in tre gesti",
    steps_subtitle: "Basta ripetere la stessa ricerca su dieci siti: le offerte arrivano da te.",
    step_1_title: "Importa il tuo CV",
    step_1_desc: "Leggiamo esperienze e competenze, poi aggiungi i tuoi criteri: ruolo, città, contratto, stipendio, telelavoro.",
    step_2_title: "Scorri le offerte",
    step_2_desc: "Ogni scheda mostra la tua affinità con l'offerta e i motivi. A sinistra passi, a destra la tieni.",
    step_3_title: "Candidati",
    step_3_desc: "Per ogni offerta salvata ti aspettano un CV e una lettera su misura. Rileggili e candidati dall'annuncio.",

    // FAQ
    faq_badge: "Domande Frequenti",
    faq_title: "Tutte le risposte ai tuoi dubbi",

    // CTA Banner
    cta_banner_title: "La tua prossima offerta forse è già qui",
    cta_banner_desc: "Importa il CV, scegli i criteri e inizia a scorrere.",
    cta_banner_btn: "Trova le mie offerte",

    // Dashboard Creator
    hero_badge: "Generatore IA di CV e Lettere su Misura",

    form_email: "Indirizzo e-mail",

    // Generated Docs View
    docs_title: "Documenti di Candidatura Generati",
    docs_subtitle: "Rivedi e perfeziona i tuoi documenti prima di scaricarli.",
    docs_edit_mode_active: "Modalità Modifica Attiva",
    docs_edit_inline: "Modifica in linea",
    docs_regenerate: "Rigenera",
    docs_send: "Invia",
    docs_download_pdf: "Scarica PDF",

    // Pricing



    // Auth
    auth_title_login: "Accedi a JobMatch",
    auth_title_register: "Crea un account JobMatch",
    auth_subtitle: "Accedi alle tue candidature e gestisci il tuo abbonamento",
    auth_google: "Continua con Google",
    auth_or: "oppure con e-mail",
    auth_email_placeholder: "tua.email@esempio.it",
    auth_password_placeholder: "Password",
    auth_submit_login: "Accedi",
    auth_submit_register: "Crea account",
    auth_toggle_to_register: "Non hai un account? Registrati gratis",
    auth_toggle_to_login: "Hai già un account? Accedi",

    // Footer
    footer_rights: "Tutti i diritti riservati.",
    footer_cgv: "Termini di Servizio",
    footer_privacy: "Privacy e GDPR",
    footer_legal: "Note Legali",

    // Language selector
  },
  pt: {
    // Nav
    hero_proof_account: "Sem conta para começar",
    features_badge: "Porquê o JobMatch",
    features_title: "Procurar menos, escolher melhor",
    feature_match_title: "Uma afinidade que se percebe",
    feature_match_desc: "Função, competências, contrato, salário: cada cartão mostra o que combina e o que falta verificar.",
    feature_speed_title: "Vagas diretas da fonte",
    feature_speed_desc: "Os anúncios vêm das páginas de carreiras das empresas. Candidatas-te diretamente lá.",
    feature_multilang_title: "França e Canadá",
    feature_multilang_desc: "Procura nos dois países. «Chef de projet» também encontra «Project Manager».",
    feature_edit_title: "Uma candidatura por vaga guardada",
    feature_edit_desc: "Um CV e uma carta baseados na tua experiência real, que podes rever e editar.",
    faq_q1: "De onde vêm as vagas?",
    faq_a1: "Das páginas de carreiras públicas de empresas em França e no Canadá. O botão «Postuler» leva-te ao anúncio da empresa.",
    faq_q2: "Como é calculada a afinidade?",
    faq_a2: "Comparamos o título, as tuas competências, o contrato e o salário com os teus critérios. Se o anúncio não indicar um dado, o cartão avisa.",
    faq_q3: "O que acontece quando deslizo para a direita?",
    faq_a3: "A vaga junta-se aos teus matches e o JobMatch prepara um CV e uma carta com a tua experiência. Nada é enviado: és tu que te candidatas.",
    faq_q4: "O JobMatch pode inventar algo no meu CV?",
    faq_a4: "Empregadores, diplomas e certificações vêm do teu CV. Os textos são reformulados por uma IA: revê-os sempre antes de te candidatares.",
    faq_q5: "Onde estão os meus dados?",
    faq_a5: "As preferências e os matches ficam no teu navegador. Se iniciares sessão, as candidaturas também são guardadas na tua conta. O teu CV é enviado à IA da Google para ser lido e adaptado.",
    faq_q6: "É grátis?",
    faq_a6: "Sim: 20 swipes por dia e 3 candidaturas grátis. Depois, um passe de 7 dias ou uma subscrição desbloqueia o resto.",
    pricing_starter_desc: "Para encontrar vagas e preparar as primeiras candidaturas.",
    steps_badge: "Como funciona",
    step_3_note: "CV e carta editáveis",
    step_2_note: "Afinidade explicada, critério a critério",
    step_1_note: "PDF ou Word",
    nav_swipe: "Vagas",
    nav_home: "Início",
    nav_how_it_works: "Como funciona",
    nav_pricing: "Preços",
    nav_faq: "Perguntas frequentes",
    nav_login: "Entrar",
    nav_logout: "Sair",
    nav_try_free: "Experimentar grátis",

    // Hero Section
    hero_badge_confidence: "Vagas em França e no Canadá",
    hero_h1_main: "Desliza as vagas que combinam contigo",
    hero_h1_highlight: "O teu CV e a tua carta preparam-se sozinhos",
    hero_desc: "Diz-nos o que procuras e o que sabes fazer. O JobMatch mostra as vagas certas. Desliza para a direita e a candidatura está pronta.",
    hero_cta_free: "Encontrar as minhas vagas",
    hero_proof_count: "Swipes grátis todos os dias",

    // Steps Section
    steps_title: "Do CV à candidatura em três gestos",
    steps_subtitle: "Chega de repetir a mesma pesquisa em dez sites: as vagas vêm até ti.",
    step_1_title: "Importa o teu CV",
    step_1_desc: "Lemos a tua experiência e competências, e tu juntas os critérios: função, cidade, contrato, salário, teletrabalho.",
    step_2_title: "Desliza as vagas",
    step_2_desc: "Cada cartão mostra a tua afinidade com a vaga e os motivos. Esquerda para passar, direita para guardar.",
    step_3_title: "Candidata-te",
    step_3_desc: "Para cada vaga guardada, tens um CV e uma carta adaptados à espera. Revê-os e candidata-te no anúncio.",

    // FAQ
    faq_badge: "Perguntas Frequentes",
    faq_title: "Todas as respostas para as tuas dúvidas",

    // CTA Banner
    cta_banner_title: "A tua próxima vaga pode já estar aqui",
    cta_banner_desc: "Importa o CV, escolhe os critérios e começa a deslizar.",
    cta_banner_btn: "Encontrar as minhas vagas",

    // Dashboard Creator
    hero_badge: "Gerador de CV e Cartas com IA sob Medida",

    form_email: "Endereço de E-mail",

    // Generated Docs View
    docs_title: "Documentos de Candidatura Gerados",
    docs_subtitle: "Reveja e refine os seus documentos antes de transferir.",
    docs_edit_mode_active: "Modo de Edição Ativo",
    docs_edit_inline: "Editar em direto",
    docs_regenerate: "Regenerar",
    docs_send: "Enviar",
    docs_download_pdf: "Transferir PDF",

    // Pricing



    // Auth
    auth_title_login: "Entrar no JobMatch",
    auth_title_register: "Criar conta no JobMatch",
    auth_subtitle: "Acesse suas candidaturas salvas e gerencie sua assinatura",
    auth_google: "Continuar com Google",
    auth_or: "ou com seu e-mail",
    auth_email_placeholder: "seu.email@exemplo.com",
    auth_password_placeholder: "Senha",
    auth_submit_login: "Entrar",
    auth_submit_register: "Criar Conta",
    auth_toggle_to_register: "Não tem conta? Cadastre-se grátis",
    auth_toggle_to_login: "Já tem conta? Entrar",

    // Footer
    footer_rights: "Todos os direitos reservados.",
    footer_cgv: "Termos de Serviço",
    footer_privacy: "Privacidade e RGPD",
    footer_legal: "Avisos Legais",

    // Language selector
  },
};

export type TranslationKey = keyof typeof translations.fr;
