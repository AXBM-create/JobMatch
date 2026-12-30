/**
 * Équivalences de métiers français / anglais, appliquées au texte déjà normalisé
 * (minuscules, sans accents). Chaque variante devient le même mot-clé.
 * L'ordre compte : les expressions longues passent avant les mots seuls.
 */
const GROUPS: [string, RegExp][] = [
  ["xproductmanager", /\b(chef(fe)? de produit|responsable produit|product (manager|owner)|gestionnaire de produit)\b/g],
  ["xprojectmanager", /\b(chef(fe)? de projets?|charge(e)? de projets?|gestionnaire de projets?|responsable (de )?projets?|project (manager|lead|coordinator)|program manager)\b/g],
  ["xcustomersuccess", /\b(customer success|succes client)\b/g],
  ["xsupport", /\b((customer|technical|client) (support|service|care|experience)|(support|service|conseiller|conseillere|charge|chargee) (a la )?(technique|client(e|s|ele)?)|support)\b/g],
  ["xsales", /\b(account (executive|manager)|sales|business develop(er|ment)|commercial(e|es|aux)?|vendeu(r|se)|ventes?|representant(e)?( des ventes)?|ingenieur(e)? d affaires)\b/g],
  ["xhr", /\b(ressources humaines|human resources|rh|hr|people (partner|operations|ops)|talent (acquisition|partner)|recrut(eur|euse|ement)|recruiter|recruiting)\b/g],
  ["xaccounting", /\b(comptab(le|les|ilite)|accountant|accounting|controleu(r|se) de gestion|controller|expert comptable)\b/g],
  ["xfinance", /\b(financ(e|ier|iere|ial)|fp a|tresor(erie|ier|iere)|treasury)\b/g],
  ["xlegal", /\b(juriste|juridique|avocat(e)?|legal|counsel|paralegal)\b/g],
  ["xdata", /\b(data|donnees)\b/g],
  ["xanalyst", /\b(analyste?s?|analytics)\b/g],
  ["xdeveloper", /\b(developpeu(r|se)|developer|software engineer|ingenieur(e)? logiciel|programmeu(r|se)|swe)\b/g],
  ["xengineer", /\b(ingenieur(e)?|engineer)\b/g],
  ["xdesigner", /\b(designer|concepteu(r|rice)|graphiste)\b/g],
  ["xmarketing", /\b(marketing|growth)\b/g],
  ["xwriter", /\b(redact(eur|rice|ion)|writer|copywriter|content)\b/g],
  ["xassistant", /\b(assistant(e)?|office manager|adjoint(e)?( administrati(f|ve))?)\b/g],
  ["xoperations", /\b(operations?|ops|exploitation)\b/g],
  ["xlogistics", /\b(logisti(que|cs)|supply chain|entrepot|warehouse|approvisionnement)\b/g],
  ["xpurchasing", /\b(achat(s)?|acheteu(r|se)|procurement|buyer|sourcing)\b/g],
  ["xnurse", /\b(infirmi(er|ere)|nurse)\b/g],
  ["xdoctor", /\b(medecin|doctor|physician)\b/g],
  ["xmanager", /\b(manager|responsable|gestionnaire|directeu(r)|directrice|director|head of|lead)\b/g],
  ["xintern", /\b(stage|stagiaire|intern(ship)?|alternan(ce|t|te)|apprenti(e|ssage)?|apprentice(ship)?)\b/g],
];

export const canonicalTitle = (normalized: string) =>
  GROUPS.reduce((value, [token, pattern]) => value.replace(pattern, token), normalized.replace(/['’/&-]/g, " ")).replace(/\s+/g, " ").trim();
