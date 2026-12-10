import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hook/useAuth";
import { useTheme } from "../context/ThemeContext";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const getToken = () => localStorage.getItem("token");
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

function extractArray(data) {
  if (Array.isArray(data)) return data;
  for (const k of [
    "data",
    "result",
    "results",
    "items",
    "jobs",
    "contacts",
    "locations",
    "news",
    "events",
    "team",
    "solutions",
    "expertise",
  ]) {
    if (Array.isArray(data?.[k])) return data[k];
  }
  return [];
}

/* ══════════ THEME (single shared context) ══════════ */
// re-exported so any file still importing these from Dashboard keeps working
export { ThemeContext, ThemeProvider, useTheme } from "../context/ThemeContext";

/* ══════════ ICONS ══════════ */
const Svg = ({ size = 20, sw = 1.8, className, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
    style={{ display: "block", flexShrink: 0 }}
  >
    {children}
  </svg>
);
const Ic = {
  calendar: (p) => (
    <Svg {...p}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </Svg>
  ),
  news: (p) => (
    <Svg {...p}>
      <path d="M5 4h11a2 2 0 012 2v14H7a2 2 0 01-2-2V4z" />
      <path d="M18 9h2v9a2 2 0 01-2 2M9 8h5M9 12h5M9 16h3" />
    </Svg>
  ),
  briefcase: (p) => (
    <Svg {...p}>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M2 13h20" />
    </Svg>
  ),
  bulb: (p) => (
    <Svg {...p}>
      <path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z" />
    </Svg>
  ),
  mail: (p) => (
    <Svg {...p}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 8l9 6 9-6" />
    </Svg>
  ),
  pin: (p) => (
    <Svg {...p}>
      <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </Svg>
  ),
  award: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="9" r="6" />
      <path d="M8.5 14L7 22l5-3 5 3-1.5-8" />
    </Svg>
  ),
  users: (p) => (
    <Svg {...p}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </Svg>
  ),
  refresh: (p) => (
    <Svg {...p}>
      <path d="M21 12a9 9 0 11-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </Svg>
  ),
  sun: (p) => (
    <Svg {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Svg>
  ),
  moon: (p) => (
    <Svg {...p}>
      <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
    </Svg>
  ),
  chevron: (p) => (
    <Svg {...p} sw={2.2}>
      <path d="M6 9l6 6 6-6" />
    </Svg>
  ),
  alert: (p) => (
    <Svg {...p}>
      <path d="M12 9v4M12 17h.01" />
      <path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
    </Svg>
  ),
};

/* ══════════ HELPERS ══════════ */
function str(val) {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object") return val.name || val.title || val.label || "";
  return String(val);
}

const isNewContact = (c) =>
  c?.isRead === false || String(c?.status || "").toLowerCase() === "new";

function useCountUp(target, go) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go || target == null) return;
    let raf;
    const t0 = performance.now();
    const dur = 900;
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, go]);
  return n;
}

/* ══════════ CONFIG ══════════ */
// One entry per data source. Order = order of the stat tiles (2×4 grid).
const PANELS = [
  {
    key: "events",
    tone: "#4F46B8",
    zeroHint: "Add first event",
    title: "Events",
    Icon: Ic.calendar,
    route: "/events",
    path: "events?admin=true",
    emptyText: "No events published",
  },
  {
    key: "news",
    tone: "#2563A8",
    zeroHint: "Add first post",
    title: "News",
    Icon: Ic.news,
    route: "/news",
    path: "news?limit=100&page=1&admin=true",
    emptyText: "No news published",
  },
  {
    key: "jobs",
    tone: "#2F7A45",
    zeroHint: "Add first job",
    title: "Jobs",
    Icon: Ic.briefcase,
    route: "/jobs",
    path: "jobs",
    emptyText: "No open jobs",
  },
  {
    key: "team",
    tone: "#C2410C",
    zeroHint: "Add first member",
    title: "Team",
    Icon: Ic.users,
    route: "/team",
    path: "team",
    emptyText: "No team members",
  },
  {
    key: "solutions",
    tone: "#7A3FA0",
    zeroHint: "Add first solution",
    title: "Solutions",
    Icon: Ic.bulb,
    route: "/solutions",
    path: "solutions",
    emptyText: "No solutions listed",
  },
  {
    key: "expertise",
    tone: "#0E7C86",
    zeroHint: "Add first area",
    title: "Expertise",
    Icon: Ic.award,
    route: "/expertise",
    path: "expertise",
    emptyText: "No expertise listed",
  },
  {
    key: "locations",
    tone: "#A16207",
    zeroHint: "Add first location",
    title: "Locations",
    Icon: Ic.pin,
    route: "/locations",
    path: "locations",
    emptyText: "No locations added",
  },
  {
    key: "contacts",
    tone: "#B4234F",
    zeroHint: "No enquiries yet",
    title: "Contacts",
    Icon: Ic.mail,
    route: "/contacts",
    path: "contacts",
  },
];
const PANEL = Object.fromEntries(PANELS.map((p) => [p.key, p]));

// Cards that list items. Rows: icon, one-line title, optional status pill.
const LISTS = {
  jobs: {
    title: "Open jobs",
    Icon: Ic.briefcase,
    text: (j) => str(j.title || j.position) || "Job",
  },
  solutions: {
    title: "Solutions",
    Icon: Ic.bulb,
    text: (s) => str(s.title || s.name) || "Solution",
  },
  expertise: {
    title: "Expertise",
    Icon: Ic.award,
    text: (e) => str(e.title || e.name) || "Expertise",
    emoji: (e) => (e.icon ? str(e.icon) : ""),
  },
  locations: {
    title: "Locations",
    Icon: Ic.pin,
    text: (l) =>
      str(l.name || l.title || l.city || l.locationName) || "Location",
  },
};
const GROUP_KEYS = ["solutions", "expertise", "locations"];

/* ══════════ SMALL COMPONENTS ══════════ */
/* Decorative hero illustration (inline SVG, no image file needed) */
function HeroArt() {
  return (
    <svg
      className="dx-hero-art"
      viewBox="0 0 220 160"
      width="220"
      height="160"
      aria-hidden="true"
    >
      <path
        d="M150 160C118 120 124 60 176 16C192 70 186 122 150 160Z"
        fill="#6C8CFF"
        opacity=".7"
      />
      <path
        d="M178 160C160 122 170 82 206 52C217 92 207 132 178 160Z"
        fill="#9DB4FF"
        opacity=".55"
      />
      <path
        d="M112 52C112 34 124 26 132 26C146 26 152 38 150 56C150 68 146 72 142 72H118C114 66 112 60 112 52Z"
        fill="#1F2A44"
      />
      <rect x="123" y="68" width="16" height="16" rx="6" fill="#F2B994" />
      <ellipse cx="131" cy="54" rx="13" ry="15" fill="#F6C9A8" />
      <path
        d="M117 52C118 36 140 30 147 46C138 42 128 44 117 52Z"
        fill="#1F2A44"
      />
      <path
        d="M96 160V106C96 92 106 82 120 82H142C156 82 166 92 166 106V160Z"
        fill="#fff"
      />
      <rect x="84" y="110" width="50" height="32" rx="3" fill="#CBD2E0" />
      <rect x="88" y="114" width="42" height="24" rx="2" fill="#E5E9F2" />
      <path
        d="M134 120C146 118 154 124 156 134"
        stroke="#F6C9A8"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function StatTile({ spec, value, error, go, onClick }) {
  const n = useCountUp(value ?? 0, go);
  const Icon = spec.Icon;
  const zero = value === 0;
  // Only tiles with real data are filled; zero / loading / error stay quiet
  const idle = !(value > 0);
  return (
    <button
      type="button"
      className={`dx-tile ${idle ? "is-idle" : ""}`}
      style={{ "--c": spec.tone }}
      onClick={onClick}
    >
      <span className="dx-tile-chip">
        <Icon size={20} />
      </span>
      <span className="dx-tile-text">
        <span className="dx-tile-label">{spec.title}</span>
        <span className="dx-tile-val">
          {zero ? (
            <span className="dx-tile-hint">{spec.zeroHint}</span>
          ) : value == null ? (
            error ? (
              "–"
            ) : (
              <span className="dx-shimmer dx-num-skel" />
            )
          ) : (
            n.toLocaleString()
          )}
        </span>
      </span>
    </button>
  );
}

function ListRow({ lead, title, pill, onClick }) {
  return (
    <button type="button" className="dx-row" onClick={onClick}>
      <span className="dx-lead">{lead}</span>
      <span className="dx-row-title">{title}</span>
      {pill && <span className={`dx-pill p-${pill.tone}`}>{pill.label}</span>}
    </button>
  );
}

function SkeletonRows() {
  return Array.from({ length: 3 }).map((_, i) => (
    <div key={i} className="dx-skel-row">
      <span className="dx-shimmer" style={{ width: 20, height: 20 }} />
      <span
        className="dx-shimmer"
        style={{ height: 12, flex: 1, maxWidth: "60%" }}
      />
    </div>
  ));
}

function ListCard({ listKey, items, loading, navigate, collapsible = false }) {
  const cfg = LISTS[listKey];
  const [open, setOpen] = useState(!collapsible);
  const shown = (items || []).slice(0, 3);
  const goTo = () => navigate(PANEL[listKey].route);

  const heading = (
    <>
      <span className="dx-card-title">{cfg.title}</span>
      {loading ? (
        <span className="dx-shimmer dx-count-skel" />
      ) : (
        <span className="dx-count">{items.length}</span>
      )}
    </>
  );

  return (
    <section className="dx-card">
      <header className="dx-card-head">
        {collapsible ? (
          <button
            type="button"
            className="dx-toggle"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {heading}
            <Ic.chevron
              size={16}
              className={`dx-chev ${open ? "is-open" : ""}`}
            />
          </button>
        ) : (
          <div className="dx-toggle is-static">{heading}</div>
        )}
        <button
          type="button"
          className="dx-link"
          onClick={goTo}
          aria-label={`View all ${cfg.title.toLowerCase()}`}
        >
          View all
        </button>
      </header>

      {open && (
        <div className="dx-card-body">
          {loading ? (
            <SkeletonRows />
          ) : (
            shown.map((it, i) => {
              const emoji = cfg.emoji?.(it);
              const Icon = cfg.Icon;
              return (
                <ListRow
                  key={it._id || i}
                  lead={
                    emoji ? (
                      <span className="dx-emoji">{emoji}</span>
                    ) : (
                      <Icon size={20} />
                    )
                  }
                  title={cfg.text(it)}
                  // Show a pill only for the exception (hidden), never for the default
                  pill={
                    it.isActive === false
                      ? { label: "Hidden", tone: "slate" }
                      : null
                  }
                  onClick={goTo}
                />
              );
            })
          )}
        </div>
      )}
    </section>
  );
}

function AttentionCard({ rows, navigate }) {
  return (
    <section className="dx-card">
      <header className="dx-card-head">
        <div className="dx-toggle is-static">
          <h2 className="dx-card-title">Needs attention</h2>
          <span className="dx-count">{rows.length}</span>
        </div>
      </header>
      <div className="dx-card-body">
        {rows.map((r) => {
          const Icon = r.Icon;
          return (
            <div key={r.id} className="dx-att">
              <span className="dx-lead is-warn">
                <Icon size={20} />
              </span>
              <span className="dx-att-text">{r.text}</span>
              <button
                type="button"
                className="dx-link"
                onClick={() => navigate(r.route)}
              >
                {r.action}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ══════════ DASHBOARD ══════════ */
export default function Dashboard() {
  const { admin } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const [data, setData] = useState(() =>
    Object.fromEntries(PANELS.map((p) => [p.key, null])),
  );
  const [errors, setErrors] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [updated, setUpdated] = useState(null);
  const [go, setGo] = useState(false);
  const [toast, setToast] = useState("");
  const alive = useRef(true);
  const busy = useRef(false);
  const toastTimer = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  }, []);

  const loadAll = useCallback(
    async (manual = false) => {
      if (busy.current) return;
      busy.current = true;
      setRefreshing(true);
      let failed = 0;
      await Promise.all(
        PANELS.map(async (p) => {
          try {
            const res = await fetch(`${API_URL}/${p.path}`, {
              headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error(String(res.status));
            const arr = extractArray(await res.json());
            if (!alive.current) return;
            setData((d) => ({ ...d, [p.key]: arr }));
            setErrors((e) => ({ ...e, [p.key]: false }));
          } catch {
            failed += 1;
            if (!alive.current) return;
            setErrors((e) => ({ ...e, [p.key]: true }));
          }
        }),
      );
      busy.current = false;
      if (!alive.current) return;
      setRefreshing(false);
      setUpdated(new Date());
      if (manual)
        showToast(
          failed ? "Some sections failed to load" : "Dashboard refreshed",
        );
    },
    [showToast],
  );

  useEffect(() => {
    alive.current = true;
    loadAll();
    const t = setTimeout(() => setGo(true), 200);
    return () => {
      alive.current = false;
      clearTimeout(t);
      clearTimeout(toastTimer.current);
    };
  }, [loadAll]);

  // Pull-to-refresh (touch devices): swipe down from the top of the page
  useEffect(() => {
    let startY = null;
    const onStart = (e) => {
      startY = window.scrollY <= 0 ? e.touches[0].clientY : null;
    };
    const onEnd = (e) => {
      if (startY == null) return;
      const dy = e.changedTouches[0].clientY - startY;
      startY = null;
      if (dy > 80) loadAll(true);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [loadAll]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = admin?.name?.split(" ")[0] || "there";
  const timeStr = updated?.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  /* ── derived state ── */
  const loadingOf = (k) => data[k] === null && !errors[k];
  const openJobs = (data.jobs || []).filter((j) => j.isActive !== false);
  const newEnquiries = (data.contacts || []).filter(isNewContact).length;
  const failed = PANELS.filter((p) => errors[p.key]);

  // Needs attention: new enquiries first, then empty sections
  const attention = [];
  if (newEnquiries > 0) {
    attention.push({
      id: "enquiries",
      Icon: Ic.mail,
      text: `${newEnquiries} new ${newEnquiries === 1 ? "enquiry" : "enquiries"}`,
      action: "View",
      route: "/contacts",
    });
  }
  PANELS.forEach((p) => {
    if (!p.emptyText || data[p.key] === null) return;
    const empty =
      p.key === "jobs" ? openJobs.length === 0 : data[p.key].length === 0;
    if (empty) {
      attention.push({
        id: p.key,
        Icon: Ic.alert,
        text: p.emptyText,
        action: "Add",
        route: p.route,
      });
    }
  });

  const allLoaded = PANELS.every((p) => data[p.key] !== null || errors[p.key]);
  const reviewRoute = attention[0]?.route;
  const heroText = !allLoaded
    ? "Checking your website…"
    : newEnquiries > 0
      ? `You have ${newEnquiries} new ${newEnquiries === 1 ? "enquiry" : "enquiries"}. Let’s start.`
      : attention.length > 0
        ? `${attention.length} ${attention.length === 1 ? "section needs" : "sections need"} attention. Let’s start.`
        : "Everything is up to date.";

  const showJobs = loadingOf("jobs") || openJobs.length > 0;
  // Empty or failed groups are not drawn: "needs attention" / the banner covers them
  const visibleGroups = GROUP_KEYS.filter(
    (k) => loadingOf(k) || (data[k] && data[k].length > 0),
  );

  return (
    <div className="dx-page" data-theme={dark ? "dark" : "light"}>
      <style>{CSS}</style>

      {/* 1. Header */}
      <header className="dx-header">
        <div className="dx-header-in">
          <div className="dx-greet">
            <h1 className="dx-title">Dashboard</h1>
            <p className="dx-meta">
              {updated ? `Updated ${timeStr}` : "Syncing…"}
            </p>
          </div>
          <div className="dx-header-btns">
            <button
              type="button"
              className="dx-icon-btn"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              aria-label="Refresh data"
            >
              <Ic.refresh size={20} className={refreshing ? "dx-spin" : ""} />
            </button>
            <button
              type="button"
              className="dx-icon-btn"
              onClick={toggle}
              aria-label={
                dark ? "Switch to light theme" : "Switch to dark theme"
              }
            >
              {dark ? <Ic.sun size={20} /> : <Ic.moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="dx-inner">
        {/* 2. Hero */}
        <section className="dx-hero">
          <div className="dx-hero-text">
            <h2>
              {greeting}, {firstName}
            </h2>
            <p>{heroText}</p>
            {reviewRoute && (
              <button type="button" onClick={() => navigate(reviewRoute)}>
                Review
              </button>
            )}
          </div>
          <HeroArt />
        </section>

        {/* Errors: inline banner with Retry */}
        {failed.length > 0 && (
          <div className="dx-banner" role="alert">
            <Ic.alert size={20} />
            <span className="dx-banner-text">
              Couldn’t load{" "}
              {failed.map((p) => p.title.toLowerCase()).join(", ")}.
            </span>
            <button
              type="button"
              className="dx-link"
              onClick={() => loadAll(true)}
              disabled={refreshing}
            >
              Retry
            </button>
          </div>
        )}

        {/* 3. Stat tiles (counts live here, once) */}
        <div className="dx-stats">
          {PANELS.map((p) => (
            <StatTile
              key={p.key}
              spec={p}
              value={data[p.key]?.length ?? null}
              error={errors[p.key]}
              go={go}
              onClick={() => navigate(p.route)}
            />
          ))}
        </div>

        {/* 4 + 5. Needs attention, Open jobs */}
        {(attention.length > 0 || showJobs) && (
          <div className="dx-pair">
            {attention.length > 0 && (
              <AttentionCard rows={attention} navigate={navigate} />
            )}
            {showJobs && (
              <ListCard
                listKey="jobs"
                items={openJobs}
                loading={loadingOf("jobs")}
                navigate={navigate}
              />
            )}
          </div>
        )}

        {/* 6. Collapsible groups (collapsed by default) */}
        {visibleGroups.length > 0 && (
          <section className="dx-section">
            <h2 className="dx-label">More</h2>
            <div className="dx-stack">
              {visibleGroups.map((k) => (
                <ListCard
                  key={k}
                  listKey={k}
                  items={data[k]}
                  loading={loadingOf(k)}
                  navigate={navigate}
                  collapsible
                />
              ))}
            </div>
          </section>
        )}
        <div className="dx-nav-space" aria-hidden="true" />
      </main>

      {/* Feedback after actions */}
      <div role="status" aria-live="polite">
        {toast && <div className="dx-toast">{toast}</div>}
      </div>
    </div>
  );
}

/* ══════════ STYLES ══════════ */
/*
  Tokens: spacing 4/8/12/16/24/32 · type 12/13/14/20/24 · weights 400/600
  One accent (primary button only). Dark mode = token swap below.
*/
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600&display=swap');

html, body, #root { min-height: 100%; }

.dx-page, .dx-page * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
.dx-page h1, .dx-page h2, .dx-page p { margin: 0; }
.dx-page button { font: inherit; color: inherit; }

.dx-page {
  --bg: #F7F8FA; --card: #FFFFFF; --soft: #F3F4F6; --line: #E5E7EB;
  --ink: #111827; --muted: #646B78;
  --accent: #4F46E5; --accent-dark: #4338CA;
  --solid: #111827; --on-solid: #FFFFFF;
  --amber: #B45309; --amber-bg: #FEF3C7;
  --red: #B91C1C; --red-bg: #FEE2E2;
  --pad-x: 16px; --pad-t: 16px;
  min-height: 100vh; min-height: 100dvh; width: 100%; background: var(--bg); color: var(--ink);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 32px; position: relative;
  font-size: 14px; line-height: 1.4;
}
.dx-page[data-theme="dark"] {
  --bg: #050505; --card: #151515; --soft: #202020; --line: #2C2C2C;
  --ink: #F2F2F2; --muted: #A3A3A3;
  --solid: #F2F2F2; --on-solid: #0A0A0A;
  --amber: #FBBF24; --amber-bg: rgba(245,158,11,.14);
  --red: #F87171; --red-bg: rgba(239,68,68,.16);
}
.dx-nav-space { display: none; }
.dx-inner { max-width: 1400px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }

/* Focus */
.dx-page button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.dx-page button:disabled { opacity: .6; cursor: not-allowed; }

/* 1. Header */
.dx-header {
  position: sticky; top: 0; z-index: 30;
  margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 24px;
  padding: 12px var(--pad-x);
  background: color-mix(in srgb, var(--bg) 90%, transparent);
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--line);
}
.dx-header-in { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.dx-greet { min-width: 0; }
.dx-title { font-size: 20px; font-weight: 600; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-meta { font-size: 12px; color: var(--muted); margin-top: 4px; }
.dx-header-btns { display: flex; gap: 8px; flex-shrink: 0; }
.dx-icon-btn { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 12px; border: 1px solid var(--line); background: var(--card); color: var(--muted); cursor: pointer; transition: background .15s, color .15s; }
.dx-icon-btn:hover:not(:disabled) { background: var(--soft); color: var(--ink); }
.dx-spin { animation: dxSpin .8s linear infinite; }

/* 2. Hero */
.dx-hero { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 160px; padding: 24px; border-radius: 12px; background: #3B5BDB; color: #fff; }
.dx-hero-text { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: flex-start; gap: 8px; max-width: 420px; }
.dx-hero h2 { font-size: 24px; font-weight: 600; line-height: 1.3; }
.dx-hero p { font-size: 14px; line-height: 1.5; color: #fff; }
.dx-hero button { margin-top: 8px; height: 44px; padding: 0 16px; border: 0; border-radius: 8px; background: #fff; color: #2F4BC0; font-size: 14px; font-weight: 600; cursor: pointer; transition: background .15s; }
.dx-hero button:hover { background: #E7ECFF; }
.dx-hero button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.dx-hero-art { display: none; flex-shrink: 0; align-self: flex-end; margin: 0 0 -24px; }

/* Error banner */
.dx-banner { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 4px 8px 4px 16px; border-radius: 12px; background: var(--red-bg); color: var(--red); border: 1px solid color-mix(in srgb, var(--red) 30%, transparent); }
.dx-banner-text { flex: 1; min-width: 0; font-size: 14px; }
.dx-banner .dx-link { color: var(--red); }

/* 3. Stat tiles */
.dx-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.dx-tile { width: 100%; display: flex; align-items: center; justify-content: flex-start; gap: 12px; min-height: 72px; padding: 12px 16px; text-align: left; background: var(--c); border: 1px solid var(--c); border-radius: 12px; cursor: pointer; transition: filter .15s, border-color .15s, transform .1s; }
.dx-page .dx-tile { color: #fff; }
.dx-tile:hover { filter: brightness(1.08); }
.dx-tile:active { filter: brightness(.94); transform: scale(.98); }
.dx-tile:focus-visible { outline-color: var(--ink); }
/* Icon: solid white square with a coloured icon (no glass / blur) */
.dx-tile-chip { width: 44px; height: 44px; display: grid; place-items: center; flex-shrink: 0; border-radius: 12px; background: #fff; color: var(--c); }
.dx-tile-text { display: flex; flex-direction: column; align-items: flex-start; gap: 0; min-width: 0; }
.dx-tile-label { max-width: 100%; font-size: 12px; line-height: 16px; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-tile-val { font-size: 24px; font-weight: 600; line-height: 28px; min-height: 28px; display: flex; align-items: center; }
/* Quiet state: zero, loading, error */
.dx-tile.is-idle { background: var(--card); border: 1px dashed var(--line); }
.dx-page .dx-tile.is-idle { color: var(--ink); }
.dx-tile.is-idle:hover { filter: none; border-color: var(--c); }
.dx-tile.is-idle .dx-tile-chip { background: color-mix(in srgb, var(--c) 14%, var(--card)); }
.dx-page[data-theme="dark"] .dx-tile.is-idle .dx-tile-chip { color: color-mix(in srgb, var(--c) 55%, #fff); }
.dx-tile.is-idle .dx-tile-label { color: var(--muted); }
.dx-tile-hint { font-size: 12px; line-height: 16px; font-weight: 400; color: var(--ink); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dx-num-skel { width: 40px; height: 20px; }

/* Layout helpers */
.dx-pair { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; align-items: stretch; }
.dx-pair > .dx-card { display: flex; flex-direction: column; }
.dx-pair > .dx-card > .dx-card-body { flex: 1; }
.dx-stack { display: flex; flex-direction: column; gap: 12px; }
.dx-section { display: flex; flex-direction: column; gap: 12px; }
.dx-label { font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }

/* Cards */
.dx-card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.dx-card-head { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 8px 0 16px; }
.dx-toggle { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0; border: 0; background: none; text-align: left; cursor: pointer; }
.dx-toggle.is-static { cursor: default; }
.dx-card-title { font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-count { font-size: 12px; line-height: 1; padding: 6px 10px; border-radius: 999px; background: var(--soft); color: var(--ink); }
.dx-count-skel { width: 28px; height: 24px; border-radius: 999px; }
.dx-chev { margin-left: auto; color: var(--muted); transition: transform .2s; }
.dx-chev.is-open { transform: rotate(180deg); }
.dx-link { min-height: 44px; padding: 0 8px; border: 0; border-radius: 8px; background: none; color: var(--muted); font-size: 14px; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; white-space: nowrap; transition: color .15s; }
.dx-link:hover:not(:disabled) { color: var(--ink); }
.dx-card-body { padding: 4px 8px 8px; border-top: 1px solid var(--line); }

/* Rows (44px, one line) */
.dx-row { width: 100%; display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 8px; border: 0; border-radius: 8px; background: transparent; text-align: left; cursor: pointer; color: inherit; transition: background .15s; }
.dx-row:hover { background: var(--soft); }
.dx-lead { width: 20px; height: 20px; display: grid; place-items: center; flex-shrink: 0; color: var(--muted); }
.dx-lead.is-warn { color: var(--amber); }
.dx-emoji { font-size: 14px; line-height: 1; }
.dx-row-title { flex: 1; min-width: 0; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Needs attention rows */
.dx-att { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 0 0 8px; }
.dx-att-text { flex: 1; min-width: 0; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Status pill (text label always present) */
.dx-pill { font-size: 12px; line-height: 1; padding: 6px 10px; border-radius: 999px; white-space: nowrap; flex-shrink: 0; background: var(--soft); color: var(--ink); }

/* Skeleton */
.dx-skel-row { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 8px; }
.dx-shimmer { display: block; background: linear-gradient(90deg, var(--soft) 25%, var(--line) 50%, var(--soft) 75%); background-size: 200% 100%; animation: dxShimmer 1.4s infinite; border-radius: 8px; }

/* Toast */
.dx-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 60; max-width: calc(100vw - 32px); padding: 12px 16px; border-radius: 12px; background: var(--solid); color: var(--on-solid); font-size: 14px; animation: dxToast .2s ease both; }

@keyframes dxShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes dxSpin { to { transform: rotate(360deg); } }
@keyframes dxToast { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }

/* Tablet: 2-column lists, 24px page padding */
@media (min-width: 640px) {
  .dx-page { --pad-x: 24px; --pad-t: 24px; }
  .dx-hero-art { display: block; }
  .dx-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
/* Desktop: 4 tiles per row */
@media (min-width: 1024px) {
  .dx-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
/* Phones: tighter tiles so labels and hints fit */
@media (max-width: 639px) {
  .dx-hero { min-height: 0; padding: 16px; }
  .dx-hero h2 { font-size: 20px; }
  .dx-tile { padding: 12px; gap: 8px; }
  .dx-tile-chip { width: 40px; height: 40px; }
}
/* Room for the mobile bottom tab bar */
@media (max-width: 767px) {
  .dx-page { padding-bottom: 16px; }
  .dx-nav-space { display: block; height: calc(96px + env(safe-area-inset-bottom, 0px)); flex-shrink: 0; }
  .dx-toast { bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
}
@media (prefers-reduced-motion: reduce) {
  .dx-page *, .dx-page *::before, .dx-page *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
