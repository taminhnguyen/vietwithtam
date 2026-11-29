// GET  /api/reviews → the approved reviews shown on the homepage
// POST /api/reviews → a visitor submits a review; it waits for Tâm's approval
import { configured, redis, list, PENDING, APPROVED, LEVELS } from "../../lib/reviews";

const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export default async function handler(req, res) {
  if (!configured()) return res.status(503).json({ error: "not_configured" });
  try {
    if (req.method === "GET") {
      const approved = await list(APPROVED);
      // browsers always ask again; Vercel's edge may reuse the answer for up to 30 s
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate, s-maxage=30");
      return res.status(200).json({ reviews: approved });
    }

    if (req.method === "POST") {
      const b = req.body || {};
      if (b.website) return res.status(200).json({ ok: true }); // hidden field only bots fill in
      const name = clean(b.name, 60);
      const text = String(b.text ?? "").trim().slice(0, 1500);
      const level = LEVELS.includes(b.level) ? b.level : "";
      const rating = Math.min(5, Math.max(1, parseInt(b.rating, 10) || 5));
      if (!name || !level || text.length < 20) return res.status(400).json({ error: "invalid" });

      // at most 5 reviews per hour from one connection
      const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
      const key = `reviews:rate:${ip}`;
      const n = await redis(["INCR", key]);
      if (n === 1) await redis(["EXPIRE", key, 3600]);
      if (n > 5) return res.status(429).json({ error: "too_many" });

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const review = { id, name, level, text, rating, date: new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Ho_Chi_Minh" }), createdAt: Date.now() };
      await redis(["HSET", PENDING, id, JSON.stringify(review)]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  } catch (e) {
    console.error("reviews api", e);
    return res.status(500).json({ error: "server_error" });
  }
}
