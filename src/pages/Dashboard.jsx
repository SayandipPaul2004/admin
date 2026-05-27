/**
 * Dashboard.jsx — Accelia Clinical Solutions
 * Fully responsive, mobile-first, all layout issues fixed.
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

/* ── helper: safely extract array from any response shape ── */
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

/* ══════════ DESIGN TOKENS ══════════════════════════════════════════ */
const T = {
  light: {
    bg: "#F0F2F8",
    card: "#FFFFFF",
    topbar: "#FFFFFF",
    border: "#E4E7F0",
    text: "#0A0E1A",
    sub: "#5A6380",
    muted: "#9BA3BC",
    accent: "#4361EE",
    accentSoft: "#EEF1FD",
    shadow: "0 1px 3px rgba(0,0,0,.06), 0 4px 12px rgba(0,0,0,.07)",
    shadowHover: "0 8px 24px rgba(0,0,0,.12)",
    rowBorder: "#F3F4F8",
    inputBg: "#F8F9FC",
  },
  dark: {
    bg: "#0E1117",
    card: "#161B27",
    topbar: "#161B27",
    border: "rgba(255,255,255,.07)",
    text: "#E8EDF8",
    sub: "#8892A4",
    muted: "#5A6278",
    accent: "#7B9EF8",
    accentSoft: "rgba(123,158,248,.12)",
    shadow: "0 1px 4px rgba(0,0,0,.4), 0 4px 16px rgba(0,0,0,.3)",
    shadowHover: "0 8px 28px rgba(0,0,0,.5)",
    rowBorder: "rgba(255,255,255,.05)",
    inputBg: "rgba(255,255,255,.05)",
  },
};

function useTokens() {
  const { dark } = useTheme();
  return dark ? T.dark : T.light;
}

/* ══════════ PALETTE ════════════════════════════════════════════════ */
const COLORS = [
  "#4361EE",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#0EA5E9",
  "#14B8A6",
];
const pc = (i) => COLORS[i % COLORS.length];

/* ══════════ GLOBAL CSS ═════════════════════════════════════════════ */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html,body,#root{height:100%;width:100%;}
body{overflow:hidden;}

::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-thumb{background:rgba(67,97,238,.2);border-radius:4px;}

@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes countUp{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes sunIn{from{transform:rotate(-40deg) scale(.6);opacity:0}to{transform:none;opacity:1}}
@keyframes moonIn{from{transform:rotate(40deg) scale(.6);opacity:0}to{transform:none;opacity:1}}

/* ── Layout shell ── */
.dash-wrap{
  display:flex;
  flex-direction:column;
  height:100%;
  font-family:'DM Sans',sans-serif;
  overflow:hidden;
  transition:background .25s;
}
.topbar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:0 24px;
  height:60px;
  flex-shrink:0;
  border-bottom:1.5px solid;
  transition:background .25s,border-color .25s;
  gap:8px;
}
.scroll-body{
  flex:1;
  min-height:0;
  overflow-y:auto;
  overflow-x:hidden;
  padding:20px 20px 60px;
}

/* ── Stat grid: 4 cols → 4 → 2 → 2 ── */
.stat-grid{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:12px;
  margin-bottom:16px;
}

/* ── Main panels: 2-col → 1-col ── */
.main-panels{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:14px;
  margin-bottom:14px;
}

/* ── Bottom row: 3-col → 1-col ── */
.bottom-row{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:14px;
}

/* ─── TABLET (≤900px) ─── */
@media(max-width:900px){
  .main-panels{grid-template-columns:1fr;}
  .bottom-row{grid-template-columns:1fr 1fr;}
}

/* ─── MOBILE (≤640px) ─── */
@media(max-width:640px){
  .topbar{padding:0 14px;height:54px;}
  .scroll-body{padding:14px 12px 80px;}
  .stat-grid{
    grid-template-columns:repeat(2,1fr);
    gap:10px;
    margin-bottom:12px;
  }
  .main-panels{
    grid-template-columns:1fr;
    gap:10px;
    margin-bottom:10px;
  }
  .bottom-row{
    grid-template-columns:1fr;
    gap:10px;
  }
  .clock-block{display:none!important;}
  .theme-label{display:none!important;}
  .admin-name{display:none!important;}
}

/* ─── SMALL MOBILE (≤380px) ─── */
@media(max-width:380px){
  .topbar{padding:0 10px;height:50px;}
  .scroll-body{padding:10px 10px 80px;}
  .stat-grid{gap:8px;}
}

/* ── Cards ── */
.dash-card{
  border-radius:16px;
  border:1.5px solid;
  transition:box-shadow .2s,transform .2s,border-color .2s,background .25s;
}
.dash-card:hover{transform:translateY(-2px);}

.stat-card{
  border-radius:14px;
  border:1.5px solid;
  padding:16px 14px 12px;
  cursor:default;
  position:relative;
  overflow:hidden;
  transition:all .22s cubic-bezier(.34,1.56,.64,1);
}
.stat-card:hover{transform:translateY(-3px) scale(1.02);}

/* ── Row items ── */
.row-item{
  display:flex;
  align-items:center;
  gap:10px;
  padding:9px 0;
  border-bottom:1px solid;
}
.row-item:last-child{border-bottom:none;}

/* ── Section header: never wraps ── */
.section-header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-bottom:12px;
  flex-wrap:nowrap;
}
.section-title{
  font-family:'Sora',sans-serif;
  font-size:13px;
  font-weight:700;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  min-width:0;
  flex:1;
}
.view-all{
  font-size:10.5px;
  font-weight:700;
  letter-spacing:.05em;
  cursor:pointer;
  background:none;
  border:none;
  font-family:'DM Sans',sans-serif;
  transition:opacity .15s;
  white-space:nowrap;
  flex-shrink:0;
  padding:0;
}
.view-all:hover{opacity:.65;}

/* ── Expertise description: clamp to 2 lines max ── */
.expertise-desc{
  font-size:11px;
  overflow:hidden;
  display:-webkit-box;
  -webkit-line-clamp:2;
  -webkit-box-orient:vertical;
  line-height:1.4;
  word-break:break-word;
}

/* ── Toggle ── */
.toggle-btn{
  display:flex;
  align-items:center;
  gap:6px;
  padding:5px 10px 5px 7px;
  border-radius:10px;
  border:1.5px solid;
  cursor:pointer;
  transition:all .2s;
  user-select:none;
  font-family:'DM Sans',sans-serif;
  flex-shrink:0;
}
.toggle-btn:hover{transform:translateY(-1px);}
.tt-track{
  width:28px;height:16px;border-radius:9px;
  position:relative;transition:background .25s;flex-shrink:0;
}
.tt-knob{
  position:absolute;top:2px;left:2px;
  width:12px;height:12px;border-radius:50%;
  background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);
  transition:transform .25s cubic-bezier(.34,1.56,.64,1);
}
.tt-on .tt-knob{transform:translateX(12px);}

/* ── Misc ── */
.action-btn{
  width:32px;height:32px;border-radius:9px;border:1.5px solid;
  background:transparent;display:flex;align-items:center;
  justify-content:center;cursor:pointer;transition:all .2s;
  flex-shrink:0;
}
.badge{
  display:inline-flex;align-items:center;font-size:9.5px;
  font-weight:700;padding:2px 8px;border-radius:999px;
  font-family:'DM Sans',sans-serif;letter-spacing:.03em;
  white-space:nowrap;flex-shrink:0;
}

/* ── Welcome banner responsive ── */
.welcome-banner{
  margin-bottom:16px;
  padding:14px 18px;
  border-radius:16px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:10px;
  animation:fadeUp .4s ease both;
}
@media(max-width:480px){
  .welcome-banner{padding:12px 14px;}
  .welcome-banner .status-pill{font-size:10.5px;}
}

/* ── Truncate helpers ── */
.truncate{
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
`;

/* ══════════ HELPERS ════════════════════════════════════════════════ */
function Icon({ d, size = 15 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      style={{ width: size, height: size, flexShrink: 0 }}
    >
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Spinner({ size = 20 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: "2px solid #E5E7EB",
        borderTopColor: "#4361EE",
        borderRadius: "50%",
        animation: "spin .7s linear infinite",
        margin: "16px auto",
        flexShrink: 0,
      }}
    />
  );
}

function Avatar({ name = "?", color = "#4361EE", size = 34 }) {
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
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        background: color + "1A",
        border: `1.5px solid ${color}35`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.34,
        fontWeight: 700,
        color,
        fontFamily: "'Sora',sans-serif",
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
        padding: "16px 0",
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
      dur = 1200;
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

/* ══════════ STAT CONFIG ════════════════════════════════════════════ */
const STATS = [
  {
    key: "events",
    label: "Events",
    color: "#F59E0B",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    key: "news",
    label: "News",
    color: "#0EA5E9",
    icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
  },
  {
    key: "jobs",
    label: "Jobs",
    color: "#10B981",
    icon: "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2",
  },
  {
    key: "solutions",
    label: "Solutions",
    color: "#8B5CF6",
    icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0",
  },
  {
    key: "contacts",
    label: "Contacts",
    color: "#EF4444",
    icon: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M12 3a4 4 0 110 8 4 4 0 010-8z",
  },
  {
    key: "locations",
    label: "Locations",
    color: "#EC4899",
    icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z",
  },
  {
    key: "expertise",
    label: "Expertise",
    color: "#14B8A6",
    icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  },
  {
    key: "team",
    label: "Team",
    color: "#4361EE",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  },
];

/* ══════════ STAT CARD ══════════════════════════════════════════════ */
function StatCard({ stat, value, idx, go }) {
  const tok = useTokens();
  const { dark } = useTheme();
  const num = useCountUp(value ?? 0, go);
  return (
    <div
      className="stat-card"
      style={{
        background: tok.card,
        border: `1.5px solid ${tok.border}`,
        boxShadow: tok.shadow,
        animation: `fadeUp .45s ease ${idx * 55}ms both`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -14,
          right: -14,
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: stat.color + (dark ? "22" : "18"),
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          background: stat.color + (dark ? "22" : "15"),
          color: stat.color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        <Icon d={stat.icon} size={15} />
      </div>
      <div
        style={{
          fontFamily: "'Sora',sans-serif",
          fontSize: 26,
          fontWeight: 800,
          color: tok.text,
          lineHeight: 1,
          letterSpacing: "-.5px",
          animation: go ? "countUp .4s ease both" : "none",
        }}
      >
        {value === null ? <Spinner size={16} /> : num.toLocaleString()}
      </div>
      <div
        style={{
          fontSize: 10,
          color: tok.muted,
          marginTop: 4,
          fontWeight: 600,
          letterSpacing: ".06em",
          textTransform: "uppercase",
        }}
      >
        {stat.label}
      </div>
    </div>
  );
}

/* ══════════ SECTION CARD ═══════════════════════════════════════════ */
function SectionCard({ title, onViewAll, delay = 0, loading, children, minH }) {
  const tok = useTokens();
  return (
    <div
      className="dash-card"
      style={{
        background: tok.card,
        border: `1.5px solid ${tok.border}`,
        boxShadow: tok.shadow,
        padding: "16px 16px 10px",
        animation: `fadeUp .45s ease ${delay}ms both`,
        minHeight: minH || "auto",
      }}
    >
      <div className="section-header">
        <span className="section-title" style={{ color: tok.text }}>
          {title}
        </span>
        {onViewAll && (
          <button
            className="view-all"
            onClick={onViewAll}
            style={{ color: tok.accent }}
          >
            VIEW ALL →
          </button>
        )}
      </div>
      {loading ? <Spinner /> : children}
    </div>
  );
}

/* ══════════ STATUS BADGE ═══════════════════════════════════════════ */
const STATUS_STYLES = {
  Active: ["#10B981", "#D1FAE5", "rgba(16,185,129,.2)", "#065F46", "#6EE7B7"],
  Completed: [
    "#3B82F6",
    "#DBEAFE",
    "rgba(59,130,246,.2)",
    "#1E40AF",
    "#93C5FD",
  ],
  Pending: ["#F59E0B", "#FEF3C7", "rgba(245,158,11,.2)", "#92400E", "#FCD34D"],
  Recruiting: [
    "#EF4444",
    "#FEE2E2",
    "rgba(244,63,94,.2)",
    "#991B1B",
    "#FCA5A5",
  ],
  Published: [
    "#10B981",
    "#D1FAE5",
    "rgba(16,185,129,.2)",
    "#065F46",
    "#6EE7B7",
  ],
  Draft: ["#F59E0B", "#FEF3C7", "rgba(245,158,11,.2)", "#92400E", "#FCD34D"],
  Hidden: ["#94A3B8", "#F1F5F9", "rgba(148,163,184,.2)", "#475569", "#CBD5E1"],
  Open: ["#10B981", "#D1FAE5", "rgba(16,185,129,.2)", "#065F46", "#6EE7B7"],
  Closed: ["#EF4444", "#FEE2E2", "rgba(244,63,94,.2)", "#991B1B", "#FCA5A5"],
};

function StatusBadge({ status }) {
  const { dark } = useTheme();
  if (!status) return null;
  const s = STATUS_STYLES[status] || [
    "#94A3B8",
    "#F1F5F9",
    "rgba(148,163,184,.2)",
    "#475569",
    "#CBD5E1",
  ];
  return (
    <span
      className="badge"
      style={{ color: dark ? s[4] : s[3], background: dark ? s[2] : s[1] }}
    >
      {status}
    </span>
  );
}

/* ══════════ ANALOG CLOCK ═══════════════════════════════════════════ */
function AnalogClock({ t, tok }) {
  const h = t.getHours(),
    m = t.getMinutes(),
    s = t.getSeconds();
  const arm = (deg, len) => ({
    x: 20 + len * Math.cos(((deg - 90) * Math.PI) / 180),
    y: 20 + len * Math.sin(((deg - 90) * Math.PI) / 180),
  });
  return (
    <svg width="38" height="38" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
      <circle
        cx="20"
        cy="20"
        r="18"
        fill={tok.inputBg}
        stroke={tok.border}
        strokeWidth="1.2"
      />
      {[...Array(12)].map((_, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180,
          r1 = i % 3 === 0 ? 12 : 13.5;
        return (
          <line
            key={i}
            x1={20 + r1 * Math.cos(a)}
            y1={20 + r1 * Math.sin(a)}
            x2={20 + 15 * Math.cos(a)}
            y2={20 + 15 * Math.sin(a)}
            stroke={i % 3 === 0 ? tok.accent : tok.border}
            strokeWidth={i % 3 === 0 ? 1.5 : 0.8}
          />
        );
      })}
      <line
        x1="20"
        y1="20"
        x2={arm((h % 12) * 30 + m * 0.5, 7).x}
        y2={arm((h % 12) * 30 + m * 0.5, 7).y}
        stroke={tok.text}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="20"
        x2={arm(m * 6 + s * 0.1, 11).x}
        y2={arm(m * 6 + s * 0.1, 11).y}
        stroke={tok.accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="20"
        y1="20"
        x2={arm(s * 6, 12).x}
        y2={arm(s * 6, 12).y}
        stroke="#EF4444"
        strokeWidth=".9"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="2" fill={tok.accent} />
    </svg>
  );
}

/* ══════════ THEME TOGGLE ═══════════════════════════════════════════ */
function ThemeToggle() {
  const { dark, toggle } = useTheme();
  const tok = useTokens();
  return (
    <button
      className="toggle-btn"
      onClick={toggle}
      style={{ border: `1.5px solid ${tok.border}`, background: tok.inputBg }}
    >
      <div
        style={{
          width: 16,
          height: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {dark ? (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke={tok.accent}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ animation: "sunIn .3s ease both" }}
          >
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        ) : (
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke={tok.sub}
            strokeWidth="2"
            strokeLinecap="round"
            style={{ animation: "moonIn .3s ease both" }}
          >
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        )}
      </div>
      <span
        className="theme-label"
        style={{ fontSize: 11.5, fontWeight: 600, color: tok.sub }}
      >
        {dark ? "Light" : "Dark"}
      </span>
      <div
        className={`tt-track${dark ? " tt-on" : ""}`}
        style={{ background: dark ? tok.accent : tok.border }}
      >
        <div className="tt-knob" />
      </div>
    </button>
  );
}

/* ══════════ ICON BOX ═══════════════════════════════════════════════ */
function IconBox({ color, iconPath, size = 30 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 9,
        flexShrink: 0,
        background: color + "18",
        border: `1.5px solid ${color}30`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color,
      }}
    >
      <Icon d={iconPath} size={13} />
    </div>
  );
}

/* ══════════ DASHBOARD ══════════════════════════════════════════════ */
export default function Dashboard() {
  const { admin, logout } = useAuth();
  const { dark } = useTheme();
  const tok = useTokens();
  const navigate = useNavigate();

  const [time, setTime] = useState(new Date());
  const [go, setGo] = useState(false);
  const [logoutAnim, setLogoutAnim] = useState(false);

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
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setGo(true), 400);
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
    } catch (e) {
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

  const handleLogout = () => {
    setLogoutAnim(true);
    setTimeout(() => {
      logout();
      navigate("/login", { replace: true });
    }, 600);
  };

  const timeStr = time.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const dateStr = time.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const firstName = admin?.name?.split(" ")[0] || "Admin";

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

  /* ─── job icon path ─── */
  const JOB_ICON =
    "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2";
  const NEWS_ICON =
    "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z";
  const SOL_ICON =
    "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0";
  const LOC_ICON =
    "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z";

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div
        className="dash-wrap"
        style={{ background: tok.bg, color: tok.text }}
      >
        {/* ════ TOPBAR ════════════════════════════════════════════ */}
        <div
          className="topbar"
          style={{
            background: tok.topbar,
            borderColor: tok.border,
            boxShadow: "0 1px 0 " + tok.border,
          }}
        >
          {/* Left */}
          <div style={{ minWidth: 0, flex: "0 1 auto" }}>
            <div
              style={{
                fontFamily: "'Sora',sans-serif",
                fontSize: 17,
                fontWeight: 800,
                color: tok.text,
                lineHeight: 1,
                letterSpacing: "-.3px",
              }}
            >
              Dashboard
            </div>
            <div
              style={{
                fontSize: 10.5,
                color: tok.muted,
                marginTop: 2,
                fontWeight: 500,
              }}
            >
              {dateStr}
            </div>
          </div>

          {/* Centre clock */}
          <div
            className="clock-block"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              flex: "0 0 auto",
            }}
          >
            <AnalogClock t={time} tok={tok} />
            <div>
              <div
                style={{
                  fontFamily: "'Sora',sans-serif",
                  fontSize: 15,
                  fontWeight: 800,
                  color: tok.accent,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {timeStr}
              </div>
              <div style={{ fontSize: 9.5, color: tok.muted, marginTop: 1 }}>
                {dateStr}
              </div>
            </div>
          </div>

          {/* Right */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              flex: "0 0 auto",
            }}
          >
            <ThemeToggle />

            {/* Admin chip */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                padding: "4px 10px 4px 5px",
                borderRadius: 10,
                border: `1.5px solid ${tok.border}`,
                background: tok.inputBg,
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#4361EE,#8B5CF6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 9.5,
                  fontWeight: 800,
                  color: "#fff",
                  fontFamily: "'Sora',sans-serif",
                }}
              >
                {(admin?.name || "AD").slice(0, 2).toUpperCase()}
              </div>
              <span
                className="admin-name"
                style={{ fontSize: 12.5, fontWeight: 600, color: tok.text }}
              >
                {admin?.name || "Admin"}
              </span>
            </div>

            {/* Logout */}
            <button
              className="action-btn"
              onClick={handleLogout}
              title="Logout"
              style={{
                border: `1.5px solid ${tok.border}`,
                color: tok.muted,
                animation: logoutAnim ? "spin .6s ease" : "none",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{ width: 14, height: 14 }}
              >
                <path
                  d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* ════ BODY ══════════════════════════════════════════════ */}
        <div className="scroll-body">
          {/* Welcome banner */}
          <div
            className="welcome-banner"
            style={{
              background: dark ? "rgba(67,97,238,.08)" : "#EEF1FD",
              border: `1.5px solid ${dark ? "rgba(67,97,238,.2)" : "#D0D8FA"}`,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "'Sora',sans-serif",
                  fontSize: 14.5,
                  fontWeight: 800,
                  color: tok.text,
                }}
              >
                Welcome back, {firstName} 👋
              </div>
              <div style={{ fontSize: 12, color: tok.sub, marginTop: 3 }}>
                Live overview of your clinical network
              </div>
            </div>
            <div
              className="status-pill"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 12px",
                borderRadius: 999,
                background: dark ? "rgba(16,185,129,.15)" : "#D1FAE5",
                border: `1.5px solid ${dark ? "rgba(16,185,129,.3)" : "#A7F3D0"}`,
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

          {/* ── ROW 1: Events + (Team + Jobs) ── */}
          <div className="main-panels">
            {/* Events */}
            <SectionCard
              title="Events"
              onViewAll={() => navigate("/events")}
              delay={300}
              loading={events === null}
              minH={220}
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
                        width: 7,
                        height: 7,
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
                            e.date || e.eventDate || e.startDate || e.createdAt,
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

            {/* Right column: Team + Jobs stacked */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Team */}
              <SectionCard
                title="Team Members"
                onViewAll={() => navigate("/team")}
                delay={370}
                loading={team === null}
              >
                {team?.length === 0 ? (
                  <Empty msg="No team members found." />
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
                            m.position ||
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

              {/* Jobs */}
              <SectionCard
                title="Open Job Posts"
                onViewAll={() => navigate("/jobs")}
                delay={430}
                loading={jobs === null}
              >
                {jobs?.length === 0 ? (
                  <Empty msg="No jobs found." />
                ) : (
                  jobs?.slice(0, 4).map((j, i) => (
                    <div
                      key={j._id || i}
                      className="row-item"
                      style={{ borderColor: tok.rowBorder }}
                    >
                      <IconBox
                        color={pc(i + 2)}
                        iconPath={JOB_ICON}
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
                          {j.title || j.position || j.jobTitle || "Job Post"}
                        </div>
                        <div style={{ fontSize: 10.5, color: tok.muted }}>
                          {[
                            j.department || j.dept || j.category,
                            j.type || j.employmentType || j.jobType,
                            fmtDate(j.createdAt),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                      {(j.applicants != null ||
                        j.applications != null ||
                        j.applicantCount != null) && (
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <span
                            style={{
                              fontFamily: "'Sora',sans-serif",
                              fontSize: 13,
                              fontWeight: 800,
                              color: pc(i + 2),
                            }}
                          >
                            {j.applicants ?? j.applications ?? j.applicantCount}
                          </span>
                          <span
                            style={{
                              fontSize: 9.5,
                              color: tok.muted,
                              marginLeft: 2,
                            }}
                          >
                            apps
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </SectionCard>
            </div>
          </div>

          {/* ── ROW 2: News + Expertise ── */}
          <div className="main-panels">
            {/* News */}
            <SectionCard
              title="News & Events"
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
                    <IconBox color={pc(i + 1)} iconPath={NEWS_ICON} size={30} />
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
                          n.category || n.type || n.tag,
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

            {/* Expertise — description clamped, no overflow */}
            <SectionCard
              title="Expertise Areas"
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
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 7,
                        height: 7,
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
            {/* Solutions */}
            <SectionCard
              title="Solutions"
              onViewAll={() => navigate("/solutions")}
              delay={610}
              loading={solutions === null}
            >
              {solutions?.length === 0 ? (
                <Empty msg="No solutions found." />
              ) : (
                solutions?.slice(0, 4).map((s, i) => (
                  <div
                    key={s._id || i}
                    className="row-item"
                    style={{ borderColor: tok.rowBorder }}
                  >
                    <IconBox color={pc(i + 3)} iconPath={SOL_ICON} size={30} />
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

            {/* Contacts */}
            <SectionCard
              title="Recent Contacts"
              onViewAll={() => navigate("/contacts")}
              delay={670}
              loading={contacts === null}
            >
              {contacts?.length === 0 ? (
                <Empty msg="No contacts found." />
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
                        {c.email ||
                          c.phone ||
                          c.mobile ||
                          c.organization ||
                          c.company ||
                          "—"}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </SectionCard>

            {/* Locations */}
            <SectionCard
              title="Locations"
              onViewAll={() => navigate("/locations")}
              delay={730}
              loading={locations === null}
            >
              {locations?.length === 0 ? (
                <Empty msg="No locations found." />
              ) : (
                locations?.slice(0, 4).map((l, i) => (
                  <div
                    key={l._id || i}
                    className="row-item"
                    style={{ borderColor: tok.rowBorder }}
                  >
                    <IconBox color={pc(i + 5)} iconPath={LOC_ICON} size={30} />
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
                        {[l.address || l.street, l.city, l.state, l.country]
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
        {/* end scroll-body */}
      </div>
    </>
  );
}
