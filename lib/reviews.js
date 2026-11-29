// Reviews are kept in an Upstash Redis database (added from the Vercel dashboard: Storage → Upstash for Redis).
// Two hashes, id → review JSON: "reviews:pending" (waiting for Tâm) and "reviews:approved" (shown on the site).
import { timingSafeEqual } from "crypto";

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const PENDING = "reviews:pending";
export const APPROVED = "reviews:approved";
export const LEVELS = ["Complete beginner", "Beginner (A1–A2)", "Intermediate (B1–B2)", "Conversation & Fluency", "Heritage speaker", "1-on-1 tutoring"];

export const configured = () => Boolean(URL_ && TOKEN);

// One command, e.g. redis(["HGETALL", PENDING])
export async function redis(cmd) {
  const r = await fetch(URL_, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis HTTP ${r.status}`);
  return j.result;
}

// Several commands applied together (all or nothing)
export async function redisTx(cmds) {
  const r = await fetch(`${URL_}/multi-exec`, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmds) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `Redis HTTP ${r.status}`);
  return j;
}

// HGETALL returns [field, value, field, value, ...]; newest first
export async function list(key) {
  const flat = (await redis(["HGETALL", key])) || [];
  const out = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    try { out.push(JSON.parse(flat[i + 1])); } catch {}
  }
  return out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// Compare the admin password without leaking timing; the password lives only in the ADMIN_PASSWORD setting on Vercel
export function passwordOk(given) {
  const real = process.env.ADMIN_PASSWORD || "";
  if (!real || typeof given !== "string") return false;
  const a = Buffer.from(given), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}
