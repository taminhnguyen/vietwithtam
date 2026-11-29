// POST /api/reviews-admin  { password, action, id }
// action: "list" | "approve" | "dismiss" (delete a pending review) | "remove" (unpublish an approved review)
// Always answers with the current { pending, approved } lists.
import { configured, redis, redisTx, list, passwordOk, PENDING, APPROVED } from "../../lib/reviews";

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "method_not_allowed" }); }
  if (!configured()) return res.status(503).json({ error: "not_configured" });
  if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: "no_password_set" });

  const { password, action, id } = req.body || {};
  if (!passwordOk(password)) {
    await new Promise(r => setTimeout(r, 600)); // slow down guessing
    return res.status(401).json({ error: "wrong_password" });
  }
  try {
    const rid = typeof id === "string" ? id.slice(0, 40) : "";
    if (action === "approve" && rid) {
      const raw = await redis(["HGET", PENDING, rid]);
      if (raw) await redisTx([["HSET", APPROVED, rid, raw], ["HDEL", PENDING, rid]]);
    } else if (action === "dismiss" && rid) {
      await redis(["HDEL", PENDING, rid]);
    } else if (action === "remove" && rid) {
      await redis(["HDEL", APPROVED, rid]);
    } else if (action !== "list") {
      return res.status(400).json({ error: "invalid" });
    }
    res.setHeader("Cache-Control", "no-store");
    const [pending, approved] = await Promise.all([list(PENDING), list(APPROVED)]);
    return res.status(200).json({ pending, approved });
  } catch (e) {
    console.error("reviews admin api", e);
    return res.status(500).json({ error: "server_error" });
  }
}
