/** Vérifie le jeton de connexion Firebase avec les clés publiques de Google (aucun secret requis). */
import crypto from "node:crypto";

// Identique à firebase-applet-config.json
const PROJECT_ID = "gen-lang-client-0884514480";
const CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

export interface AuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

let certs: Record<string, string> = {};
let certsExpireAt = 0;

async function publicCert(kid: string): Promise<string | undefined> {
  if (Date.now() >= certsExpireAt) {
    const response = await fetch(CERTS_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Google certificates: ${response.status}`);
    certs = (await response.json()) as Record<string, string>;
    const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") || "")?.[1] || 3600);
    certsExpireAt = Date.now() + maxAge * 1000;
  }
  return Object.hasOwn(certs, kid) ? certs[kid] : undefined;
}

const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString("utf8"));

/** Utilisateur connecté, ou null si le jeton est absent, faux ou expiré. */
export async function verifyAuth(authorization?: string): Promise<AuthUser | null> {
  const parts = (authorization || "").replace(/^Bearer /, "").split(".");
  if (parts.length !== 3) return null;
  let header: any, claims: any;
  try {
    header = decode(parts[0]);
    claims = decode(parts[1]);
  } catch {
    return null;
  }
  if (header?.alg !== "RS256" || typeof header.kid !== "string") return null;
  const cert = await publicCert(header.kid);
  if (!cert) return null;
  const signed = crypto.verify("RSA-SHA256", Buffer.from(`${parts[0]}.${parts[1]}`), crypto.createPublicKey(cert), Buffer.from(parts[2], "base64url"));
  const now = Date.now() / 1000;
  const valid =
    signed &&
    claims.aud === PROJECT_ID &&
    claims.iss === `https://securetoken.google.com/${PROJECT_ID}` &&
    claims.exp > now &&
    claims.iat <= now + 60 &&
    typeof claims.sub === "string" &&
    claims.sub.length > 0 &&
    claims.sub.length <= 128;
  if (!valid) return null;
  return { uid: claims.sub, email: typeof claims.email === "string" ? claims.email : "", emailVerified: claims.email_verified === true };
}
