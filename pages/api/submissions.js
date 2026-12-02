// POST /api/submissions → a student sends written or spoken work, with up to 3 photos of handwriting and an optional email
// for the corrected work (from /hoc).
// The text and details go in the hash "subs:list"; each photo is its own key "subs:photo:<id>:<n>", kept for 60 days.
// Uses the same Upstash Redis database as the reviews.
import { configured, redis } from "../../lib/reviews";
import { SUBS, KEEP_SECONDS } from "../../lib/submissions";

export const config = { api: { bodyParser: { sizeLimit: "3mb" } } };

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const clean = (s, max) => String(s ?? "").trim().slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "method_not_allowed" }); }
  if (!configured()) return res.status(503).json({ error: "not_configured" });
  try {
    const b = req.body || {};
    const sent = Array.isArray(b.photos) ? b.photos : [];
    if (sent.some(p => typeof p === "string" && p.length > 800000)) return res.status(413).json({ error: "too_large" });
    const photos = sent.filter(p => typeof p === "string" && PHOTO.test(p)).slice(0, 3);
    const text = clean(b.text, 5000);
    if (!photos.length && !text) return res.status(400).json({ error: "invalid" });

    // at most 30 sends per hour from one connection
    const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
    const rate = `subs:rate:${ip}`;
    const n = await redis(["INCR", rate]);
    if (n === 1) await redis(["EXPIRE", rate, 3600]);
    if (n > 30) return res.status(429).json({ error: "too_many" });

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    for (let i = 0; i < photos.length; i++) await redis(["SET", `subs:photo:${id}:${i}`, photos[i], "EX", KEEP_SECONDS]);
    const email = clean(b.email, 120);
    const sub = { id, name: clean(b.name, 60) || "(no name)", email: EMAIL.test(email) ? email : "", kind: clean(b.kind, 60), label: clean(b.label, 160), text, photos: photos.length, createdAt: Date.now() };
    await redis(["HSET", SUBS, id, JSON.stringify(sub)]);
    return res.status(200).json({ ok: true, id });
  } catch (e) {
    console.error("submissions api", e);
    return res.status(500).json({ error: "server_error" });
  }
}
