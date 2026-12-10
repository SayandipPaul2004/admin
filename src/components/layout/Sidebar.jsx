import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FlaskConical,
  Newspaper,
  Briefcase,
  Lightbulb,
  Contact,
  MapPin,
  Info,
  Award,
  Users,
  Settings,
  LogOut,
  Search,
  ChevronLeft,
  X,
} from "lucide-react";

// ─── Icons (lucide-react, sized by the parent's font-size) ────────────────────
const ic = (Icon, sw = 1.75) => (
  <Icon size="1em" strokeWidth={sw} style={{ display: "block" }} />
);

const Icons = {
  dashboard: ic(LayoutDashboard),
  trials: ic(FlaskConical),
  news: ic(Newspaper),
  jobs: ic(Briefcase),
  solutions: ic(Lightbulb),
  contacts: ic(Contact),
  locations: ic(MapPin),
  about: ic(Info),
  expertise: ic(Award),
  team: ic(Users),
  settings: ic(Settings),
  logout: ic(LogOut),
  search: ic(Search),
  chevronLeft: ic(ChevronLeft, 2),
  close: ic(X, 2),
};

const navSections = [
  {
    label: "Main Menu",
    items: [
      { id: "dashboard", label: "Dashboard", icon: Icons.dashboard },
      { id: "trials", label: "Clinical Trials", icon: Icons.trials },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "news", label: "News & Events", icon: Icons.news },
      { id: "jobs", label: "Jobs", icon: Icons.jobs },
      { id: "solutions", label: "Solutions", icon: Icons.solutions },
      { id: "contacts", label: "Contacts", icon: Icons.contacts },
      { id: "locations", label: "Locations", icon: Icons.locations },
      { id: "aboutadmin", label: "About Us", icon: Icons.about },
      { id: "expertise", label: "Expertise", icon: Icons.expertise },
    ],
  },
  {
    label: "Admin",
    items: [
      { id: "team", label: "Team", icon: Icons.team },
      { id: "settings", label: "Settings", icon: Icons.settings },
    ],
  },
];

// Bottom bar: the most-used pages. Everything else lives behind "More".
const mobileItems = [
  { id: "dashboard", label: "Home", icon: Icons.dashboard },
  { id: "news", label: "News", icon: Icons.news },
  { id: "jobs", label: "Jobs", icon: Icons.jobs },
  { id: "solutions", label: "Solutions", icon: Icons.solutions },
];

const filterSections = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return navSections;
  return navSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((i) => i.label.toLowerCase().includes(s)),
    }))
    .filter((sec) => sec.items.length);
};

const T = {
  sbBg: "var(--sb-bg)",
  sbBorder: "var(--sb-border)",
  activeBg: "var(--surface)",
  activeBorder: "var(--border)",
  activeText: "var(--sb-active-text)",
  activeBar: "var(--sb-active-bar)",
  shimmer: "var(--sb-shimmer)",
  hoverBg: "var(--sb-hover-bg)",
  hoverText: "var(--sb-hover-text)",
  text1: "var(--text)",
  text2: "var(--text-2)",
  text3: "var(--text-3)",
  accent: "var(--accent)",
  accentLight: "var(--accent-tint)",
  footerBg: "var(--sb-footer)",
  online: "#22c55e",
};

// ─── CSS & animations (injected once) ─────────────────────────────────────────
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  .sb-root, .sb-root * { font-family: 'Plus Jakarta Sans', sans-serif; box-sizing: border-box; }
  .sb-root { --touch-h: 46px; }

  /* visible, thin scrollbar */
  .sb-scroll { overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
  .sb-scroll::-webkit-scrollbar { width: 6px; }
  .sb-scroll::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
  .sb-scroll::-webkit-scrollbar-track { background: transparent; margin: 6px 0; }
  .sb-scroll::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }
  .sb-scroll::-webkit-scrollbar-thumb:hover { background: var(--text-3); }
  @supports not selector(::-webkit-scrollbar) {
    .sb-scroll { scrollbar-width: thin; scrollbar-color: var(--border) transparent; }
  }

  @keyframes fadeSlideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes barSlide    { from { transform: scaleY(0); opacity: 0; } to { transform: scaleY(1); opacity: 1; } }
  @keyframes iconSpin    { from { transform: rotate(0); } to { transform: rotate(180deg) scale(1.14); } }
  @keyframes logoutSlide { 0% { transform: translateX(0); opacity: 1; } 45% { transform: translateX(6px); opacity: 0; } 50% { transform: translateX(-4px); opacity: 0; } 100% { transform: translateX(0); opacity: 1; } }
  @keyframes shimmer     { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  @keyframes tipIn       { from { opacity: 0; transform: translateX(-4px); } to { opacity: 1; transform: translateX(0); } }

  /* hamburger */
  @keyframes bar1ToX  { from { transform: translateY(0) rotate(0); } to { transform: translateY(6px) rotate(45deg); } }
  @keyframes bar2Fade { from { opacity: 1; transform: scaleX(1); } to { opacity: 0; transform: scaleX(0); } }
  @keyframes bar3ToX  { from { transform: translateY(0) rotate(0); } to { transform: translateY(-6px) rotate(-45deg); } }
  @keyframes bar1Back { from { transform: translateY(6px) rotate(45deg); } to { transform: translateY(0) rotate(0); } }
  @keyframes bar2Show { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
  @keyframes bar3Back { from { transform: translateY(-6px) rotate(-45deg); } to { transform: translateY(0) rotate(0); } }
  .hb-bar { transform-origin: center; display: block; }
  .hb-open .hb-bar1  { animation: bar1ToX 0.25s cubic-bezier(0.4,0,0.2,1) forwards; }
  .hb-open .hb-bar2  { animation: bar2Fade 0.18s ease forwards; }
  .hb-open .hb-bar3  { animation: bar3ToX 0.25s cubic-bezier(0.4,0,0.2,1) forwards; }
  .hb-close .hb-bar1 { animation: bar1Back 0.25s cubic-bezier(0.4,0,0.2,1) forwards; }
  .hb-close .hb-bar2 { animation: bar2Show 0.2s ease 0.04s forwards; }
  .hb-close .hb-bar3 { animation: bar3Back 0.25s cubic-bezier(0.4,0,0.2,1) forwards; }

  /* nav items */
  .sb-item {
    color: ${T.text2};
    background: transparent;
    border: 0.5px solid transparent;
    font: inherit;
    text-align: left;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    transition: background .18s ease, color .18s ease, border-color .18s ease, box-shadow .18s ease, transform .18s ease;
  }
  .sb-item:hover { background: ${T.hoverBg}; color: ${T.hoverText}; transform: translateX(3px); }
  .sb-collapsed .sb-item:hover { transform: none; }
  .sb-item:active { transform: scale(0.97); }
  .sb-item:focus-visible { box-shadow: 0 0 0 2px color-mix(in srgb, var(--text) 35%, transparent); }

  .sb-item.is-active {
    color: ${T.activeText};
    background: ${T.activeBg};
    border-color: ${T.activeBorder};
    box-shadow: 0 1px 6px rgba(43,58,231,0.1);
    transform: none;
  }
  .sb-item.is-active::before {
    content: ""; position: absolute; left: 0; top: 20%; bottom: 20%; width: 3px;
    background: ${T.activeBar}; border-radius: 0 3px 3px 0; animation: barSlide .22s ease both;
  }
  .sb-item.is-active::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(90deg, transparent 0%, ${T.shimmer} 50%, transparent 100%);
    background-size: 200% 100%; animation: shimmer 3s ease infinite;
  }

  .sb-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform .25s cubic-bezier(.34,1.56,.64,1); }
  .sb-item:hover .sb-icon { transform: scale(1.14); }
  .sb-item[data-id="settings"]:hover .sb-icon { animation: iconSpin .5s ease both; }

  /* log out — soft tinted style that works in both light and dark mode */
  .sb-logout {
    --lg: #ef4444;
    background: color-mix(in srgb, var(--lg) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--lg) 28%, transparent);
    color: color-mix(in srgb, var(--lg) 80%, var(--text));
    cursor: pointer; font: inherit;
    outline: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
    transition: background .18s, border-color .18s, transform .15s;
  }
  .sb-logout:hover {
    background: color-mix(in srgb, var(--lg) 18%, transparent);
    border-color: color-mix(in srgb, var(--lg) 45%, transparent);
  }
  .sb-logout:hover .logout-icon { animation: logoutSlide .44s ease both; }
  .sb-logout:active { transform: scale(0.97); }
  .sb-logout:focus-visible { box-shadow: 0 0 0 2px color-mix(in srgb, var(--lg) 40%, transparent); }

  /* collapse button */
  .collapse-btn {
    background: ${T.activeBg}; border: 0.5px solid ${T.activeBorder}; color: ${T.text2}; cursor: pointer;
    -webkit-tap-highlight-color: transparent; touch-action: manipulation;
    transition: background .18s, box-shadow .18s, color .18s, transform .32s cubic-bezier(.4,0,.2,1);
  }
  .collapse-btn:hover { color: ${T.hoverText}; background: ${T.hoverBg}; }

  /* mobile bottom bar */
  .mb-btn { background: none; border: none; cursor: pointer; outline: none; min-width: 0; -webkit-tap-highlight-color: transparent; touch-action: manipulation; transition: transform .15s; }
  .mb-btn:active { transform: scale(0.92); }
  .mb-pill { transition: background .2s ease, transform .25s cubic-bezier(.34,1.56,.64,1); }
  .mb-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  /* keep page content clear of the fixed bottom bar on mobile */
  @media (max-width: 767px) {
    body { padding-bottom: calc(64px + env(safe-area-inset-bottom)); }
  }

  /* very narrow phones */
  @media (max-width: 360px) {
    .mb-pill { width: 40px !important; }
    .mb-label { font-size: 10px !important; }
  }

  /* landscape phones / short screens: tighter rows so the menu still fits */
  @media (max-height: 520px) {
    .sb-root { --touch-h: 40px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .sb-root *, .sb-root *::before, .sb-root *::after { animation: none !important; transition-duration: .01ms !important; }
  }
`;

// ─── Logo ─────────────────────────────────────────────────────────────────────
function AcceliaLogo({ collapsed }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: collapsed ? 0 : 10,
        overflow: "hidden",
        minWidth: 0,
        transition: "gap .3s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div
        style={{
          overflow: "hidden",
          whiteSpace: "nowrap",
          opacity: collapsed ? 0 : 1,
          maxWidth: collapsed ? 0 : 160,
          transition: collapsed
            ? "opacity .1s, max-width .32s cubic-bezier(0.4,0,0.2,1)"
            : "opacity .2s ease .06s, max-width .32s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 900,
            color: T.text3,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          Accelia Admin Portal
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function SearchBox({ value, onChange, fontSize = 13 }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: T.activeBg,
        border: `0.5px solid ${value ? T.accent : T.sbBorder}`,
        borderRadius: 10,
        padding: "8px 11px",
        transition: "border-color .18s, box-shadow .18s",
        boxShadow: value
          ? `0 0 0 3px color-mix(in srgb, var(--accent) 10%, transparent)`
          : "none",
      }}
    >
      <span style={{ color: T.text3, display: "flex", fontSize: 15 }}>
        {Icons.search}
      </span>
      <input
        type="text"
        placeholder="Search..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "transparent",
          border: "none",
          outline: "none",
          color: T.text1,
          fontSize,
          flex: 1,
          minWidth: 0,
        }}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          style={{
            cursor: "pointer",
            color: T.text3,
            fontSize: 12,
            background: "none",
            border: "none",
            padding: 4,
            display: "flex",
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}

function HamburgerIcon({ isOpen, size = 22 }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (isOpen) setStarted(true);
  }, [isOpen]);
  const cls = !started ? "" : isOpen ? "hb-open" : "hb-close";
  return (
    <svg
      viewBox="0 0 22 22"
      width={size}
      height={size}
      style={{ display: "block", overflow: "visible" }}
    >
      {[
        ["hb-bar1", 5],
        ["hb-bar2", 11],
        ["hb-bar3", 17],
      ].map(([c, y]) => (
        <line
          key={y}
          className={`hb-bar ${c} ${cls}`}
          x1="3"
          y1={y}
          x2="19"
          y2={y}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const h = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return isMobile;
}

// ─── Nav item (shared by desktop + drawer) ────────────────────────────────────
function NavItem({
  item,
  isActive,
  collapsed,
  touch,
  delay = 0,
  onClick,
  onHover,
  onLeave,
}) {
  return (
    <button
      type="button"
      data-id={item.id}
      aria-label={item.label}
      aria-current={isActive ? "page" : undefined}
      className={`sb-item${isActive ? " is-active" : ""}`}
      onClick={onClick}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onFocus={onHover}
      onBlur={onLeave}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: collapsed ? "center" : "flex-start",
        gap: collapsed ? 0 : 12,
        width: "100%",
        height: collapsed ? 46 : touch ? "var(--touch-h, 46px)" : 40,
        padding: collapsed ? 0 : "0 12px",
        borderRadius: 11,
        marginBottom: 2,
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
        animation: "fadeSlideIn .35s ease backwards",
        animationDelay: `${delay}ms`,
      }}
    >
      <span
        className="sb-icon"
        style={{ fontSize: collapsed ? 22 : touch ? 20 : 18 }}
      >
        {item.icon}
      </span>
      <span
        style={{
          fontSize: touch ? 14 : 13.5,
          fontWeight: isActive ? 600 : 500,
          whiteSpace: "nowrap",
          flex: collapsed ? "0 0 0" : 1,
          opacity: collapsed ? 0 : 1,
          width: collapsed ? 0 : "auto",
          overflow: "hidden",
          textOverflow: "ellipsis",
          transition: collapsed ? "opacity .1s" : "opacity .15s ease .05s",
        }}
      >
        {item.label}
      </span>
    </button>
  );
}

// ─── Desktop / tablet sidebar ─────────────────────────────────────────────────
function DesktopSidebar({ activePage, setActivePage, onLogout }) {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem("sb-collapsed");
      if (saved !== null) return saved === "1";
    } catch {}
    return typeof window !== "undefined" && window.innerWidth < 1100;
  });
  const [tip, setTip] = useState(null);
  const [searchVal, setSearchVal] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("sb-collapsed", collapsed ? "1" : "0");
    } catch {}
  }, [collapsed]);

  const W = collapsed ? 76 : 260;
  const sections = filterSections(searchVal);

  const showTip = (label) => (e) => {
    if (!collapsed) return;
    const r = e.currentTarget.getBoundingClientRect();
    setTip({ label, top: r.top + r.height / 2, left: r.right + 10 });
  };

  return (
    <>
      {collapsed && tip && (
        <div
          className="sb-root"
          style={{
            position: "fixed",
            top: tip.top,
            left: tip.left,
            transform: "translateY(-50%)",
            background: T.text1,
            color: "var(--sb-bg)",
            fontSize: 12,
            fontWeight: 600,
            padding: "6px 11px",
            borderRadius: 8,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            zIndex: 9999,
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            animation: "tipIn .15s ease both",
          }}
        >
          {tip.label}
          <div
            style={{
              position: "absolute",
              left: -3,
              top: "50%",
              width: 7,
              height: 7,
              background: T.text1,
              borderRadius: 1,
              transform: "translateY(-50%) rotate(45deg)",
            }}
          />
        </div>
      )}

      {/* Placeholder keeps the page layout; the sidebar itself is fixed to the viewport */}
      <div
        style={{
          width: W,
          minWidth: W,
          height: "100dvh",
          flexShrink: 0,
          transition:
            "width .32s cubic-bezier(0.4,0,0.2,1), min-width .32s cubic-bezier(0.4,0,0.2,1)",
        }}
      />

      <aside
        className={`sb-root${collapsed ? " sb-collapsed" : ""}`}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 20,
          width: W,
          height: "100dvh",
          background: T.sbBg,
          borderRight: `1px solid ${T.sbBorder}`,
          display: "flex",
          flexDirection: "column",
          transition: "width .32s cubic-bezier(0.4,0,0.2,1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: collapsed ? "column" : "row",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            gap: collapsed ? 12 : 8,
            padding: collapsed ? "16px 0 14px" : "16px 14px 14px",
            borderBottom: `1px solid ${T.sbBorder}`,
            flexShrink: 0,
            transition: "padding .32s cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          <AcceliaLogo collapsed={collapsed} />
          <button
            type="button"
            className="collapse-btn"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => {
              setTip(null);
              setCollapsed((c) => !c);
            }}
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              flexShrink: 0,
              fontSize: 14,
              transform: collapsed ? "rotate(180deg)" : "rotate(0deg)",
            }}
          >
            {Icons.chevronLeft}
          </button>
        </div>

        <div
          style={{
            padding: collapsed ? "0 10px" : "10px 10px 4px",
            flexShrink: 0,
            overflow: "hidden",
            opacity: collapsed ? 0 : 1,
            maxHeight: collapsed ? 0 : 60,
            transition: "opacity .18s, max-height .28s, padding .28s",
          }}
        >
          <SearchBox
            value={searchVal}
            onChange={setSearchVal}
            fontSize={12.5}
          />
        </div>

        <nav
          className="sb-scroll"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",
            padding: collapsed ? "8px 8px" : "4px 8px 8px 10px",
          }}
        >
          {sections.map((section, si) => (
            <div key={section.label}>
              {si > 0 && (
                <div
                  style={{
                    height: 1,
                    background: T.sbBorder,
                    margin: collapsed ? "8px 6px" : "6px 4px",
                  }}
                />
              )}
              <div
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: "0.13em",
                  textTransform: "uppercase",
                  color: T.text3,
                  padding: collapsed ? 0 : "10px 6px 5px",
                  opacity: collapsed ? 0 : 1,
                  maxHeight: collapsed ? 0 : 30,
                  overflow: "hidden",
                  transition: "opacity .14s, max-height .28s, padding .28s",
                }}
              >
                {section.label}
              </div>
              {section.items.map((item, ii) => (
                <NavItem
                  key={item.id}
                  item={item}
                  isActive={activePage === item.id}
                  collapsed={collapsed}
                  delay={(si * 3 + ii) * 28}
                  onClick={() => setActivePage(item.id)}
                  onHover={showTip(item.label)}
                  onLeave={() => setTip(null)}
                />
              ))}
            </div>
          ))}
          {sections.length === 0 && (
            <div
              style={{ padding: "14px 8px", color: T.text3, fontSize: 12.5 }}
            >
              No results found
            </div>
          )}
        </nav>

        <div
          style={{
            padding: collapsed ? "10px 8px" : "12px 10px",
            borderTop: `1px solid ${T.sbBorder}`,
            flexShrink: 0,
            background: T.footerBg,
            transition: "padding .3s",
          }}
        >
          <button
            type="button"
            className="sb-logout"
            onClick={onLogout}
            aria-label="Log out"
            onMouseEnter={showTip("Log out")}
            onMouseLeave={() => setTip(null)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: collapsed ? 0 : 8,
              width: "100%",
              height: collapsed ? 44 : 42,
              padding: 0,
              borderRadius: 10,
              fontSize: 13.5,
              fontWeight: 600,
            }}
          >
            <span
              className="logout-icon"
              style={{ display: "flex", fontSize: collapsed ? 20 : 17 }}
            >
              {Icons.logout}
            </span>
            <span
              style={{
                display: collapsed ? "none" : "inline",
                whiteSpace: "nowrap",
              }}
            >
              Log out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}

// ─── Mobile drawer ────────────────────────────────────────────────────────────
function MobileDrawer({ activePage, setActivePage, open, onClose, onLogout }) {
  const [searchVal, setSearchVal] = useState("");
  const sections = filterSections(searchVal);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // reset search each time the drawer closes
  useEffect(() => {
    if (!open) setSearchVal("");
  }, [open]);

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 40,
          background: "rgba(15,17,40,0.45)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity .25s",
          backdropFilter: "blur(3px)",
          WebkitBackdropFilter: "blur(3px)",
        }}
      />

      <div
        className="sb-root"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100dvh",
          width: "min(300px, 86vw)",
          zIndex: 50,
          background: T.sbBg,
          borderRight: `1px solid ${T.sbBorder}`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          transform: open ? "translateX(0)" : "translateX(-100%)",
          visibility: open ? "visible" : "hidden",
          transition: "transform .3s cubic-bezier(0.4,0,0.2,1), visibility .3s",
          boxShadow: open ? "4px 0 32px rgba(0,0,0,0.14)" : "none",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            padding:
              "max(14px, env(safe-area-inset-top)) 14px 14px max(14px, env(safe-area-inset-left))",
            borderBottom: `1px solid ${T.sbBorder}`,
            flexShrink: 0,
          }}
        >
          <AcceliaLogo collapsed={false} />
          <button
            type="button"
            className="collapse-btn"
            aria-label="Close menu"
            onClick={onClose}
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              flexShrink: 0,
              fontSize: 17,
            }}
          >
            {Icons.close}
          </button>
        </div>

        <div style={{ padding: "10px 12px 4px", flexShrink: 0 }}>
          {/* 16px keeps iOS Safari from zooming when the field is focused */}
          <SearchBox value={searchVal} onChange={setSearchVal} fontSize={16} />
        </div>

        <nav
          className="sb-scroll"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",
            padding: "4px 8px 8px 12px",
          }}
        >
          {sections.map((section, si) => (
            <div key={section.label}>
              {si > 0 && (
                <div
                  style={{
                    height: 1,
                    background: T.sbBorder,
                    margin: "6px 2px",
                  }}
                />
              )}
              <div
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: "0.13em",
                  textTransform: "uppercase",
                  color: T.text3,
                  padding: "10px 6px 5px",
                }}
              >
                {section.label}
              </div>
              {section.items.map((item, ii) => (
                <NavItem
                  key={item.id}
                  item={item}
                  touch
                  collapsed={false}
                  isActive={activePage === item.id}
                  delay={open ? (si * 3 + ii) * 28 : 0}
                  onClick={() => {
                    setActivePage(item.id);
                    onClose();
                  }}
                />
              ))}
            </div>
          ))}
          {sections.length === 0 && (
            <div style={{ padding: "14px 8px", color: T.text3, fontSize: 13 }}>
              No results found
            </div>
          )}
        </nav>

        <div
          style={{
            padding: "12px 14px calc(14px + env(safe-area-inset-bottom))",
            borderTop: `1px solid ${T.sbBorder}`,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            flexShrink: 0,
            background: T.footerBg,
          }}
        >
          <button
            type="button"
            className="sb-logout"
            onClick={() => {
              onClose();
              setTimeout(onLogout, 180);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              width: "100%",
              height: 46,
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            <span
              className="logout-icon"
              style={{ display: "flex", fontSize: 18 }}
            >
              {Icons.logout}
            </span>
            <span>Log out</span>
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Mobile bottom bar ────────────────────────────────────────────────────────
// Defined at module level so tabs aren't re-mounted on every parent render
// (that used to reset the hamburger animation).
function Tab({ active, label, children, onClick }) {
  return (
    <button
      type="button"
      className="mb-btn"
      onClick={onClick}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        position: "relative",
        padding: "6px 2px",
        color: active ? T.activeText : "var(--text-3)",
      }}
    >
      <span
        className="mb-pill"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 46,
          height: 28,
          borderRadius: 14,
          fontSize: 22,
          background: active ? "var(--sb-hover-bg)" : "transparent",
          transform: active ? "translateY(-1px)" : "none",
        }}
      >
        {children}
      </span>
      <span
        className="mb-label"
        style={{ fontSize: 10.5, fontWeight: active ? 700 : 500 }}
      >
        {label}
      </span>
    </button>
  );
}

function MobileBottomNav({
  activePage,
  setActivePage,
  onMenuToggle,
  drawerOpen,
}) {
  const moreActive =
    drawerOpen || !mobileItems.some((i) => i.id === activePage);

  return (
    <nav
      className="sb-root"
      aria-label="Primary"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        height: "calc(64px + env(safe-area-inset-bottom))",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
        background: T.sbBg,
        borderTop: `1px solid ${T.sbBorder}`,
        zIndex: 30,
        display: "flex",
        alignItems: "stretch",
      }}
    >
      {mobileItems.map((item) => (
        <Tab
          key={item.id}
          active={activePage === item.id && !drawerOpen}
          label={item.label}
          onClick={() => setActivePage(item.id)}
        >
          {item.icon}
        </Tab>
      ))}
      <Tab
        active={moreActive}
        label={drawerOpen ? "Close" : "More"}
        onClick={onMenuToggle}
      >
        <HamburgerIcon isOpen={drawerOpen} size={21} />
      </Tab>
    </nav>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function Sidebar({ activePage, setActivePage }) {
  const isMobile = useIsMobile();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!isMobile) setDrawerOpen(false);
  }, [isMobile]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <>
      <style>{GLOBAL_STYLES}</style>
      {!isMobile ? (
        <DesktopSidebar
          activePage={activePage}
          setActivePage={setActivePage}
          onLogout={handleLogout}
        />
      ) : (
        <>
          <MobileDrawer
            activePage={activePage}
            setActivePage={setActivePage}
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            onLogout={handleLogout}
          />
          <MobileBottomNav
            activePage={activePage}
            setActivePage={setActivePage}
            onMenuToggle={() => setDrawerOpen((v) => !v)}
            drawerOpen={drawerOpen}
          />
        </>
      )}
    </>
  );
}
