// src/admin/Settings.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as ContactAdmin.jsx
import { useState, useEffect, useRef } from "react";

/* ───────────── Config ───────────── */
const DEFAULTS = {
  profile: {
    orgName: "Accelia Clinical Solutions",
    email: "admin@accelia.in",
    phone: "+91 98300 00000",
    website: "https://accelia.in",
    bio: "Leading clinical research organization focused on innovative trial management.",
    logo: null,
  },
  notifs: {
    emailNotifs: true,
    smsNotifs: false,
    trialAlerts: true,
    jobAlerts: true,
    weeklyDigest: false,
    systemAlerts: true,
  },
  security: {
    twoFactor: false,
    sessionTimeout: true,
    loginAlerts: true,
    apiAccess: false,
    ipRestriction: false,
  },
  portal: {
    publicPortal: true,
    allowRegistration: true,
    autoPublish: false,
    seoEnabled: true,
    maintenanceMode: false,
    analyticsEnabled: true,
  },
};

const PORTAL_DEFAULTS = {
  publicPortal: true,
  allowRegistration: true,
  autoPublish: false,
  seoEnabled: true,
  maintenanceMode: false,
  analyticsEnabled: true,
};

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security" },
  { id: "portal", label: "Portal" },
  { id: "danger", label: "Danger zone" },
];

const NOTIF_GROUPS = [
  {
    title: "Channels",
    items: [
      {
        key: "emailNotifs",
        label: "Email notifications",
        desc: "Receive updates and alerts via email.",
      },
      {
        key: "smsNotifs",
        label: "SMS notifications",
        desc: "Critical alerts sent to your registered phone.",
      },
    ],
  },
  {
    title: "Activity alerts",
    items: [
      {
        key: "trialAlerts",
        label: "Clinical trial alerts",
        desc: "Notify me when a trial’s status changes.",
      },
      {
        key: "jobAlerts",
        label: "Job application alerts",
        desc: "Notify me when a new application is submitted.",
      },
      {
        key: "systemAlerts",
        label: "System alerts",
        desc: "Platform health and error notifications.",
      },
    ],
  },
  {
    title: "Summaries",
    items: [
      {
        key: "weeklyDigest",
        label: "Weekly digest",
        desc: "A summary email every Monday morning.",
      },
    ],
  },
];

const SECURITY_ITEMS = [
  {
    key: "twoFactor",
    label: "Two-factor authentication",
    desc: "Require a verification code on every login.",
  },
  {
    key: "loginAlerts",
    label: "Login alerts",
    desc: "Email me when a new device logs in.",
  },
  {
    key: "sessionTimeout",
    label: "Session timeout",
    desc: "Auto-logout after 30 minutes of inactivity.",
  },
  {
    key: "apiAccess",
    label: "API access",
    desc: "Allow external integrations via the REST API.",
  },
  {
    key: "ipRestriction",
    label: "IP restriction",
    desc: "Limit access to approved IP ranges only.",
  },
];

const PORTAL_ITEMS = [
  {
    key: "publicPortal",
    label: "Public portal",
    desc: "Make your research portal publicly accessible.",
  },
  {
    key: "allowRegistration",
    label: "Public registration",
    desc: "Let visitors create accounts on the portal.",
  },
  {
    key: "autoPublish",
    label: "Auto-publish jobs",
    desc: "Automatically publish approved job listings.",
  },
  {
    key: "seoEnabled",
    label: "SEO optimization",
    desc: "Enable meta tags and structured data.",
  },
  {
    key: "analyticsEnabled",
    label: "Analytics tracking",
    desc: "Enable page-view and event analytics.",
  },
  {
    key: "maintenanceMode",
    label: "Maintenance mode",
    desc: "Take the portal offline for maintenance.",
    danger: true,
  },
];

/* ───────────── Icons ───────────── */
const Icon = ({ size = 16, stroke = 1.7, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const CloseIcon = () => (
  <Icon size={18}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
const CheckIcon = ({ size = 13 }) => (
  <Icon size={size} stroke={3}>
    <path d="M5 12l5 5 9-10" />
  </Icon>
);
const EyeIcon = ({ open }) => (
  <Icon size={17}>
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M17.9 17.9A10.1 10.1 0 0112 20c-7 0-10-8-10-8a17 17 0 014.1-5.2M9.9 4.2A9.7 9.7 0 0112 4c7 0 10 8 10 8a17 17 0 01-2.2 3.4" />
        <path d="M1 1l22 22" />
      </>
    )}
  </Icon>
);
const AlertIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M12 3l10 18H2L12 3z" />
    <path d="M12 10v4M12 17.5h.01" />
  </Icon>
);
const CameraIcon = () => (
  <Icon size={15}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
);
const FlaskIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 001.3 2.2h12.4a1.5 1.5 0 001.3-2.2L14 9V3" />
    <path d="M7.5 15h9" />
  </Icon>
);
const PinIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const BriefcaseIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
  </Icon>
);

/* ───────────── Parts ───────────── */
function Switch({ checked, onChange, danger, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`se-switch ${checked ? "on" : ""} ${danger ? "danger" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  hint,
  error,
  autoComplete,
}) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <div className="se-field">
      <label>{label}</label>
      <div className="se-input-wrap">
        <input
          className={`se-input ${error ? "has-error" : ""} ${isPw ? "has-eye" : ""}`}
          type={isPw && show ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        {isPw && (
          <button
            type="button"
            className="se-eye"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
          >
            <EyeIcon open={show} />
          </button>
        )}
      </div>
      {error ? (
        <span className="se-error">{error}</span>
      ) : hint ? (
        <span className="se-hint">{hint}</span>
      ) : null}
    </div>
  );
}

function Card({ title, desc, children, danger }) {
  return (
    <section className={`se-card ${danger ? "is-danger" : ""}`}>
      {title && (
        <header className="se-card-head">
          <h3>{title}</h3>
          {desc && <p>{desc}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

function Row({ label, desc, children }) {
  return (
    <div className="se-row">
      <div className="se-row-text">
        <strong>{label}</strong>
        {desc && <span>{desc}</span>}
      </div>
      <div className="se-row-ctl">{children}</div>
    </div>
  );
}

function ConfirmModal({ cfg, onClose, onConfirm, loading }) {
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const blocked = cfg.requireText && typed.trim() !== cfg.requireText;
  return (
    <div
      className="se-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="se-modal" role="dialog" aria-modal="true">
        <div className="se-modal-head">
          <div>
            <h2 className="se-danger-text">{cfg.title}</h2>
            <p>This action may not be reversible.</p>
          </div>
          <button className="se-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="se-modal-body">
          <p className="se-confirm">{cfg.message}</p>
          {cfg.requireText && (
            <div className="se-field" style={{ marginTop: 16 }}>
              <label>
                Type <strong className="se-mono">{cfg.requireText}</strong> to
                confirm
              </label>
              <input
                className="se-input"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={cfg.requireText}
                autoFocus
              />
            </div>
          )}
        </div>
        <div className="se-modal-foot">
          <button
            className="se-btn se-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="se-btn se-btn-delete"
            onClick={onConfirm}
            disabled={loading || blocked}
          >
            {loading ? "Working…" : cfg.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Password helpers ───────────── */
const pwRules = (pw) => [
  { ok: pw.length >= 8, label: "At least 8 characters" },
  { ok: /[A-Z]/.test(pw), label: "One uppercase letter" },
  { ok: /\d/.test(pw), label: "One number" },
];
const pwScore = (pw) => {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return pw.length < 8 ? 1 : Math.max(s, 2);
};
const PW_LABEL = ["", "Weak", "Fair", "Good", "Strong"];

/* ───────────── Page ───────────── */
export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");

  const [saved, setSaved] = useState(DEFAULTS);
  const [profile, setProfile] = useState(DEFAULTS.profile);
  const [notifs, setNotifs] = useState(DEFAULTS.notifs);
  const [security, setSecurity] = useState(DEFAULTS.security);
  const [portal, setPortal] = useState(DEFAULTS.portal);
  const [saving, setSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  const [confirmCfg, setConfirmCfg] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef();
  const logoRef = useRef();
  const tabsRef = useRef();

  // Keep the active pill centered when the tab row scrolls (mobile)
  useEffect(() => {
    tabsRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeTab]);

  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const current = { profile, notifs, security, portal };
  const dirty = JSON.stringify(current) !== JSON.stringify(saved);

  const setProf = (k) => (v) => setProfile((s) => ({ ...s, [k]: v }));
  const setN = (k) => (v) => setNotifs((s) => ({ ...s, [k]: v }));
  const setSec = (k) => (v) => setSecurity((s) => ({ ...s, [k]: v }));
  const setP = (k) => (v) => setPortal((s) => ({ ...s, [k]: v }));
  const setPw = (k) => (v) => {
    setPwErrors((e) => ({ ...e, [k]: undefined }));
    setPasswords((s) => ({ ...s, [k]: v }));
  };

  /* NOTE: saving is simulated. Replace the timeout with your API call. */
  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaved(current);
    setSaving(false);
    showToast("Settings saved.");
  };

  const handleDiscard = () => {
    setProfile(saved.profile);
    setNotifs(saved.notifs);
    setSecurity(saved.security);
    setPortal(saved.portal);
  };

  const onLogo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024)
      return showToast("Logo must be under 2 MB.", "error");
    const reader = new FileReader();
    reader.onload = (ev) => setProf("logo")(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updatePassword = async () => {
    const e = {};
    if (!passwords.current) e.current = "Enter your current password.";
    if (!pwRules(passwords.next).every((r) => r.ok))
      e.next = "Password doesn’t meet the requirements.";
    if (passwords.confirm !== passwords.next)
      e.confirm = "Passwords don’t match.";
    setPwErrors(e);
    if (Object.keys(e).length) return;
    setPwSaving(true);
    await new Promise((r) => setTimeout(r, 700)); // replace with API call
    setPwSaving(false);
    setPasswords({ current: "", next: "", confirm: "" });
    showToast("Password updated.");
  };

  const runConfirm = async () => {
    setConfirmLoading(true);
    await new Promise((r) => setTimeout(r, 500)); // replace with API call
    confirmCfg.onDone?.();
    setConfirmLoading(false);
    setConfirmCfg(null);
  };

  const dangerActions = [
    {
      label: "Clear all cache",
      desc: "Flush platform cache and temporary files.",
      btn: "Clear cache",
      onClick: () => showToast("Cache cleared."),
    },
    {
      label: "Export all data",
      desc: "Download a full JSON export of your platform data.",
      btn: "Export",
      onClick: () => showToast("Export started."),
    },
    {
      label: "Reset portal settings",
      desc: "Restore all portal settings to their defaults.",
      btn: "Reset",
      destructive: true,
      onClick: () =>
        setConfirmCfg({
          title: "Reset portal settings",
          message:
            "All portal toggles will be restored to their default values.",
          confirmLabel: "Yes, reset",
          onDone: () => {
            setPortal(PORTAL_DEFAULTS);
            setSaved((s) => ({ ...s, portal: PORTAL_DEFAULTS }));
            showToast("Portal settings reset.");
          },
        }),
    },
    {
      label: "Delete organization",
      desc: "Permanently delete this organization and all of its data.",
      btn: "Delete org",
      destructive: true,
      onClick: () =>
        setConfirmCfg({
          title: "Delete organization",
          message:
            "This will permanently delete the organization and all of its data. This cannot be undone.",
          confirmLabel: "Delete organization",
          requireText: profile.orgName,
          onDone: () => showToast("Deletion requested."),
        }),
    },
  ];

  const stats = [
    { label: "Total trials", val: 130, tone: "neutral", Ic: FlaskIcon },
    { label: "Locations", val: 24, tone: "green", Ic: PinIcon },
    { label: "Open jobs", val: 31, tone: "amber", Ic: BriefcaseIcon },
  ];

  const score = pwScore(passwords.next);
  const initials = (profile.orgName || "AC").trim().slice(0, 2).toUpperCase();

  return (
    <div className="se-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`se-toast ${toast.type}`} role="status">
          <span className="se-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="se-header">
        <div>
          <h1 className="se-title">Settings</h1>
          <p className="se-subtitle">
            Manage your organization, alerts, security and portal preferences.
          </p>
        </div>
      </header>

      {/* Tabs (pills) */}
      <div className="se-tabs" role="tablist" ref={tabsRef}>
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={activeTab === t.id}
            className={`${activeTab === t.id ? "on" : ""} ${t.id === "danger" ? "is-danger" : ""}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="se-content" key={activeTab}>
        {/* ═════ PROFILE ═════ */}
        {activeTab === "profile" && (
          <>
            <div className="se-stats">
              {stats.map(({ label, val, tone, Ic }) => (
                <div key={label} className={`se-stat tone-${tone}`}>
                  <span className="se-stat-ic">
                    <Ic size={18} />
                  </span>
                  <span className="se-stat-text">
                    <span className="se-stat-label">{label}</span>
                    <span className="se-stat-val">{val}</span>
                  </span>
                </div>
              ))}
            </div>

            <Card
              title="Branding"
              desc="How your organization appears across the platform."
            >
              <div className="se-card-body">
                <div className="se-logo">
                  <div className="se-logo-tile">
                    {profile.logo ? (
                      <img src={profile.logo} alt="Organization logo" />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>
                  <div className="se-logo-actions">
                    <button
                      className="se-btn se-btn-soft"
                      onClick={() => logoRef.current?.click()}
                    >
                      <CameraIcon />{" "}
                      {profile.logo ? "Change logo" : "Upload logo"}
                    </button>
                    {profile.logo && (
                      <button
                        className="se-btn se-btn-ghost"
                        onClick={() => setProf("logo")(null)}
                      >
                        Remove
                      </button>
                    )}
                    <input
                      ref={logoRef}
                      type="file"
                      accept="image/png,image/svg+xml,image/jpeg,image/webp"
                      hidden
                      onChange={onLogo}
                    />
                  </div>
                  <p className="se-hint se-logo-hint">
                    PNG or SVG, up to 2 MB.
                  </p>
                </div>
                <Field
                  label="Organization name"
                  value={profile.orgName}
                  onChange={setProf("orgName")}
                />
              </div>
            </Card>

            <Card
              title="Contact details"
              desc="Used for emails and public contact info."
            >
              <div className="se-card-body">
                <div className="se-two">
                  <Field
                    label="Admin email"
                    type="email"
                    value={profile.email}
                    onChange={setProf("email")}
                  />
                  <Field
                    label="Phone"
                    type="tel"
                    value={profile.phone}
                    onChange={setProf("phone")}
                  />
                </div>
                <Field
                  label="Website"
                  type="url"
                  value={profile.website}
                  onChange={setProf("website")}
                />
              </div>
            </Card>

            <Card
              title="About"
              desc="A short description shown on your website."
            >
              <div className="se-card-body">
                <div className="se-field">
                  <label>Bio / description</label>
                  <textarea
                    className="se-input se-textarea"
                    rows={4}
                    maxLength={300}
                    value={profile.bio}
                    onChange={(e) => setProf("bio")(e.target.value)}
                  />
                  <span className="se-hint se-count">
                    {profile.bio.length}/300
                  </span>
                </div>
              </div>
            </Card>
          </>
        )}

        {/* ═════ NOTIFICATIONS ═════ */}
        {activeTab === "notifications" &&
          NOTIF_GROUPS.map((g) => (
            <Card key={g.title} title={g.title}>
              {g.items.map((it) => (
                <Row key={it.key} label={it.label} desc={it.desc}>
                  <Switch
                    checked={notifs[it.key]}
                    onChange={setN(it.key)}
                    label={it.label}
                  />
                </Row>
              ))}
            </Card>
          ))}

        {/* ═════ SECURITY ═════ */}
        {activeTab === "security" && (
          <>
            <Card
              title="Authentication"
              desc="Protect access to your admin account."
            >
              {SECURITY_ITEMS.map((it) => (
                <Row key={it.key} label={it.label} desc={it.desc}>
                  <Switch
                    checked={security[it.key]}
                    onChange={setSec(it.key)}
                    label={it.label}
                  />
                </Row>
              ))}
            </Card>

            <Card
              title="Change password"
              desc="Use a strong password you don’t use anywhere else."
            >
              <div className="se-card-body">
                <Field
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  value={passwords.current}
                  onChange={setPw("current")}
                  placeholder="••••••••"
                  error={pwErrors.current}
                />
                <div className="se-two">
                  <Field
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.next}
                    onChange={setPw("next")}
                    placeholder="••••••••"
                    error={pwErrors.next}
                  />
                  <Field
                    label="Confirm new password"
                    type="password"
                    autoComplete="new-password"
                    value={passwords.confirm}
                    onChange={setPw("confirm")}
                    placeholder="••••••••"
                    error={pwErrors.confirm}
                  />
                </div>

                {passwords.next && (
                  <div className="se-strength">
                    <div className="se-bars">
                      {[1, 2, 3, 4].map((n) => (
                        <span
                          key={n}
                          className={n <= score ? `on s${score}` : ""}
                        />
                      ))}
                    </div>
                    <strong className={`s${score}`}>{PW_LABEL[score]}</strong>
                  </div>
                )}
                {passwords.next && (
                  <ul className="se-rules">
                    {pwRules(passwords.next).map((r) => (
                      <li key={r.label} className={r.ok ? "ok" : ""}>
                        <span>{r.ok && <CheckIcon size={11} />}</span>
                        {r.label}
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  className="se-btn se-btn-primary"
                  onClick={updatePassword}
                  disabled={pwSaving || !passwords.current || !passwords.next}
                >
                  {pwSaving ? "Updating…" : "Update password"}
                </button>
              </div>
            </Card>
          </>
        )}

        {/* ═════ PORTAL ═════ */}
        {activeTab === "portal" && (
          <Card
            title="Portal configuration"
            desc="Control how visitors see and use your research portal."
          >
            {PORTAL_ITEMS.map((it) => (
              <Row key={it.key} label={it.label} desc={it.desc}>
                <Switch
                  checked={portal[it.key]}
                  onChange={setP(it.key)}
                  danger={it.danger}
                  label={it.label}
                />
              </Row>
            ))}
            {portal.maintenanceMode && (
              <div className="se-banner">
                <AlertIcon size={17} />
                Maintenance mode is on. The portal is offline for visitors.
              </div>
            )}
          </Card>
        )}

        {/* ═════ DANGER ═════ */}
        {activeTab === "danger" && (
          <Card
            title="Danger zone"
            desc="These actions affect your whole platform. Proceed with care."
            danger
          >
            {dangerActions.map((a) => (
              <Row key={a.label} label={a.label} desc={a.desc}>
                <button
                  className={`se-btn ${a.destructive ? "se-btn-danger" : "se-btn-soft"}`}
                  onClick={a.onClick}
                >
                  {a.btn}
                </button>
              </Row>
            ))}
          </Card>
        )}
      </div>

      {/* Unsaved changes bar */}
      <div className={`se-savebar ${dirty ? "show" : ""}`} aria-hidden={!dirty}>
        <div className="se-savebar-inner">
          <span className="se-savebar-text">
            <span className="se-pulse" />
            You have unsaved changes
          </span>
          <div className="se-savebar-actions">
            <button
              className="se-btn se-btn-ghost"
              onClick={handleDiscard}
              disabled={saving}
              tabIndex={dirty ? 0 : -1}
            >
              Discard
            </button>
            <button
              className="se-btn se-btn-primary"
              onClick={handleSave}
              disabled={saving}
              tabIndex={dirty ? 0 : -1}
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      </div>

      {confirmCfg && (
        <ConfirmModal
          cfg={confirmCfg}
          loading={confirmLoading}
          onClose={() => setConfirmCfg(null)}
          onConfirm={runConfirm}
        />
      )}
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.se-page, .se-page *, .se-overlay, .se-overlay * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
.se-mono { font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace !important; }
:where(.se-page, .se-overlay) :where(h1, h2, h3, h4, p) { margin: 0; }
.se-page, .se-overlay {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.se-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 140px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
/* Header (sticky) */
.se-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.se-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.se-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
/* Tabs (pills) */
.se-tabs { display: flex; gap: 8px; margin-bottom: 22px; padding: 2px; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; }
.se-tabs::-webkit-scrollbar { display: none; }
.se-tabs button { flex-shrink: 0; height: 38px; padding: 0 18px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; white-space: nowrap; scroll-snap-align: center; transition: background .2s, color .2s, border-color .2s; }
.se-tabs button:hover:not(.on) { background: var(--hover); color: var(--ink); }
.se-tabs button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.se-tabs button.is-danger:not(.on) { color: #DC2626; border-color: rgba(239,68,68,.3); }
.se-tabs button.is-danger:hover:not(.on) { background: rgba(239,68,68,.1); }
.se-tabs button.is-danger.on { background: #EF4444; border-color: #EF4444; color: #fff; }
.se-tabs button:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.se-content { max-width: 880px; animation: seRise .35s cubic-bezier(.2,.7,.2,1) both; }
/* Buttons */
.se-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 18px; height: 40px; white-space: nowrap; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.se-btn:focus-visible, .se-close:focus-visible, .se-switch:focus-visible, .se-eye:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.se-btn:disabled { opacity: .55; cursor: not-allowed; }
.se-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.se-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.se-btn-primary:active:not(:disabled) { transform: scale(.98); }
.se-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.se-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.se-btn-soft { background: var(--soft); color: var(--ink-2); }
.se-btn-soft:hover:not(:disabled) { background: var(--line); color: var(--ink); }
.se-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.se-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.se-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.se-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
/* Stats */
.se-stats { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 20px; }
.se-stat { display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 18px; min-width: 190px; }
.se-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 12%, transparent); color: var(--c); flex-shrink: 0; }
.se-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.se-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.se-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.se-stat.tone-neutral { --c: var(--ink-2); } .se-stat.tone-green { --c: #16A34A; } .se-stat.tone-amber { --c: #D97706; }
/* Cards */
.se-card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; margin-bottom: 20px; overflow: hidden; }
.se-card.is-danger { border-color: rgba(239,68,68,.35); }
.se-card-head { padding: 20px 26px 16px; border-bottom: 1px solid var(--line-2); background: var(--hover); }
.se-card-head h3 { font-size: 16px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); }
.se-card-head p { margin-top: 4px; font-size: 13.5px; color: var(--ink-3); font-weight: 500; }
.se-card.is-danger .se-card-head { background: rgba(239,68,68,.06); }
.se-card.is-danger .se-card-head h3 { color: #DC2626; }
.se-card-body { padding: 22px 26px 24px; display: flex; flex-direction: column; gap: 18px; }
/* Rows */
.se-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 16px 26px; border-bottom: 1px solid var(--line-2); transition: background .18s; }
.se-row:last-child { border-bottom: 0; }
.se-row:hover { background: var(--hover); }
.se-row-text { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.se-row-text strong { font-size: 14.5px; font-weight: 600; color: var(--ink); }
.se-row-text span { font-size: 13px; color: var(--ink-3); font-weight: 500; line-height: 1.5; }
.se-row-ctl { flex-shrink: 0; }
/* Switch */
.se-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; border: 0; background: #CBD5E1; cursor: pointer; flex-shrink: 0; transition: background .25s; padding: 0; }
.se-switch.on { background: var(--solid); }
.se-switch.danger.on { background: #EF4444; }
.se-switch span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--card); box-shadow: 0 1px 4px rgba(0,0,0,.25); transition: transform .25s cubic-bezier(.34,1.56,.64,1); }
.se-switch.on span { transform: translateX(20px); }
.se-switch.danger.on span { background: #fff; }
/* Fields */
.se-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.se-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.se-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.se-input-wrap { position: relative; }
.se-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.se-input.has-eye { padding-right: 46px; }
.se-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.se-input.has-error { border-color: #EF4444; }
.se-input::placeholder { color: var(--ink-3); }
.se-textarea { height: auto; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.se-eye { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border: 0; background: none; color: var(--ink-3); border-radius: 10px; display: grid; place-items: center; cursor: pointer; transition: color .15s, background .15s; }
.se-eye:hover { color: var(--ink); background: var(--soft); }
.se-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.se-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.se-count { text-align: right; }
/* Logo */
.se-logo { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.se-logo-tile { width: 72px; height: 72px; border-radius: 20px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; font-size: 24px; font-weight: 700; overflow: hidden; box-shadow: 0 0 0 1px var(--line); flex-shrink: 0; }
.se-logo-tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.se-logo-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.se-logo-hint { width: 100%; margin: -4px 0 0; }
/* Password */
.se-strength { display: flex; align-items: center; gap: 12px; margin-top: -4px; }
.se-bars { flex: 1; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.se-bars span { height: 6px; border-radius: 99px; background: var(--line); transition: background .3s; }
.se-bars span.on.s1 { background: #EF4444; } .se-bars span.on.s2 { background: #F59E0B; } .se-bars span.on.s3 { background: #0EA5E9; } .se-bars span.on.s4 { background: #16A34A; }
.se-strength strong { font-size: 13px; font-weight: 700; min-width: 52px; text-align: right; }
.se-strength strong.s1 { color: #EF4444; } .se-strength strong.s2 { color: #D97706; } .se-strength strong.s3 { color: #0284C7; } .se-strength strong.s4 { color: #16A34A; }
.se-rules { list-style: none; margin: -4px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px 20px; }
.se-rules li { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: var(--ink-3); transition: color .2s; }
.se-rules li span { width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid var(--ink-3); display: grid; place-items: center; color: #fff; transition: all .2s; }
.se-rules li.ok { color: #15803D; }
.se-rules li.ok span { background: #16A34A; border-color: #16A34A; }
.se-card-body > .se-btn { align-self: flex-start; }
.se-banner { display: flex; align-items: center; gap: 10px; margin: 0 26px 22px; padding: 14px 16px; border-radius: 14px; background: rgba(239,68,68,.08); border: 1px solid rgba(239,68,68,.3); color: #B91C1C; font-size: 13.5px; font-weight: 600; animation: seRise .3s ease both; }
.se-banner svg { flex-shrink: 0; }
/* Save bar */
.se-savebar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 50; display: flex; justify-content: center; padding: 0 16px 20px; pointer-events: none; transform: translateY(140%); opacity: 0; transition: transform .35s cubic-bezier(.2,.7,.2,1), opacity .25s; }
.se-savebar.show { transform: none; opacity: 1; }
.se-savebar-inner { display: flex; align-items: center; justify-content: space-between; gap: 18px; width: min(720px, 100%); background: #0F172A; color: #fff; padding: 12px 12px 12px 22px; border-radius: 16px; box-shadow: 0 20px 50px -12px rgba(15,23,42,.5); pointer-events: none; }
.se-savebar.show .se-savebar-inner { pointer-events: auto; }
.se-savebar-text { display: inline-flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; }
.se-pulse { width: 8px; height: 8px; border-radius: 50%; background: #0EA5E9; animation: sePulse 2s infinite; }
.se-savebar-actions { display: flex; gap: 8px; }
.se-savebar .se-btn-ghost { background: rgba(255,255,255,.1); color: #fff; border-color: transparent; }
.se-savebar .se-btn-ghost:hover:not(:disabled) { background: rgba(255,255,255,.18); color: #fff; }
/* Toast */
.se-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: seToast .35s cubic-bezier(.2,.7,.2,1) both; }
.se-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.se-toast.error .se-toast-dot { background: #F87171; }
/* Modal */
.se-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: seFade .2s ease both; }
.se-modal { background: var(--card); width: 100%; max-width: 440px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: sePop .3s cubic-bezier(.2,.7,.2,1) both; color: var(--ink); border: 1px solid var(--line); }
.se-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.se-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.se-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.se-danger-text { color: #EF4444; }
.se-modal-body { padding: 4px 26px 22px; }
.se-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.se-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.se-modal-foot .se-btn { height: 44px; padding: 0 22px; }
.se-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.se-close:hover { background: var(--line); }
/* Dark mode */
:root[data-theme="dark"] .se-page, :root[data-theme="dark"] .se-overlay {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .se-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .se-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .se-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .se-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .se-toast { background: #262626; }
:root[data-theme="dark"] .se-overlay { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .se-tabs button.is-danger:not(.on) { color: #F87171; }
:root[data-theme="dark"] .se-card.is-danger .se-card-head h3 { color: #F87171; }
:root[data-theme="dark"] .se-switch { background: #3A3A3A; }
:root[data-theme="dark"] .se-switch.on span { background: #0A0A0A; }
:root[data-theme="dark"] .se-switch.danger.on span { background: #fff; }
:root[data-theme="dark"] .se-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .se-stat.tone-amber { --c: #FBBF24; }
:root[data-theme="dark"] .se-banner { color: #F87171; }
:root[data-theme="dark"] .se-rules li.ok { color: #4ADE80; }
:root[data-theme="dark"] .se-savebar-inner { background: #1F1F1F; border: 1px solid #333333; }
/* Animations */
@keyframes seRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes seFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sePop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes seSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes seToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes sePulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
/* Responsive */
@media (max-width: 1024px) { .se-page { --pad-x: 24px; --pad-t: 28px; } }
@media (max-width: 640px) {
  .se-page { --pad-x: 14px; --pad-t: 16px; padding-bottom: 150px; }
  .se-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .se-title { font-size: 21px; } .se-subtitle { display: none; }
  .se-tabs { margin: 0 calc(var(--pad-x) * -1) 18px; padding: 2px var(--pad-x); scroll-padding-inline: var(--pad-x);
    -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent);
    mask-image: linear-gradient(90deg, #000 calc(100% - 28px), transparent); }
  .se-tabs button { height: 40px; padding: 0 16px; }
  .se-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .se-stat { flex-direction: column; align-items: flex-start; min-width: 0; padding: 12px; gap: 10px; border-radius: 16px; }
  .se-stat-ic { display: grid; width: 30px; height: 30px; border-radius: 10px; }
  .se-stat-ic svg { width: 15px; height: 15px; }
  .se-stat-text { gap: 2px; }
  .se-stat-label { font-size: 11.5px; }
  .se-stat-val { font-size: 20px; }
  .se-card { border-radius: 18px; }
  .se-card-head { padding: 16px 18px 12px; }
  .se-card-body { padding: 18px; }
  .se-row { padding: 14px 18px; gap: 14px; }
  .se-two { grid-template-columns: 1fr; }
  .se-card-body > .se-two { gap: 18px; }
  .se-input { font-size: 16px; }
  .se-banner { margin: 0 18px 18px; }
  .se-savebar { padding: 0 10px 12px; }
  .se-savebar-inner { padding: 10px 10px 10px 16px; gap: 10px; }
  .se-savebar-text { font-size: 13px; }
  .se-savebar .se-btn { padding: 0 14px; }
  .se-overlay { align-items: flex-end; padding: 0; }
  .se-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: seSheet; }
  .se-modal-head, .se-modal-body, .se-modal-foot { padding-left: 20px; padding-right: 20px; }
  .se-modal-foot .se-btn { flex: 1; }
}
@media (max-width: 420px) {
  .se-savebar-text { display: none; }
  .se-savebar-inner { justify-content: flex-end; }
}
@media (prefers-reduced-motion: reduce) { .se-page *, .se-overlay *, .se-savebar { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;
