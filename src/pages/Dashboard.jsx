/**
 * Dashboard.jsx — Accelia Clinical Solutions
 * Modern, fully responsive, industry-standard design.
 */

import { useState, useEffect, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hook/useAuth";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const getToken = () => localStorage.getItem("token");
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

function extractArray(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.contacts)) return data.contacts;
  if (Array.isArray(data?.locations)) return data.locations;
  if (Array.isArray(data?.news)) return data.news;
  if (Array.isArray(data?.events)) return data.events;
  if (Array.isArray(data?.team)) return data.team;
  if (Array.isArray(data?.solutions)) return data.solutions;
  if (Array.isArray(data?.expertise)) return data.expertise;
  return [];
}

/* ══════════ THEME ══════════════════════════════════════════════════ */
export const ThemeContext = createContext({ dark: false, toggle: () => {} });
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("accelia-theme") === "dark";
    } catch {
      return false;
    }
  });
  const toggle = () =>
    setDark((d) => {
      const next = !d;
      try {
        localStorage.setItem("accelia-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  return (
    <ThemeContext.Provider value={{ dark, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

/* ══════════ TOKENS ═════════════════════════════════════════════════ */
const T = {
  light: {
    bg: "#F4F6FB",
    card: "#FFFFFF",
    topbar: "#FFFFFF",
    border: "#E8ECF4",
    text: "#0D1526",
    sub: "#5C6882",
    muted: "#9BA6BE",
    accent: "#1E3A8A",
    accentMid: "#2563EB",
    accentSoft: "#EFF4FF",
    shadow: "0 1px 3px rgba(14,20,40,.05), 0 6px 16px rgba(14,20,40,.07)",
    shadowHover: "0 12px 32px rgba(14,20,40,.13)",
    rowBorder: "#F0F3F9",
    inputBg: "#F8F9FD",
    sidebarBg: "#0D1E3D",
    sidebarText: "rgba(255,255,255,0.6)",
    sidebarActive: "#FFFFFF",
    sidebarAccent: "#3B82F6",
  },
  dark: {
    bg: "#080D18",
    card: "#0F1729",
    topbar: "#0F1729",
    border: "rgba(255,255,255,.07)",
    text: "#E2E8F6",
    sub: "#7A8BAA",
    muted: "#4A5568",
    accent: "#60A5FA",
    accentMid: "#3B82F6",
    accentSoft: "rgba(59,130,246,.1)",
    shadow: "0 2px 8px rgba(0,0,0,.4), 0 8px 24px rgba(0,0,0,.3)",
    shadowHover: "0 16px 40px rgba(0,0,0,.5)",
    rowBorder: "rgba(255,255,255,.05)",
    inputBg: "rgba(255,255,255,.04)",
    sidebarBg: "#080D18",
    sidebarText: "rgba(255,255,255,0.5)",
    sidebarActive: "#FFFFFF",
    sidebarAccent: "#3B82F6",
  },
};
function useTokens() {
  const { dark } = useTheme();
  return dark ? T.dark : T.light;
}

/* ══════════ STAT CARD CONFIGS ══════════════════════════════════════ */
const STATS = [
  {
    key: "events",
    label: "Events",
    gradient: "linear-gradient(135deg,#1E3A8A 0%,#2563EB 100%)",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    trend: "+12%",
  },
  {
    key: "news",
    label: "News",
    gradient: "linear-gradient(135deg,#0F4C81 0%,#0EA5E9 100%)",
    icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
    trend: "+5%",
  },
  {
    key: "jobs",
    label: "Open Jobs",
    gradient: "linear-gradient(135deg,#065F46 0%,#10B981 100%)",
    icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 6H8",
    trend: "Active",
  },
  {
    key: "solutions",
    label: "Solutions",
    gradient: "linear-gradient(135deg,#4C1D95 0%,#8B5CF6 100%)",
    icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0",
    trend: "Live",
  },
  {
    key: "contacts",
    label: "Contacts",
    gradient: "linear-gradient(135deg,#7C2D12 0%,#EF4444 100%)",
    icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M12 3a4 4 0 110 8 4 4 0 010-8z",
    trend: "+8%",
  },
  {
    key: "locations",
    label: "Locations",
    gradient: "linear-gradient(135deg,#831843 0%,#EC4899 100%)",
    icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    trend: "Global",
  },
  {
    key: "expertise",
    label: "Expertise",
    gradient: "linear-gradient(135deg,#134E4A 0%,#14B8A6 100%)",
    icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
    trend: "Areas",
  },
  {
    key: "team",
    label: "Team",
    gradient: "linear-gradient(135deg,#1E3A5F 0%,#3B82F6 100%)",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    trend: "Members",
  },
];

/* ══════════ SIDEBAR NAV ITEMS ══════════════════════════════════════ */
const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    label: "Events",
    path: "/events",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    label: "News",
    path: "/news",
    icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
  },
  {
    label: "Jobs",
    path: "/jobs",
    icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
  },
  {
    label: "Solutions",
    path: "/solutions",
    icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3",
  },
  {
    label: "Contacts",
    path: "/contacts",
    icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M12 3a4 4 0 110 8 4 4 0 010-8z",
  },
  {
    label: "Locations",
    path: "/locations",
    icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z",
  },
  {
    label: "Expertise",
    path: "/expertise",
    icon: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2",
  },
  {
    label: "Team",
    path: "/team",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  },
];

/* ══════════ GLOBAL CSS ═════════════════════════════════════════════ */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}

::-webkit-scrollbar{width:4px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:rgba(99,130,200,.2);border-radius:4px;}
::-webkit-scrollbar-thumb:hover{background:rgba(99,130,200,.35);}

@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes countUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes slideIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}
@keyframes scaleIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}

/* ── Shell ── */
.dash-shell{
  display:block;
  width:100%;
  font-family:'DM Sans',sans-serif;
  transition:background .3s;
}

/* ── Main ── */
.dash-main{
  width:100%;
  display:flex;flex-direction:column;
  transition:background .3s;
}

/* ── Topbar ── */
.dash-topbar{
  height:64px;flex-shrink:0;
  display:flex;align-items:center;
  justify-content:space-between;
  padding:0 24px;gap:12px;
  border-bottom:1.5px solid;
  transition:background .25s,border-color .25s;
}

/* ── Scroll body ── */
.dash-body{
  width:100%;
  overflow-x:hidden;
  padding:24px;
}

/* ── Stat grid ── */
.stat-grid{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:14px;margin-bottom:20px;
}

/* ── Main panels ── */
.main-panels{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:16px;margin-bottom:16px;
}

/* ── Bottom row ── */
.bottom-row{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:16px;
}

/* ── Stat card ── */
.stat-card{
  border-radius:16px;
  padding:20px 18px 16px;
  position:relative;overflow:hidden;
  cursor:default;
  transition:transform .22s cubic-bezier(.34,1.56,.64,1),box-shadow .22s;
}
.stat-card:hover{transform:translateY(-4px) scale(1.02);}
.stat-card__noise{
  position:absolute;inset:0;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
  pointer-events:none;
}
.stat-card__glow{
  position:absolute;top:-20px;right:-20px;
  width:90px;height:90px;border-radius:50%;
  background:rgba(255,255,255,.1);
  pointer-events:none;
}
.stat-card__icon{
  width:40px;height:40px;border-radius:12px;
  background:rgba(255,255,255,.15);
  display:flex;align-items:center;justify-content:center;
  margin-bottom:14px;backdrop-filter:blur(4px);
  border:1px solid rgba(255,255,255,.2);
}
.stat-card__num{
  font-family:'Plus Jakarta Sans',sans-serif;
  font-size:32px;font-weight:800;
  color:#fff;line-height:1;
  letter-spacing:-1px;
  animation:countUp .5s ease both;
}
.stat-card__label{
  font-size:11px;color:rgba(255,255,255,.65);
  margin-top:4px;font-weight:600;
  letter-spacing:.06em;text-transform:uppercase;
}
.stat-card__trend{
  position:absolute;top:16px;right:14px;
  font-size:10px;font-weight:700;
  color:rgba(255,255,255,.7);
  background:rgba(255,255,255,.15);
  padding:3px 8px;border-radius:999px;
  border:1px solid rgba(255,255,255,.2);
}

/* ── Section card ── */
.section-card{
  border-radius:16px;border:1.5px solid;
  transition:box-shadow .2s,background .25s;
  overflow:hidden;
}
.section-card:hover{box-shadow:var(--card-shadow-hover,none);}
.section-card__header{
  display:flex;align-items:center;
  justify-content:space-between;
  padding:16px 18px 12px;gap:8px;
  border-bottom:1px solid;
}
.section-card__title{
  font-family:'Plus Jakarta Sans',sans-serif;
  font-size:13.5px;font-weight:700;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1;
}
.section-card__body{padding:4px 18px 10px;}

.view-all-btn{
  font-size:10.5px;font-weight:700;
  letter-spacing:.06em;cursor:pointer;
  background:none;border:none;
  font-family:'DM Sans',sans-serif;
  transition:opacity .15s;
  white-space:nowrap;flex-shrink:0;
  padding:5px 10px;border-radius:8px;
}
.view-all-btn:hover{opacity:.7;}

/* ── Row item ── */
.row-item{
  display:flex;align-items:center;gap:10px;
  padding:10px 0;border-bottom:1px solid;
  transition:background .15s;
}
.row-item:last-child{border-bottom:none;}

/* ── Badge ── */
.badge{
  display:inline-flex;align-items:center;
  font-size:9.5px;font-weight:700;
  padding:3px 8px;border-radius:999px;
  font-family:'DM Sans',sans-serif;
  letter-spacing:.04em;white-space:nowrap;flex-shrink:0;
}

/* ── Avatar ── */
.avatar{
  border-radius:50%;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-family:'Plus Jakarta Sans',sans-serif;
  font-weight:700;
}

/* ── Toggle ── */
.theme-toggle{
  display:flex;align-items:center;gap:6px;
  padding:6px 12px;border-radius:10px;
  border:1.5px solid;cursor:pointer;
  transition:all .2s;user-select:none;
  font-family:'DM Sans',sans-serif;
  font-size:12px;font-weight:600;flex-shrink:0;
}
.tt-track{
  width:30px;height:16px;border-radius:9px;
  position:relative;transition:background .25s;flex-shrink:0;
}
.tt-knob{
  position:absolute;top:2px;left:2px;
  width:12px;height:12px;border-radius:50%;
  background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);
  transition:transform .25s cubic-bezier(.34,1.56,.64,1);
}
.tt-on .tt-knob{transform:translateX(14px);}

/* ── Welcome banner ── */
.welcome-banner{
  margin-bottom:20px;padding:16px 20px;
  border-radius:16px;
  display:flex;align-items:center;
  justify-content:space-between;
  flex-wrap:wrap;gap:10px;
  animation:fadeUp .4s ease both;
  border:1.5px solid;
}

/* ── Spinner ── */
.spinner{
  width:20px;height:20px;
  border:2px solid rgba(99,130,200,.15);
  border-top-color:#3B82F6;
  border-radius:50%;
  animation:spin .7s linear infinite;
  margin:16px auto;
}

/* ── Truncate ── */
.truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.expertise-desc{
  font-size:11px;overflow:hidden;
  display:-webkit-box;-webkit-line-clamp:2;
  -webkit-box-orient:vertical;line-height:1.4;word-break:break-word;
}

/* ════ RESPONSIVE ════════════════════════════════════════ */

@media(max-width:1100px){
  .bottom-row{grid-template-columns:1fr 1fr;}
}

@media(max-width:900px){
  .stat-grid{grid-template-columns:repeat(4,1fr);}
  .main-panels{grid-template-columns:1fr;}
  .bottom-row{grid-template-columns:1fr 1fr;}
  .dash-body{padding:16px;}
  .dash-topbar{padding:0 16px;}
}

@media(max-width:640px){
  .stat-grid{
    grid-template-columns:repeat(2,1fr);
    gap:10px;margin-bottom:14px;
  }
  .main-panels{gap:12px;margin-bottom:12px;}
  .bottom-row{grid-template-columns:1fr;gap:12px;}
  .dash-body{padding:12px;}
  .dash-topbar{height:56px;padding:0 14px;}
  .stat-card{padding:16px 14px 12px;}
  .stat-card__num{font-size:26px;}
  .welcome-banner{padding:13px 15px;}
}

@media(max-width:380px){
  .stat-grid{gap:8px;}
  .stat-card__num{font-size:22px;}
  .dash-body{padding:10px;}
}
`;

/* ══════════ HELPERS ════════════════════════════════════════════════ */
function SvgIcon({ d, size = 16, stroke = "currentColor" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.8"
      style={{ width: size, height: size, flexShrink: 0 }}
    >
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Spinner() {
  return <div className="spinner" />;
}

function Avatar({ name = "?", color = "#2563EB", size = 32 }) {
  const letters =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?";
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        background: color + "1A",
        border: `1.5px solid ${color}35`,
        fontSize: size * 0.33,
        color,
      }}
    >
      {letters}
    </div>
  );
}

function Empty({ msg = "No data found." }) {
  const tok = useTokens();
  return (
    <p
      style={{
        fontSize: 12.5,
        color: tok.muted,
        textAlign: "center",
        padding: "20px 0",
        fontStyle: "italic",
      }}
    >
      {msg}
    </p>
  );
}

function useCountUp(target, go) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!go || target === null) return;
    let raf;
    const t0 = performance.now(),
      dur = 1400;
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

const STATUS_MAP = {
  Active: { bg: "rgba(16,185,129,.12)", color: "#10B981" },
  Completed: { bg: "rgba(59,130,246,.12)", color: "#3B82F6" },
  Pending: { bg: "rgba(245,158,11,.12)", color: "#F59E0B" },
  Recruiting: { bg: "rgba(239,68,68,.12)", color: "#EF4444" },
  Published: { bg: "rgba(16,185,129,.12)", color: "#10B981" },
  Draft: { bg: "rgba(245,158,11,.12)", color: "#F59E0B" },
  Hidden: { bg: "rgba(148,163,184,.12)", color: "#94A3B8" },
  Open: { bg: "rgba(16,185,129,.12)", color: "#10B981" },
  Closed: { bg: "rgba(239,68,68,.12)", color: "#EF4444" },
};

function StatusBadge({ status }) {
  if (!status) return null;
  const s = STATUS_MAP[status] || {
    bg: "rgba(148,163,184,.12)",
    color: "#94A3B8",
  };
  return (
    <span className="badge" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

/* ══════════ STAT CARD ══════════════════════════════════════════════ */
function StatCard({ stat, value, idx, go }) {
  const num = useCountUp(value ?? 0, go);
  return (
    <div
      className="stat-card"
      style={{
        background: stat.gradient,
        boxShadow: "0 8px 24px rgba(0,0,0,.18)",
        animation: `scaleIn .4s ease ${idx * 50}ms both`,
      }}
    >
      <div className="stat-card__noise" />
      <div className="stat-card__glow" />
      <div className="stat-card__trend">{stat.trend}</div>
      <div className="stat-card__icon">
        <SvgIcon d={stat.icon} size={18} stroke="rgba(255,255,255,.9)" />
      </div>
      <div className="stat-card__num">
        {value === null ? "—" : num.toLocaleString()}
      </div>
      <div className="stat-card__label">{stat.label}</div>
    </div>
  );
}

/* ══════════ SECTION CARD ═══════════════════════════════════════════ */
function SectionCard({
  title,
  iconD,
  onViewAll,
  delay = 0,
  loading,
  children,
}) {
  const tok = useTokens();
  return (
    <div
      className="section-card"
      style={{
        background: tok.card,
        borderColor: tok.border,
        boxShadow: tok.shadow,
        animation: `fadeUp .45s ease ${delay}ms both`,
        "--card-shadow-hover": tok.shadowHover,
      }}
    >
      <div className="section-card__header" style={{ borderColor: tok.border }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            minWidth: 0,
            flex: 1,
          }}
        >
          {iconD && (
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: tok.accentSoft,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <SvgIcon d={iconD} size={14} stroke={tok.accentMid} />
            </div>
          )}
          <span className="section-card__title" style={{ color: tok.text }}>
            {title}
          </span>
        </div>
        {onViewAll && (
          <button
            className="view-all-btn"
            onClick={onViewAll}
            style={{ color: tok.accentMid, background: tok.accentSoft }}
          >
            View All →
          </button>
        )}
      </div>
      <div className="section-card__body">
        {loading ? <Spinner /> : children}
      </div>
    </div>
  );
}

/* ══════════ ICON BOX ═══════════════════════════════════════════════ */
const PALETTE = [
  "#2563EB",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#0EA5E9",
  "#14B8A6",
];
const pc = (i) => PALETTE[i % PALETTE.length];

function IconBox({ color, iconD, size = 30 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 9,
        flexShrink: 0,
        background: color + "15",
        border: `1.5px solid ${color}28`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color,
      }}
    >
      <SvgIcon d={iconD} size={13} stroke={color} />
    </div>
  );
}

/* ══════════ THEME TOGGLE ═══════════════════════════════════════════ */
function ThemeToggle() {
  const { dark, toggle } = useTheme();
  const tok = useTokens();
  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      style={{
        border: `1.5px solid ${tok.border}`,
        background: tok.inputBg,
        color: tok.sub,
      }}
    >
      <span style={{ fontSize: 13 }}>{dark ? "☀️" : "🌙"}</span>
      <span
        className="theme-label-text"
        style={{ fontSize: 12, fontWeight: 600 }}
      >
        {dark ? "Light" : "Dark"}
      </span>
      <div
        className={`tt-track${dark ? " tt-on" : ""}`}
        style={{ background: dark ? tok.accentMid : tok.border }}
      >
        <div className="tt-knob" />
      </div>
    </button>
  );
}

/* ══════════ SIDEBAR ════════════════════════════════════════════════ */
function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const loc = window.location.pathname;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      className={`dash-sidebar${collapsed ? " collapsed" : ""}`}
      style={{ background: T.light.sidebarBg }}
    >
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">A</div>
        <div className="sidebar-logo-text">
          Accelia
          <br />
          <span style={{ fontSize: 10, opacity: 0.6, fontWeight: 500 }}>
            Admin Panel
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div
          className="sidebar-section-label"
          style={{ color: "rgba(255,255,255,.3)" }}
        >
          MAIN
        </div>
        {NAV_ITEMS.slice(0, 1).map((item) => (
          <button
            key={item.path}
            className={`nav-item${loc === item.path ? " active" : ""}`}
            onClick={() => navigate(item.path)}
            style={{
              color: loc === item.path ? "#fff" : "rgba(255,255,255,.55)",
            }}
            title={collapsed ? item.label : undefined}
          >
            <SvgIcon d={item.icon} size={17} stroke="currentColor" />
            <span className="nav-item-label">{item.label}</span>
          </button>
        ))}

        <div
          className="sidebar-section-label"
          style={{ color: "rgba(255,255,255,.3)" }}
        >
          CONTENT
        </div>
        {NAV_ITEMS.slice(1).map((item) => (
          <button
            key={item.path}
            className={`nav-item${loc === item.path ? " active" : ""}`}
            onClick={() => navigate(item.path)}
            style={{
              color: loc === item.path ? "#fff" : "rgba(255,255,255,.55)",
            }}
            title={collapsed ? item.label : undefined}
          >
            <SvgIcon d={item.icon} size={17} stroke="currentColor" />
            <span className="nav-item-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Bottom */}
      <div className="sidebar-bottom">
        {/* Logout */}
        <button
          className="sidebar-collapse-btn"
          onClick={handleLogout}
          style={{ color: "rgba(255,255,255,.4)", fontSize: 12.5 }}
          title={collapsed ? "Logout" : undefined}
        >
          <SvgIcon
            d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
            size={17}
            stroke="currentColor"
          />
          <span
            className="nav-item-label"
            style={{ color: "rgba(255,255,255,.4)" }}
          >
            Logout
          </span>
        </button>
        {/* Collapse toggle */}
        <button
          className="sidebar-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          style={{ color: "rgba(255,255,255,.35)", marginTop: 2, fontSize: 12 }}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <SvgIcon
            d={
              collapsed
                ? "M13 5l7 7-7 7M5 5l7 7-7 7"
                : "M11 19l-7-7 7-7m8 14l-7-7 7-7"
            }
            size={16}
            stroke="currentColor"
          />
          <span
            className="nav-item-label"
            style={{ color: "rgba(255,255,255,.35)" }}
          >
            Collapse
          </span>
        </button>
      </div>
    </div>
  );
}

/* ══════════ DASHBOARD ══════════════════════════════════════════════ */
export default function Dashboard() {
  const { admin, logout } = useAuth();
  const { dark } = useTheme();
  const tok = useTokens();
  const navigate = useNavigate();
  const [go, setGo] = useState(false);

  const [counts, setCounts] = useState({
    events: null,
    news: null,
    jobs: null,
    solutions: null,
    contacts: null,
    locations: null,
    expertise: null,
    team: null,
  });
  const [events, setEvents] = useState(null);
  const [news, setNews] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [solutions, setSolutions] = useState(null);
  const [contacts, setContacts] = useState(null);
  const [locations, setLocations] = useState(null);
  const [expertise, setExpertise] = useState(null);
  const [team, setTeam] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setGo(true), 300);
    return () => clearTimeout(t);
  }, []);

  const loadEndpoint = async (path, setter, key) => {
    try {
      const res = await fetch(`${API_URL}/${path}`, {
        headers: getAuthHeaders(),
      });
      const raw = await res.json();
      const arr = extractArray(raw);
      setter(arr);
      setCounts((c) => ({ ...c, [key]: arr.length }));
    } catch {
      setter([]);
      setCounts((c) => ({ ...c, [key]: 0 }));
    }
  };

  useEffect(() => {
    loadEndpoint("events", setEvents, "events");
    loadEndpoint("news", setNews, "news");
    loadEndpoint("jobs", setJobs, "jobs");
    loadEndpoint("solutions", setSolutions, "solutions");
    loadEndpoint("contacts", setContacts, "contacts");
    loadEndpoint("locations", setLocations, "locations");
    loadEndpoint("expertise", setExpertise, "expertise");
    loadEndpoint("team", setTeam, "team");
  }, []);

  const fmtDate = (val) => {
    if (!val) return "";
    try {
      return new Date(val).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "";
    }
  };

  const firstName = admin?.name?.split(" ")[0] || "Admin";

  /* icon paths */
  const I = {
    event:
      "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
    news: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
    job: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
    sol: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0",
    loc: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
    team: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div className="dash-shell" style={{ background: tok.bg }}>
        {/* ── SIDEBAR ── */}

        {/* ── MAIN ── */}
        <div className="dash-main">
          {/* ── TOPBAR ── */}
          <div
            className="dash-topbar"
            style={{
              background: tok.topbar,
              borderColor: tok.border,
              boxShadow: `0 1px 0 ${tok.border}`,
            }}
          >
            {/* Left */}
            <div>
              <div
                style={{
                  fontFamily: "'Plus Jakarta Sans',sans-serif",
                  fontSize: 17,
                  fontWeight: 800,
                  color: tok.text,
                  lineHeight: 1,
                  letterSpacing: "-.3px",
                }}
              >
                Overview
              </div>
              <div style={{ fontSize: 11, color: tok.muted, marginTop: 2 }}>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>

            {/* Right */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ThemeToggle />
              {/* Admin chip */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "5px 12px 5px 6px",
                  borderRadius: 10,
                  border: `1.5px solid ${tok.border}`,
                  background: tok.inputBg,
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: "linear-gradient(135deg,#1E3A8A,#3B82F6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 800,
                    color: "#fff",
                    fontFamily: "'Plus Jakarta Sans',sans-serif",
                  }}
                >
                  {(admin?.name || "AD").slice(0, 2).toUpperCase()}
                </div>
                <span
                  style={{ fontSize: 12.5, fontWeight: 600, color: tok.text }}
                >
                  {admin?.name || "Admin"}
                </span>
              </div>
            </div>
          </div>

          {/* ── BODY ── */}
          <div className="dash-body">
            {/* Welcome */}
            <div
              className="welcome-banner"
              style={{
                background: dark
                  ? "rgba(37,99,235,.07)"
                  : "linear-gradient(135deg,#EFF4FF,#F5F7FF)",
                borderColor: dark ? "rgba(37,99,235,.18)" : "#D5E0FF",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "'Plus Jakarta Sans',sans-serif",
                    fontSize: 15,
                    fontWeight: 800,
                    color: tok.text,
                  }}
                >
                  Good{" "}
                  {new Date().getHours() < 12
                    ? "morning"
                    : new Date().getHours() < 17
                      ? "afternoon"
                      : "evening"}
                  , {firstName} 👋
                </div>
                <div style={{ fontSize: 12.5, color: tok.sub, marginTop: 3 }}>
                  Here's what's happening with your clinical network today.
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: dark ? "rgba(16,185,129,.12)" : "#D1FAE5",
                  border: `1.5px solid ${dark ? "rgba(16,185,129,.25)" : "#A7F3D0"}`,
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#10B981",
                    animation: "pulse 2s infinite",
                  }}
                />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: dark ? "#6EE7B7" : "#065F46",
                  }}
                >
                  All systems operational
                </span>
              </div>
            </div>

            {/* ── STAT GRID ── */}
            <div className="stat-grid">
              {STATS.map((s, i) => (
                <StatCard
                  key={s.key}
                  stat={s}
                  value={counts[s.key]}
                  idx={i}
                  go={go}
                />
              ))}
            </div>

            {/* ── ROW 1: Events + Team/Jobs ── */}
            <div className="main-panels">
              <SectionCard
                title="Upcoming Events"
                iconD={I.event}
                onViewAll={() => navigate("/events")}
                delay={300}
                loading={events === null}
              >
                {events?.length === 0 ? (
                  <Empty msg="No events found." />
                ) : (
                  events?.slice(0, 5).map((e, i) => (
                    <div
                      key={e._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: pc(i),
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {e.title || e.name || "Event"}
                        </div>
                        <div
                          style={{
                            fontSize: 10.5,
                            color: tok.muted,
                            marginTop: 2,
                          }}
                        >
                          {[
                            e.location || e.venue || e.city,
                            fmtDate(
                              e.date ||
                                e.eventDate ||
                                e.startDate ||
                                e.createdAt,
                            ),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                      {e.status && <StatusBadge status={e.status} />}
                    </div>
                  ))
                )}
              </SectionCard>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 16 }}
              >
                <SectionCard
                  title="Team Members"
                  iconD={I.team}
                  onViewAll={() => navigate("/team")}
                  delay={370}
                  loading={team === null}
                >
                  {team?.length === 0 ? (
                    <Empty msg="No team members." />
                  ) : (
                    team?.slice(0, 4).map((m, i) => (
                      <div
                        key={m._id || i}
                        className="row-item"
                        style={{ borderColor: tok.rowBorder }}
                      >
                        <Avatar
                          name={m.name || m.fullName || "?"}
                          color={pc(i)}
                          size={30}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            className="truncate"
                            style={{
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: tok.text,
                            }}
                          >
                            {m.name || m.fullName || "Member"}
                          </div>
                          <div style={{ fontSize: 10.5, color: tok.muted }}>
                            {m.department ||
                              m.dept ||
                              m.designation ||
                              m.role ||
                              "—"}
                          </div>
                        </div>
                        <StatusBadge
                          status={
                            m.status ||
                            (m.isActive
                              ? "Active"
                              : m.isActive === false
                                ? "Hidden"
                                : null)
                          }
                        />
                      </div>
                    ))
                  )}
                </SectionCard>

                <SectionCard
                  title="Job Posts"
                  iconD={I.job}
                  onViewAll={() => navigate("/jobs")}
                  delay={430}
                  loading={jobs === null}
                >
                  {jobs?.length === 0 ? (
                    <Empty msg="No jobs found." />
                  ) : (
                    jobs?.slice(0, 3).map((j, i) => (
                      <div
                        key={j._id || i}
                        className="row-item"
                        style={{ borderColor: tok.rowBorder }}
                      >
                        <IconBox color={pc(i + 2)} iconD={I.job} size={30} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            className="truncate"
                            style={{
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: tok.text,
                            }}
                          >
                            {j.title || j.position || "Job"}
                          </div>
                          <div style={{ fontSize: 10.5, color: tok.muted }}>
                            {[
                              j.department || j.dept,
                              j.type || j.employmentType,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </SectionCard>
              </div>
            </div>

            {/* ── ROW 2: News + Expertise ── */}
            <div className="main-panels">
              <SectionCard
                title="News & Updates"
                iconD={I.news}
                onViewAll={() => navigate("/news")}
                delay={490}
                loading={news === null}
              >
                {news?.length === 0 ? (
                  <Empty msg="No news found." />
                ) : (
                  news?.slice(0, 5).map((n, i) => (
                    <div
                      key={n._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <IconBox color={pc(i + 1)} iconD={I.news} size={30} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {n.title || n.headline || "News"}
                        </div>
                        <div style={{ fontSize: 10.5, color: tok.muted }}>
                          {[
                            n.category || n.type,
                            fmtDate(n.publishedAt || n.date || n.createdAt),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                      <StatusBadge
                        status={
                          n.isPublished === true
                            ? "Published"
                            : n.isPublished === false
                              ? "Draft"
                              : n.status || null
                        }
                      />
                    </div>
                  ))
                )}
              </SectionCard>

              <SectionCard
                title="Expertise Areas"
                iconD={I.sol}
                onViewAll={() => navigate("/expertise")}
                delay={550}
                loading={expertise === null}
              >
                {expertise?.length === 0 ? (
                  <Empty msg="No expertise found." />
                ) : (
                  expertise?.slice(0, 5).map((e, i) => (
                    <div
                      key={e._id || i}
                      className="row-item"
                      style={{
                        borderColor: tok.rowBorder,
                        alignItems: "flex-start",
                      }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: e.isActive ? "#10B981" : "#F59E0B",
                          flexShrink: 0,
                          marginTop: 5,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {e.title || e.name || "Expertise"}
                        </div>
                        {e.desc && (
                          <div
                            className="expertise-desc"
                            style={{ color: tok.muted, marginTop: 2 }}
                          >
                            {e.desc}
                          </div>
                        )}
                      </div>
                      <StatusBadge status={e.isActive ? "Active" : "Hidden"} />
                    </div>
                  ))
                )}
              </SectionCard>
            </div>

            {/* ── BOTTOM ROW: Solutions · Contacts · Locations ── */}
            <div className="bottom-row">
              <SectionCard
                title="Solutions"
                iconD={I.sol}
                onViewAll={() => navigate("/solutions")}
                delay={610}
                loading={solutions === null}
              >
                {solutions?.length === 0 ? (
                  <Empty msg="No solutions." />
                ) : (
                  solutions?.slice(0, 4).map((s, i) => (
                    <div
                      key={s._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <IconBox color={pc(i + 3)} iconD={I.sol} size={28} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {s.title || s.name || "Solution"}
                        </div>
                        {(s.category || s.type) && (
                          <div style={{ fontSize: 10.5, color: tok.muted }}>
                            {s.category || s.type}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </SectionCard>

              <SectionCard
                title="Recent Contacts"
                iconD={I.team}
                onViewAll={() => navigate("/contacts")}
                delay={670}
                loading={contacts === null}
              >
                {contacts?.length === 0 ? (
                  <Empty msg="No contacts." />
                ) : (
                  contacts?.slice(0, 4).map((c, i) => (
                    <div
                      key={c._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <Avatar
                        name={c.name || c.fullName || c.firstName || "?"}
                        color={pc(i + 1)}
                        size={28}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {c.name ||
                            c.fullName ||
                            `${c.firstName || ""} ${c.lastName || ""}`.trim() ||
                            "Contact"}
                        </div>
                        <div
                          className="truncate"
                          style={{ fontSize: 10.5, color: tok.muted }}
                        >
                          {c.email || c.phone || c.organization || "—"}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </SectionCard>

              <SectionCard
                title="Locations"
                iconD={I.loc}
                onViewAll={() => navigate("/locations")}
                delay={730}
                loading={locations === null}
              >
                {locations?.length === 0 ? (
                  <Empty msg="No locations." />
                ) : (
                  locations?.slice(0, 4).map((l, i) => (
                    <div
                      key={l._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <IconBox color={pc(i + 5)} iconD={I.loc} size={28} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="truncate"
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: tok.text,
                          }}
                        >
                          {l.name ||
                            l.title ||
                            l.city ||
                            l.locationName ||
                            "Location"}
                        </div>
                        <div
                          className="truncate"
                          style={{ fontSize: 10.5, color: tok.muted }}
                        >
                          {[l.city, l.state, l.country]
                            .filter(Boolean)
                            .join(", ") || "—"}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </SectionCard>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
