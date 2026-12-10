/**
 * Dashboard.jsx — Accelia Clinical Solutions
 * Overview of everything on the public website.
 */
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
const Svg = ({ size = 18, sw = 1.8, className, children }) => (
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
  arrow: (p) => (
    <Svg {...p} sw={2.2}>
      <path d="M5 12h14M13 6l6 6-6 6" />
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
  plus: (p) => (
    <Svg {...p} sw={2.2}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  ),
  inbox: (p) => (
    <Svg {...p}>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.5 5.1L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.5-6.9A2 2 0 0016.8 4H7.2a2 2 0 00-1.7 1.1z" />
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
const PALETTE = [
  "#4F46E5",
  "#0D9488",
  "#D97706",
  "#E11D48",
  "#7C3AED",
  "#0284C7",
  "#16A34A",
  "#DB2777",
];
const pc = (i) => PALETTE[i % PALETTE.length];

function str(val) {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object") return val.name || val.title || val.label || "";
  return String(val);
}
const fmtDate = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return isNaN(d)
    ? ""
    : d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const initials = (name = "?") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "?";

function useCountUp(target, go) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go || target == null) return;
    let raf;
    const t0 = performance.now();
    const dur = 1100;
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
const GROUPS = [
  {
    id: "content",
    title: "Content",
    sub: "Events and news published on your website",
  },
  {
    id: "people",
    title: "Careers & team",
    sub: "Open roles and the people behind Accelia",
  },
  {
    id: "network",
    title: "Business network",
    sub: "Services, expertise, offices and enquiries",
  },
];

const PANELS = [
  {
    key: "events",
    group: "content",
    title: "Events",
    sub: "Upcoming and past events",
    Icon: Ic.calendar,
    route: "/events",
    tone: "#4F46E5",
    path: "events?admin=true",
    empty: "No events yet.",
  },
  {
    key: "news",
    group: "content",
    title: "News",
    sub: "Latest articles and updates",
    Icon: Ic.news,
    route: "/news",
    tone: "#0284C7",
    path: "news?limit=100&page=1&admin=true",
    empty: "No news yet.",
  },
  {
    key: "jobs",
    group: "people",
    title: "Jobs",
    sub: "Current job openings",
    Icon: Ic.briefcase,
    route: "/jobs",
    tone: "#16A34A",
    path: "jobs",
    empty: "No job posts yet.",
  },
  {
    key: "team",
    group: "people",
    title: "Team",
    sub: "People shown on the website",
    Icon: Ic.users,
    route: "/team",
    tone: "#2563EB",
    path: "team",
    empty: "No team members yet.",
  },
  {
    key: "solutions",
    group: "network",
    title: "Solutions",
    sub: "Services we offer",
    Icon: Ic.bulb,
    route: "/solutions",
    tone: "#7C3AED",
    path: "solutions",
    empty: "No solutions yet.",
  },
  {
    key: "expertise",
    group: "network",
    title: "Expertise",
    sub: "Therapeutic areas",
    Icon: Ic.award,
    route: "/expertise",
    tone: "#0D9488",
    path: "expertise",
    empty: "No expertise areas yet.",
  },
  {
    key: "locations",
    group: "network",
    title: "Locations",
    sub: "Office and site locations",
    Icon: Ic.pin,
    route: "/locations",
    tone: "#D97706",
    path: "locations",
    empty: "No locations yet.",
  },
  {
    key: "contacts",
    group: "network",
    title: "Contacts",
    sub: "Recent enquiries",
    Icon: Ic.mail,
    route: "/contacts",
    tone: "#E11D48",
    path: "contacts",
    empty: "No contacts yet.",
  },
];

/* ══════════ ROW BUILDERS ══════════ */
const activeBadge = (v, on = "Active", off = "Hidden") =>
  v === true
    ? { label: on, tone: "green" }
    : v === false
      ? { label: off, tone: "slate" }
      : null;

const Lead = ({ Icon, color }) => (
  <span className="dx-lead" style={{ "--c": color }}>
    <Icon size={18} />
  </span>
);
const Avatar = ({ name, color }) => (
  <span className="dx-av" style={{ "--c": color }}>
    {initials(name)}
  </span>
);

const ROW = {
  events: (e, i) => ({
    lead: <Lead Icon={Ic.calendar} color={pc(i)} />,
    title: str(e.title || e.name) || "Event",
    meta: [
      str(e.location || e.venue || e.city),
      fmtDate(e.date || e.eventDate || e.startDate || e.createdAt),
    ]
      .filter(Boolean)
      .join(" · "),
    badge:
      activeBadge(e.isActive, "Upcoming", "Past") ||
      (e.status ? { label: str(e.status), tone: "indigo" } : null),
  }),
  news: (n, i) => {
    const live = n.published ?? n.isPublished ?? n.isActive;
    return {
      lead: <Lead Icon={Ic.news} color={pc(i + 1)} />,
      title: str(n.title || n.headline) || "News",
      meta: [
        str(n.category || n.type),
        fmtDate(n.publishedAt || n.date || n.createdAt),
      ]
        .filter(Boolean)
        .join(" · "),
      badge:
        activeBadge(live, "Published", "Draft") ||
        (n.status ? { label: str(n.status), tone: "indigo" } : null),
    };
  },
  jobs: (j, i) => ({
    lead: <Lead Icon={Ic.briefcase} color={pc(i + 2)} />,
    title: str(j.title || j.position) || "Job",
    meta: [
      str(j.department || j.dept),
      str(j.type || j.employmentType),
      str(j.location),
    ]
      .filter(Boolean)
      .join(" · "),
    badge:
      activeBadge(j.isActive, "Open", "Closed") ||
      (j.status ? { label: str(j.status), tone: "indigo" } : null),
  }),
  team: (m, i) => {
    const name = str(m.name || m.fullName) || "Member";
    return {
      lead: <Avatar name={name} color={pc(i)} />,
      title: name,
      meta: str(m.department || m.dept || m.designation || m.role),
      badge: activeBadge(m.isActive),
    };
  },
  solutions: (s, i) => ({
    lead: <Lead Icon={Ic.bulb} color={pc(i + 4)} />,
    title: str(s.title || s.name) || "Solution",
    meta: str(s.category || s.type),
    badge: activeBadge(s.isActive),
  }),
  expertise: (e, i) => ({
    lead: e.icon ? (
      <span className="dx-lead dx-emoji" style={{ "--c": pc(i + 1) }}>
        {str(e.icon)}
      </span>
    ) : (
      <Lead Icon={Ic.award} color={pc(i + 1)} />
    ),
    title: str(e.title || e.name) || "Expertise",
    meta: str(e.desc),
    clamp: true,
    badge: activeBadge(e.isActive),
  }),
  locations: (l, i) => ({
    lead: <Lead Icon={Ic.pin} color={pc(i + 3)} />,
    title: str(l.name || l.title || l.city || l.locationName) || "Location",
    meta: [l.city, l.state, l.country].map(str).filter(Boolean).join(", "),
    badge: activeBadge(l.isActive),
  }),
  contacts: (c, i) => {
    const name =
      str(c.name || c.fullName) ||
      `${str(c.firstName)} ${str(c.lastName)}`.trim() ||
      "Contact";
    return {
      lead: <Avatar name={name} color={pc(i + 5)} />,
      title: name,
      meta: str(c.email || c.phone || c.organization),
      badge: c.status
        ? { label: str(c.status), tone: "indigo" }
        : c.isRead === false
          ? { label: "New", tone: "indigo" }
          : null,
    };
  },
};

/* ══════════ SMALL COMPONENTS ══════════ */
const Badge = ({ label, tone = "slate" }) => (
  <span className={`dx-badge b-${tone}`}>{label}</span>
);

function Row({ lead, title, meta, clamp, badge, onClick }) {
  return (
    <button type="button" className="dx-row" onClick={onClick}>
      {lead}
      <span className="dx-row-main">
        <span className="dx-row-title">{title}</span>
        {meta && (
          <span className={`dx-row-meta ${clamp ? "clamp" : ""}`}>{meta}</span>
        )}
      </span>
      {badge && <Badge {...badge} />}
    </button>
  );
}

// Compact stat: icon + label + number (muted when zero)
function StatCard({ spec, value, idx, go, onClick }) {
  const n = useCountUp(value ?? 0, go);
  const Icon = spec.Icon;
  return (
    <button
      type="button"
      className={`dx-stat ${value === 0 ? "is-zero" : ""}`}
      style={{ "--c": spec.tone, animationDelay: `${idx * 40}ms` }}
      onClick={onClick}
    >
      <span className="dx-tile">
        <Icon size={19} />
      </span>
      <span className="dx-stat-text">
        <span className="dx-stat-label">{spec.title}</span>
        <span className="dx-stat-val">
          {value == null ? (
            <span className="dx-shimmer dx-num-skel" />
          ) : (
            n.toLocaleString()
          )}
        </span>
      </span>
      <span className="dx-stat-arrow">
        <Ic.arrow size={15} />
      </span>
    </button>
  );
}

function Panel({ spec, items, error, navigate, delay }) {
  const Icon = spec.Icon;
  const loading = items === null;
  const limit = 5;
  const shown = (items || []).slice(0, limit);
  const go = () => navigate(spec.route);

  return (
    <section
      className="dx-panel"
      style={{ "--c": spec.tone, animationDelay: `${delay}ms` }}
    >
      <header className="dx-panel-head">
        <span className="dx-tile">
          <Icon size={19} />
        </span>
        <div className="dx-panel-title">
          <h3>{spec.title}</h3>
          <p>{spec.sub}</p>
        </div>
        {!loading && !error && <span className="dx-count">{items.length}</span>}
        <button
          type="button"
          className="dx-viewall"
          onClick={go}
          aria-label={`View all ${spec.title}`}
        >
          <span>View all</span>
          <Ic.arrow size={14} />
        </button>
      </header>

      <div className="dx-panel-body">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="dx-skel-row">
              <span
                className="dx-shimmer"
                style={{ width: 38, height: 38, borderRadius: 12 }}
              />
              <span
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <span
                  className="dx-shimmer"
                  style={{ height: 12, width: "62%" }}
                />
                <span
                  className="dx-shimmer"
                  style={{ height: 10, width: "40%" }}
                />
              </span>
            </div>
          ))
        ) : error ? (
          <div className="dx-empty">
            <span className="dx-empty-icon warn">
              <Ic.alert size={20} />
            </span>
            <strong>Couldn't load {spec.title.toLowerCase()}</strong>
            <small>Check your connection and try Refresh.</small>
          </div>
        ) : shown.length === 0 ? (
          <div className="dx-empty">
            <span className="dx-empty-icon">
              <Ic.inbox size={20} />
            </span>
            <strong>{spec.empty}</strong>
            <small>Add some from the {spec.title.toLowerCase()} page.</small>
          </div>
        ) : (
          shown.map((it, i) => (
            <Row key={it._id || i} {...ROW[spec.key](it, i)} onClick={go} />
          ))
        )}
      </div>

      {!loading && !error && items.length > limit && (
        <button type="button" className="dx-more" onClick={go}>
          View {items.length - limit} more
          <Ic.arrow size={14} />
        </button>
      )}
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
  const alive = useRef(true);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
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
          if (!alive.current) return;
          setData((d) => ({ ...d, [p.key]: d[p.key] ?? [] }));
          setErrors((e) => ({ ...e, [p.key]: true }));
        }
      }),
    );
    if (alive.current) {
      setRefreshing(false);
      setUpdated(new Date());
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    loadAll();
    const t = setTimeout(() => setGo(true), 200);
    return () => {
      alive.current = false;
      clearTimeout(t);
    };
  }, [loadAll]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = admin?.name?.split(" ")[0] || "there";
  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const allLoaded = PANELS.every((p) => data[p.key] !== null);
  const total = PANELS.reduce((sum, p) => sum + (data[p.key]?.length || 0), 0);
  const timeStr = updated?.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="dx-page" data-theme={dark ? "dark" : "light"}>
      <style>{CSS(dark)}</style>

      {/* Header (sticky) */}
      <header className="dx-header">
        <div className="dx-header-in">
          <div>
            <p className="dx-eyebrow">{todayStr}</p>
            <h1 className="dx-title">Dashboard</h1>
            <p className="dx-subtitle">Your Accelia website at a glance.</p>
          </div>
          <div className="dx-header-btns">
            <button
              type="button"
              className="dx-btn dx-btn-ghost"
              onClick={loadAll}
              disabled={refreshing}
              aria-label="Refresh data"
            >
              <Ic.refresh size={16} className={refreshing ? "dx-spin" : ""} />
              <span className="dx-btn-label">
                {refreshing ? "Refreshing" : "Refresh"}
              </span>
            </button>
            <button
              type="button"
              className="dx-btn dx-btn-ghost"
              onClick={toggle}
              aria-label="Toggle theme"
            >
              {dark ? <Ic.sun size={16} /> : <Ic.moon size={16} />}
              <span className="dx-btn-label">{dark ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="dx-inner">
        {/* Welcome */}
        <section className="dx-hero">
          <div className="dx-hero-text">
            <span className="dx-kicker">
              <span className="dx-dot" />
              {updated ? `Updated ${timeStr}` : "Syncing data…"}
            </span>
            <h2>
              {greeting}, {firstName} 👋
            </h2>
            <p>Here is what is happening across your website today.</p>
          </div>
          <div className="dx-hero-side">
            {allLoaded && (
              <div className="dx-total">
                <strong>{total.toLocaleString()}</strong>
                <span>total records</span>
              </div>
            )}
            <div className="dx-quick">
              <button
                type="button"
                className="primary"
                onClick={() => navigate("/news")}
              >
                <Ic.plus size={15} /> Post news
              </button>
              <button type="button" onClick={() => navigate("/events")}>
                <Ic.plus size={15} /> Post event
              </button>
              <button type="button" onClick={() => navigate("/jobs")}>
                <Ic.plus size={15} /> Add job
              </button>
            </div>
          </div>
        </section>

        {/* Overview */}
        <div className="dx-section-head">
          <h2>Overview</h2>
          <p>Tap a card to manage it</p>
        </div>
        <div className="dx-stats">
          {PANELS.map((p, i) => (
            <StatCard
              key={p.key}
              spec={p}
              value={data[p.key]?.length ?? null}
              idx={i}
              go={go}
              onClick={() => navigate(p.route)}
            />
          ))}
        </div>

        {/* Grouped panels */}
        {GROUPS.map((g) => (
          <div key={g.id} className="dx-group">
            <div className="dx-section-head">
              <h2>{g.title}</h2>
              <p>{g.sub}</p>
            </div>
            <div className="dx-grid">
              {PANELS.filter((p) => p.group === g.id).map((p, i) => (
                <Panel
                  key={p.key}
                  spec={p}
                  items={data[p.key]}
                  error={errors[p.key]}
                  navigate={navigate}
                  delay={i * 70}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════ STYLES ══════════ */
const CSS = (dark) => `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

html, body, #root { min-height: 100%; }

.dx-page, .dx-page * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
.dx-page h1, .dx-page h2, .dx-page h3, .dx-page p { margin: 0; }
.dx-page button { font: inherit; }

.dx-page {
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --line: #E3E6EE; --line-2: #EEF0F5;
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --brand: #4F46E5; --brand-dark: #4338CA;
  --solid: #0F172A; --on-solid: #FFFFFF;
  --shadow: 0 1px 2px rgba(15,23,42,.04), 0 8px 24px -16px rgba(15,23,42,.12);
  --shadow-h: 0 16px 32px -20px rgba(15,23,42,.3);
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; width: 100%; background: var(--bg); color: var(--ink);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; position: relative;
  word-spacing: 0.04em;
}
/* Dark: darker page, lighter cards with a 1px border; purple only on primary actions */
.dx-page[data-theme="dark"] {
  --bg: #050505; --card: #151515; --soft: #202020; --line: #2C2C2C; --line-2: #242424;
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373;
  --brand: #6366F1; --brand-dark: #5558E6;
  --solid: #F2F2F2; --on-solid: #0A0A0A;
  --shadow: none;
  --shadow-h: 0 16px 32px -20px rgba(0,0,0,.8);
}
.dx-inner { max-width: 1400px; margin: 0 auto; }

/* Header (sticky) */
.dx-header {
  position: sticky; top: 0; z-index: 30;
  margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 24px;
  padding: 18px var(--pad-x) 14px;
  background: color-mix(in srgb, var(--bg) 90%, transparent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.dx-header-in { max-width: 1400px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.dx-eyebrow { font-size: 12.5px; font-weight: 600; color: var(--ink-3); margin-bottom: 4px; }
.dx-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; }
.dx-subtitle { margin-top: 4px; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.dx-header-btns { display: flex; gap: 10px; flex-shrink: 0; }
.dx-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; padding: 0 16px; border-radius: 13px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: background .18s, color .18s, border-color .18s; }
.dx-btn:hover:not(:disabled) { background: var(--soft); color: var(--ink); border-color: var(--ink-3); }
.dx-btn:disabled { opacity: .7; cursor: not-allowed; }
.dx-btn:focus-visible, .dx-stat:focus-visible, .dx-row:focus-visible, .dx-viewall:focus-visible, .dx-quick button:focus-visible, .dx-more:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.dx-spin { animation: dxSpin .8s linear infinite; }

/* Welcome (neutral card) */
.dx-hero { display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 22px 24px; box-shadow: var(--shadow); margin-bottom: 28px; animation: dxRise .5s cubic-bezier(.2,.7,.2,1) both; }
.dx-kicker { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; color: var(--ink-2); background: var(--soft); border-radius: 999px; padding: 5px 12px; margin-bottom: 12px; }
.dx-dot { width: 7px; height: 7px; border-radius: 50%; background: #22C55E; animation: dxPulse 2s ease-in-out infinite; }
.dx-hero h2 { font-size: clamp(20px, 2.6vw, 26px); font-weight: 700; letter-spacing: -0.01em; line-height: 1.25; margin-bottom: 6px; }
.dx-hero p { font-size: 14px; color: var(--ink-2); font-weight: 500; line-height: 1.6; max-width: 460px; }
.dx-hero-side { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
.dx-total { text-align: right; }
.dx-total strong { display: block; font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }
.dx-total span { font-size: 11.5px; font-weight: 600; color: var(--ink-3); }
.dx-quick { display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.dx-quick button { display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 16px; border-radius: 12px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; cursor: pointer; transition: background .18s, color .18s, border-color .18s, transform .18s; }
.dx-quick button:hover { background: var(--soft); color: var(--ink); border-color: var(--ink-3); }
.dx-quick button.primary { background: var(--brand); border-color: transparent; color: #fff; box-shadow: 0 6px 16px -6px rgba(79,70,229,.55); }
.dx-quick button.primary:hover { background: var(--brand-dark); transform: translateY(-1px); }

/* Section heading */
.dx-section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
.dx-section-head h2 { font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
.dx-section-head p { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.dx-group { margin-top: 32px; }

/* Stat cards (compact) */
.dx-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.dx-stat { text-align: left; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s, transform .2s; animation: dxRise .45s cubic-bezier(.2,.7,.2,1) both; }
.dx-stat:hover { border-color: var(--ink-3); box-shadow: var(--shadow-h); }
.dx-stat:active { transform: scale(.985); }
.dx-tile, .dx-lead, .dx-av { background: var(--soft); color: var(--c); }
.dx-page[data-theme="dark"] .dx-tile, .dx-page[data-theme="dark"] .dx-lead, .dx-page[data-theme="dark"] .dx-av { color: color-mix(in srgb, var(--c) 60%, #fff); }
.dx-tile { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; flex-shrink: 0; }
.dx-stat-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.dx-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.dx-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); min-height: 22px; display: flex; align-items: center; }
.dx-num-skel { width: 40px; height: 20px; }
.dx-stat-arrow { color: var(--ink-3); opacity: 0; transform: translateX(-4px); transition: opacity .2s, transform .2s, color .2s; }
.dx-stat:hover .dx-stat-arrow { opacity: 1; transform: none; color: var(--ink); }
@media (hover: none) { .dx-stat-arrow { opacity: 1; transform: none; } }
.dx-stat.is-zero .dx-tile { color: var(--ink-3); }
.dx-stat.is-zero .dx-stat-val { color: var(--ink-3); }

/* Panels */
.dx-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; align-items: stretch; }
.dx-panel { display: flex; flex-direction: column; background: var(--card); border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow); overflow: hidden; transition: border-color .25s ease, box-shadow .25s ease; animation: dxRise .5s cubic-bezier(.2,.7,.2,1) both; }
.dx-panel:hover { border-color: var(--ink-3); }
.dx-panel-head { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-bottom: 1px solid var(--line-2); }
.dx-panel-title { flex: 1; min-width: 0; }
.dx-panel-title h3 { font-size: 15.5px; font-weight: 700; letter-spacing: -0.005em; }
.dx-panel-title p { margin-top: 2px; font-size: 12.5px; color: var(--ink-3); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-count { font-size: 11.5px; font-weight: 700; background: var(--soft); color: var(--ink-2); border-radius: 999px; padding: 3px 10px; }
.dx-viewall { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border: 1px solid var(--line); border-radius: 10px; background: transparent; color: var(--ink-2); font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background .18s, color .18s, border-color .18s; }
.dx-viewall:hover { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.dx-panel-body { flex: 1; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px; }

/* Rows */
.dx-row { width: 100%; display: flex; align-items: center; gap: 12px; padding: 11px 10px; border: 0; border-radius: 14px; background: transparent; text-align: left; cursor: pointer; color: inherit; transition: background .15s ease, transform .15s ease; }
.dx-row:hover { background: var(--soft); transform: translateX(2px); }
.dx-lead, .dx-av { width: 38px; height: 38px; display: grid; place-items: center; flex-shrink: 0; }
.dx-lead { border-radius: 12px; }
.dx-emoji { font-size: 19px; }
.dx-av { border-radius: 50%; font-size: 12px; font-weight: 700; box-shadow: 0 0 0 1px var(--line); }
.dx-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dx-row-title { font-size: 14px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-row-meta { font-size: 12.5px; font-weight: 500; color: var(--ink-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dx-row-meta.clamp { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; line-height: 1.45; word-break: break-word; }

/* Badges */
.dx-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px; white-space: nowrap; flex-shrink: 0; background: var(--pb); color: var(--pt); }
.dx-badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.b-green { --pb: #DCFCE7; --pt: #15803D; }
.b-amber { --pb: #FEF3C7; --pt: #B45309; }
.b-slate { --pb: #F1F5F9; --pt: #475569; }
.b-indigo { --pb: #EEF0FF; --pt: #4338CA; }
.b-red { --pb: #FEE2E2; --pt: #B91C1C; }
.dx-page[data-theme="dark"] .b-green { --pb: rgba(34,197,94,.14); --pt: #4ADE80; }
.dx-page[data-theme="dark"] .b-amber { --pb: rgba(245,158,11,.14); --pt: #FBBF24; }
.dx-page[data-theme="dark"] .b-slate { --pb: rgba(148,163,184,.14); --pt: #A3AED0; }
.dx-page[data-theme="dark"] .b-indigo { --pb: rgba(99,102,241,.2); --pt: #A5B4FC; }
.dx-page[data-theme="dark"] .b-red { --pb: rgba(239,68,68,.16); --pt: #F87171; }

/* Footer link, empty, skeleton */
.dx-more { display: flex; align-items: center; justify-content: center; gap: 6px; border: 0; border-top: 1px solid var(--line-2); background: transparent; padding: 14px; font-size: 13px; font-weight: 600; color: var(--ink-2); cursor: pointer; transition: background .15s, color .15s; }
.dx-more:hover { background: var(--soft); color: var(--ink); }
.dx-empty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; padding: 34px 16px; }
.dx-empty-icon { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: var(--soft); color: var(--ink-2); margin-bottom: 8px; }
.dx-empty-icon.warn { background: #FEF3C7; color: #B45309; }
.dx-page[data-theme="dark"] .dx-empty-icon.warn { background: rgba(245,158,11,.14); color: #FBBF24; }
.dx-empty strong { font-size: 14px; font-weight: 700; }
.dx-empty small { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.dx-skel-row { display: flex; align-items: center; gap: 12px; padding: 11px 10px; }
.dx-shimmer { display: block; background: linear-gradient(90deg, var(--soft) 25%, var(--line) 50%, var(--soft) 75%); background-size: 200% 100%; animation: dxShimmer 1.4s infinite; border-radius: 8px; }

/* Animations */
@keyframes dxRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes dxShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes dxSpin { to { transform: rotate(360deg); } }
@keyframes dxPulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }

/* Responsive */
@media (max-width: 1100px) {
  .dx-page { --pad-x: 24px; --pad-t: 28px; }
}
@media (max-width: 960px) {
  .dx-grid { grid-template-columns: 1fr; }
}
@media (max-width: 900px) {
  .dx-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dx-hero-side { align-items: flex-start; width: 100%; }
  .dx-total { text-align: left; }
  .dx-quick { justify-content: flex-start; }
}
@media (max-width: 767px) {
  .dx-page { padding-bottom: 96px; }
}
@media (max-width: 640px) {
  .dx-page { --pad-x: 14px; --pad-t: 16px; padding-bottom: 96px; }
  .dx-header { padding-top: 12px; padding-bottom: 12px; margin-bottom: 16px; }
  .dx-eyebrow, .dx-subtitle { display: none; }
  .dx-title { font-size: 21px; }
  .dx-btn { height: 42px; padding: 0 13px; }
  .dx-btn-label { display: none; }
  .dx-hero { padding: 18px; border-radius: 18px; margin-bottom: 22px; gap: 16px; }
  .dx-total strong { font-size: 26px; }
  .dx-quick { width: 100%; }
  .dx-quick button { flex: 1; justify-content: center; padding: 0 10px; min-width: 0; }
  .dx-section-head h2 { font-size: 16px; }
  .dx-stats { gap: 10px; }
  .dx-stat { padding: 10px 12px; gap: 10px; border-radius: 14px; }
  .dx-stat-arrow { display: none; }
  .dx-tile { width: 34px; height: 34px; border-radius: 10px; }
  .dx-stat-val { font-size: 20px; }
  .dx-group { margin-top: 26px; }
  .dx-grid { gap: 14px; }
  .dx-panel { border-radius: 18px; }
  .dx-panel-head { padding: 14px; gap: 10px; }
  .dx-viewall { width: 34px; padding: 0; justify-content: center; }
  .dx-viewall span { display: none; }
  .dx-panel-body { padding: 6px 6px; }
  .dx-row { padding: 10px 8px; gap: 10px; }
}
@media (max-width: 380px) {
  .dx-stat-val { font-size: 18px; }
  .dx-badge { font-size: 10.5px; padding: 3px 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .dx-page *, .dx-page *::before, .dx-page *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
