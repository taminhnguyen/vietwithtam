// POST /api/submissions-admin  { password, action, id, n }
// action: "list" (all submissions, newest first, without photos) | "photo" (one photo: id + n) | "delete" (a submission and its photos)
//         | "fix" (mark a submission as corrected and emailed back)
// The password is ADMIN_PASSWORD, the same one used for the reviews.
import { configured, redis, list, passwordOk } from "../../lib/reviews";
import { SUBS } from "../../lib/submissions";

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "method_not_allowed" }); }
  if (!configured()) return res.status(503).json({ error: "not_configured" });
  if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: "no_password_set" });

  const { password, action, id, n } = req.body || {};
  if (!passwordOk(password)) {
    await new Promise(r => setTimeout(r, 600)); // slow down guessing
    return res.status(401).json({ error: "wrong_password" });
  }
  res.setHeader("Cache-Control", "no-store");
  try {
    const sid = typeof id === "string" ? id.slice(0, 40) : "";
    if (action === "list") return res.status(200).json({ subs: await list(SUBS) });
    if (action === "photo" && sid) {
      const k = Math.max(0, Math.min(2, parseInt(n, 10) || 0));
      return res.status(200).json({ photo: await redis(["GET", `subs:photo:${sid}:${k}`]) });
    }
    if (action === "fix" && sid) {
      const raw = await redis(["HGET", SUBS, sid]);
      if (!raw) return res.status(404).json({ error: "not_found" });
      const sub = JSON.parse(raw);
      sub.fixedAt = Date.now();
      await redis(["HSET", SUBS, sid, JSON.stringify(sub)]);
      return res.status(200).json({ ok: true });
    }
    if (action === "delete" && sid) {
      await redis(["DEL", `subs:photo:${sid}:0`, `subs:photo:${sid}:1`, `subs:photo:${sid}:2`]);
      await redis(["HDEL", SUBS, sid]);
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "invalid" });
  } catch (e) {
    console.error("submissions admin api", e);
    return res.status(500).json({ error: "server_error" });
  }
}
