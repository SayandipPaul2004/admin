// src/admin/AboutAdmin.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as ContactAdmin.jsx
import { useState, useRef, useEffect, useCallback } from "react";

const API_BASE = `${import.meta.env.VITE_API_URL}/api/about`;
const apiFetch = async (path, method = "GET", body) => {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const res = await fetch(`${API_BASE}${path}`, opts);
  if (!res.ok) throw new Error(`API ${method} ${path} failed: ${res.status}`);
  return res.json();
};
const apiGet = (path) => apiFetch(path);
const apiPut = (path, body) => apiFetch(path, "PUT", body);
const apiPost = (path, body) => apiFetch(path, "POST", body);
const apiDelete = (path) => apiFetch(path, "DELETE");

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
const PlusIcon = ({ size = 18 }) => (
  <Icon size={size} stroke={2.2}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
const CloseIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
const EditIcon = () => (
  <Icon size={15}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
  </Icon>
);
const TrashIcon = () => (
  <Icon size={15}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Icon>
);
const EyeIcon = () => (
  <Icon size={16}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const CheckIcon = () => (
  <Icon size={16} stroke={2.4}>
    <path d="M5 12l5 5 9-10" />
  </Icon>
);
const UploadIcon = () => (
  <Icon size={22} stroke={1.6}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5-8 8" />
  </Icon>
);
const CopyIcon = () => (
  <Icon size={14}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 012-2h9" />
  </Icon>
);
const LayoutIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M3 10h18M9 10v10" />
  </Icon>
);
const BookIcon = () => (
  <Icon size={18}>
    <path d="M5 4h11a2 2 0 012 2v14H7a2 2 0 01-2-2V4z" />
    <path d="M9 8h5M9 12h5" />
  </Icon>
);
const TargetIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.2" />
  </Icon>
);
const EyeScopeIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const CodeIcon = () => (
  <Icon size={18}>
    <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
  </Icon>
);
const BarsIcon = ({ size = 17 }) => (
  <Icon size={size}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </Icon>
);
const GemIcon = ({ size = 17 }) => (
  <Icon size={size}>
    <path d="M6 4h12l4 5-10 11L2 9l4-5z" />
    <path d="M2 9h20M9 4l3 5 3-5M12 20L9 9M12 20l3-11" />
  </Icon>
);

/* ───────────── Toast ───────────── */
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`ab-toast ${toast.type}`} role="status">
      <span className="ab-toast-dot" />
      {toast.msg}
    </div>
  );
}

/* ───────────── Confirm modal ───────────── */
function ConfirmModal({ item, loading, onConfirm, onCancel }) {
  if (!item) return null;
  return (
    <div
      className="ab-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="ab-modal" role="dialog" aria-modal="true">
        <div className="ab-modal-head">
          <div>
            <h2 className="ab-danger-text">Delete {item.label}</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="ab-close" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="ab-modal-body">
          <p className="ab-confirm">
            Are you sure you want to delete this {item.label.toLowerCase()}? It
            will be removed from the website immediately.
          </p>
        </div>
        <div className="ab-modal-foot">
          <button
            className="ab-btn ab-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="ab-btn ab-btn-delete"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting…" : "Yes, delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Inline editable field ───────────── */
function EditField({ label, value, onChange, multiline = false }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef();

  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (editing) ref.current?.focus();
  }, [editing]);

  const save = () => {
    onChange(draft);
    setEditing(false);
  };
  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  return (
    <div className="ab-field">
      <div className="ab-field-row">
        {label ? <label>{label}</label> : <span />}
        {!editing && (
          <button
            type="button"
            className="ab-link"
            onClick={() => setEditing(true)}
          >
            <EditIcon /> Edit
          </button>
        )}
      </div>
      {editing ? (
        <div className="ab-edit-wrap">
          {multiline ? (
            <textarea
              ref={ref}
              className="ab-input ab-textarea"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          ) : (
            <input
              ref={ref}
              className="ab-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          )}
          <div className="ab-edit-btns">
            <button
              type="button"
              className="ab-btn ab-btn-ghost ab-btn-sm"
              onClick={cancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ab-btn ab-btn-primary ab-btn-sm"
              onClick={save}
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="ab-read">
          {value ? <p>{value}</p> : <p className="ab-empty-text">Empty</p>}
        </div>
      )}
    </div>
  );
}

/* ───────────── Section card ───────────── */
function Section({ title, sub, icon, actions, children, delay = 0 }) {
  return (
    <section className="ab-card" style={{ animationDelay: `${delay}ms` }}>
      <div className="ab-sec-head">
        <div className="ab-sec-title">
          <span className="ab-sec-ico">{icon}</span>
          <div>
            <h2>{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
        </div>
        {actions && <div className="ab-sec-actions">{actions}</div>}
      </div>
      <div className="ab-sec-body">{children}</div>
    </section>
  );
}

/* ───────────── Item cards ───────────── */
function StatCard({ stat, index, onEdit, onDelete }) {
  return (
    <article
      className="ab-item"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="ab-item-body">
        <span className="ab-stat-val">{stat.value}</span>
        <span className="ab-stat-label">{stat.label}</span>
      </div>
      <div className="ab-actions">
        <button
          className="ab-btn ab-btn-soft ab-grow"
          onClick={() => onEdit(stat)}
        >
          <EditIcon /> Edit
        </button>
        <button
          className="ab-btn ab-btn-danger"
          onClick={() => onDelete(stat._id)}
          aria-label="Delete stat"
        >
          <TrashIcon /> Delete
        </button>
      </div>
    </article>
  );
}

function ValueCard({ val, index, onEdit, onDelete }) {
  return (
    <article
      className="ab-item"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="ab-item-body">
        <span className="ab-val-ico">{val.icon || "•"}</span>
        <h3 className="ab-item-title">{val.title}</h3>
        {val.desc && <p className="ab-desc">{val.desc}</p>}
      </div>
      <div className="ab-actions">
        <button
          className="ab-btn ab-btn-soft ab-grow"
          onClick={() => onEdit(val)}
        >
          <EditIcon /> Edit
        </button>
        <button
          className="ab-btn ab-btn-danger"
          onClick={() => onDelete(val._id)}
          aria-label="Delete value"
        >
          <TrashIcon /> Delete
        </button>
      </div>
    </article>
  );
}

/* ───────────── Add / edit drawer (stats + values) ───────────── */
const DRAWER_CFG = {
  stat: {
    noun: "stat",
    fields: [
      { key: "value", label: "Value", placeholder: "e.g. 30+", required: true },
      {
        key: "label",
        label: "Label",
        placeholder: "e.g. Clinical trials completed",
        required: true,
      },
    ],
  },
  value: {
    noun: "value",
    fields: [
      { key: "icon", label: "Icon (emoji)", placeholder: "🔬" },
      {
        key: "title",
        label: "Title",
        placeholder: "e.g. Scientific rigour",
        required: true,
      },
      {
        key: "desc",
        label: "Description",
        placeholder: "Short description…",
        multiline: true,
      },
    ],
  },
};

function ItemDrawer({ drawer, setDrawer, saving, onSave, onClose }) {
  const cfg = DRAWER_CFG[drawer.type];
  const set = (k) => (e) =>
    setDrawer((d) => ({ ...d, form: { ...d.form, [k]: e.target.value } }));
  return (
    <>
      <div
        className={`ab-scrim ${drawer.open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`ab-drawer ${drawer.open ? "open" : ""}`}
        aria-hidden={!drawer.open}
        role="dialog"
        aria-modal="true"
      >
        <div className="ab-drawer-head">
          <div>
            <h2>{drawer.id ? `Edit ${cfg.noun}` : `New ${cfg.noun}`}</h2>
            <p>
              {drawer.id
                ? `Update this ${cfg.noun}.`
                : `Add a ${cfg.noun} to the About page.`}
            </p>
          </div>
          <button className="ab-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="ab-drawer-body">
          {cfg.fields.map((f) => (
            <div className="ab-field" key={f.key}>
              <label>
                {f.label} {f.required && <span className="ab-req">*</span>}
              </label>
              {f.multiline ? (
                <textarea
                  className="ab-input ab-textarea"
                  style={{ minHeight: 110 }}
                  placeholder={f.placeholder}
                  value={drawer.form[f.key] || ""}
                  onChange={set(f.key)}
                />
              ) : (
                <input
                  className={`ab-input ${drawer.errors[f.key] ? "has-error" : ""}`}
                  placeholder={f.placeholder}
                  value={drawer.form[f.key] || ""}
                  onChange={set(f.key)}
                  style={f.key === "icon" ? { fontSize: 20 } : undefined}
                />
              )}
              {drawer.errors[f.key] && (
                <span className="ab-error">{drawer.errors[f.key]}</span>
              )}
            </div>
          ))}
        </div>

        <div className="ab-drawer-foot">
          <button
            className="ab-btn ab-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="ab-btn ab-btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving
              ? "Saving…"
              : drawer.id
                ? "Save changes"
                : `Add ${cfg.noun}`}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function AboutAdmin() {
  const [data, setData] = useState({
    hero: { badge: "", heading: "", subheading: "" },
    story: { badge: "", heading: "", body1: "", body2: "", image: null },
    stats: [],
    mission: "",
    vision: "",
    values: [],
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [storyImgPreview, setStoryImgPreview] = useState(null);
  const [tab, setTab] = useState("content");
  const [heroOpen, setHeroOpen] = useState(false);
  const [drawer, setDrawer] = useState({
    open: false,
    type: "stat",
    id: null,
    form: {},
    errors: {},
  });
  const [drawerSaving, setDrawerSaving] = useState(false);

  const imgRef = useRef();
  const toastTimer = useRef();

  const showToast = useCallback((msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    apiGet("")
      .then(({ data: d }) => {
        if (d) setData(d);
      })
      .catch(() => showToast("Failed to load About data", "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* hero / story / mission / vision (unchanged logic) */
  const updateHero = async (k, v) => {
    const prev = data.hero;
    const updated = { ...prev, [k]: v };
    setData((d) => ({ ...d, hero: updated }));
    try {
      await apiPut("/hero", updated);
      showToast("Hero updated");
    } catch {
      setData((d) => ({ ...d, hero: prev }));
      showToast("Failed to update hero", "error");
    }
  };
  const updateStory = async (k, v) => {
    const prev = data.story;
    const updated = { ...prev, [k]: v };
    setData((d) => ({ ...d, story: updated }));
    try {
      await apiPut("/story", updated);
      showToast("Story updated");
    } catch {
      setData((d) => ({ ...d, story: prev }));
      showToast("Failed to update story", "error");
    }
  };
  const handleStoryImg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = async (ev) => {
      const base64 = ev.target.result;
      setStoryImgPreview(base64);
      await updateStory("image", base64);
    };
    r.readAsDataURL(file);
  };
  const updateMission = async (v) => {
    const prev = data.mission;
    setData((d) => ({ ...d, mission: v }));
    try {
      await apiPut("/mission-vision", { mission: v, vision: data.vision });
      showToast("Mission updated");
    } catch {
      setData((d) => ({ ...d, mission: prev }));
      showToast("Failed to update mission", "error");
    }
  };
  const updateVision = async (v) => {
    const prev = data.vision;
    setData((d) => ({ ...d, vision: v }));
    try {
      await apiPut("/mission-vision", { mission: data.mission, vision: v });
      showToast("Vision updated");
    } catch {
      setData((d) => ({ ...d, vision: prev }));
      showToast("Failed to update vision", "error");
    }
  };

  /* stats */
  const addStat = async (f) => {
    try {
      const { data: newStat } = await apiPost("/stats", f);
      setData((d) => ({ ...d, stats: [...d.stats, newStat] }));
      showToast("Stat added");
      return true;
    } catch {
      showToast("Failed to add stat", "error");
      return false;
    }
  };
  const editStat = async (id, patch) => {
    const prev = data.stats;
    setData((d) => ({
      ...d,
      stats: d.stats.map((s) => (s._id === id ? { ...s, ...patch } : s)),
    }));
    try {
      await apiPut(`/stats/${id}`, patch);
      showToast("Stat updated");
      return true;
    } catch {
      setData((d) => ({ ...d, stats: prev }));
      showToast("Failed to update stat", "error");
      return false;
    }
  };

  /* values */
  const addValue = async (f) => {
    try {
      const { data: newVal } = await apiPost("/values", f);
      setData((d) => ({ ...d, values: [...d.values, newVal] }));
      showToast("Value added");
      return true;
    } catch {
      showToast("Failed to add value", "error");
      return false;
    }
  };
  const editValue = async (id, patch) => {
    const prev = data.values;
    setData((d) => ({
      ...d,
      values: d.values.map((v) => (v._id === id ? { ...v, ...patch } : v)),
    }));
    try {
      await apiPut(`/values/${id}`, patch);
      showToast("Value updated");
      return true;
    } catch {
      setData((d) => ({ ...d, values: prev }));
      showToast("Failed to update value", "error");
      return false;
    }
  };

  /* drawer */
  const openDrawer = (type, item) => {
    const form = item
      ? type === "stat"
        ? { value: item.value || "", label: item.label || "" }
        : {
            icon: item.icon || "",
            title: item.title || "",
            desc: item.desc || "",
          }
      : {};
    setDrawer({ open: true, type, id: item?._id || null, form, errors: {} });
  };
  const closeDrawer = () => setDrawer((d) => ({ ...d, open: false }));

  const saveDrawer = async () => {
    const cfg = DRAWER_CFG[drawer.type];
    const errors = {};
    cfg.fields.forEach((f) => {
      if (f.required && !drawer.form[f.key]?.trim())
        errors[f.key] = `${f.label} is required.`;
    });
    setDrawer((d) => ({ ...d, errors }));
    if (Object.keys(errors).length) return;

    const payload = Object.fromEntries(
      Object.entries(drawer.form).map(([k, v]) => [
        k,
        typeof v === "string" ? v.trim() : v,
      ]),
    );
    setDrawerSaving(true);
    let ok;
    if (drawer.type === "stat")
      ok = drawer.id
        ? await editStat(drawer.id, payload)
        : await addStat(payload);
    else
      ok = drawer.id
        ? await editValue(drawer.id, payload)
        : await addValue(payload);
    setDrawerSaving(false);
    if (ok) closeDrawer();
  };

  /* delete */
  const confirmDelete = async () => {
    const { type, id } = confirmDel;
    setDeleting(true);
    try {
      if (type === "stat") {
        await apiDelete(`/stats/${id}`);
        setData((d) => ({ ...d, stats: d.stats.filter((s) => s._id !== id) }));
      } else {
        await apiDelete(`/values/${id}`);
        setData((d) => ({
          ...d,
          values: d.values.filter((v) => v._id !== id),
        }));
      }
      showToast("Deleted.");
      setConfirmDel(null);
    } catch {
      showToast("Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  /* publish */
  const handlePublish = async () => {
    setSaving(true);
    try {
      await apiPut("/full", data);
      setSaved(true);
      showToast("Changes published to the public site.");
      setTimeout(() => setSaved(false), 3000);
    } catch {
      showToast("Publish failed. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  /* Escape closes top-most layer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (confirmDel) setConfirmDel(null);
      else if (drawer.open) closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmDel, drawer.open]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="ab-page">
        <style>{CSS}</style>
        <div className="ab-skel-head">
          <div className="ab-shimmer" style={{ height: 30, width: 220 }} />
          <div
            className="ab-shimmer"
            style={{ height: 14, width: 320, marginTop: 10 }}
          />
        </div>
        <div
          className="ab-shimmer"
          style={{ height: 46, width: 360, borderRadius: 14, margin: "22px 0" }}
        />
        <div className="ab-stack">
          {[180, 260, 200].map((h, i) => (
            <div
              key={i}
              className="ab-shimmer"
              style={{ height: h, borderRadius: 20 }}
            />
          ))}
        </div>
      </div>
    );
  }

  const storyImg = storyImgPreview || data.story.image;

  return (
    <div className="ab-page">
      <style>{CSS}</style>
      <Toast toast={toast} />

      {/* Header (sticky) */}
      <header className="ab-header">
        <div>
          <h1 className="ab-title">About page</h1>
          <p className="ab-subtitle">
            Edit the content shown on your public About page.
          </p>
        </div>
        <div className="ab-header-btns">
          <a
            href="/about"
            target="_blank"
            rel="noreferrer"
            className="ab-btn ab-btn-ghost ab-top-btn"
          >
            <EyeIcon /> Preview
          </a>
          <button
            className={`ab-btn ab-btn-primary ab-top-btn ${saved ? "is-saved" : ""}`}
            onClick={handlePublish}
            disabled={saving}
          >
            {saving ? (
              "Publishing…"
            ) : saved ? (
              <>
                <CheckIcon /> Published
              </>
            ) : (
              "Publish changes"
            )}
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="ab-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "content"}
          className={tab === "content" ? "on" : ""}
          onClick={() => setTab("content")}
        >
          <LayoutIcon size={16} /> Content
        </button>
        <button
          role="tab"
          aria-selected={tab === "stats"}
          className={tab === "stats" ? "on" : ""}
          onClick={() => setTab("stats")}
        >
          <BarsIcon size={16} /> Stats <em>{data.stats.length}</em>
        </button>
        <button
          role="tab"
          aria-selected={tab === "values"}
          className={tab === "values" ? "on" : ""}
          onClick={() => setTab("values")}
        >
          <GemIcon size={16} /> Values <em>{data.values.length}</em>
        </button>
      </div>

      {/* ═════ CONTENT ═════ */}
      {tab === "content" && (
        <div className="ab-stack">
          {/* Live preview banner */}
          <div className="ab-hero">
            <div className="ab-hero-top">
              <span className="ab-hero-badge">
                {data.hero.badge || "Badge"}
              </span>
              <span className="ab-live">
                <span className="ab-dot" /> Live preview
              </span>
            </div>

            <h2 className="ab-hero-title">
              {data.hero.heading || "Your main heading"}
            </h2>

            {data.hero.subheading && (
              <>
                <p className={`ab-hero-sub ${heroOpen ? "open" : ""}`}>
                  {data.hero.subheading}
                </p>
                {data.hero.subheading.length > 200 && (
                  <button
                    type="button"
                    className="ab-hero-more"
                    onClick={() => setHeroOpen((o) => !o)}
                  >
                    {heroOpen ? "Show less" : "Read more"}
                  </button>
                )}
              </>
            )}

            {data.stats.length > 0 && (
              <div className="ab-hero-stats">
                {data.stats.slice(0, 4).map((s) => (
                  <div key={s._id} className="ab-hero-stat">
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Section
            title="Hero section"
            sub="Public page header"
            icon={<LayoutIcon />}
            delay={0}
          >
            <EditField
              label="Badge text"
              value={data.hero.badge}
              onChange={(v) => updateHero("badge", v)}
            />
            <EditField
              label="Main heading"
              value={data.hero.heading}
              onChange={(v) => updateHero("heading", v)}
            />
            <EditField
              label="Subheading / description"
              value={data.hero.subheading}
              onChange={(v) => updateHero("subheading", v)}
              multiline
            />
          </Section>

          <Section
            title="Our story"
            sub="Origin and background narrative"
            icon={<BookIcon />}
            delay={50}
          >
            <div className="ab-two ab-two-top">
              <div>
                <EditField
                  label="Section badge"
                  value={data.story.badge}
                  onChange={(v) => updateStory("badge", v)}
                />
                <EditField
                  label="Section heading"
                  value={data.story.heading}
                  onChange={(v) => updateStory("heading", v)}
                  multiline
                />
                <EditField
                  label="Paragraph 1"
                  value={data.story.body1}
                  onChange={(v) => updateStory("body1", v)}
                  multiline
                />
                <EditField
                  label="Paragraph 2"
                  value={data.story.body2}
                  onChange={(v) => updateStory("body2", v)}
                  multiline
                />
              </div>
              <div className="ab-field">
                <label>Story image</label>
                {storyImg ? (
                  <div className="ab-photo">
                    <img src={storyImg} alt="Story" />
                    <div className="ab-photo-actions">
                      <button
                        type="button"
                        className="ab-chip ab-chip-main"
                        onClick={() => imgRef.current?.click()}
                      >
                        <EditIcon /> Change
                      </button>
                      <button
                        type="button"
                        className="ab-chip ab-chip-danger"
                        onClick={() => {
                          setStoryImgPreview(null);
                          updateStory("image", null);
                        }}
                      >
                        <TrashIcon /> Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="ab-drop"
                    onClick={() => imgRef.current?.click()}
                  >
                    <span className="ab-drop-icon">
                      <UploadIcon />
                    </span>
                    <strong>Upload story image</strong>
                    <small>PNG, JPG or WebP</small>
                  </button>
                )}
                <input
                  ref={imgRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleStoryImg}
                />
              </div>
            </div>
          </Section>

          <div className="ab-two">
            <Section
              title="Mission"
              sub="Our purpose"
              icon={<TargetIcon />}
              delay={100}
            >
              <EditField
                label=""
                value={data.mission}
                onChange={updateMission}
                multiline
              />
            </Section>
            <Section
              title="Vision"
              sub="Where we are heading"
              icon={<EyeScopeIcon />}
              delay={130}
            >
              <EditField
                label=""
                value={data.vision}
                onChange={updateVision}
                multiline
              />
            </Section>
          </div>

          <Section
            title="Raw data"
            sub="JSON snapshot"
            icon={<CodeIcon />}
            delay={160}
            actions={
              <button
                className="ab-btn ab-btn-ghost ab-btn-sm"
                onClick={() => {
                  navigator.clipboard?.writeText(JSON.stringify(data, null, 2));
                  showToast("JSON copied.");
                }}
              >
                <CopyIcon /> Copy
              </button>
            }
          >
            <pre className="ab-pre">
              {JSON.stringify(
                {
                  hero: data.hero,
                  mission: data.mission,
                  vision: data.vision,
                  statsCount: data.stats.length,
                  valuesCount: data.values.length,
                },
                null,
                2,
              )}
            </pre>
          </Section>
        </div>
      )}

      {/* ═════ STATS ═════ */}
      {tab === "stats" && (
        <>
          <div className="ab-bar">
            <p className="ab-count">
              <strong>{data.stats.length}</strong>{" "}
              {data.stats.length === 1 ? "stat" : "stats"} shown on the public
              site
            </p>
            <button
              className="ab-btn ab-btn-primary"
              onClick={() => openDrawer("stat")}
            >
              <PlusIcon /> Add stat
            </button>
          </div>
          {data.stats.length === 0 ? (
            <div className="ab-empty">
              <div className="ab-empty-icon">
                <BarsIcon size={24} />
              </div>
              <h3>No stats yet</h3>
              <p>
                Add numbers like trials completed or years of experience to show
                on the About page.
              </p>
              <button
                className="ab-btn ab-btn-primary"
                onClick={() => openDrawer("stat")}
              >
                <PlusIcon /> Add stat
              </button>
            </div>
          ) : (
            <section className="ab-grid">
              {data.stats.map((s, i) => (
                <StatCard
                  key={s._id}
                  stat={s}
                  index={i}
                  onEdit={(x) => openDrawer("stat", x)}
                  onDelete={(id) =>
                    setConfirmDel({ type: "stat", id, label: "Stat" })
                  }
                />
              ))}
            </section>
          )}
        </>
      )}

      {/* ═════ VALUES ═════ */}
      {tab === "values" && (
        <>
          <div className="ab-bar">
            <p className="ab-count">
              <strong>{data.values.length}</strong>{" "}
              {data.values.length === 1 ? "value" : "values"} displayed on the
              About page
            </p>
            <button
              className="ab-btn ab-btn-primary"
              onClick={() => openDrawer("value")}
            >
              <PlusIcon /> Add value
            </button>
          </div>
          {data.values.length === 0 ? (
            <div className="ab-empty">
              <div className="ab-empty-icon">
                <GemIcon size={24} />
              </div>
              <h3>No values yet</h3>
              <p>Add the core values that guide your company.</p>
              <button
                className="ab-btn ab-btn-primary"
                onClick={() => openDrawer("value")}
              >
                <PlusIcon /> Add value
              </button>
            </div>
          ) : (
            <section className="ab-grid">
              {data.values.map((v, i) => (
                <ValueCard
                  key={v._id}
                  val={v}
                  index={i}
                  onEdit={(x) => openDrawer("value", x)}
                  onDelete={(id) =>
                    setConfirmDel({ type: "value", id, label: "Value" })
                  }
                />
              ))}
            </section>
          )}
        </>
      )}

      <ItemDrawer
        drawer={drawer}
        setDrawer={setDrawer}
        saving={drawerSaving}
        onSave={saveDrawer}
        onClose={closeDrawer}
      />
      <ConfirmModal
        item={confirmDel}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDel(null)}
      />
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.ab-page, .ab-page *, .ab-overlay, .ab-overlay *, .ab-drawer, .ab-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.ab-page, .ab-overlay, .ab-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.ab-page, .ab-overlay, .ab-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.ab-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
.ab-stack { display: flex; flex-direction: column; gap: 20px; }
/* Header (sticky) */
.ab-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.ab-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.ab-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.ab-header-btns { display: flex; gap: 10px; flex-shrink: 0; }
.ab-top-btn { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; text-decoration: none; }
/* Tabs (segmented) */
.ab-tabs { display: inline-flex; gap: 2px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 4px; margin-bottom: 22px; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.ab-tabs::-webkit-scrollbar { display: none; }
.ab-tabs button { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 16px; border: 0; border-radius: 10px; background: transparent; color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s; }
.ab-tabs button em { font-style: normal; font-size: 11.5px; font-weight: 700; min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); }
.ab-tabs button:hover:not(.on) { background: var(--hover); color: var(--ink); }
.ab-tabs button.on { background: var(--solid); color: var(--on-solid); }
.ab-tabs button.on em { background: rgba(127,127,127,.28); color: var(--on-solid); }
/* Buttons */
.ab-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.ab-btn:focus-visible, .ab-close:focus-visible, .ab-tabs button:focus-visible, .ab-link:focus-visible, .ab-hero-more:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.ab-btn:disabled { opacity: .55; cursor: not-allowed; }
.ab-btn-sm { height: 36px; padding: 0 14px; font-size: 13px; border-radius: 10px; }
.ab-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.ab-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.ab-btn-primary:active:not(:disabled) { transform: scale(.98); }
.ab-btn-primary.is-saved { background: #16A34A; box-shadow: 0 6px 16px -4px rgba(22,163,74,.45); }
.ab-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.ab-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.ab-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.ab-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.ab-btn-soft { background: var(--soft); color: var(--ink-2); }
.ab-btn-soft:hover:not(:disabled) { background: var(--line); color: var(--ink); }
.ab-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.ab-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.ab-grow { flex: 1; }
.ab-link { display: inline-flex; align-items: center; gap: 5px; border: 0; background: none; padding: 4px 8px; margin-right: -8px; border-radius: 8px; color: var(--ink); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: background .15s; }
.ab-link:hover { background: var(--soft); }
/* Section card */
.ab-card { background: var(--card); border: 1px solid var(--line); border-radius: 20px; animation: abRise .45s cubic-bezier(.2,.7,.2,1) both; overflow: hidden; }
.ab-sec-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 24px; border-bottom: 1px solid var(--line-2); background: var(--hover); flex-wrap: wrap; }
.ab-sec-title { display: flex; align-items: center; gap: 12px; min-width: 0; }
.ab-sec-ico { width: 38px; height: 38px; border-radius: 12px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; flex-shrink: 0; }
.ab-sec-title h2 { font-size: 16px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); }
.ab-sec-title p { margin-top: 3px; font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.ab-sec-body { padding: 22px 24px; }
.ab-two { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.ab-two-top { gap: 28px; align-items: start; }
/* Inline edit field */
.ab-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; margin-bottom: 18px; }
.ab-field:last-child { margin-bottom: 0; }
.ab-field > label, .ab-field-row label { font-size: 13px; font-weight: 600; color: var(--ink); }
.ab-field-row { display: flex; align-items: center; justify-content: space-between; min-height: 24px; }
.ab-read { background: var(--hover); border: 1px solid var(--line-2); border-radius: 12px; padding: 12px 14px; min-height: 46px; }
.ab-read p { font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; white-space: pre-wrap; word-break: break-word; }
.ab-read .ab-empty-text { color: var(--ink-3); font-style: italic; }
.ab-edit-wrap { display: flex; flex-direction: column; gap: 10px; animation: abFade .15s ease both; }
.ab-edit-btns { display: flex; gap: 8px; }
/* Form bits */
.ab-req { color: #EF4444; }
.ab-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.ab-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.ab-input.has-error { border-color: #EF4444; }
.ab-input::placeholder { color: var(--ink-3); }
.ab-textarea { height: auto; min-height: 96px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.ab-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
/* Image upload */
.ab-drop { width: 100%; border: 1.5px dashed var(--line); background: var(--hover); border-radius: 16px; padding: 38px 12px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; color: var(--ink-2); transition: border-color .2s, background .2s; }
.ab-drop:hover { border-color: var(--ink-2); background: var(--card); }
.ab-drop-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 6px; }
.ab-drop strong { font-size: 14px; color: var(--ink); font-weight: 700; }
.ab-drop small { font-size: 12.5px; font-weight: 500; }
.ab-photo { position: relative; height: 240px; border-radius: 16px; overflow: hidden; }
.ab-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ab-photo-actions { position: absolute; inset: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; gap: 8px; opacity: 0; transition: opacity .2s; }
.ab-photo:hover .ab-photo-actions, .ab-photo:focus-within .ab-photo-actions { opacity: 1; }
@media (hover: none) { .ab-photo-actions { opacity: 1; background: rgba(15,23,42,.35); } }
.ab-chip { display: inline-flex; align-items: center; gap: 6px; border: 0; height: 36px; padding: 0 14px; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
.ab-chip-main { background: var(--brand); } .ab-chip-danger { background: #EF4444; }
/* Live preview banner */
.ab-hero { position: relative; overflow: hidden; border-radius: 22px; padding: 28px 32px 26px; background: var(--solid); color: var(--on-solid); animation: abRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ab-hero::before { content: ""; position: absolute; top: -140px; right: -100px; width: 380px; height: 380px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--brand) 22%, transparent), transparent 70%); pointer-events: none; }
.ab-hero > * { position: relative; }
.ab-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 22px; flex-wrap: wrap; }
.ab-hero-badge { font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; padding: 6px 14px; border-radius: 999px; background: color-mix(in srgb, var(--on-solid) 10%, transparent); }
.ab-live { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 700; background: color-mix(in srgb, var(--on-solid) 8%, transparent); border-radius: 999px; padding: 6px 12px; }
.ab-dot { width: 7px; height: 7px; border-radius: 50%; background: #22C55E; flex-shrink: 0; animation: abPulse 2s infinite; }
.ab-hero-title { font-size: clamp(30px, 4vw, 44px); font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 14px; }
.ab-hero-sub { max-width: 68ch; font-size: 15.5px; line-height: 1.75; font-weight: 500; color: var(--on-solid); opacity: .68; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
.ab-hero-sub.open { -webkit-line-clamp: unset; display: block; }
.ab-hero-more { margin-top: 10px; border: 0; background: none; padding: 0; font-size: 13px; font-weight: 700; color: var(--on-solid); opacity: .9; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.ab-hero-more:hover { opacity: 1; }
.ab-hero-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); margin-top: 28px; padding-top: 22px; border-top: 1px solid color-mix(in srgb, var(--on-solid) 14%, transparent); }
.ab-hero-stat { padding: 0 20px; border-left: 1px solid color-mix(in srgb, var(--on-solid) 14%, transparent); display: flex; flex-direction: column; gap: 6px; }
.ab-hero-stat:first-child { padding-left: 0; border-left: 0; }
.ab-hero-stat strong { font-size: 30px; font-weight: 800; letter-spacing: -0.02em; line-height: 1; }
.ab-hero-stat span { font-size: 11.5px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; opacity: .55; line-height: 1.4; }
/* Raw data */
.ab-pre { margin: 0; background: var(--hover); border: 1px solid var(--line-2); border-radius: 14px; padding: 16px; font-size: 12px; color: var(--ink-2); overflow: auto; max-height: 200px; line-height: 1.7; font-family: ui-monospace, 'JetBrains Mono', Menlo, monospace !important; }
/* Bar + grid + item cards */
.ab-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
.ab-count { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.ab-count strong { color: var(--ink-2); }
.ab-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.ab-item { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; animation: abRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ab-item:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.ab-item-body { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.ab-stat-val { font-size: 34px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; color: var(--ink); }
.ab-stat-label { font-size: 13.5px; font-weight: 600; color: var(--ink-2); line-height: 1.5; }
.ab-val-ico { width: 46px; height: 46px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; font-size: 24px; margin-bottom: 4px; }
.ab-item-title { font-size: 17px; font-weight: 700; letter-spacing: -0.005em; line-height: 1.4; color: var(--ink); }
.ab-desc { font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; word-break: break-word; }
.ab-actions { display: flex; gap: 8px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.ab-actions .ab-btn { height: 38px; font-size: 13px; border-radius: 10px; }
/* Empty + skeleton */
.ab-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.ab-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.ab-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.ab-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.ab-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: abShimmer 1.4s infinite; border-radius: 10px; }
/* Toast */
.ab-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: abToast .35s cubic-bezier(.2,.7,.2,1) both; }
.ab-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.ab-toast.error .ab-toast-dot { background: #F87171; }
/* Modal */
.ab-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: abFade .2s ease both; }
.ab-modal { background: var(--card); width: 100%; max-width: 420px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: abPop .3s cubic-bezier(.2,.7,.2,1) both; color: var(--ink); border: 1px solid var(--line); }
.ab-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.ab-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ab-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.ab-danger-text { color: #EF4444; }
.ab-modal-body { padding: 4px 26px 22px; }
.ab-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.ab-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.ab-modal-foot .ab-btn { height: 44px; padding: 0 22px; }
.ab-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.ab-close:hover { background: var(--line); }
/* Drawer */
.ab-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.ab-scrim.open { opacity: 1; pointer-events: auto; }
.ab-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(480px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.ab-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.ab-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); background: var(--hover); flex-shrink: 0; }
.ab-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ab-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.ab-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 4px; }
.ab-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.ab-drawer-foot .ab-btn { flex: 1; height: 46px; }
/* Dark mode */
:root[data-theme="dark"] .ab-page, :root[data-theme="dark"] .ab-overlay, :root[data-theme="dark"] .ab-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .ab-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .ab-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .ab-btn-primary.is-saved { background: #16A34A; }
:root[data-theme="dark"] .ab-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .ab-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .ab-toast { background: #262626; }
:root[data-theme="dark"] .ab-overlay, :root[data-theme="dark"] .ab-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .ab-item:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .ab-drawer { box-shadow: -24px 0 60px -20px rgba(0,0,0,.8); }
/* Animations */
@keyframes abRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes abFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes abPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes abSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes abToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes abShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes abPulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
/* Responsive */
@media (max-width: 1024px) { .ab-page { --pad-x: 24px; --pad-t: 28px; } }
@media (max-width: 860px) { .ab-two, .ab-two-top { grid-template-columns: 1fr; } }
@media (max-width: 760px) {
  .ab-header { flex-direction: column; align-items: stretch; gap: 12px; }
  .ab-header-btns { width: 100%; }
  .ab-header-btns .ab-top-btn { flex: 1; }
}
@media (max-width: 640px) {
  .ab-page { --pad-x: 14px; --pad-t: 16px; }
  .ab-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .ab-title { font-size: 21px; } .ab-subtitle { display: none; }
  .ab-top-btn { height: 42px; padding: 0 12px; font-size: 13px; border-radius: 12px; }
  .ab-tabs { display: flex; width: 100%; margin-bottom: 18px; }
  .ab-tabs button { flex: 1; justify-content: center; padding: 0 10px; }
  .ab-sec-head { padding: 14px 16px; }
  .ab-sec-body { padding: 18px 16px; }
  .ab-hero { padding: 22px 18px; }
  .ab-hero-stats { grid-template-columns: 1fr 1fr; gap: 18px 0; }
  .ab-hero-stat:nth-child(odd) { padding-left: 0; border-left: 0; }
  .ab-grid { grid-template-columns: 1fr; gap: 14px; }
  .ab-item { padding: 18px; border-radius: 18px; }
  .ab-photo { height: 200px; }
  .ab-bar .ab-btn { width: 100%; }
  .ab-overlay { align-items: flex-end; padding: 0; }
  .ab-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: abSheet; }
  .ab-modal-head, .ab-modal-body, .ab-modal-foot { padding-left: 20px; padding-right: 20px; }
  .ab-modal-foot .ab-btn { flex: 1; }
  .ab-drawer { width: 100vw; }
  .ab-drawer-head, .ab-drawer-body, .ab-drawer-foot { padding-left: 18px; padding-right: 18px; }
}
@media (prefers-reduced-motion: reduce) { .ab-page *, .ab-overlay *, .ab-drawer *, .ab-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;
