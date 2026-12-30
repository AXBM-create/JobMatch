/**
 * Droits et compteurs des utilisateurs. Stripe est la seule source de vérité :
 * l'accès payant est lu dans les abonnements et paiements, les compteurs sont
 * gardés dans les métadonnées du client Stripe. Le navigateur ne peut rien modifier.
 *
 * Le compte Stripe est partagé avec une autre activité : tout ce qui appartient à
 * JobMatch porte des métadonnées (firebaseUid, planId, app), et le reste est ignoré.
 */
import Stripe from "stripe";
import type { AuthUser } from "./authToken.js";
import { FREE_APPLICATIONS, PLANS, TRIAL, type Account, type PlanId } from "./plans.js";

const DAY = 86400;
/** Affiché sur les paiements JobMatch à la place du nom du compte Stripe. */
const BRAND = { name: "JobMatch", statement: "JOBMATCH", button: "#10b981", background: "#141414" };
let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim() || "";
  if (!/^(sk|rk)_(test|live)_/.test(key)) return null;
  // Une clé de test sur le site public offrirait Pro à quiconque utilise une carte de test
  if (process.env.VERCEL_ENV === "production" && !/^(sk|rk)_live_/.test(key)) {
    console.error("[Billing] Test key ignored in production");
    return null;
  }
  return (client ??= new Stripe(key, { timeout: 12000, maxNetworkRetries: 2, httpClient: Stripe.createFetchHttpClient() }));
}

/** État affichable du paiement, sans rien révéler de la clé. */
export const getPaymentMode = (): "off" | "test" | "live" =>
  !getStripe() ? "off" : /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY!.trim()) ? "live" : "test";

// Sans Stripe (aperçus, développement) : essai gratuit compté en mémoire, aucun accès payant
const localUsage = new Map<string, number>();
const customerIds = new Map<string, string>();

/** Fiche Stripe de l'utilisateur, créée au premier besoin. */
async function getCustomer(stripe: Stripe, user: AuthUser): Promise<Stripe.Customer> {
  const known = customerIds.get(user.uid);
  if (known) {
    const customer = await stripe.customers.retrieve(known);
    if (!customer.deleted) return customer as Stripe.Customer;
    customerIds.delete(user.uid);
  }
  const sameEmail = user.email ? (await stripe.customers.list({ email: user.email, limit: 100 })).data : [];
  // Liste du plus récent au plus ancien : on garde toujours la fiche la plus ancienne
  let customer = [...sameEmail].reverse().find((c) => c.metadata.firebaseUid === user.uid);
  if (!customer) {
    // L'adresse e-mail du compte a pu changer
    const uid = user.uid.replace(/[^\w-]/g, "");
    customer = (await stripe.customers.search({ query: `metadata['firebaseUid']:'${uid}'`, limit: 1 })).data.find((c) => c.metadata.firebaseUid === user.uid);
  }
  customer ??= await stripe.customers.create(
    { ...(user.email ? { email: user.email } : {}), metadata: { firebaseUid: user.uid, app: "jobmatch" } },
    { idempotencyKey: `jobmatch-customer-${user.uid}` }
  );
  customerIds.set(user.uid, customer.id);
  return customer;
}

/** past_due : Stripe relance encore la carte, on ne coupe pas l'accès tout de suite. */
const isRunning = (s: Stripe.Subscription) => Boolean(s.metadata?.planId && s.metadata.firebaseUid) && ["active", "trialing", "past_due"].includes(s.status);

interface State {
  account: Account;
  customer: Stripe.Customer;
  /** Période à laquelle s'applique le compteur payant */
  period: string;
  used: number;
}

async function readState(stripe: Stripe, user: AuthUser): Promise<State> {
  const customer = await getCustomer(stripe, user);
  const now = Math.floor(Date.now() / 1000);
  const [subscriptions, sessions] = await Promise.all([
    stripe.subscriptions.list({ customer: customer.id, status: "all", limit: 20 }),
    stripe.checkout.sessions.list({
      customer: customer.id,
      status: "complete",
      created: { gte: now - (PLANS.pass.days! + 2) * DAY },
      limit: 20,
      expand: ["data.payment_intent.latest_charge"],
    }),
  ]);

  const build = (plan: Account["plan"], period: string, limit: number, extra: Partial<Account> = {}): State => {
    const m = customer.metadata;
    const used = plan === "free" ? Number(m.free_used) || 0 : m.paid_period === period ? Number(m.paid_used) || 0 : 0;
    return { customer, period, used, account: { plan, applicationsLimit: limit, applicationsLeft: Math.max(0, limit - used), ...extra } };
  };

  const subscription = subscriptions.data.find(isRunning);
  // Essai réservé aux personnes qui n'ont jamais eu d'abonnement JobMatch
  const trialAvailable = !subscriptions.data.some((s) => s.metadata?.firebaseUid);
  if (subscription?.status === "trialing") {
    const end = subscription.trial_end ?? subscription.items.data[0]?.current_period_end;
    return build("pro", `trial:${subscription.id}`, TRIAL.applications, {
      trial: true,
      ...(end ? { until: new Date(end * 1000).toISOString() } : {}),
      ending: Boolean(subscription.cancel_at_period_end || subscription.cancel_at),
    });
  }
  if (subscription) {
    const end = subscription.cancel_at ?? subscription.items.data[0]?.current_period_end;
    return build("pro", new Date().toISOString().slice(0, 7), PLANS.month.applications, {
      ...(end ? { until: new Date(end * 1000).toISOString() } : {}),
      ending: Boolean(subscription.cancel_at_period_end || subscription.cancel_at),
    });
  }

  for (const session of sessions.data) {
    if (session.mode !== "payment" || session.payment_status !== "paid" || session.metadata?.planId !== "pass") continue;
    const intent = typeof session.payment_intent === "object" ? session.payment_intent : null;
    const charge = typeof intent?.latest_charge === "object" ? intent?.latest_charge : null;
    if (charge?.refunded || charge?.disputed) continue;
    const end = (charge?.created ?? session.created) + PLANS.pass.days! * DAY;
    if (end > now) return build("pass", session.id, PLANS.pass.applications, { until: new Date(end * 1000).toISOString(), ending: true, trialAvailable });
  }
  return build("free", "free", FREE_APPLICATIONS, { trialAvailable });
}

const localAccount = (uid: string): Account => ({
  plan: "free",
  applicationsLimit: FREE_APPLICATIONS,
  applicationsLeft: Math.max(0, FREE_APPLICATIONS - (localUsage.get(uid) || 0)),
});

export async function getAccount(user: AuthUser): Promise<Account> {
  const stripe = getStripe();
  return stripe ? (await inTurn(user.uid, () => readState(stripe, user))).account : localAccount(user.uid);
}

// Deux demandes simultanées du même utilisateur passent l'une après l'autre
const queues = new Map<string, Promise<unknown>>();
function inTurn<T>(uid: string, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(uid) || Promise.resolve()).catch(() => {}).then(task);
  queues.set(uid, run);
  const clear = () => queues.get(uid) === run && queues.delete(uid);
  run.then(clear, clear);
  return run;
}

/** Décompte une candidature. Renvoie de quoi la rendre en cas d'échec, ou null si la limite est atteinte. */
export async function reserveApplication(user: AuthUser): Promise<(() => Promise<void>) | null> {
  const change = (delta: 1 | -1, onlyPeriod?: string) =>
    inTurn(user.uid, async (): Promise<string | null> => {
      const stripe = getStripe();
      if (!stripe) {
        if (delta === 1 && localAccount(user.uid).applicationsLeft === 0) return null;
        localUsage.set(user.uid, Math.max(0, (localUsage.get(user.uid) || 0) + delta));
        return "local";
      }
      const { account, customer, period, used } = await readState(stripe, user);
      if (delta === 1 && account.applicationsLeft === 0) return null;
      if (onlyPeriod && onlyPeriod !== period) return period;
      const next = String(Math.max(0, used + delta));
      await stripe.customers.update(customer.id, { metadata: period === "free" ? { free_used: next } : { paid_period: period, paid_used: next } });
      return period;
    });

  const period = await change(1);
  if (!period) return null;
  return async () => {
    await change(-1, period === "local" ? undefined : period);
  };
}

/** Prix Stripe de la formule, créé au premier paiement. La clé contient le montant : changer PLANS suffit. */
async function getPriceId(stripe: Stripe, planId: PlanId): Promise<string> {
  const plan = PLANS[planId];
  const key = `jobmatch_${planId}_${plan.amount}_eur`;
  const found = await stripe.prices.list({ lookup_keys: [key], active: true, limit: 1 });
  if (found.data[0]) return found.data[0].id;
  const price = await stripe.prices.create(
    {
      currency: "eur",
      unit_amount: plan.amount,
      lookup_key: key,
      // Libellé du relevé bancaire pour les abonnements
      product_data: { name: plan.name, statement_descriptor: BRAND.statement, metadata: { app: "jobmatch" } },
      ...(plan.months ? { recurring: { interval: "month", interval_count: plan.months } } : {}),
    },
    { idempotencyKey: `price-${key}` }
  );
  return price.id;
}

interface CheckoutRequest {
  planId: PlanId;
  /** Essai gratuit de Pro mensuel */
  trial: boolean;
  siteUrl: string;
  locale: string;
}

/** Adresse de la page de paiement, ou la raison du refus. */
export async function createCheckout(stripe: Stripe, user: AuthUser, { planId, trial, siteUrl, locale }: CheckoutRequest): Promise<{ url: string | null } | { error: "ALREADY_ACTIVE" | "TRIAL_USED" }> {
  const { account, customer } = await inTurn(user.uid, () => readState(stripe, user));
  if (account.plan === "pro" || (account.plan === "pass" && planId === "pass" && account.applicationsLeft > 0)) return { error: "ALREADY_ACTIVE" };
  if (trial && !account.trialAvailable) return { error: "TRIAL_USED" };
  const metadata = { planId, firebaseUid: user.uid };
  const recurring = Boolean(PLANS[planId].months);
  const session = await stripe.checkout.sessions.create({
    mode: recurring ? "subscription" : "payment",
    customer: customer.id,
    client_reference_id: user.uid,
    line_items: [{ price: await getPriceId(stripe, planId), quantity: 1 }],
    allow_promotion_codes: true,
    branding_settings: { display_name: BRAND.name, button_color: BRAND.button, background_color: BRAND.background },
    locale: locale as Stripe.Checkout.SessionCreateParams.Locale,
    metadata,
    ...(recurring
      ? {
          // La carte est demandée même quand rien n'est dû aujourd'hui
          payment_method_collection: "always" as const,
          subscription_data: { metadata, ...(trial ? { trial_period_days: TRIAL.days } : {}) },
        }
      : { payment_intent_data: { metadata, statement_descriptor_suffix: BRAND.statement } }),
    success_url: `${siteUrl}/swipe?paiement=ok`,
    cancel_url: `${siteUrl}/pricing?paiement=annule`,
  });
  return { url: session.url };
}

/** Espace Stripe : factures, carte, résiliation. */
export async function createPortal(stripe: Stripe, user: AuthUser, siteUrl: string): Promise<string> {
  const customer = await getCustomer(stripe, user);
  const existing = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
  const configuration =
    existing.data.find((c) => c.metadata?.app === "jobmatch") ??
    (await stripe.billingPortal.configurations.create({
      name: "JobMatch",
      metadata: { app: "jobmatch" },
      business_profile: { headline: "JobMatch : ton abonnement et tes factures" },
      features: {
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end" },
      },
    }));
  const session = await stripe.billingPortal.sessions.create({ customer: customer.id, configuration: configuration.id, return_url: `${siteUrl}/pricing` });
  return session.url;
}
