import { auth } from "../firebase";
import type { Account, PlanId } from "../../lib/plans";

/** Erreur du serveur, avec son code (AUTH_REQUIRED, LIMIT_REACHED...) */
export class ApiError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** Appel au serveur au nom de l'utilisateur connecté. */
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const token = await auth.currentUser?.getIdToken();
  const response = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(data?.error || `HTTP_${response.status}`);
  return data;
}

export const fetchAccount = () => api<Account>("/api/account");

export async function openCheckout(planId: PlanId, language: string, trial = false) {
  const { url } = await api<{ url: string }>("/api/checkout", { planId, language, trial });
  window.location.assign(url);
}

export async function openBillingPortal() {
  const { url } = await api<{ url: string }>("/api/billing-portal", {});
  window.location.assign(url);
}
