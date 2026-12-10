// src/admin/Trials.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as ContactAdmin.jsx
import { useState, useEffect, useMemo, useRef } from "react";

/* ───────────── Config ───────────── */
const PHASES = ["Phase I", "Phase II", "Phase III", "Phase IV"];
const STATUSES = ["Pending", "Recruiting", "Active", "Completed", "Suspended"];

const STATUS_CLASS = {
  Active: "st-green",
  Recruiting: "st-blue",
  Pending: "st-amber",
  Completed: "st-slate",
  Suspended: "st-red",
};

const INITIAL_TRIALS = [
  {
    id: 1,
    trialId: "CT-2024-001",
    name: "Phase III Oncology Study",
    phase: "Phase III",
    status: "Active",
    indication: "Lung Cancer",
    sponsor: "Clinix Medical",
    patients: 120,
    target: 200,
    lead: "Dr. Sarah Chen",
    startDate: "Jan 2024",
    endDate: "Dec 2025",
    sites: 6,
    country: "USA",
    description:
      "A randomized double-blind study evaluating novel immunotherapy combinations in advanced lung cancer patients.",
  },
  {
    id: 2,
    trialId: "CT-2024-002",
    name: "Cardiovascular Prevention Trial",
    phase: "Phase II",
    status: "Recruiting",
    indication: "Hypertension",
    sponsor: "HeartCare Inc.",
    patients: 85,
    target: 150,
    lead: "Dr. Mark Williams",
    startDate: "Mar 2024",
    endDate: "Mar 2026",
    sites: 4,
    country: "UK",
    description:
      "Multi-center trial investigating new antihypertensive agents with reduced side-effect profiles.",
  },
  {
    id: 3,
    trialId: "CT-2024-003",
    name: "Neurological Disorder Study",
    phase: "Phase I",
    status: "Completed",
    indication: "Alzheimer's",
    sponsor: "Clinix Medical",
    patients: 45,
    target: 45,
    lead: "Dr. Priya Mehta",
    startDate: "Sep 2023",
    endDate: "Feb 2024",
    sites: 2,
    country: "India",
    description:
      "First-in-human study assessing safety and tolerability of a novel amyloid-targeting compound.",
  },
  {
    id: 4,
    trialId: "CT-2024-004",
    name: "Immunotherapy Research",
    phase: "Phase II",
    status: "Active",
    indication: "Melanoma",
    sponsor: "BioPharm Ltd",
    patients: 210,
    target: 250,
    lead: "Dr. James Ford",
    startDate: "Feb 2024",
    endDate: "Aug 2025",
    sites: 8,
    country: "Germany",
    description:
      "Combination checkpoint inhibitor therapy evaluated against standard of care in stage III/IV melanoma.",
  },
  {
    id: 5,
    trialId: "CT-2024-005",
    name: "Diabetes Management Protocol",
    phase: "Phase III",
    status: "Pending",
    indication: "Type 2 Diabetes",
    sponsor: "Clinix Medical",
    patients: 0,
    target: 300,
    lead: "Dr. Emily Ross",
    startDate: "May 2024",
    endDate: "May 2027",
    sites: 5,
    country: "Canada",
    description:
      "Evaluating a novel GLP-1 agonist for glycemic control and cardiovascular risk reduction in T2DM patients.",
  },
  {
    id: 6,
    trialId: "CT-2024-006",
    name: "Rare Disease Genomics Study",
    phase: "Phase I",
    status: "Recruiting",
    indication: "Cystic Fibrosis",
    sponsor: "GenCore Therapeutics",
    patients: 18,
    target: 60,
    lead: "Dr. Lena Vogel",
    startDate: "Jun 2024",
    endDate: "Jun 2026",
    sites: 3,
    country: "France",
    description:
      "Gene-therapy-based interventional study targeting CFTR mutations in pediatric and adult CF patients.",
  },
];

const EMPTY_FORM = {
  trialId: "",
  name: "",
  phase: "Phase II",
  status: "Pending",
  indication: "",
  sponsor: "",
  patients: "",
  target: "",
  lead: "",
  startDate: "",
  endDate: "",
  sites: "",
  country: "",
  description: "",
};

const FILTERS = ["All", "Active", "Recruiting", "Pending", "Completed"];

const slug = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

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
const SearchIcon = () => (
  <Icon size={18}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Icon>
);
const CloseIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
const PlusIcon = () => (
  <Icon size={18} stroke={2.2}>
    <path d="M12 5v14M5 12h14" />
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
const FlaskIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 001.3 2.2h12.4a1.5 1.5 0 001.3-2.2L14 9V3" />
    <path d="M7.5 15h9" />
  </Icon>
);
const UsersIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </Icon>
);
const CheckCircleIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const PinIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const CalendarIcon = () => (
  <Icon size={14}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);
const UserIcon = () => (
  <Icon size={14}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-1a6 6 0 0112 0v1" />
  </Icon>
);
const BuildingIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <path d="M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M16 9h2a2 2 0 012 2v10M3 21h18" />
    <path d="M8 7h4M8 11h4M8 15h4" />
  </Icon>
);

/* ───────────── Small parts ───────────── */
const pct = (p, t) => (t > 0 ? Math.min(100, Math.round((p / t) * 100)) : 0);

function Progress({ patients, target }) {
  const value = pct(patients, target);
  const tone = value >= 80 ? "p-green" : value >= 40 ? "p-brand" : "p-amber";
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(value), 120);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className="tr-progress">
      <div className="tr-progress-top">
        <span>Enrollment</span>
        <strong>
          {patients} <small>/ {target}</small>
        </strong>
      </div>
      <div className="tr-bar">
        <div className={`tr-bar-fill ${tone}`} style={{ width: `${w}%` }} />
      </div>
      <span className="tr-progress-pct">{value}% enrolled</span>
    </div>
  );
}

/* ───────────── Trial card ───────────── */
function TrialCard({ trial, index, onEdit, onDelete }) {
  const period =
    trial.startDate && trial.endDate
      ? `${trial.startDate} – ${trial.endDate}`
      : trial.startDate || "";
  return (
    <article
      className="tr-card"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="tr-card-top">
        <div className="tr-badges">
          <span className="tr-id">{trial.trialId}</span>
          <span className={`tr-pill ph-${slug(trial.phase)}`}>
            <span className="tr-dot" />
            {trial.phase}
          </span>
        </div>
        <span
          className={`tr-status ${STATUS_CLASS[trial.status] || "st-slate"}`}
        >
          <span className="tr-dot" />
          {trial.status}
        </span>
      </div>

      <div className="tr-card-body">
        <h3 className="tr-card-title">{trial.name}</h3>
        <p className="tr-sub">
          {trial.indication}
          {trial.sponsor && <span> · {trial.sponsor}</span>}
        </p>
        {trial.description && <p className="tr-desc">{trial.description}</p>}
        <Progress patients={trial.patients || 0} target={trial.target || 0} />
      </div>

      <div className="tr-meta">
        {trial.lead && (
          <span>
            <UserIcon />
            {trial.lead}
          </span>
        )}
        {trial.country && (
          <span>
            <PinIcon />
            {trial.country}
          </span>
        )}
        <span>
          <BuildingIcon />
          {trial.sites || 0} sites
        </span>
        {period && (
          <span>
            <CalendarIcon />
            {period}
          </span>
        )}
      </div>

      <div className="tr-actions">
        <button
          className="tr-btn tr-btn-soft tr-grow"
          onClick={() => onEdit(trial)}
        >
          <EditIcon /> Edit
        </button>
        <button
          className="tr-btn tr-btn-danger"
          onClick={() => onDelete(trial)}
        >
          <TrashIcon /> Delete
        </button>
      </div>
    </article>
  );
}

/* ───────────── Confirm modal ───────────── */
function ConfirmModal({ item, onConfirm, onCancel }) {
  if (!item) return null;
  return (
    <div
      className="tr-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="tr-modal" role="dialog" aria-modal="true">
        <div className="tr-modal-head">
          <div>
            <h2 className="tr-danger-text">Delete trial</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="tr-close" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="tr-modal-body">
          <p className="tr-confirm">
            Are you sure you want to delete <strong>“{item.name}”</strong>? It
            will be removed from the list immediately.
          </p>
        </div>
        <div className="tr-modal-foot">
          <button className="tr-btn tr-btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button className="tr-btn tr-btn-delete" onClick={onConfirm}>
            Yes, delete
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Drawer ───────────── */
function TrialDrawer({ open, editId, form, setForm, errors, onSave, onClose }) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <>
      <div
        className={`tr-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`tr-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="tr-drawer-head">
          <div>
            <h2>{editId ? "Edit trial" : "New trial"}</h2>
            <p>
              {editId
                ? "Update this trial's details."
                : "Register a new clinical trial."}
            </p>
          </div>
          <button className="tr-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="tr-drawer-body">
          <p className="tr-group">Identity</p>
          <div className="tr-two">
            <div className="tr-field">
              <label>
                Trial ID <span className="tr-req">*</span>
              </label>
              <input
                className={`tr-input ${errors.trialId ? "has-error" : ""}`}
                placeholder="CT-2024-XXX"
                value={form.trialId}
                onChange={set("trialId")}
                autoFocus={open}
              />
              {errors.trialId && (
                <span className="tr-error">{errors.trialId}</span>
              )}
            </div>
            <div className="tr-field">
              <label>Phase</label>
              <select
                className="tr-input tr-select"
                value={form.phase}
                onChange={set("phase")}
              >
                {PHASES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="tr-field">
            <label>
              Trial name <span className="tr-req">*</span>
            </label>
            <input
              className={`tr-input ${errors.name ? "has-error" : ""}`}
              placeholder="Full official trial name"
              value={form.name}
              onChange={set("name")}
            />
            {errors.name && <span className="tr-error">{errors.name}</span>}
          </div>

          <p className="tr-group">Medical details</p>
          <div className="tr-two">
            <div className="tr-field">
              <label>Indication</label>
              <input
                className="tr-input"
                placeholder="e.g. Lung Cancer"
                value={form.indication}
                onChange={set("indication")}
              />
            </div>
            <div className="tr-field">
              <label>Sponsor</label>
              <input
                className="tr-input"
                placeholder="Sponsor organization"
                value={form.sponsor}
                onChange={set("sponsor")}
              />
            </div>
          </div>
          <div className="tr-field">
            <label>Description</label>
            <textarea
              className="tr-input tr-textarea"
              placeholder="Brief description of the trial objectives…"
              value={form.description}
              onChange={set("description")}
            />
          </div>

          <p className="tr-group">Operations</p>
          <div className="tr-field">
            <label>Status</label>
            <select
              className="tr-input tr-select"
              value={form.status}
              onChange={set("status")}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="tr-three">
            <div className="tr-field">
              <label>Enrolled</label>
              <input
                className="tr-input"
                type="number"
                min="0"
                placeholder="0"
                value={form.patients}
                onChange={set("patients")}
              />
            </div>
            <div className="tr-field">
              <label>Target</label>
              <input
                className="tr-input"
                type="number"
                min="0"
                placeholder="0"
                value={form.target}
                onChange={set("target")}
              />
            </div>
            <div className="tr-field">
              <label>Sites</label>
              <input
                className="tr-input"
                type="number"
                min="0"
                placeholder="0"
                value={form.sites}
                onChange={set("sites")}
              />
            </div>
          </div>
          <div className="tr-two">
            <div className="tr-field">
              <label>
                Lead researcher <span className="tr-req">*</span>
              </label>
              <input
                className={`tr-input ${errors.lead ? "has-error" : ""}`}
                placeholder="Dr. Full Name"
                value={form.lead}
                onChange={set("lead")}
              />
              {errors.lead && <span className="tr-error">{errors.lead}</span>}
            </div>
            <div className="tr-field">
              <label>Country</label>
              <input
                className="tr-input"
                placeholder="e.g. USA"
                value={form.country}
                onChange={set("country")}
              />
            </div>
          </div>
          <div className="tr-two">
            <div className="tr-field">
              <label>Start date</label>
              <input
                className="tr-input"
                placeholder="Jan 2024"
                value={form.startDate}
                onChange={set("startDate")}
              />
            </div>
            <div className="tr-field">
              <label>End date</label>
              <input
                className="tr-input"
                placeholder="Dec 2025"
                value={form.endDate}
                onChange={set("endDate")}
              />
            </div>
          </div>
        </div>

        <div className="tr-drawer-foot">
          <button className="tr-btn tr-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="tr-btn tr-btn-primary" onClick={onSave}>
            {editId ? "Save changes" : "Create trial"}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function Trials() {
  const [trials, setTrials] = useState(INITIAL_TRIALS);
  const [panel, setPanel] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [deleteItem, setDeleteItem] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  const openNew = () => {
    setEditId(null);
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setPanel(true);
  };
  const openEdit = (t) => {
    setEditId(t.id);
    setForm({
      trialId: t.trialId || "",
      name: t.name || "",
      phase: t.phase || "Phase II",
      status: t.status || "Pending",
      indication: t.indication || "",
      sponsor: t.sponsor || "",
      patients: String(t.patients ?? ""),
      target: String(t.target ?? ""),
      lead: t.lead || "",
      startDate: t.startDate || "",
      endDate: t.endDate || "",
      sites: String(t.sites ?? ""),
      country: t.country || "",
      description: t.description || "",
    });
    setErrors({});
    setPanel(true);
  };
  const closePanel = () => {
    setPanel(false);
    setEditId(null);
  };

  const save = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Trial name is required.";
    if (!form.trialId.trim()) e.trialId = "Trial ID is required.";
    if (!form.lead.trim()) e.lead = "Lead researcher is required.";
    setErrors(e);
    if (Object.keys(e).length) return;

    const payload = {
      ...form,
      trialId: form.trialId.trim(),
      name: form.name.trim(),
      lead: form.lead.trim(),
      patients: parseInt(form.patients) || 0,
      target: parseInt(form.target) || 0,
      sites: parseInt(form.sites) || 0,
    };
    if (editId) {
      setTrials((ts) =>
        ts.map((t) => (t.id === editId ? { ...t, ...payload } : t)),
      );
      showToast("Trial updated.");
    } else {
      setTrials((ts) => [{ ...payload, id: Date.now() }, ...ts]);
      showToast("Trial created.");
    }
    closePanel();
  };

  const confirmDelete = () => {
    setTrials((ts) => ts.filter((t) => t.id !== deleteItem.id));
    setDeleteItem(null);
    showToast("Trial deleted.");
  };

  /* Escape closes the top-most layer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (deleteItem) setDeleteItem(null);
      else if (panel) closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteItem, panel]);

  const counts = useMemo(() => {
    const c = { All: trials.length };
    FILTERS.slice(1).forEach(
      (f) => (c[f] = trials.filter((t) => t.status === f).length),
    );
    return c;
  }, [trials]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trials.filter((t) => {
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.trialId.toLowerCase().includes(q) ||
        (t.indication || "").toLowerCase().includes(q) ||
        (t.lead || "").toLowerCase().includes(q);
      const matchF = filter === "All" || t.status === filter;
      return matchQ && matchF;
    });
  }, [trials, search, filter]);

  const enrolled = trials.reduce((a, t) => a + (t.patients || 0), 0);
  const target = trials.reduce((a, t) => a + (t.target || 0), 0);
  const sites = trials.reduce((a, t) => a + (t.sites || 0), 0);

  // Stat cards — those with a `key` filter the list on click
  const stats = [
    {
      key: "All",
      label: "Total trials",
      val: trials.length,
      tone: "neutral",
      Ic: FlaskIcon,
    },
    {
      key: "Active",
      label: "Active",
      val: counts.Active,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      label: "Enrolled",
      val: `${enrolled}/${target}`,
      tone: "violet",
      Ic: UsersIcon,
    },
    { label: "Total sites", val: sites, tone: "amber", Ic: BuildingIcon },
  ];

  const hasFilters = !!search.trim() || filter !== "All";
  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  return (
    <div className="tr-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`tr-toast ${toast.type}`} role="status">
          <span className="tr-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="tr-header">
        <div>
          <h1 className="tr-title">Clinical trials</h1>
          <p className="tr-subtitle">
            Monitor and manage all clinical research programs.
          </p>
        </div>
        <button className="tr-btn tr-btn-primary tr-add" onClick={openNew}>
          <PlusIcon /> New trial
        </button>
      </header>

      {/* Stats */}
      <section className="tr-stats">
        {stats.map(({ key, label, val, tone, Ic }) => {
          const body = (
            <>
              <span className="tr-stat-ic">
                <Ic size={18} />
              </span>
              <span className="tr-stat-text">
                <span className="tr-stat-label">{label}</span>
                <span className="tr-stat-val">{val}</span>
              </span>
            </>
          );
          if (!key)
            return (
              <div key={label} className={`tr-stat static tone-${tone}`}>
                {body}
              </div>
            );
          const on = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`tr-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
              onClick={() => setFilter(on || key === "All" ? "All" : key)}
            >
              {body}
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="tr-toolbar">
        <div className="tr-toolbar-row">
          <div className="tr-search">
            <SearchIcon />
            <input
              placeholder="Search by name, ID, indication or lead"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="tr-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
        </div>
        <div className="tr-chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={filter === f ? "on" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
              <span className="tr-chip-n">{counts[f]}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="tr-countrow">
        <p className="tr-count">
          Showing <strong>{visible.length}</strong> of {trials.length} trials
        </p>
        {hasFilters && (
          <button className="tr-link" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="tr-empty">
          <div className="tr-empty-icon">
            <FlaskIcon size={24} />
          </div>
          <h3>{trials.length === 0 ? "No trials yet" : "No trials found"}</h3>
          <p>
            {trials.length === 0
              ? "Register your first clinical trial to get started."
              : "Try a different search or status."}
          </p>
          {trials.length === 0 ? (
            <button className="tr-btn tr-btn-primary" onClick={openNew}>
              <PlusIcon /> New trial
            </button>
          ) : (
            <button className="tr-btn tr-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <section className="tr-grid">
          {visible.map((t, i) => (
            <TrialCard
              key={t.id}
              trial={t}
              index={i}
              onEdit={openEdit}
              onDelete={setDeleteItem}
            />
          ))}
        </section>
      )}

      <TrialDrawer
        open={panel}
        editId={editId}
        form={form}
        setForm={setForm}
        errors={errors}
        onSave={save}
        onClose={closePanel}
      />
      <ConfirmModal
        item={deleteItem}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteItem(null)}
      />
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.tr-page, .tr-page *, .tr-overlay, .tr-overlay *, .tr-drawer, .tr-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.tr-page, .tr-overlay, .tr-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.tr-page, .tr-overlay, .tr-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.tr-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
/* Header (sticky) */
.tr-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.tr-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.tr-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
/* Buttons */
.tr-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.tr-btn:focus-visible, .tr-close:focus-visible, .tr-chips button:focus-visible, .tr-stat:focus-visible, .tr-link:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.tr-btn:disabled { opacity: .55; cursor: not-allowed; }
.tr-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.tr-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.tr-btn-primary:active:not(:disabled) { transform: scale(.98); }
.tr-add { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; flex-shrink: 0; }
.tr-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.tr-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.tr-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.tr-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.tr-btn-soft { background: var(--soft); color: var(--ink-2); }
.tr-btn-soft:hover:not(:disabled) { background: var(--line); color: var(--ink); }
.tr-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.tr-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.tr-grow { flex: 1; }
.tr-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.tr-link:hover { text-decoration: underline; }
/* Stats */
.tr-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.tr-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s; }
.tr-stat.static { cursor: default; }
.tr-stat:hover:not(.static) { border-color: var(--ink-3); }
.tr-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.tr-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.tr-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.tr-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.tr-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.tr-stat.tone-neutral { --c: var(--ink-2); } .tr-stat.tone-green { --c: #16A34A; } .tr-stat.tone-amber { --c: #D97706; } .tr-stat.tone-violet { --c: #7C3AED; }
.tr-stat.is-zero .tr-stat-ic, .tr-stat.is-zero .tr-stat-val { color: var(--ink-3); }
/* Toolbar */
.tr-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.tr-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.tr-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.tr-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.tr-search svg { flex-shrink: 0; }
.tr-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.tr-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.tr-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.tr-clear:hover { background: var(--line); }
.tr-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.tr-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s; }
.tr-chips button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.tr-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.tr-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.tr-chips button.on .tr-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.tr-countrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; margin-bottom: 14px; }
.tr-count { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.tr-count strong { color: var(--ink-2); }
/* Grid + cards */
.tr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 440px)); justify-content: start; gap: 20px; align-items: stretch; }
.tr-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, background .2s; animation: trRise .45s cubic-bezier(.2,.7,.2,1) both; }
.tr-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.tr-card-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.tr-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.tr-id { font-size: 12px; font-weight: 700; color: var(--ink-2); background: var(--chip); border-radius: 999px; padding: 5px 12px; white-space: nowrap; }
.tr-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 999px; background: var(--chip); color: var(--ink-2); white-space: nowrap; }
.tr-pill.ph-phase-i { background: #FEF3C7; color: #B45309; } .tr-pill.ph-phase-ii { background: #DBEAFE; color: #1D4ED8; } .tr-pill.ph-phase-iii { background: #EDE9FE; color: #6D28D9; } .tr-pill.ph-phase-iv { background: #DCFCE7; color: #15803D; }
.tr-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.tr-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.st-green { color: #15803D; } .st-blue { color: #1D4ED8; } .st-amber { color: #B45309; } .st-slate { color: var(--ink-2); } .st-red { color: #B91C1C; }
.tr-card-body { flex: 1; display: flex; flex-direction: column; gap: 10px; }
.tr-card-title { font-size: 17px; font-weight: 700; letter-spacing: -0.005em; line-height: 1.4; color: var(--ink); }
.tr-sub { font-size: 13.5px; font-weight: 600; color: var(--ink-2); }
.tr-sub span { color: var(--ink-3); font-weight: 500; }
.tr-desc { font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
.tr-progress { margin-top: 4px; display: flex; flex-direction: column; gap: 8px; }
.tr-progress-top { display: flex; justify-content: space-between; align-items: baseline; font-size: 12.5px; font-weight: 600; color: var(--ink-3); }
.tr-progress-top strong { font-size: 13.5px; font-weight: 700; color: var(--ink); }
.tr-progress-top small { color: var(--ink-3); font-weight: 600; font-size: 12.5px; }
.tr-bar { height: 8px; background: var(--chip); border-radius: 999px; overflow: hidden; }
.tr-bar-fill { height: 100%; border-radius: 999px; transition: width .9s cubic-bezier(.22,1,.36,1); }
.p-green { background: #16A34A; } .p-brand { background: var(--brand); } .p-amber { background: #D97706; }
.tr-progress-pct { font-size: 12px; font-weight: 600; color: var(--ink-3); text-align: right; }
.tr-meta { display: flex; flex-wrap: wrap; gap: 8px 16px; padding-top: 14px; border-top: 1px solid var(--line-2); font-size: 13px; font-weight: 500; color: var(--ink-2); }
.tr-meta span { display: inline-flex; align-items: center; gap: 6px; }
.tr-meta svg { color: var(--ink-3); }
.tr-actions { display: flex; gap: 8px; }
.tr-actions .tr-btn { height: 38px; font-size: 13px; border-radius: 10px; }
/* States */
.tr-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.tr-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.tr-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.tr-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.tr-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: trToast .35s cubic-bezier(.2,.7,.2,1) both; }
.tr-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.tr-toast.error .tr-toast-dot { background: #F87171; }
/* Forms */
.tr-group { font-size: 14px; font-weight: 700; color: var(--ink); margin: 4px 0 -4px; }
.tr-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.tr-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.tr-req { color: #EF4444; }
.tr-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.tr-three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.tr-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.tr-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.tr-input.has-error { border-color: #EF4444; }
.tr-input::placeholder { color: var(--ink-3); }
.tr-textarea { height: auto; min-height: 96px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.tr-select { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; padding-right: 40px; cursor: pointer; }
.tr-select option { color: var(--ink); background: var(--card); }
.tr-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
/* Modal */
.tr-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: trFade .2s ease both; }
.tr-modal { background: var(--card); width: 100%; max-width: 420px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: trPop .3s cubic-bezier(.2,.7,.2,1) both; color: var(--ink); border: 1px solid var(--line); }
.tr-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.tr-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.tr-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.tr-danger-text { color: #EF4444; }
.tr-modal-body { padding: 4px 26px 22px; }
.tr-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.tr-confirm strong { color: var(--ink); }
.tr-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.tr-modal-foot .tr-btn { height: 44px; padding: 0 22px; }
.tr-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.tr-close:hover { background: var(--line); }
/* Drawer */
.tr-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.tr-scrim.open { opacity: 1; pointer-events: auto; }
.tr-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.tr-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.tr-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); background: var(--hover); flex-shrink: 0; }
.tr-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.tr-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.tr-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; }
.tr-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.tr-drawer-foot .tr-btn { flex: 1; height: 46px; }
/* Dark mode */
:root[data-theme="dark"] .tr-page, :root[data-theme="dark"] .tr-overlay, :root[data-theme="dark"] .tr-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .tr-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .tr-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .tr-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .tr-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .tr-toast { background: #262626; }
:root[data-theme="dark"] .tr-overlay, :root[data-theme="dark"] .tr-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .tr-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tr-drawer { box-shadow: -24px 0 60px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tr-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .tr-stat.tone-amber { --c: #FBBF24; } :root[data-theme="dark"] .tr-stat.tone-violet { --c: #C4B5FD; }
:root[data-theme="dark"] .st-green { color: #4ADE80; } :root[data-theme="dark"] .st-blue { color: #93C5FD; } :root[data-theme="dark"] .st-amber { color: #FBBF24; } :root[data-theme="dark"] .st-red { color: #F87171; }
:root[data-theme="dark"] .tr-pill.ph-phase-i { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .tr-pill.ph-phase-ii { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .tr-pill.ph-phase-iii { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .tr-pill.ph-phase-iv { background: rgba(34,197,94,.14); color: #4ADE80; }
/* Animations */
@keyframes trRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes trFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes trPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes trSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes trToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
/* Responsive */
@media (max-width: 1024px) { .tr-page { --pad-x: 24px; --pad-t: 28px; } }
@media (max-width: 640px) {
  .tr-page { --pad-x: 14px; --pad-t: 16px; }
  .tr-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .tr-title { font-size: 21px; } .tr-subtitle { display: none; }
  .tr-add { height: 42px; padding: 0 14px; font-size: 13px; border-radius: 12px; }
  .tr-stats { grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; }
  .tr-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; } .tr-stat-ic { display: none; } .tr-stat-label { font-size: 11.5px; } .tr-stat-val { font-size: 20px; }
  .tr-search { height: 48px; border-radius: 14px; }
  .tr-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .tr-chips::-webkit-scrollbar { display: none; }
  .tr-grid { grid-template-columns: 1fr; gap: 14px; }
  .tr-card { padding: 18px; border-radius: 18px; }
  .tr-countrow { flex-direction: column; align-items: flex-start; }
  .tr-overlay { align-items: flex-end; padding: 0; }
  .tr-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: trSheet; }
  .tr-modal-head, .tr-modal-body, .tr-modal-foot { padding-left: 20px; padding-right: 20px; }
  .tr-modal-foot .tr-btn { flex: 1; }
  .tr-drawer { width: 100vw; }
  .tr-drawer-head, .tr-drawer-body, .tr-drawer-foot { padding-left: 18px; padding-right: 18px; }
  .tr-two { grid-template-columns: 1fr; }
  .tr-three { gap: 10px; }
}
@media (max-width: 380px) { .tr-three { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .tr-page *, .tr-overlay *, .tr-drawer *, .tr-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;
