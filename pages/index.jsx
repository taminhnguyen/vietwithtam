import Head from "next/head";
import { useState, useEffect } from "react";

// Warm Vietnamese palette: lacquer red, turmeric yellow, cream paper, dark wood
const C = {
  ink: "#2A1A14",       // headings and body text
  muted: "#755E50",     // secondary text
  red: "#B3261E",       // main colour: buttons, links
  redDark: "#8C1C16",
  turmeric: "#E9A400",  // accent fill (always with dark text)
  turmericSoft: "#FFEDBF",
  cream: "#FFF8EE",     // page background
  sand: "#FBEBD3",      // soft panels
  line: "#EFD9B8",      // borders
  white: "#FFFFFF",
  wood: "#2A1A14",      // dark sections
  wood2: "#3A261D",
  woodText: "#E8D5C4",
  woodMuted: "#B89C88",
};

const COURSES = [
  { level: "0 → A2", title: "Beginner Vietnamese", desc: "Start from zero and build a solid foundation. Tones, the alphabet, greetings, and everyday phrases — structured lessons that give you real confidence fast.", icon: "🌱", tag: "Most popular" },
  { level: "B1 → B2", title: "Intermediate Vietnamese", desc: "Break through your plateau. Deepen your grammar, expand your vocabulary, and tackle the nuances that make Vietnamese rich and expressive.", icon: "🌿", tag: null },
  { level: "All levels", title: "Conversation & Fluency", desc: "Stop translating in your head and start speaking naturally. Focused on real-life situations — from casual chats to navigating Vietnam confidently.", icon: "💬", tag: null },
  { level: "Ages 5–12", title: "Vietnamese for Kids", desc: "Fun, engaging lessons designed for young learners. Games, songs, and stories make learning Vietnamese feel like play — while building real language skills.", icon: "🧒", tag: "Ages 5–12" },
];

const PILLARS = [
  { title: "Native speaker", body: "Born and raised in Vietnam, Tâm brings authentic pronunciation, real cultural context, and lived experience to every lesson." },
  { title: "Tailored for you", body: "Whether you're a heritage speaker reconnecting with roots or a complete beginner, every lesson adapts to exactly where you are right now." },
  { title: "Practical first", body: "No rote memorisation. Every session focuses on language you'll actually use — in conversation, at family gatherings, or in Vietnam." },
];

const PRODUCTS = [
  {
    icon: "🎬", badge: "Video course",
    title: "Vietnamese Tones Masterclass",
    desc: "A complete video series on mastering all 6 Vietnamese tones — the single most important skill for being understood. Includes exercises and quizzes.",
    price: "$29", originalPrice: null,
    chips: ["Video lessons", "Exercises", "Quizzes"],
    featured: false,
    gumroadUrl: "https://gumroad.com/l/your-tones-masterclass", // ← replace with your link
  },
  {
    icon: "🎧", badge: "Audio pack",
    title: '"Speak Like a Native" Audio Pack',
    desc: "50+ audio clips covering all 6 tones, essential phrases, and real conversation snippets recorded by a native speaker. Download and practise anywhere.",
    price: "$15", originalPrice: null,
    chips: ["50+ audio clips", "Native speaker", "MP3 download"],
    featured: false,
    gumroadUrl: "https://gumroad.com/l/your-audio-pack", // ← replace with your link
  },
  {
    icon: "📦", badge: "Bundle",
    title: "Complete Beginner Bundle",
    desc: "Everything you need to get started: Tones Masterclass videos + Native Audio Pack + bonus PDF study guide with exercises. Save 30% vs buying separately.",
    price: "$49", originalPrice: "$64",
    chips: ["Videos + Audio", "PDF study guide", "Save 30%"],
    featured: true,
    gumroadUrl: "https://gumroad.com/l/your-beginner-bundle", // ← replace with your link
  },
];

// What the free practice page (/hoc) offers
const PRACTICE = [
  ["🎧", "Listen"], ["🗣️", "Speak & tones"], ["📖", "Read"], ["✍️", "Write"],
  ["🧩", "Grammar"], ["🎮", "Games"], ["🎬", "Videos"], ["🧒", "Kids"],
];

const FACTS = [
  ["🗣️", "Native Vietnamese speaker"],
  ["⏳", "3+ years tutoring"],
  ["📈", "Beginner to advanced"],
  ["💻", "Online via Zoom or Google Meet"],
  ["👥", "Group classes of 4–5 students"],
];

const NAV = [["About", "about"], ["Courses", "courses"], ["Shop", "shop"], ["Reviews", "testimonials"], ["Contact", "contact"]];

const LEVELS = ["Complete beginner", "Beginner (A1–A2)", "Intermediate (B1–B2)", "Conversation & Fluency", "Heritage speaker", "1-on-1 tutoring"];

// ── HELPERS ──
// Reviews live on the server (pages/api/reviews*.js); the admin password is checked there, never in this page
const postJSON = async (url, body) => {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  let j = {};
  try { j = await r.json(); } catch {}
  return { ok: r.ok, status: r.status, ...j };
};

const Stars = ({ rating, onSet }) => (
  <div style={{ display: "flex", gap: 3 }}>
    {[1,2,3,4,5].map(i => (
      <span key={i} onClick={() => onSet?.(i)}
        style={{ fontSize: onSet ? 28 : 16, cursor: onSet ? "pointer" : "default", color: i <= rating ? C.turmeric : onSet ? "#D9C9B8" : "#6B5244", transition: "color 0.15s" }}>★</span>
    ))}
  </div>
);

const Modal = ({ onClose, children }) => (
  <div onClick={e => e.target === e.currentTarget && onClose()}
    style={{ position: "fixed", inset: 0, background: "rgba(42,26,20,0.55)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }}>
    <div style={{ background: C.white, borderRadius: 18, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
      <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: 14, right: 16, background: "none", border: "none", fontSize: 22, cursor: "pointer", color: C.muted, lineHeight: 1 }}>×</button>
      {children}
    </div>
  </div>
);

export default function VietWithTam() {
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [approved, setApproved]   = useState(null);
  const [pending,  setPending]    = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [showAdmin,  setShowAdmin]  = useState(false);
  const [form, setForm]           = useState({ name: "", level: "", text: "", rating: 5, website: "" });
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending]     = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminError, setAdminError]       = useState("");
  const [adminBusy, setAdminBusy]         = useState(false);
  const [toast, setToast]         = useState("");

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // published reviews come from the server, so every visitor sees the same ones
  useEffect(() => {
    let alive = true;
    fetch("/api/reviews").then(r => r.ok ? r.json() : { reviews: [] }).then(j => { if (alive) setApproved(j.reviews || []); }).catch(() => { if (alive) setApproved([]); });
    return () => { alive = false; };
  }, []);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2800); };
  const scrollTo = (id) => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };
  const inp = (f) => ({ value: form[f], onChange: e => setForm(p => ({ ...p, [f]: e.target.value })) });

  const handleSubmit = async () => {
    if (!form.name.trim()) return setFormError("Please enter your name.");
    if (!form.level)       return setFormError("Please select your course level.");
    if (form.text.trim().length < 20) return setFormError("Please write at least 20 characters.");
    setFormError(""); setSending(true);
    try {
      const r = await postJSON("/api/reviews", form);
      if (r.ok) setSubmitted(true);
      else if (r.error === "too_many") setFormError("You've sent several reviews already. Please try again later.");
      else setFormError("Sorry, your review couldn't be sent. Please try again, or email it to vietwithtam@gmail.com.");
    } catch {
      setFormError("No connection. Please check your internet and try again.");
    }
    setSending(false);
  };

  // every admin call sends the password; the server checks it and returns both lists
  const adminCall = async (action, id) => {
    setAdminBusy(true);
    try {
      const r = await postJSON("/api/reviews-admin", { password: adminPass, action, id });
      if (r.ok) {
        setPending(r.pending || []); setApproved(r.approved || []);
        setAdminUnlocked(true); setAdminError("");
        return true;
      }
      setAdminError(r.error === "wrong_password" ? "Incorrect password."
        : r.error === "no_password_set" ? "No admin password is set yet (ADMIN_PASSWORD on Vercel)."
        : r.error === "not_configured" ? "The reviews database isn't connected yet."
        : "Something went wrong. Please try again.");
      if (r.error === "wrong_password") setAdminUnlocked(false);
    } catch {
      setAdminError("No connection. Please try again.");
    } finally {
      setAdminBusy(false);
    }
    return false;
  };
  const unlockAdmin = () => adminCall("list");
  const approveReview = async (review) => { if (await adminCall("approve", review.id)) notify("✅ Review approved and published!"); };
  const removeReview = async (review, fromPending) => { if (await adminCall(fromPending ? "dismiss" : "remove", review.id)) notify("🗑️ Review removed."); };

  const openReview = () => { setShowReview(true); setSubmitted(false); setForm({ name: "", level: "", text: "", rating: 5, website: "" }); setFormError(""); };

  let footerClicks = 0, footerTimer;
  const handleFooterClick = () => {
    footerClicks++;
    clearTimeout(footerTimer);
    footerTimer = setTimeout(() => { footerClicks = 0; }, 1200);
    if (footerClicks >= 3) { footerClicks = 0; setShowAdmin(true); }
  };

  return (
    <>
      <Head>
        <title>Tâm Nguyễn — Vietnamese Language Tutor</title>
        <meta name="description" content="Learn Vietnamese with a native speaker. Personalized online lessons for beginners, intermediate learners, and heritage speakers." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FFF8EE" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Lora:ital,wght@0,500;0,600;0,700;1,500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { font-family: 'Be Vietnam Pro', system-ui, sans-serif; color: ${C.ink}; background: ${C.cream}; -webkit-font-smoothing: antialiased; }
        input, textarea, select, button { font-family: 'Be Vietnam Pro', system-ui, sans-serif; }
        a { color: inherit; }
        :focus-visible { outline: 3px solid ${C.turmeric}; outline-offset: 2px; border-radius: 6px; }

        .wrap { max-width: 1080px; margin: 0 auto; }
        .sec { padding: 104px 6%; }
        .nav-btn { background: none; border: none; cursor: pointer; font-size: 14px; font-weight: 500; color: ${C.ink}; padding: 6px 2px; text-decoration: none; transition: color 0.2s; }
        .nav-btn:hover { color: ${C.red}; }
        .nav-practice { color: ${C.red}; font-weight: 600; }

        .btn-p { background: ${C.red}; color: #fff; border: none; border-radius: 999px; padding: 14px 28px; font-size: 15px; font-weight: 600; cursor: pointer; transition: background 0.2s, transform 0.2s; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-decoration: none; }
        .btn-p:hover { background: ${C.redDark}; transform: translateY(-1px); }
        .btn-p:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-y { background: ${C.turmeric}; color: ${C.ink}; border: none; border-radius: 999px; padding: 14px 28px; font-size: 15px; font-weight: 600; cursor: pointer; transition: background 0.2s, transform 0.2s; display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
        .btn-y:hover { background: #F5B71F; transform: translateY(-1px); }
        .btn-o { background: transparent; color: ${C.ink}; border: 1.5px solid ${C.line}; border-radius: 999px; padding: 13px 26px; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
        .btn-o:hover { border-color: ${C.red}; color: ${C.red}; }
        .btn-sm { background: ${C.turmeric}; color: ${C.ink}; border: none; border-radius: 999px; padding: 10px 20px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .btn-sm:hover { background: #F5B71F; }
        .btn-danger { background: #FDE4E1; color: ${C.redDark}; border: none; border-radius: 999px; padding: 7px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
        .btn-danger:hover { background: #F9CFC9; }

        .eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: ${C.red}; margin-bottom: 14px; display: inline-flex; align-items: center; gap: 10px; }
        .eyebrow::before { content: ""; width: 22px; height: 2px; background: ${C.turmeric}; border-radius: 2px; }
        .hd { font-family: 'Lora', Georgia, serif; font-weight: 700; letter-spacing: -0.01em; line-height: 1.15; color: ${C.ink}; }
        .section-heading { font-family: 'Lora', Georgia, serif; font-size: 40px; font-weight: 700; line-height: 1.15; color: ${C.ink}; margin-bottom: 48px; letter-spacing: -0.01em; }
        .lead { font-size: 17px; color: ${C.muted}; line-height: 1.8; }
        .mark { background: linear-gradient(transparent 62%, ${C.turmericSoft} 62%, ${C.turmericSoft} 92%, transparent 92%); padding: 0 4px; }

        .chip { font-size: 13px; font-weight: 500; color: ${C.ink}; background: ${C.white}; border: 1px solid ${C.line}; padding: 7px 14px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; }

        .cc { background: ${C.white}; border: 1px solid ${C.line}; border-radius: 20px; padding: 30px; transition: box-shadow 0.25s, transform 0.25s; position: relative; overflow: hidden; }
        .cc::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: ${C.red}; opacity: 0; transition: opacity 0.25s; }
        .cc:hover { box-shadow: 0 18px 40px -20px rgba(140,28,22,0.35); transform: translateY(-3px); }
        .cc:hover::before { opacity: 1; }
        .pill { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; padding: 5px 12px; border-radius: 999px; background: ${C.turmericSoft}; color: #6B4A00; }
        .icon-tile { width: 56px; height: 56px; border-radius: 16px; background: ${C.sand}; display: flex; align-items: center; justify-content: center; font-size: 28px; }

        .product-card { background: ${C.white}; border: 1px solid ${C.line}; border-radius: 20px; padding: 30px; display: flex; flex-direction: column; transition: box-shadow 0.25s, transform 0.25s; position: relative; }
        .product-card:hover { box-shadow: 0 18px 40px -20px rgba(140,28,22,0.35); transform: translateY(-4px); }
        .product-card.featured { border: 2px solid ${C.red}; background: linear-gradient(180deg, #FFFDF8, ${C.white}); }
        .buy-btn { display: block; text-align: center; background: ${C.red}; color: #fff; border: none; border-radius: 999px; padding: 14px; font-size: 15px; font-weight: 600; cursor: pointer; text-decoration: none; transition: background 0.2s; margin-top: auto; }
        .buy-btn:hover { background: ${C.redDark}; }
        .product-card:not(.featured) .buy-btn { background: ${C.ink}; }
        .product-card:not(.featured) .buy-btn:hover { background: ${C.red}; }
        .ribbon { position: absolute; top: -14px; left: 24px; background: ${C.turmeric}; color: ${C.ink}; font-size: 12px; font-weight: 700; padding: 5px 14px; border-radius: 999px; }

        .review-card { background: ${C.wood2}; border: 1px solid #4A3328; border-radius: 20px; padding: 26px; display: flex; flex-direction: column; gap: 14px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .lbl { font-size: 13px; font-weight: 600; color: ${C.ink}; }
        .inp { border: 1.5px solid ${C.line}; border-radius: 10px; padding: 11px 14px; font-size: 14px; color: ${C.ink}; outline: none; transition: border-color 0.2s; background: ${C.white}; width: 100%; }
        .inp:focus { border-color: ${C.red}; }
        textarea.inp { resize: vertical; min-height: 100px; line-height: 1.6; }
        .badge { display: inline-block; font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; }
        .badge-p { background: ${C.turmericSoft}; color: #6B4A00; }
        .badge-a { background: #E4F1E6; color: #1F5C34; }
        .toast-el { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: ${C.ink}; color: #fff; padding: 12px 24px; border-radius: 999px; font-size: 14px; font-weight: 500; z-index: 300; white-space: nowrap; pointer-events: none; }

        /* hero */
        .hero { position: relative; overflow: hidden; padding: 128px 6% 88px; background:
          radial-gradient(circle at 88% 18%, ${C.turmericSoft} 0, transparent 34%),
          radial-gradient(circle at 6% 92%, ${C.sand} 0, transparent 30%), ${C.cream}; }
        .hero-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 64px; align-items: center; }
        .hero-h1 { font-size: 64px; margin-bottom: 24px; }
        .arch { position: relative; width: min(100%, 380px); aspect-ratio: 4 / 5; margin: 0 auto; }
        .arch-frame { position: absolute; inset: 0; border-radius: 190px 190px 24px 24px; overflow: hidden; background: ${C.sand}; box-shadow: 0 30px 60px -30px rgba(140,28,22,0.45); }
        .arch-ring { position: absolute; inset: -14px; border-radius: 204px 204px 34px 34px; border: 2px solid ${C.turmeric}; opacity: 0.7; pointer-events: none; }
        .float-card { position: absolute; background: ${C.white}; border: 1px solid ${C.line}; border-radius: 16px; padding: 12px 16px; box-shadow: 0 16px 30px -18px rgba(42,26,20,0.4); display: flex; align-items: center; gap: 10px; font-size: 13px; line-height: 1.35; }
        .tone-dots { display: flex; gap: 4px; }
        .tone-dots span { width: 22px; height: 22px; border-radius: 50%; background: ${C.sand}; color: ${C.red}; display: flex; align-items: center; justify-content: center; font-family: 'Lora', serif; font-weight: 700; font-size: 13px; }

        /* practice banner */
        .practice { background: ${C.red}; color: #fff; border-radius: 28px; padding: 48px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; align-items: center; position: relative; overflow: hidden; }
        .practice::after { content: "Học vui"; position: absolute; right: -10px; bottom: -36px; font-family: 'Lora', serif; font-style: italic; font-size: 140px; color: rgba(255,255,255,0.07); pointer-events: none; white-space: nowrap; }
        .ptile { background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.18); border-radius: 14px; padding: 14px 10px; text-align: center; font-size: 13px; font-weight: 600; }
        .ptile b { display: block; font-size: 24px; margin-bottom: 4px; font-weight: 400; }

        /* mobile menu */
        .menu-btn { display: none; background: none; border: 1.5px solid ${C.line}; border-radius: 999px; width: 42px; height: 42px; cursor: pointer; align-items: center; justify-content: center; color: ${C.ink}; }
        .mobile-menu { position: fixed; top: 68px; left: 12px; right: 12px; z-index: 99; background: ${C.white}; border: 1px solid ${C.line}; border-radius: 18px; padding: 10px; box-shadow: 0 24px 40px -20px rgba(42,26,20,0.4); display: flex; flex-direction: column; }
        .mobile-menu .nav-btn { text-align: left; padding: 13px 14px; font-size: 16px; border-radius: 10px; }
        .mobile-menu .nav-btn:hover { background: ${C.cream}; }

        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr !important; gap: 48px !important; }
          .hero-h1 { font-size: 44px !important; }
          .arch { width: min(78%, 300px) !important; }
          .practice { grid-template-columns: 1fr !important; padding: 32px 24px !important; }
        }
        @media (max-width: 768px) {
          .sec { padding: 72px 20px !important; }
          .hero { padding: 104px 20px 64px !important; }
          .two-col, .course-grid, .pillar-grid, .shop-grid, .testi-grid { grid-template-columns: 1fr !important; }
          .two-col { gap: 40px !important; }
          .nav-links, .nav-cta { display: none !important; }
          .menu-btn { display: inline-flex !important; }
          .section-heading { font-size: 30px !important; margin-bottom: 32px !important; }
          .hd-lg { font-size: 30px !important; }
          .shop-head p { text-align: left !important; }
          .footer-links { flex-wrap: wrap; gap: 14px !important; }
        }
        @media (max-width: 420px) {
          .hero-h1 { font-size: 36px !important; }
          .hero-btns > * { width: 100%; justify-content: center; }
          .ptiles { grid-template-columns: repeat(2, 1fr) !important; }
          .float-a { left: -6px !important; }
          .float-b { right: -6px !important; }
        }
      `}</style>

      {toast && <div className="toast-el">{toast}</div>}

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: scrolled || menuOpen ? "rgba(255,248,238,0.95)" : "transparent", backdropFilter: scrolled ? "blur(10px)" : "none", borderBottom: scrolled ? `1px solid ${C.line}` : "1px solid transparent", transition: "all 0.3s", padding: "0 5%", display: "flex", alignItems: "center", justifyContent: "space-between", height: 68 }}>
        <button onClick={() => { setMenuOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center", gap: 10 }}>
          <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: "50%", background: C.red, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Lora',serif", fontWeight: 700, fontSize: 18 }}>T</span>
          <span style={{ textAlign: "left", lineHeight: 1.1 }}>
            <span className="hd" style={{ fontSize: 19, display: "block" }}>Tâm Nguyễn</span>
            <span style={{ fontSize: 11, color: C.muted, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>Viet with Tâm</span>
          </span>
        </button>
        <div className="nav-links" style={{ display: "flex", gap: 30, alignItems: "center" }}>
          {NAV.map(([l,id]) => (
            <button key={id} className="nav-btn" onClick={() => scrollTo(id)}>{l}</button>
          ))}
          <a className="nav-btn nav-practice" href="/hoc">Practice</a>
        </div>
        <button className="btn-p nav-cta" style={{ padding: "10px 22px", fontSize: 14 }} onClick={() => scrollTo("contact")}>Book a lesson</button>
        <button className="menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M2 5h14M2 9h14M2 13h14" />}
          </svg>
        </button>
      </nav>
      {menuOpen && (
        <div className="mobile-menu">
          {NAV.map(([l,id]) => <button key={id} className="nav-btn" onClick={() => scrollTo(id)}>{l}</button>)}
          <a className="nav-btn nav-practice" href="/hoc">🎮 Practice — free games</a>
          <button className="btn-p" style={{ margin: "8px 4px 4px" }} onClick={() => scrollTo("contact")}>Book a lesson</button>
        </div>
      )}

      {/* HERO */}
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow">Vietnamese tutor · Online & Hà Nội</span>
            <h1 className="hero-h1 hd">Speak Vietnamese<br />with <span className="mark" style={{ color: C.red }}>confidence.</span></h1>
            <p className="lead" style={{ marginBottom: 36, maxWidth: 520 }}>From your very first words to natural, flowing conversations — personalized lessons with a native speaker who genuinely cares about your progress.</p>
            <div className="hero-btns" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 36 }}>
              <button className="btn-p" onClick={() => scrollTo("contact")}>Book a free trial lesson</button>
              <a className="btn-y" href="/hoc">🎮 Practice for free</a>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["Native Vietnamese speaker","3+ years tutoring","Beginner to advanced"].map(t => (
                <span key={t} className="chip"><span style={{ color: C.red }}>✓</span>{t}</span>
              ))}
            </div>
          </div>
          <div className="arch">
            <div className="arch-ring" />
            <div className="arch-frame">
              <img src="/photo.jpg" alt="Tâm Nguyễn — Vietnamese language tutor" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
            </div>
            <div className="float-card float-a" style={{ left: -34, bottom: 46 }}>
              <span style={{ fontSize: 22 }}>👋</span>
              <span><b className="hd" style={{ fontSize: 16, display: "block" }}>Xin chào!</b><span style={{ color: C.muted }}>Free 30-min trial</span></span>
            </div>
            <div className="float-card float-b" style={{ right: -26, top: 40, flexDirection: "column", alignItems: "flex-start", gap: 6 }}>
              <span style={{ fontWeight: 600 }}>6 tones, made easy</span>
              <span className="tone-dots" aria-hidden="true"><span>a</span><span>à</span><span>á</span><span>ả</span><span>ã</span><span>ạ</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="sec" style={{ background: C.white }}>
        <div className="wrap two-col" style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 72, alignItems: "center" }}>
          <div>
            <span className="eyebrow">About Tâm</span>
            <h2 className="hd hd-lg" style={{ fontSize: 40, marginBottom: 22 }}>A teacher who's been in your shoes.</h2>
            <p className="lead" style={{ marginBottom: 16 }}>Hi, I'm Tâm — a native Vietnamese speaker and language tutor passionate about helping students of all backgrounds genuinely connect with Vietnamese.</p>
            <p className="lead" style={{ marginBottom: 32 }}>Whether you're a heritage speaker reconnecting with your roots, a complete beginner starting from zero, or an intermediate learner ready to push through your plateau — I'll build a plan that fits your life and goals.</p>
            <button className="btn-p" onClick={() => scrollTo("contact")}>Book your first lesson →</button>
          </div>
          <div style={{ background: C.cream, border: `1px solid ${C.line}`, borderRadius: 24, padding: 28 }}>
            <p className="hd" style={{ fontSize: 20, marginBottom: 18 }}>At a glance</p>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 14 }}>
              {FACTS.map(([i, t]) => (
                <li key={t} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 15, fontWeight: 500 }}>
                  <span aria-hidden="true" style={{ width: 40, height: 40, flex: "none", borderRadius: 12, background: C.white, border: `1px solid ${C.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}>{i}</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section id="courses" className="sec" style={{ background: C.cream }}>
        <div className="wrap">
          <span className="eyebrow">Courses</span>
          <h2 className="section-heading" style={{ marginBottom: 24 }}>Find the right class for you.</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 40 }}>
            <span className="chip">👤 1-on-1 private lessons — fully personalised to your level and goals</span>
            <span className="chip" style={{ background: C.turmericSoft, borderColor: "#F3D48A" }}>👥 Group classes (4–5 students) — <strong>discounted rate</strong></span>
          </div>
          <div className="course-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {COURSES.map(c => (
              <div key={c.title} className="cc">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
                  <span className="icon-tile" aria-hidden="true">{c.icon}</span>
                  {c.tag && <span className="pill">{c.tag}</span>}
                </div>
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: C.red, marginBottom: 8 }}>{c.level}</p>
                <h3 className="hd" style={{ fontSize: 22, marginBottom: 12 }}>{c.title}</h3>
                <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.75 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE PRACTICE */}
      <section className="sec" style={{ background: C.cream, paddingTop: 0 }}>
        <div className="wrap practice">
          <div style={{ position: "relative", zIndex: 1 }}>
            <span className="eyebrow" style={{ color: C.turmericSoft }}>Free practice</span>
            <h2 className="hd hd-lg" style={{ fontSize: 38, color: "#fff", marginBottom: 16 }}>Keep practising between lessons.</h2>
            <p style={{ fontSize: 16, lineHeight: 1.75, color: "#FBE3DF", marginBottom: 28 }}>Listening, speaking, tones, reading, writing, grammar and games — from first words to upper-intermediate (A1–B2). Free, right in your browser.</p>
            <a className="btn-y" href="/hoc">Start practising →</a>
          </div>
          <div className="ptiles" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, position: "relative", zIndex: 1 }}>
            {PRACTICE.map(([i, t]) => <div key={t} className="ptile"><b aria-hidden="true">{i}</b>{t}</div>)}
          </div>
        </div>
      </section>

      {/* WHY TÂM */}
      <section className="sec" style={{ background: C.white }}>
        <div className="wrap">
          <span className="eyebrow">Why Tâm</span>
          <h2 className="section-heading">Learning that actually sticks.</h2>
          <div className="pillar-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24 }}>
            {PILLARS.map((p, k) => (
              <div key={p.title} style={{ borderTop: `3px solid ${k === 1 ? C.turmeric : C.red}`, paddingTop: 24 }}>
                <p className="hd" style={{ fontSize: 44, color: C.line, lineHeight: 1, marginBottom: 14 }}>0{k + 1}</p>
                <h3 className="hd" style={{ fontSize: 22, marginBottom: 12 }}>{p.title}</h3>
                <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.8 }}>{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOP */}
      <section id="shop" className="sec" style={{ background: C.sand }}>
        <div className="wrap">
          <div className="shop-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, marginBottom: 52 }}>
            <div>
              <span className="eyebrow">Digital products</span>
              <h2 className="hd hd-lg" style={{ fontSize: 40 }}>Learn at your own pace.</h2>
            </div>
            <p style={{ fontSize: 14, color: C.muted, maxWidth: 280, textAlign: "right", lineHeight: 1.6 }}>Instant download after purchase. Secure checkout via Gumroad.</p>
          </div>
          <div className="shop-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, alignItems: "stretch" }}>
            {PRODUCTS.map(p => (
              <div key={p.title} className={`product-card${p.featured ? " featured" : ""}`}>
                {p.featured && <div className="ribbon">⭐ Best value</div>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                  <span className="icon-tile" aria-hidden="true">{p.icon}</span>
                  <span className="pill" style={p.featured ? {} : { background: C.cream, color: C.muted }}>{p.badge}</span>
                </div>
                <h3 className="hd" style={{ fontSize: 21, marginBottom: 12 }}>{p.title}</h3>
                <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.75, marginBottom: 20, flexGrow: 1 }}>{p.desc}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 22 }}>
                  {p.chips.map(t => (
                    <span key={t} style={{ fontSize: 12, fontWeight: 500, padding: "4px 10px", background: C.cream, border: `1px solid ${C.line}`, color: C.ink, borderRadius: 999 }}>{t}</span>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 18 }}>
                  <span className="hd" style={{ fontSize: 32, color: p.featured ? C.red : C.ink }}>{p.price}</span>
                  {p.originalPrice && <span style={{ fontSize: 15, color: C.muted, textDecoration: "line-through" }}>{p.originalPrice}</span>}
                </div>
                <a href={p.gumroadUrl} target="_blank" rel="noopener noreferrer" className="buy-btn">Buy now — instant download</a>
              </div>
            ))}
          </div>
          <p style={{ textAlign: "center", marginTop: 32, fontSize: 13, color: C.muted }}>
            🔒 Secure checkout via Gumroad · Instant delivery by email · All major cards + PayPal accepted
          </p>
        </div>
      </section>

      {/* STUDENT STORIES */}
      <section id="testimonials" className="sec" style={{ background: C.wood }}>
        <div className="wrap">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16, marginBottom: 48 }}>
            <div>
              <span className="eyebrow" style={{ color: C.turmeric }}>Student stories</span>
              <h2 className="hd hd-lg" style={{ fontSize: 40, color: "#fff" }}>Hear from past students.</h2>
            </div>
            <button onClick={openReview} className="btn-sm">✍️ Leave a review</button>
          </div>
          {approved === null ? (
            <div style={{ textAlign: "center", padding: 40, color: C.woodMuted }}>Loading…</div>
          ) : approved.length === 0 ? (
            <div style={{ background: C.wood2, border: "1px solid #4A3328", borderRadius: 20, padding: 48, textAlign: "center" }}>
              <p style={{ fontSize: 36, marginBottom: 12 }}>💬</p>
              <p className="hd" style={{ color: "#fff", marginBottom: 6, fontSize: 20 }}>No reviews yet</p>
              <p style={{ fontSize: 14, color: C.woodMuted, marginBottom: 22 }}>Be the first to share your experience!</p>
              <button onClick={openReview} className="btn-y">Leave the first review →</button>
            </div>
          ) : (
            <div className="testi-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
              {approved.map(r => (
                <div key={r.id} className="review-card">
                  <svg width="28" height="20" viewBox="0 0 28 20" fill="none" aria-hidden="true"><path d="M0 20V12C0 5.333 3.333 1.333 10 0L11.5 2.5C8.833 3.5 7.167 5.667 6.5 9H12V20H0ZM16 20V12C16 5.333 19.333 1.333 26 0L27.5 2.5C24.833 3.5 23.167 5.667 22.5 9H28V20H16Z" fill={C.turmeric} opacity="0.7" /></svg>
                  <Stars rating={r.rating} />
                  <p style={{ fontSize: 15, color: C.woodText, lineHeight: 1.75 }}>{r.text}</p>
                  <div>
                    <p className="hd" style={{ fontSize: 15, color: "#fff" }}>{r.name}</p>
                    <p style={{ fontSize: 12, color: C.woodMuted, marginTop: 2 }}>{r.level} · {r.date}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="sec" style={{ background: C.cream }}>
        <div style={{ maxWidth: 600, margin: "0 auto", textAlign: "center" }}>
          <span className="eyebrow">Get in touch</span>
          <h2 className="hd hd-lg" style={{ fontSize: 44, marginBottom: 16 }}>Ready to start your journey?</h2>
          <p className="lead" style={{ marginBottom: 40 }}>Book a free 30-minute trial lesson — no commitment, just a relaxed conversation about your goals.</p>
          <div style={{ background: C.white, border: `1px solid ${C.line}`, borderRadius: 24, padding: "36px 32px", display: "flex", flexDirection: "column", gap: 16, boxShadow: "0 24px 50px -36px rgba(140,28,22,0.45)" }}>
            <a href="https://calendly.com/tamnguyen161814/30min" target="_blank" rel="noopener noreferrer" className="btn-p" style={{ fontSize: 16, padding: "16px 32px" }}>📅 Book a free trial on Calendly</a>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, height: 1, background: C.line }} />
              <span style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>or</span>
              <div style={{ flex: 1, height: 1, background: C.line }} />
            </div>
            <a href="mailto:vietwithtam@gmail.com" className="btn-o" style={{ justifyContent: "center", fontSize: 15 }}>✉️ vietwithtam@gmail.com</a>
          </div>
          <p style={{ fontSize: 13, color: C.muted, marginTop: 24, lineHeight: 1.6 }}>I typically reply within 24 hours. Lessons run online via Zoom or Google Meet.</p>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: C.wood, padding: "32px 6%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16, borderTop: `4px solid ${C.red}` }}>
        <span className="hd" style={{ fontSize: 18, color: "#fff" }}>Tâm Nguyễn <span style={{ color: C.turmeric, fontWeight: 500, fontStyle: "italic" }}>· Viet with Tâm</span></span>
        <div className="footer-links" style={{ display: "flex", gap: 24 }}>
          {[["About","about"],["Courses","courses"],["Shop","shop"],["Contact","contact"]].map(([l,id]) => (
            <button key={id} onClick={() => scrollTo(id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: C.woodMuted }}>{l}</button>
          ))}
          <a href="/hoc" style={{ fontSize: 13, color: C.turmeric, textDecoration: "none", fontWeight: 600 }}>Practice</a>
        </div>
        <span onClick={handleFooterClick} style={{ fontSize: 12, color: C.woodMuted, cursor: "default", userSelect: "none" }}>© 2025 vietwithtam.com</span>
      </footer>

      {/* REVIEW MODAL */}
      {showReview && (
        <Modal onClose={() => setShowReview(false)}>
          <div style={{ padding: "32px 28px" }}>
            {submitted ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <p style={{ fontSize: 44, marginBottom: 14 }}>🎉</p>
                <h2 className="hd" style={{ fontSize: 24, marginBottom: 10 }}>Thank you!</h2>
                <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.7, maxWidth: 340, margin: "0 auto 24px" }}>Your review has been submitted and will appear on the website once Tâm approves it.</p>
                <button className="btn-sm" onClick={() => setShowReview(false)}>Close</button>
              </div>
            ) : (
              <>
                <h2 className="hd" style={{ fontSize: 24, marginBottom: 6 }}>Leave a review</h2>
                <p style={{ fontSize: 13, color: C.muted, marginBottom: 24 }}>Your review helps other students find Tâm. Takes 2 minutes.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                  <div className="field"><span className="lbl">Your rating</span><Stars rating={form.rating} onSet={r => setForm(f => ({ ...f, rating: r }))} /></div>
                  <div className="field"><label className="lbl">Your name <span style={{ color: C.muted, fontWeight: 400 }}>(first name is fine)</span></label><input className="inp" placeholder="e.g. Sarah" {...inp("name")} /></div>
                  <div className="field"><label className="lbl">Which course did you take?</label>
                    <select className="inp" {...inp("level")}><option value="">Select a course…</option>{LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select>
                  </div>
                  <div className="field"><label className="lbl">Your review</label>
                    <textarea className="inp" placeholder="What did you enjoy? What improved? Would you recommend Tâm?" {...inp("text")} />
                    <p style={{ fontSize: 12, color: C.muted }}>{form.text.length} characters{form.text.length > 0 && form.text.length < 20 ? " — write a bit more" : ""}</p>
                  </div>
                  <input aria-hidden="true" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999, width: 1, height: 1, opacity: 0 }} {...inp("website")} />
                  {formError && <p style={{ fontSize: 13, color: C.redDark, background: "#FDE4E1", padding: "10px 14px", borderRadius: 10 }}>⚠️ {formError}</p>}
                  <button className="btn-p" onClick={handleSubmit} disabled={sending}>{sending ? "Sending…" : "Submit my review →"}</button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}

      {/* ADMIN MODAL */}
      {showAdmin && (
        <Modal onClose={() => { setShowAdmin(false); setAdminUnlocked(false); setAdminPass(""); setAdminError(""); }}>
          <div style={{ padding: "28px" }}>
            {!adminUnlocked ? (
              <div style={{ textAlign: "center", padding: "16px 0" }}>
                <p style={{ fontSize: 32, marginBottom: 10 }}>🔐</p>
                <h2 className="hd" style={{ fontSize: 22, marginBottom: 6 }}>Admin access</h2>
                <p style={{ fontSize: 13, color: C.muted, marginBottom: 20 }}>Enter your password to manage reviews.</p>
                <div style={{ display: "flex", gap: 8, maxWidth: 300, margin: "0 auto" }}>
                  <input className="inp" type="password" placeholder="Password" value={adminPass} onChange={e => setAdminPass(e.target.value)} onKeyDown={e => e.key === "Enter" && unlockAdmin()} />
                  <button className="btn-p" style={{ whiteSpace: "nowrap", padding: "11px 18px" }} onClick={unlockAdmin} disabled={adminBusy || !adminPass}>{adminBusy ? "…" : "Enter"}</button>
                </div>
                {adminError && <p style={{ fontSize: 13, color: C.redDark, marginTop: 10 }}>{adminError}</p>}
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <div><h2 className="hd" style={{ fontSize: 22 }}>Manage reviews</h2><p style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{pending.length} pending · {(approved||[]).length} published</p></div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button className="btn-sm" style={{ background: C.cream, color: C.muted, fontSize: 12 }} onClick={() => adminCall("list")} disabled={adminBusy}>↻ Refresh</button>
                    <button className="btn-sm" style={{ background: C.cream, color: C.muted, fontSize: 12 }} onClick={() => { setAdminUnlocked(false); setAdminPass(""); }}>Lock</button>
                  </div>
                </div>
                {adminError && <p style={{ fontSize: 13, color: C.redDark, background: "#FDE4E1", padding: "10px 14px", borderRadius: 10, marginBottom: 16 }}>⚠️ {adminError}</p>}
                <div style={{ marginBottom: 28 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600 }}>Awaiting approval</h3>
                    {pending.length > 0 && <span className="badge badge-p">{pending.length} new</span>}
                  </div>
                  {pending.length === 0 ? (
                    <div style={{ background: C.cream, borderRadius: 12, padding: 20, textAlign: "center", fontSize: 13, color: C.muted }}>No pending reviews 🎉</div>
                  ) : pending.map(r => (
                    <div key={r.id} style={{ border: `1px solid ${C.line}`, borderRadius: 12, padding: 16, marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><div><p style={{ fontWeight: 600, fontSize: 14 }}>{r.name}</p><p style={{ fontSize: 12, color: C.muted }}>{r.level} · {r.date}</p></div><Stars rating={r.rating} /></div>
                      <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.65, marginBottom: 12 }}>{r.text}</p>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="btn-p" style={{ fontSize: 13, padding: "8px 16px" }} onClick={() => approveReview(r)}>✅ Approve & publish</button>
                        <button className="btn-danger" onClick={() => removeReview(r, true)}>🗑️ Dismiss</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                    <h3 style={{ fontSize: 14, fontWeight: 600 }}>Published</h3>
                    <span className="badge badge-a">{(approved||[]).length} live</span>
                  </div>
                  {(approved||[]).length === 0 ? (
                    <div style={{ background: C.cream, borderRadius: 12, padding: 20, textAlign: "center", fontSize: 13, color: C.muted }}>No published reviews yet.</div>
                  ) : (approved||[]).map(r => (
                    <div key={r.id} style={{ border: `1px solid ${C.line}`, borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                      <div style={{ flex: 1 }}><div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}><p style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</p><Stars rating={r.rating} /></div><p style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>{r.level} · {r.date}</p><p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>{r.text}</p></div>
                      <button className="btn-danger" onClick={() => removeReview(r, false)}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
