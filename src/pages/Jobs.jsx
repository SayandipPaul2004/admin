// src/admin/Jobs.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as Team.jsx
import { useEffect, useState, useRef, useMemo } from "react";

const API_URL = `${import.meta.env.VITE_API_URL}/api/jobs`;
const APP_URL = `${import.meta.env.VITE_API_URL}/api/applications`;

const TYPES = ["Full-time", "Part-time", "Contract", "Internship"];
const STATUSES = ["Active", "Closed"];
const APP_STATUSES = ["new", "reviewing", "shortlisted", "rejected"];

const EMPTY_FORM = {
  title: "",
  department: "",
  location: "",
  type: "Full-time",
  description: "",
  requirements: "",
  responsibilities: "",
  experience: "",
  salary: "",
  status: "Active",
};

const APP_STATUS = {
  new: { label: "New", cls: "a-new" },
  reviewing: { label: "Reviewing", cls: "a-reviewing" },
  shortlisted: { label: "Shortlisted", cls: "a-shortlisted" },
  rejected: { label: "Rejected", cls: "a-rejected" },
};

const AVATAR_TINTS = [
  "#4F46E5",
  "#0284C7",
  "#059669",
  "#D97706",
  "#E11D48",
  "#7C3AED",
  "#0D9488",
  "#EA580C",
];
const tintFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h += name.charCodeAt(i);
  return AVATAR_TINTS[h % AVATAR_TINTS.length];
};
const TITLES = /^(mr|mrs|ms|miss|mx|dr|prof|sri|shri|smt)\.?$/i;
const initials = (name) =>
  name
    ?.split(" ")
    .filter((w) => w && !TITLES.test(w))
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

const fmtDate = (iso, opts) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString(
    "en-IN",
    opts || { day: "numeric", month: "short", year: "numeric" },
  );
};

// "Today" / "Yesterday" / "26 Nov 2026"
const fmtDay = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d)) return "—";
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const diff = Math.round((start(new Date()) - start(d)) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return fmtDate(iso);
};
const fmtTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const hasCV = (app) => !!(app?.cv?.filename || app?.cv?.size);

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
const EditIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
  </Icon>
);
const TrashIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Icon>
);
const PhoneIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z" />
  </Icon>
);
const CalendarIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);
const ClockIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);
const LinkedInIcon = ({ size = 16 }) => (
  <Icon size={size}>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="M8 11v5M8 8v.01M12 16v-5M12 13a2 2 0 014 0v3" />
  </Icon>
);
const ExternalIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
  </Icon>
);
const EyeIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const MailIcon = ({ size = 16 }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 8l9 6 9-6" />
  </Icon>
);
const FileIcon = ({ size = 16 }) => (
  <Icon size={size}>
    <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
    <path d="M14 3v5h5M9 13h6M9 17h6" />
  </Icon>
);
const DownloadIcon = () => (
  <Icon size={15}>
    <path d="M12 4v11M7 11l5 5 5-5M4 20h16" />
  </Icon>
);
const CopyIcon = () => (
  <Icon size={14}>
    <rect x="8" y="8" width="12" height="12" rx="2.5" />
    <path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" />
  </Icon>
);
const CheckIcon = () => (
  <Icon size={14} stroke={2.4}>
    <path d="M5 12l5 5 9-10" />
  </Icon>
);
const CheckCircleIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const BriefcaseIcon = ({ size = 24 }) => (
  <Icon size={size}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
  </Icon>
);
const InboxIcon = ({ size = 24 }) => (
  <Icon size={size}>
    <path d="M3 13l3-8h12l3 8" />
    <path d="M3 13v6a2 2 0 002 2h14a2 2 0 002-2v-6" />
    <path d="M3 13h5l1 3h6l1-3h5" />
  </Icon>
);
const SlashIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6l12.8 12.8" />
  </Icon>
);
const ChevronIcon = () => (
  <Icon size={13} stroke={2.2}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);
const FilterIcon = () => (
  <Icon size={18}>
    <path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />
  </Icon>
);
const MoreIcon = () => (
  <Icon size={18}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </Icon>
);

/* ───────────── Small parts ───────────── */
function Avatar({ name, size = 44 }) {
  return (
    <div
      className="jb-avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        "--av": tintFor(name),
      }}
    >
      {initials(name)}
    </div>
  );
}

function AppBadge({ status }) {
  const s = APP_STATUS[status] || APP_STATUS.new;
  return (
    <span className={`jb-badge ${s.cls}`}>
      <span className="jb-dot" />
      {s.label}
    </span>
  );
}

// "⋯" menu: Edit / Delete
function RowMenu({ label, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="jb-menu-wrap" ref={ref}>
      <button
        type="button"
        className="jb-kebab"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="jb-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <EditIcon /> Edit job
          </button>
          <div className="jb-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <TrashIcon /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

function ConfirmModal({
  title,
  message,
  confirmLabel,
  loading,
  onConfirm,
  onClose,
}) {
  return (
    <div
      className="jb-overlay jb-overlay-top"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="jb-modal jb-modal-sm" role="dialog" aria-modal="true">
        <div className="jb-modal-head">
          <div>
            <h2 className="jb-danger-text">{title}</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="jb-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="jb-modal-body">
          <p className="jb-confirm">{message}</p>
        </div>
        <div className="jb-modal-foot">
          <button
            className="jb-btn jb-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="jb-btn jb-btn-delete"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Email composer ───────────── */
function EmailModal({ app, onClose }) {
  const jobTitle = app.job?.title || "the position";
  const [subject, setSubject] = useState(
    `Re: Your application for ${jobTitle}`,
  );
  const [body, setBody] = useState(
    `Dear ${app.name},\n\nThank you for applying for the ${jobTitle} role at Accelia.\n\n[Your message here]\n\nBest regards,\nAccelia HR Team`,
  );
  const [copied, setCopied] = useState(false);

  const templates = [
    {
      label: "Interview invite",
      body: `Dear ${app.name},\n\nWe are pleased to invite you for an interview for the ${jobTitle} position.\n\nPlease let us know your availability for a 30-minute call this week.\n\nBest regards,\nAccelia HR Team`,
    },
    {
      label: "Shortlisted",
      body: `Dear ${app.name},\n\nCongratulations! You have been shortlisted for the ${jobTitle} role.\n\nOur team will be in touch shortly with the next steps.\n\nBest regards,\nAccelia HR Team`,
    },
    {
      label: "Regret letter",
      body: `Dear ${app.name},\n\nThank you for your interest in the ${jobTitle} position at Accelia.\n\nAfter careful consideration, we regret to inform you that we have decided to move forward with other candidates.\n\nWe wish you the best in your job search.\n\nBest regards,\nAccelia HR Team`,
    },
  ];

  const openMail = () => {
    window.open(
      `mailto:${app.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      "_blank",
    );
    onClose();
  };

  const copy = () => {
    navigator.clipboard.writeText(body);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="jb-overlay jb-overlay-top"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="jb-modal jb-modal-lg" role="dialog" aria-modal="true">
        <div className="jb-modal-head">
          <div>
            <h2>Reply to {app.name}</h2>
            <p>Compose a message and open it in your mail app.</p>
          </div>
          <button className="jb-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="jb-modal-body">
          <div className="jb-field">
            <label>To</label>
            <div className="jb-to">
              <strong>{app.name}</strong>
              <span>{app.email}</span>
            </div>
          </div>
          <div className="jb-field">
            <label>Subject</label>
            <input
              className="jb-input"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="jb-field">
            <label>Message</label>
            <textarea
              className="jb-input jb-textarea"
              style={{ minHeight: 190 }}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          <div className="jb-field">
            <label>Quick templates</label>
            <div className="jb-tpls">
              {templates.map((t) => (
                <button key={t.label} onClick={() => setBody(t.body)}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="jb-modal-foot">
          <button className="jb-btn jb-btn-ghost" onClick={copy}>
            {copied ? <CheckIcon /> : <CopyIcon />} {copied ? "Copied" : "Copy"}
          </button>
          <button className="jb-btn jb-btn-primary" onClick={openMail}>
            <MailIcon size={15} /> Open in mail
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Resume preview ───────────── */
function downloadCV(appId, filename, token, onError) {
  fetch(`${APP_URL}/${appId}/cv`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => {
      if (!res.ok) throw new Error("Resume not found");
      return res.blob();
    })
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || "resume";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    })
    .catch((err) => onError?.(err.message));
}

function CVPanel({ appId, filename, token, onClose, onError }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const urlRef = useRef(null);
  const isPdf = filename?.toLowerCase().endsWith(".pdf");

  useEffect(() => {
    let cancelled = false;
    fetch(`${APP_URL}/${appId}/cv`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Resume not found");
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        urlRef.current = URL.createObjectURL(blob);
        setBlobUrl(urlRef.current);
      })
      .catch((e) => !cancelled && setErr(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, [appId, token]);

  return (
    <div
      className="jb-overlay jb-overlay-top jb-overlay-right"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="jb-cv" role="dialog" aria-modal="true">
        <div className="jb-cv-head">
          <div className="jb-cv-title">
            <FileIcon size={18} />
            <span>{filename || "Resume"}</span>
          </div>
          <div className="jb-cv-actions">
            <button
              className="jb-btn jb-btn-primary jb-sm"
              onClick={() => downloadCV(appId, filename, token, onError)}
            >
              <DownloadIcon /> Download
            </button>
            <button className="jb-close" onClick={onClose} aria-label="Close">
              <CloseIcon />
            </button>
          </div>
        </div>
        <div className="jb-cv-body">
          {loading && (
            <div className="jb-cv-msg">
              <div className="jb-spinner" />
              Loading resume…
            </div>
          )}
          {err && <div className="jb-cv-msg err">{err}</div>}
          {blobUrl && isPdf && (
            <iframe src={`${blobUrl}#toolbar=1`} title="Resume" />
          )}
          {blobUrl && !isPdf && (
            <div className="jb-cv-msg">
              <div className="jb-empty-icon">
                <FileIcon size={24} />
              </div>
              Preview isn’t available for this file type.
              <button
                className="jb-btn jb-btn-primary"
                onClick={() => downloadCV(appId, filename, token, onError)}
              >
                <DownloadIcon /> Download file
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────── Job card (minimal) ───────────── */
function JobCard({ job, index, onEdit, onDelete, onViewApps }) {
  const active = !!job.isActive;
  const count = job.applications || 0;
  const meta = [job.dept, job.location, job.type].filter(Boolean);

  return (
    <article
      className={`jb-card ${active ? "" : "is-off"}`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <div className="jb-card-top">
        <div className="jb-card-head">
          <h3 className="jb-job-title">{job.title}</h3>
          <p className="jb-job-sub">
            {meta.map((m, i) => (
              <span key={i} className="jb-sub-item">
                {i > 0 && <span className="jb-sep" />}
                {m}
              </span>
            ))}
          </p>
        </div>
        <RowMenu
          label={job.title}
          onEdit={() => onEdit(job)}
          onDelete={() => onDelete(job._id)}
        />
      </div>

      <div className="jb-card-foot">
        <button
          type="button"
          className="jb-applicants"
          onClick={() => onViewApps(job._id)}
          disabled={!count}
          aria-label={`View ${count} applicants for ${job.title}`}
        >
          <span className="jb-applicants-n">{count}</span>
          <span className="jb-applicants-l">
            {count === 1 ? "applicant" : "applicants"}
          </span>
        </button>
        <span className={`jb-status ${active ? "st-on" : "st-off"}`}>
          <span className="jb-dot" />
          {active ? "Active" : "Closed"}
        </span>
      </div>
    </article>
  );
}

/* ───────────── Application card ───────────── */
function AppCard({ app, index, selected, onClick }) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={`jb-app ${app.status === "new" ? "is-new" : ""} ${selected ? "is-selected" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="jb-app-main">
        <Avatar name={app.name} size={48} />
        <div className="jb-app-id">
          <h3>{app.name}</h3>
          <p className="jb-app-role">{app.job?.title || "Unknown job"}</p>
        </div>
        <AppBadge status={app.status} />
      </div>

      <div className="jb-app-info">
        <div className="jb-app-row">
          <span className="jb-app-cell">
            <MailIcon size={14} />
            <span className="ell">{app.email}</span>
          </span>
        </div>
        {app.phone && (
          <div className="jb-app-row">
            <span className="jb-app-cell">
              <PhoneIcon />
              <span className="ell">{app.phone}</span>
            </span>
          </div>
        )}
        <div className="jb-app-row">
          <span className="jb-app-when">
            <span className="jb-app-cell">
              <CalendarIcon />
              {fmtDay(app.createdAt)}
            </span>
            {fmtTime(app.createdAt) && (
              <span className="jb-app-cell">
                <ClockIcon />
                {fmtTime(app.createdAt)}
              </span>
            )}
          </span>
          {hasCV(app) && (
            <span className="jb-cv-chip">
              <FileIcon size={13} /> Resume
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ───────────── Job form drawer ───────────── */
function JobDrawer({
  open,
  editId,
  form,
  setForm,
  errors,
  saving,
  onSubmit,
  onClose,
}) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <>
      <div
        className={`jb-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`jb-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="jb-drawer-head">
          <div>
            <h2>{editId ? "Edit job posting" : "Post a job"}</h2>
            <p>
              {editId
                ? "Update the details of this opening."
                : "Create a new opening for your careers page."}
            </p>
          </div>
          <button className="jb-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="jb-drawer-body">
          <div className="jb-field">
            <label>
              Job title <span className="jb-req">*</span>
            </label>
            <input
              className={`jb-input ${errors.title ? "has-error" : ""}`}
              placeholder="e.g. Senior ML Engineer"
              value={form.title}
              onChange={set("title")}
            />
            {errors.title && <span className="jb-error">{errors.title}</span>}
          </div>

          <div className="jb-two">
            <div className="jb-field">
              <label>
                Department <span className="jb-req">*</span>
              </label>
              <input
                className={`jb-input ${errors.department ? "has-error" : ""}`}
                placeholder="e.g. Engineering"
                value={form.department}
                onChange={set("department")}
              />
              {errors.department && (
                <span className="jb-error">{errors.department}</span>
              )}
            </div>
            <div className="jb-field">
              <label>
                Location <span className="jb-req">*</span>
              </label>
              <input
                className={`jb-input ${errors.location ? "has-error" : ""}`}
                placeholder="e.g. Kolkata / Remote"
                value={form.location}
                onChange={set("location")}
              />
              {errors.location && (
                <span className="jb-error">{errors.location}</span>
              )}
            </div>
          </div>

          <div className="jb-two jb-two-keep">
            <div className="jb-field">
              <label>Job type</label>
              <select
                className="jb-input jb-select"
                value={form.type}
                onChange={set("type")}
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="jb-field">
              <label>Experience</label>
              <input
                className="jb-input"
                placeholder="e.g. 2+ years"
                value={form.experience}
                onChange={set("experience")}
              />
            </div>
          </div>

          <div className="jb-field">
            <label>Salary (optional)</label>
            <input
              className="jb-input"
              placeholder="e.g. 12–18 LPA"
              value={form.salary}
              onChange={set("salary")}
            />
          </div>

          <div className="jb-field">
            <label>
              Job description <span className="jb-req">*</span>
            </label>
            <textarea
              className={`jb-input jb-textarea ${errors.description ? "has-error" : ""}`}
              placeholder="Describe the role…"
              style={{ minHeight: 110 }}
              value={form.description}
              onChange={set("description")}
            />
            {errors.description && (
              <span className="jb-error">{errors.description}</span>
            )}
          </div>

          <div className="jb-field">
            <label>Requirements</label>
            <textarea
              className="jb-input jb-textarea"
              placeholder="e.g. Python, React, SQL"
              value={form.requirements}
              onChange={set("requirements")}
            />
            <small className="jb-hint">Separate items with commas.</small>
          </div>

          <div className="jb-field">
            <label>Responsibilities</label>
            <textarea
              className="jb-input jb-textarea"
              placeholder="e.g. Lead sprints, mentor developers"
              value={form.responsibilities}
              onChange={set("responsibilities")}
            />
            <small className="jb-hint">Separate items with commas.</small>
          </div>

          <div className="jb-field">
            <label>Status</label>
            <div className="jb-pills">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${s === "Active" ? "p-on" : "p-off"}`}
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                >
                  <span className="jb-dot" />
                  {s === "Active" ? "Active (hiring)" : "Closed"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="jb-drawer-foot">
          <button
            className="jb-btn jb-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="jb-btn jb-btn-primary"
            onClick={onSubmit}
            disabled={saving}
          >
            {saving ? "Saving…" : editId ? "Save changes" : "Post job"}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Application detail drawer ───────────── */
function AppDrawer({
  app,
  open,
  onClose,
  note,
  setNote,
  savingNote,
  onSaveNote,
  updatingStatus,
  onStatus,
  onEmail,
  onResume,
  onDelete,
}) {
  const [copied, setCopied] = useState("");
  const [noteEdit, setNoteEdit] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);

  useEffect(() => {
    setNoteEdit(false);
    setLetterOpen(false);
  }, [app?._id]);

  const copy = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 1600);
  };

  const longLetter = (app?.coverLetter?.length || 0) > 280;
  const time = fmtTime(app?.createdAt);

  return (
    <>
      <div
        className={`jb-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`jb-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        {app && (
          <>
            <div className="jb-drawer-head jb-app-drawer-head">
              <Avatar name={app.name} size={56} />
              <div className="jb-drawer-id">
                <h2>{app.name}</h2>
                <p>{app.job?.title || "Unknown job"}</p>
                <div className="jb-drawer-meta">
                  <AppBadge status={app.status} />
                  <span>
                    Applied {fmtDay(app.createdAt)}
                    {time && ` · ${time}`}
                  </span>
                </div>
              </div>
              <button className="jb-close" onClick={onClose} aria-label="Close">
                <CloseIcon />
              </button>
            </div>

            <div className="jb-drawer-body">
              {/* Contact & documents */}
              <section className="jb-ad-sec">
                <h4 className="jb-sec">Contact</h4>
                <div className="jb-list">
                  <div className="jb-list-row">
                    <span className="jb-list-ic">
                      <MailIcon size={16} />
                    </span>
                    <span className="jb-list-val">{app.email}</span>
                    <div className="jb-list-actions">
                      <button
                        className="jb-icon-btn"
                        onClick={() => copy("email", app.email)}
                        aria-label="Copy email"
                        title="Copy email"
                      >
                        {copied === "email" ? <CheckIcon /> : <CopyIcon />}
                      </button>
                    </div>
                  </div>

                  <div className="jb-list-row">
                    <span className="jb-list-ic">
                      <PhoneIcon size={16} />
                    </span>
                    <span className={`jb-list-val ${app.phone ? "" : "muted"}`}>
                      {app.phone || "Not provided"}
                    </span>
                    {app.phone && (
                      <div className="jb-list-actions">
                        <button
                          className="jb-icon-btn"
                          onClick={() => copy("phone", app.phone)}
                          aria-label="Copy phone number"
                          title="Copy number"
                        >
                          {copied === "phone" ? <CheckIcon /> : <CopyIcon />}
                        </button>
                        <a
                          className="jb-icon-btn"
                          href={`tel:${app.phone}`}
                          aria-label="Call"
                          title="Call"
                        >
                          <PhoneIcon size={15} />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="jb-list-row">
                    <span className="jb-list-ic">
                      <LinkedInIcon />
                    </span>
                    <span
                      className={`jb-list-val ${app.linkedin ? "" : "muted"}`}
                    >
                      {app.linkedin ? "LinkedIn profile" : "No LinkedIn added"}
                    </span>
                    {app.linkedin && (
                      <div className="jb-list-actions">
                        <a
                          className="jb-icon-btn"
                          href={app.linkedin}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Open LinkedIn profile"
                          title="Open profile"
                        >
                          <ExternalIcon />
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="jb-list-row">
                    <span className="jb-list-ic">
                      <FileIcon size={16} />
                    </span>
                    <span
                      className={`jb-list-val ${hasCV(app) ? "" : "muted"}`}
                    >
                      {hasCV(app)
                        ? app.cv?.filename || "Resume"
                        : "No resume uploaded"}
                    </span>
                    {hasCV(app) && (
                      <div className="jb-list-actions">
                        <button className="jb-view-btn" onClick={onResume}>
                          <EyeIcon /> View
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {app.coverLetter && (
                <section className="jb-ad-sec">
                  <h4 className="jb-sec">Cover letter</h4>
                  <div className="jb-letter">
                    <p
                      className={`jb-letter-text ${longLetter && !letterOpen ? "is-clamped" : ""}`}
                    >
                      {app.coverLetter}
                    </p>
                  </div>
                  {longLetter && (
                    <button
                      className="jb-link jb-more"
                      onClick={() => setLetterOpen((o) => !o)}
                    >
                      {letterOpen ? "Show less" : "Read full letter"}
                    </button>
                  )}
                </section>
              )}

              <section className="jb-ad-sec">
                <h4 className="jb-sec">Status</h4>
                <div className="jb-status-grid">
                  {APP_STATUSES.map((s) => (
                    <button
                      key={s}
                      className={`${APP_STATUS[s].cls} ${app.status === s ? "on" : ""}`}
                      onClick={() => onStatus(app._id, s)}
                      disabled={updatingStatus || app.status === s}
                      aria-pressed={app.status === s}
                    >
                      <span className="jb-dot" />
                      {APP_STATUS[s].label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="jb-ad-sec">
                <div className="jb-note-head">
                  <h4 className="jb-sec">Admin notes</h4>
                  {!noteEdit && (
                    <button
                      className="jb-link"
                      onClick={() => setNoteEdit(true)}
                    >
                      <EditIcon size={13} /> {app.note ? "Edit" : "Add note"}
                    </button>
                  )}
                </div>
                {noteEdit ? (
                  <>
                    <textarea
                      className="jb-input jb-textarea"
                      style={{ minHeight: 100 }}
                      placeholder="Add internal notes about this candidate…"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      autoFocus
                    />
                    <div className="jb-note-actions">
                      <button
                        className="jb-btn jb-btn-ghost jb-sm"
                        onClick={() => {
                          setNote(app.note || "");
                          setNoteEdit(false);
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        className="jb-btn jb-btn-primary jb-sm"
                        disabled={savingNote}
                        onClick={async () => {
                          const ok = await onSaveNote();
                          if (ok) setNoteEdit(false);
                        }}
                      >
                        {savingNote ? "Saving…" : "Save note"}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="jb-note-view">
                    {app.note || (
                      <span className="jb-muted">
                        Only admins can see notes.
                      </span>
                    )}
                  </div>
                )}
              </section>
            </div>

            <div className="jb-drawer-foot">
              <button
                className="jb-btn jb-btn-primary jb-grow"
                onClick={onEmail}
              >
                <MailIcon size={16} /> Reply via email
              </button>
              <button
                className="jb-btn jb-btn-danger jb-square"
                onClick={() => onDelete(app._id)}
                aria-label="Delete application"
                title="Delete application"
              >
                <TrashIcon size={17} />
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function Jobs() {
  const token = localStorage.getItem("token");
  const [tab, setTab] = useState("jobs");

  // jobs
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterType, setFilterType] = useState("All");
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deletingJob, setDeletingJob] = useState(false);
  const [saving, setSaving] = useState(false);

  // applications
  const [apps, setApps] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appSearch, setAppSearch] = useState("");
  const [appStatus, setAppStatus] = useState("all");
  const [appJob, setAppJob] = useState("all");
  const [selectedApp, setSelectedApp] = useState(null);
  const [appDrawerOpen, setAppDrawerOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleteAppConfirm, setDeleteAppConfirm] = useState(null);
  const [deletingApp, setDeletingApp] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showCVModal, setShowCVModal] = useState(false);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef();
  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (selectedApp) setNote(selectedApp.note || "");
  }, [selectedApp?._id]);

  /* fetch */
  const fetchJobs = async () => {
    try {
      setLoadingJobs(true);
      const r = await fetch(`${API_URL}?admin=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      setJobs(d.jobs || []);
    } catch (e) {
      console.error(e);
      showToast("Failed to load jobs", "error");
    } finally {
      setLoadingJobs(false);
    }
  };

  const fetchApps = async () => {
    try {
      setLoadingApps(true);
      const r = await fetch(`${APP_URL}?limit=200`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      setApps(d.applications || []);
    } catch (e) {
      console.error(e);
      showToast("Failed to load applications", "error");
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchApps();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* job form */
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setEditId(null);
    setPanelOpen(true);
  };
  const openEdit = (job) => {
    setForm({
      title: job.title || "",
      department: job.dept || "",
      location: job.location || "",
      type: job.type || "Full-time",
      description: job.description || "",
      requirements: (job.requirements || []).join(", "),
      responsibilities: (job.responsibilities || []).join(", "),
      experience: job.experience || "",
      salary: job.salary || "",
      status: job.isActive ? "Active" : "Closed",
    });
    setFormErrors({});
    setEditId(job._id);
    setPanelOpen(true);
  };
  const closePanel = () => {
    setPanelOpen(false);
    setEditId(null);
  };

  // Jump from a job card to that job's applications
  const viewJobApps = (jobId) => {
    setAppSearch("");
    setAppStatus("all");
    setAppJob(jobId);
    setTab("applications");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const splitList = (s) =>
    s
      ? s
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
      : [];

  const handleSubmit = async () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.department.trim()) e.department = "Department is required.";
    if (!form.location.trim()) e.location = "Location is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    setFormErrors(e);
    if (Object.keys(e).length) {
      // bring the first invalid field into view (it may be off-screen on phones)
      setTimeout(
        () =>
          document
            .querySelector(".jb-drawer.open .has-error")
            ?.scrollIntoView({ block: "center", behavior: "smooth" }),
        50,
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      dept: form.department.trim(),
      location: form.location.trim(),
      type: form.type,
      description: form.description.trim(),
      requirements: splitList(form.requirements),
      responsibilities: splitList(form.responsibilities),
      experience: form.experience,
      salary: form.salary,
      isActive: form.status === "Active",
    };
    try {
      setSaving(true);
      const r = await fetch(editId ? `${API_URL}/${editId}` : API_URL, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        showToast(d.message || "Error saving job", "error");
        return;
      }
      showToast(editId ? "Job updated." : "Job posted.");
      closePanel();
      fetchJobs();
    } catch {
      showToast("Network error", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    setDeletingJob(true);
    try {
      const r = await fetch(`${API_URL}/${deleteConfirm}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      showToast("Job deleted.");
      setDeleteConfirm(null);
      fetchJobs();
    } catch {
      showToast("Delete failed", "error");
    } finally {
      setDeletingJob(false);
    }
  };

  /* applications */
  const openApp = (a) => {
    setSelectedApp(a);
    setAppDrawerOpen(true);
  };
  const closeApp = () => setAppDrawerOpen(false);

  const updateAppStatus = async (id, status) => {
    try {
      setUpdatingStatus(true);
      const r = await fetch(`${APP_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!r.ok) throw new Error();
      showToast(`Marked as ${APP_STATUS[status].label}`);
      setSelectedApp((prev) => (prev?._id === id ? { ...prev, status } : prev));
      setApps((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    } catch {
      showToast("Update failed", "error");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const saveNote = async () => {
    if (!selectedApp) return false;
    try {
      setSavingNote(true);
      const r = await fetch(`${APP_URL}/${selectedApp._id}/note`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ note }),
      });
      if (!r.ok) throw new Error();
      showToast("Note saved.");
      setSelectedApp((prev) => (prev ? { ...prev, note } : null));
      setApps((prev) =>
        prev.map((a) => (a._id === selectedApp._id ? { ...a, note } : a)),
      );
      return true;
    } catch {
      showToast("Failed to save note", "error");
      return false;
    } finally {
      setSavingNote(false);
    }
  };

  const deleteApp = async () => {
    if (!deleteAppConfirm) return;
    setDeletingApp(true);
    try {
      const r = await fetch(`${APP_URL}/${deleteAppConfirm}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      showToast("Application deleted.");
      setApps((prev) => prev.filter((a) => a._id !== deleteAppConfirm));
      setAppDrawerOpen(false);
      setSelectedApp(null);
      setDeleteAppConfirm(null);
    } catch {
      showToast("Delete failed", "error");
    } finally {
      setDeletingApp(false);
    }
  };

  /* Escape closes the top-most layer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (showCVModal) setShowCVModal(false);
      else if (showEmailModal) setShowEmailModal(false);
      else if (deleteConfirm) setDeleteConfirm(null);
      else if (deleteAppConfirm) setDeleteAppConfirm(null);
      else if (panelOpen) closePanel();
      else if (appDrawerOpen) closeApp();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    showCVModal,
    showEmailModal,
    deleteConfirm,
    deleteAppConfirm,
    panelOpen,
    appDrawerOpen,
  ]);

  /* lock page scroll while a drawer is open (stops the page scrolling behind it on phones) */
  useEffect(() => {
    const lock = panelOpen || appDrawerOpen;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panelOpen, appDrawerOpen]);

  /* derived */
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        (!q ||
          j.title?.toLowerCase().includes(q) ||
          j.dept?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q)) &&
        (filterStatus === "All" ||
          (filterStatus === "Active" ? j.isActive : !j.isActive)) &&
        (filterType === "All" || j.type === filterType),
    );
  }, [jobs, search, filterStatus, filterType]);

  const jobStats = {
    total: jobs.length,
    active: jobs.filter((j) => j.isActive).length,
    closed: jobs.filter((j) => !j.isActive).length,
  };

  const appJobId = (a) => a.job?._id || a.job;
  const visibleApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return apps.filter(
      (a) =>
        (!q ||
          a.name?.toLowerCase().includes(q) ||
          a.email?.toLowerCase().includes(q) ||
          a.job?.title?.toLowerCase().includes(q)) &&
        (appStatus === "all" || a.status === appStatus) &&
        (appJob === "all" || appJobId(a) === appJob),
    );
  }, [apps, appSearch, appStatus, appJob]);

  const appCount = (s) => apps.filter((a) => a.status === s).length;
  const typeCount = (t) =>
    t === "All" ? jobs.length : jobs.filter((j) => j.type === t).length;

  // Stat cards (click to filter by status). `short` is the label used on phones.
  const jobStatCards = [
    {
      key: "All",
      label: "Total jobs",
      short: "Total",
      val: jobStats.total,
      tone: "neutral",
      Ic: BriefcaseIcon,
    },
    {
      key: "Active",
      label: "Active",
      short: "Active",
      val: jobStats.active,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Closed",
      label: "Closed",
      short: "Closed",
      val: jobStats.closed,
      tone: "red",
      Ic: SlashIcon,
    },
  ];

  const appTabs = [
    { key: "all", label: "All", n: apps.length },
    ...APP_STATUSES.map((s) => ({
      key: s,
      label: APP_STATUS[s].label,
      n: appCount(s),
    })),
  ];

  const jobFilterActive =
    search || filterStatus !== "All" || filterType !== "All";
  const appFilterActive = appSearch || appStatus !== "all" || appJob !== "all";

  const clearJobFilters = () => {
    setSearch("");
    setFilterStatus("All");
    setFilterType("All");
  };
  const clearAppFilters = () => {
    setAppSearch("");
    setAppStatus("all");
    setAppJob("all");
  };

  const showAddPlaceholder =
    !loadingJobs && jobs.length > 0 && !jobFilterActive;

  return (
    <div className="jb-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`jb-toast ${toast.type}`} role="status">
          <span className="jb-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="jb-header">
        <div className="jb-header-text">
          <h1 className="jb-title">Jobs &amp; Applications</h1>
          <p className="jb-subtitle">
            Post openings and review your candidate pipeline.
          </p>
        </div>
        <div className="jb-header-right">
          {tab === "jobs" && (
            <button
              className="jb-btn jb-btn-primary jb-add"
              onClick={openCreate}
              aria-label="Post a job"
            >
              <PlusIcon />
              <span className="lbl-full">Post a job</span>
              <span className="lbl-short">Post</span>
            </button>
          )}
        </div>
      </header>

      {/* Main tabs */}
      <div className="jb-maintabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "jobs"}
          className={tab === "jobs" ? "on" : ""}
          onClick={() => setTab("jobs")}
        >
          <BriefcaseIcon size={17} /> Jobs <span>{jobs.length}</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === "applications"}
          className={tab === "applications" ? "on" : ""}
          onClick={() => setTab("applications")}
        >
          <FileIcon size={17} /> Applications <span>{apps.length}</span>
        </button>
      </div>

      {/* ═════ JOBS ═════ */}
      {tab === "jobs" && (
        <>
          <section className="jb-stats">
            {jobStatCards.map(({ key, label, short, val, tone, Ic }) => {
              // "Total" is the default view, so it is never drawn as a selected filter
              const on = key !== "All" && filterStatus === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  className={`jb-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
                  onClick={() =>
                    setFilterStatus(on || key === "All" ? "All" : key)
                  }
                >
                  <span className="jb-stat-ic">
                    <Ic size={18} />
                  </span>
                  <span className="jb-stat-text">
                    <span className="jb-stat-label">
                      <span className="lbl-full">{label}</span>
                      <span className="lbl-short">{short}</span>
                    </span>
                    <span className="jb-stat-val">{val}</span>
                  </span>
                </button>
              );
            })}
          </section>

          <section className="jb-toolbar">
            <div className="jb-toolbar-row">
              <div className="jb-search">
                <SearchIcon />
                <input
                  placeholder="Search by title, department or location"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    className="jb-clear"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </div>
            </div>
            <div className="jb-chips">
              {["All", ...TYPES].map((t) => (
                <button
                  key={t}
                  className={filterType === t ? "on" : ""}
                  onClick={() => setFilterType(t)}
                >
                  {t === "All" ? "All types" : t}
                  <span className="jb-chip-n">{typeCount(t)}</span>
                </button>
              ))}
            </div>
          </section>

          {!loadingJobs && (
            <p className="jb-count">
              Showing <strong>{visible.length}</strong> of {jobs.length} jobs
              {filterStatus !== "All" && <> · {filterStatus}</>}
              {search && (
                <>
                  {" "}
                  matching “<strong>{search}</strong>”
                </>
              )}
            </p>
          )}

          {loadingJobs ? (
            <div className="jb-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="jb-skel">
                  <div
                    className="jb-shimmer"
                    style={{ height: 18, width: "75%" }}
                  />
                  <div
                    className="jb-shimmer"
                    style={{ height: 12, width: "55%" }}
                  />
                  <div
                    className="jb-shimmer"
                    style={{ height: 30, marginTop: 14 }}
                  />
                </div>
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="jb-empty">
              <div className="jb-empty-icon">
                <BriefcaseIcon />
              </div>
              <h3>
                {jobs.length === 0 ? "No jobs posted yet" : "No jobs found"}
              </h3>
              <p>
                {jobs.length === 0
                  ? "Post your first opening to show it on the careers page."
                  : "Try a different search, type or status."}
              </p>
              {jobs.length === 0 ? (
                <button className="jb-btn jb-btn-primary" onClick={openCreate}>
                  <PlusIcon /> Post a job
                </button>
              ) : (
                jobFilterActive && (
                  <button
                    className="jb-btn jb-btn-ghost"
                    onClick={clearJobFilters}
                  >
                    Clear filters
                  </button>
                )
              )}
            </div>
          ) : (
            <section className="jb-grid">
              {visible.map((job, i) => (
                <JobCard
                  key={job._id}
                  job={job}
                  index={i}
                  onEdit={openEdit}
                  onDelete={setDeleteConfirm}
                  onViewApps={viewJobApps}
                />
              ))}
              {showAddPlaceholder && (
                <button
                  type="button"
                  className="jb-card-add"
                  onClick={openCreate}
                >
                  <span className="jb-card-add-ic">
                    <PlusIcon />
                  </span>
                  <strong>Post a new job</strong>
                  <span>Show another opening on your careers page</span>
                </button>
              )}
            </section>
          )}
        </>
      )}

      {/* ═════ APPLICATIONS ═════ */}
      {tab === "applications" && (
        <>
          <section className="jb-toolbar">
            <div className="jb-toolbar-row">
              <div className="jb-search">
                <SearchIcon />
                <input
                  placeholder="Search by name, email or job"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                />
                {appSearch && (
                  <button
                    className="jb-clear"
                    onClick={() => setAppSearch("")}
                    aria-label="Clear search"
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </div>
              <label className={`jb-sort ${appJob !== "all" ? "is-set" : ""}`}>
                <span>Job</span>
                <select
                  value={appJob}
                  onChange={(e) => setAppJob(e.target.value)}
                  aria-label="Filter by job"
                >
                  <option value="all">All jobs</option>
                  {jobs.map((j) => (
                    <option key={j._id} value={j._id}>
                      {j.title}
                    </option>
                  ))}
                </select>
                <ChevronIcon />
                <span className="jb-sort-ic">
                  <FilterIcon />
                </span>
              </label>
            </div>
            <div className="jb-chips">
              {appTabs.map((t) => (
                <button
                  key={t.key}
                  className={appStatus === t.key ? "on" : ""}
                  onClick={() => setAppStatus(t.key)}
                >
                  {t.label}
                  <span className="jb-chip-n">{t.n}</span>
                </button>
              ))}
            </div>
          </section>

          {!loadingApps && (
            <p className="jb-count">
              Showing <strong>{visibleApps.length}</strong> of {apps.length}{" "}
              applications
              {appFilterActive && (
                <>
                  {" · "}
                  <button className="jb-link" onClick={clearAppFilters}>
                    Clear filters
                  </button>
                </>
              )}
            </p>
          )}

          {loadingApps ? (
            <div className="jb-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="jb-skel">
                  <div
                    className="jb-shimmer"
                    style={{ width: 48, height: 48, borderRadius: "50%" }}
                  />
                  <div
                    className="jb-shimmer"
                    style={{ height: 14, width: "65%" }}
                  />
                  <div
                    className="jb-shimmer"
                    style={{ height: 12, width: "45%" }}
                  />
                  <div
                    className="jb-shimmer"
                    style={{ height: 38, marginTop: 8 }}
                  />
                </div>
              ))}
            </div>
          ) : visibleApps.length === 0 ? (
            <div className="jb-empty">
              <div className="jb-empty-icon">
                <InboxIcon />
              </div>
              <h3>
                {apps.length === 0
                  ? "No applications yet"
                  : "No applications found"}
              </h3>
              <p>
                {apps.length === 0
                  ? "Applications from your careers page will appear here."
                  : "Try a different search, job or status."}
              </p>
              {apps.length > 0 && appFilterActive && (
                <button
                  className="jb-btn jb-btn-ghost"
                  onClick={clearAppFilters}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <section className="jb-grid">
              {visibleApps.map((a, i) => (
                <AppCard
                  key={a._id}
                  app={a}
                  index={i}
                  selected={appDrawerOpen && selectedApp?._id === a._id}
                  onClick={() => openApp(a)}
                />
              ))}
            </section>
          )}
        </>
      )}

      <JobDrawer
        open={panelOpen}
        editId={editId}
        form={form}
        setForm={setForm}
        errors={formErrors}
        saving={saving}
        onSubmit={handleSubmit}
        onClose={closePanel}
      />

      <AppDrawer
        app={selectedApp}
        open={appDrawerOpen}
        onClose={closeApp}
        note={note}
        setNote={setNote}
        savingNote={savingNote}
        onSaveNote={saveNote}
        updatingStatus={updatingStatus}
        onStatus={updateAppStatus}
        onEmail={() => setShowEmailModal(true)}
        onResume={() => setShowCVModal(true)}
        onDelete={setDeleteAppConfirm}
      />

      {deleteConfirm && (
        <ConfirmModal
          title="Delete job posting"
          message="Are you sure you want to delete this job? It will be removed from the careers page along with its data."
          confirmLabel="Yes, delete"
          loading={deletingJob}
          onConfirm={confirmDelete}
          onClose={() => setDeleteConfirm(null)}
        />
      )}
      {deleteAppConfirm && (
        <ConfirmModal
          title="Delete application"
          message="This will permanently remove the candidate’s application and all associated data."
          confirmLabel="Yes, delete"
          loading={deletingApp}
          onConfirm={deleteApp}
          onClose={() => setDeleteAppConfirm(null)}
        />
      )}

      {showEmailModal && selectedApp && (
        <EmailModal
          app={selectedApp}
          onClose={() => setShowEmailModal(false)}
        />
      )}
      {showCVModal && selectedApp && (
        <CVPanel
          appId={selectedApp._id}
          filename={selectedApp.cv?.filename}
          token={token}
          onClose={() => setShowCVModal(false)}
          onError={(m) => showToast(m, "error")}
        />
      )}
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

html, body, #root { min-height: 100%; }

.jb-page, .jb-page *, .jb-overlay, .jb-overlay *, .jb-drawer, .jb-drawer * {
  font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important;
  box-sizing: border-box;
}
.jb-page, .jb-overlay, .jb-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF;
  --modal-foot: #FCFCFE;
}
.jb-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative;
  word-spacing: 0.04em;
}
.lbl-short { display: none; }

/* Header (sticky) */
.jb-header {
  position: sticky; top: 0; z-index: 30;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 18px;
  padding: 22px var(--pad-x) 14px;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px);
}
.jb-header-text { min-width: 0; }
.jb-title { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; margin: 0; line-height: 1.2; color: var(--ink); }
.jb-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.jb-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

/* Main tabs (segmented) */
.jb-maintabs { display: flex; gap: 10px; margin-bottom: 20px; }
.jb-maintabs button { display: inline-flex; align-items: center; gap: 9px; height: 44px; padding: 0 8px 0 18px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--ink-2); font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent; transition: background .2s, color .2s, border-color .2s; }
.jb-maintabs button svg { color: var(--ink-3); transition: color .2s; }
.jb-maintabs button span { min-width: 28px; height: 28px; padding: 0 8px; border-radius: 999px; display: inline-grid; place-items: center; font-size: 12px; font-weight: 700; background: var(--chip); color: var(--ink-2); }
.jb-maintabs button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.jb-maintabs button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.jb-maintabs button.on svg { color: var(--on-solid); }
.jb-maintabs button.on span { background: rgba(127,127,127,.3); color: var(--on-solid); }

/* Buttons */
.jb-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.jb-btn:focus-visible, .jb-close:focus-visible, .jb-maintabs button:focus-visible, .jb-chips button:focus-visible, .jb-kebab:focus-visible, .jb-stat:focus-visible, .jb-card-add:focus-visible, .jb-app:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.jb-btn:disabled { opacity: .55; cursor: not-allowed; }
.jb-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.jb-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.jb-btn-primary:active:not(:disabled) { transform: scale(.98); }
.jb-add { height: 46px; padding: 0 20px 0 6px; gap: 10px; font-size: 14px; border-radius: 999px; }
.jb-add > svg { width: 34px; height: 34px; padding: 8px; border-radius: 50%; background: rgba(255,255,255,.2); flex-shrink: 0; }
.jb-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.jb-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.jb-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.jb-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.jb-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.jb-btn-danger:hover { background: #EF4444; color: #fff; }
.jb-sm { height: 36px; padding: 0 14px; font-size: 13px; border-radius: 10px; }
.jb-grow { flex: 1; }
.jb-square { width: 46px; padding: 0; flex-shrink: 0; }
.jb-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.jb-link:hover { text-decoration: underline; }
.jb-muted { color: var(--ink-3); font-style: italic; }

/* Stats (compact, clickable filters) */
.jb-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.jb-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; min-width: 0; -webkit-tap-highlight-color: transparent; transition: border-color .2s, box-shadow .2s, background .2s; }
.jb-stat:hover { border-color: var(--ink-3); }
.jb-stat.on { border-color: var(--brand); background: var(--brand-tint); box-shadow: none; }
.jb-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.jb-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.jb-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jb-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.tone-neutral { --c: var(--ink-2); } .tone-green { --c: #16A34A; } .tone-amber { --c: #D97706; } .tone-red { --c: #DC2626; } .tone-sky { --c: #0284C7; }
.jb-stat.is-zero .jb-stat-ic, .jb-stat.is-zero .jb-stat-val { color: var(--ink-3); }

/* Toolbar */
.jb-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.jb-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.jb-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.jb-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.jb-search svg { flex-shrink: 0; }
.jb-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.jb-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.jb-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.jb-clear:hover { background: var(--line); }

.jb-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; max-width: 340px; }
.jb-sort:hover, .jb-sort:focus-within { border-color: var(--ink-3); }
.jb-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; min-width: 120px; max-width: 220px; text-overflow: ellipsis; }
.jb-sort select option { color: var(--ink); background: var(--card); }
.jb-sort > svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }
.jb-sort-ic { display: none; }

.jb-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.jb-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; flex-shrink: 0; -webkit-tap-highlight-color: transparent; transition: background .2s, color .2s, border-color .2s, opacity .2s; }
.jb-chips button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.jb-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.jb-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.jb-chips button.on .jb-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }

.jb-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.jb-count strong { color: var(--ink-2); }

/* Grid + cards (fixed card width) */
.jb-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.jb-card, .jb-app { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s, background .2s; animation: jbRise .45s cubic-bezier(.2,.7,.2,1) both; }
.jb-card:hover, .jb-app:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.jb-card:has(.jb-menu) { z-index: 6; }

/* Job card — minimal: title → meta line → applicants + status */
.jb-card { gap: 20px; padding: 20px 20px 16px; }
.jb-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.jb-card-top .jb-menu-wrap { margin: -6px -8px 0 0; }
.jb-card-head { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.jb-job-title { margin: 0; font-size: 16.5px; font-weight: 700; line-height: 1.35; letter-spacing: -0.005em; color: var(--ink);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.jb-job-sub { margin: 0; display: flex; flex-wrap: wrap; align-items: center; row-gap: 4px; font-size: 13px; font-weight: 500; color: var(--ink-3); }
.jb-sub-item { display: inline-flex; align-items: center; white-space: nowrap; }
.jb-sep { width: 3px; height: 3px; border-radius: 50%; background: currentColor; margin: 0 8px; opacity: .8; }
.jb-card.is-off .jb-job-title { color: var(--ink-2); }

.jb-card-foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.jb-applicants { display: inline-flex; align-items: baseline; gap: 6px; border: 0; background: none; padding: 0; cursor: pointer; font-size: 13px; font-weight: 500; color: var(--ink-3); -webkit-tap-highlight-color: transparent; }
.jb-applicants-n { font-size: 20px; font-weight: 700; line-height: 1; color: var(--ink); }
.jb-applicants:hover:not(:disabled) .jb-applicants-l { color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
.jb-applicants:disabled { cursor: default; }
.jb-applicants:disabled .jb-applicants-n { color: var(--ink-3); }
.jb-applicants:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 4px; border-radius: 6px; }

/* Status pill */
.jb-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.st-on { background: #ECFDF3; color: #15803D; }
.st-off { background: var(--chip); color: var(--ink-3); }
.jb-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }

/* Meta (application cards) */
.jb-meta { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.jb-meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 500; min-width: 0; }
.jb-meta-item svg { color: var(--ink-2); flex-shrink: 0; }
.jb-meta-item strong { color: var(--ink); font-weight: 700; }
.jb-meta-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* "⋯" menu */
.jb-menu-wrap { position: relative; }
.jb-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; opacity: .75; -webkit-tap-highlight-color: transparent; transition: background .15s, color .15s, opacity .15s; }
.jb-card:hover .jb-kebab, .jb-kebab[aria-expanded="true"], .jb-kebab:focus-visible { opacity: 1; }
.jb-kebab:hover, .jb-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
@media (hover: none) { .jb-kebab { opacity: 1; } }
.jb-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: jbFade .12s ease both; }
.jb-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 40px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.jb-menu button:hover { background: var(--soft); color: var(--ink); }
.jb-menu button.danger { color: #EF4444; }
.jb-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.jb-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }

/* "+ Post a new job" placeholder */
.jb-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 140px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: jbRise .45s cubic-bezier(.2,.7,.2,1) both; }
.jb-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.jb-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.jb-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.jb-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }

/* Application card */
.jb-avatar { border-radius: 50%; display: grid; place-items: center; font-weight: 700; letter-spacing: .02em; flex-shrink: 0; color: var(--av); background: color-mix(in srgb, var(--av) 12%, var(--card)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--av) 22%, transparent); }
.jb-app { cursor: pointer; padding: 0; gap: 0; overflow: hidden; -webkit-tap-highlight-color: transparent; }
.jb-app.is-selected { border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 16%, transparent); }
.jb-app-main { display: flex; align-items: center; gap: 14px; padding: 18px 18px 16px; }
.jb-app-id { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.jb-app-id h3 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.005em; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jb-app.is-new .jb-app-id h3 { font-weight: 700; }
.jb-app-role { margin: 0; font-size: 13px; font-weight: 500; color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jb-app-main .jb-badge { align-self: flex-start; margin-top: 2px; }
.jb-app-info { margin: auto 10px 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 9px; background: var(--hover); border: 1px solid var(--line-2); border-radius: 14px; }
.jb-app-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; font-size: 12.5px; font-weight: 500; color: var(--ink-2); }
.jb-app-cell { display: inline-flex; align-items: center; gap: 7px; min-width: 0; white-space: nowrap; }
.jb-app-cell svg { color: var(--ink-3); flex-shrink: 0; }
.jb-app-cell .ell { overflow: hidden; text-overflow: ellipsis; }
.jb-app-when { display: inline-flex; align-items: center; gap: 14px; min-width: 0; }
.jb-cv-chip { display: inline-flex; align-items: center; gap: 5px; flex-shrink: 0; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--ink); background: var(--card); border: 1px solid var(--line); }
.jb-cv-chip svg { color: var(--ink-3); }

.jb-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 11px; border-radius: 999px; white-space: nowrap; }
.a-new { background: #E0E7FF; color: #4338CA; }
.a-reviewing { background: #FEF3C7; color: #B45309; }
.a-shortlisted { background: #DCFCE7; color: #15803D; }
.a-rejected { background: #FEE2E2; color: #B91C1C; }

/* States */
.jb-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.jb-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: jbShimmer 1.4s infinite; border-radius: 10px; }
.jb-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.jb-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.jb-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.jb-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.jb-spinner { width: 30px; height: 30px; border: 3px solid var(--line); border-top-color: var(--ink-2); border-radius: 50%; animation: jbSpin .8s linear infinite; }

/* Toast */
.jb-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: jbToast .35s cubic-bezier(.2,.7,.2,1) both; }
.jb-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.jb-toast.error .jb-toast-dot { background: #F87171; }

/* Shared form bits */
.jb-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.jb-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.jb-req { color: #EF4444; }
.jb-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.jb-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.jb-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.jb-input:focus { background: var(--card); border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 22%, transparent); }
.jb-input.has-error { border-color: #EF4444; }
.jb-input::placeholder { color: var(--ink-3); }
.jb-textarea { height: auto; min-height: 80px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.jb-select { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; padding-right: 40px; cursor: pointer; }
.jb-select option { color: var(--ink); background: var(--card); }
.jb-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.jb-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.jb-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.jb-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.jb-pills button.on { border-color: currentColor; }
.jb-pills button.on.p-on { background: #DCFCE7; color: #15803D; }
.jb-pills button.on.p-off { background: #FEE2E2; color: #B91C1C; }

/* Centered modals */
.jb-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: jbFade .2s ease both; }
.jb-overlay-top { z-index: 1100; }
.jb-modal { background: var(--card); width: 100%; max-width: 440px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: jbPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.jb-modal-sm { max-width: 420px; }
.jb-modal-lg { max-width: 600px; }
.jb-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.jb-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.jb-modal-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.jb-danger-text { color: #EF4444; }
.jb-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; }
.jb-modal-body > *, .jb-drawer-body > * { flex-shrink: 0; }
.jb-confirm { margin: 0; font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.jb-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.jb-modal-foot .jb-btn { height: 44px; padding: 0 22px; }
.jb-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; -webkit-tap-highlight-color: transparent; transition: background .15s; }
.jb-close:hover { background: var(--line); }
.jb-to { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; padding: 12px 14px; background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; font-size: 14px; }
.jb-to strong { color: var(--ink); font-weight: 700; }
.jb-to span { color: var(--ink-2); font-weight: 500; word-break: break-all; }
.jb-tpls { display: flex; flex-wrap: wrap; gap: 8px; }
.jb-tpls button { height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
.jb-tpls button:hover { border-color: var(--ink-3); color: var(--ink); background: var(--hover); }

/* Drawers */
.jb-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.jb-scrim.open { opacity: 1; pointer-events: auto; }
.jb-drawer { position: fixed; top: 0; right: 0; height: 100%; height: 100dvh; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.jb-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.jb-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.jb-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.jb-drawer-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.jb-app-drawer-head { align-items: flex-start; gap: 14px; background: var(--card); padding-bottom: 20px; }
.jb-drawer-id { flex: 1; min-width: 0; }
.jb-drawer-id h2 { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 19px; }
.jb-drawer-id h2 { margin: 2px 0 2px; }
.jb-drawer-id p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-bottom: 12px; font-size: 14px; color: var(--ink-2); }
.jb-drawer-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.jb-drawer-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 20px 26px 24px; display: flex; flex-direction: column; gap: 22px; scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
.jb-drawer-body::-webkit-scrollbar { width: 6px; }
.jb-drawer-body::-webkit-scrollbar-track { background: transparent; }
.jb-drawer-body::-webkit-scrollbar-thumb { background: var(--line); border-radius: 999px; }
.jb-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.jb-drawer-foot .jb-btn { height: 46px; flex: 1; }
.jb-drawer-foot .jb-square { flex: none; }

.jb-ad-sec { display: flex; flex-direction: column; gap: 10px; }
.jb-sec { margin: 0; font-size: 13px; font-weight: 700; color: var(--ink-2); letter-spacing: .005em; }

.jb-list { background: var(--hover); border: 1px solid var(--line-2); border-radius: 16px; overflow: hidden; }
.jb-list-row { display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 8px 8px 8px 12px; }
.jb-list-row + .jb-list-row { border-top: 1px solid var(--line-2); }
.jb-list-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; background: var(--card); border: 1px solid var(--line-2); color: var(--ink-2); }
.jb-list-val { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jb-list-val.muted { color: var(--ink-3); font-weight: 500; }
.jb-list-actions { display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
.jb-icon-btn { width: 36px; height: 36px; border: 0; border-radius: 10px; background: transparent; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: background .15s, color .15s; }
.jb-icon-btn:hover { background: var(--card); color: var(--ink); }
.jb-view-btn { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .15s; }
.jb-view-btn:hover { border-color: var(--ink-3); }
.jb-icon-btn:focus-visible, .jb-view-btn:focus-visible, .jb-link:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }

.jb-letter { background: var(--hover); border: 1px solid var(--line-2); border-radius: 16px; padding: 14px 16px; font-size: 13.5px; line-height: 1.65; color: var(--ink-2); font-weight: 500; white-space: pre-wrap; word-break: break-word; }
.jb-letter-text { margin: 0; }
.jb-letter-text.is-clamped { display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; max-height: calc(1.65em * 5); }
.jb-more { align-self: flex-start; color: var(--brand); }

.jb-status-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.jb-status-grid button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 42px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: background .2s, border-color .2s, color .2s; }
.jb-status-grid button .jb-dot { opacity: .45; }
.jb-status-grid button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.jb-status-grid button:disabled { cursor: default; }
.jb-status-grid button.on { border-color: transparent; }
.jb-status-grid button.on .jb-dot { opacity: 1; }
.jb-status-grid button.on.a-new { background: #E0E7FF; color: #4338CA; }
.jb-status-grid button.on.a-reviewing { background: #FEF3C7; color: #B45309; }
.jb-status-grid button.on.a-shortlisted { background: #DCFCE7; color: #15803D; }
.jb-status-grid button.on.a-rejected { background: #FEE2E2; color: #B91C1C; }
.jb-note-head { display: flex; align-items: center; justify-content: space-between; }
.jb-note-view { background: var(--hover); border: 1px solid var(--line-2); border-radius: 14px; padding: 14px 16px; min-height: 52px; font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; white-space: pre-wrap; word-break: break-word; }
.jb-note-actions { display: flex; justify-content: flex-end; gap: 8px; }

/* Resume panel */
.jb-overlay-right { justify-content: flex-end; padding: 0; align-items: stretch; }
.jb-cv { background: var(--card); width: min(820px, 100vw); height: 100vh; height: 100dvh; display: flex; flex-direction: column; box-shadow: -24px 0 60px -20px rgba(15,23,42,.35); border-left: 1px solid var(--line); color: var(--ink); animation: jbSlideIn .35s cubic-bezier(.32,.72,0,1) both; }
.jb-cv-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 22px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.jb-cv-title { display: flex; align-items: center; gap: 10px; min-width: 0; font-size: 15px; font-weight: 700; color: var(--ink); }
.jb-cv-title span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jb-cv-title svg { color: var(--ink-2); flex-shrink: 0; }
.jb-cv-actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.jb-cv-body { flex: 1; min-height: 0; background: var(--soft); display: flex; }
.jb-cv-body iframe { flex: 1; width: 100%; height: 100%; border: 0; background: #fff; }
.jb-cv-msg { margin: auto; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center; padding: 40px 20px; color: var(--ink-2); font-size: 14px; font-weight: 500; }
.jb-cv-msg.err { color: #B91C1C; }

/* Dark mode: darker page, lighter cards with a 1px border; purple only on primary actions */
:root[data-theme="dark"] .jb-page,
:root[data-theme="dark"] .jb-overlay,
:root[data-theme="dark"] .jb-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373;
  --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A;
  --modal-foot: #111111;
}
:root[data-theme="dark"] .jb-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .jb-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .jb-toast { background: #262626; }
:root[data-theme="dark"] .jb-overlay, :root[data-theme="dark"] .jb-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .jb-card:hover, :root[data-theme="dark"] .jb-app:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .jb-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tone-green { --c: #4ADE80; }
:root[data-theme="dark"] .tone-amber { --c: #FBBF24; }
:root[data-theme="dark"] .tone-red { --c: #F87171; }
:root[data-theme="dark"] .tone-sky { --c: #7DD3FC; }
:root[data-theme="dark"] .st-on { background: rgba(34,197,94,.12); color: #4ADE80; }
:root[data-theme="dark"] .st-off { background: var(--chip); color: var(--ink-3); }
:root[data-theme="dark"] .a-new { background: rgba(129,140,248,.18); color: #A5B4FC; }
:root[data-theme="dark"] .a-reviewing { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .a-shortlisted { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .a-rejected { background: rgba(239,68,68,.16); color: #F87171; }
:root[data-theme="dark"] .jb-pills button.on.p-on { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .jb-pills button.on.p-off { background: rgba(239,68,68,.16); color: #F87171; }
:root[data-theme="dark"] .jb-status-grid button.on.a-new { background: rgba(129,140,248,.18); color: #A5B4FC; }
:root[data-theme="dark"] .jb-status-grid button.on.a-reviewing { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .jb-status-grid button.on.a-shortlisted { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .jb-status-grid button.on.a-rejected { background: rgba(239,68,68,.16); color: #F87171; }
:root[data-theme="dark"] .jb-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .jb-sort select option, :root[data-theme="dark"] .jb-select option { background: #151515; color: #F2F2F2; }

/* Animations */
@keyframes jbRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes jbFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes jbPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes jbSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes jbSlideIn { from { transform: translateX(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes jbToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes jbShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes jbSpin { to { transform: rotate(360deg); } }

/* Responsive */
@media (max-width: 1024px) {
  .jb-page { --pad-x: 24px; --pad-t: 28px; }
  .jb-grid { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
}
@media (max-width: 640px) {
  .jb-page { --pad-x: 14px; --pad-t: 16px; }
  .jb-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .jb-title { font-size: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .jb-subtitle { display: none; }
  .jb-add { height: 42px; padding: 0 16px 0 5px; gap: 8px; font-size: 13.5px; box-shadow: 0 4px 12px -4px rgba(79,70,229,.45); }
  .jb-add > svg { width: 32px; height: 32px; padding: 8px; }
  .jb-add .lbl-full, .jb-stat .lbl-full { display: none; }
  .jb-add .lbl-short, .jb-stat .lbl-short { display: inline; }
  .jb-maintabs { gap: 8px; margin-bottom: 16px; }
  .jb-maintabs button { flex: 1; justify-content: center; height: 46px; padding: 0 6px 0 12px; gap: 8px; font-size: 13.5px; }
  .jb-maintabs button span { min-width: 26px; height: 26px; }
  .jb-stats { grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; }
  .jb-stats.cols-4 { grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .jb-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; }
  .jb-stats.cols-4 .jb-stat { padding: 10px 8px; }
  .jb-stat-ic { display: none; }
  .jb-stat-label { font-size: 11.5px; }
  .jb-stats.cols-4 .jb-stat-label { font-size: 11px; }
  .jb-stat-val { font-size: 20px; }
  .jb-toolbar { margin-bottom: 12px; }
  .jb-toolbar-row { flex-wrap: nowrap; gap: 8px; }
  .jb-search { height: 48px; border-radius: 14px; flex: 1 1 0; padding: 0 14px; gap: 10px; }
  .jb-sort { width: 48px; height: 48px; padding: 0; border-radius: 14px; justify-content: center; color: var(--ink-2); max-width: none; }
  .jb-sort > span:first-child { display: none; }
  .jb-sort > svg { display: none; }
  .jb-sort select { position: absolute; inset: 0; width: 100%; max-width: none; min-width: 0; opacity: 0; font-size: 16px; }
  .jb-sort-ic { display: flex; pointer-events: none; }
  .jb-sort.is-set { border-color: var(--brand); color: var(--brand); }
  .jb-sort.is-set::after { content: ""; position: absolute; top: 9px; right: 9px; width: 8px; height: 8px; border-radius: 50%; background: var(--brand); }
  .jb-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .jb-chips::-webkit-scrollbar { display: none; }
  .jb-grid { grid-template-columns: 1fr; gap: 14px; }
  .jb-overlay { align-items: flex-end; padding: 0; }
  .jb-overlay-right { align-items: stretch; }
  .jb-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: jbSheet; max-height: 92vh; max-height: 92dvh; }
  .jb-modal-head, .jb-modal-body, .jb-modal-foot { padding-left: 20px; padding-right: 20px; }
  .jb-modal-foot { padding-bottom: max(18px, env(safe-area-inset-bottom)); }
  .jb-modal-foot .jb-btn { flex: 1; }
  .jb-drawer { width: 100vw; }
  .jb-drawer-head, .jb-drawer-body, .jb-drawer-foot { padding-left: 18px; padding-right: 18px; }
  .jb-two:not(.jb-two-keep) { grid-template-columns: 1fr; }
  .jb-two-keep { gap: 10px; }
  .jb-cv-head { padding: 12px 14px; }
}
@media (max-width: 380px) {
  .jb-stat-val { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .jb-page *, .jb-overlay *, .jb-drawer *, .jb-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}

/* ── Mobile polish (last, so it wins over the card rules above) ── */
@media (max-width: 640px) {
  .jb-app { border-radius: 18px; }
  .jb-app-main { padding: 16px 16px 14px; gap: 12px; }
  .jb-card { padding: 16px 16px 14px; gap: 16px; border-radius: 18px; }
  .jb-card:hover, .jb-app:hover { transform: none; }
  .jb-job-title { font-size: 16px; }
  .jb-card-top .jb-menu-wrap { margin: -8px -10px 0 0; }
  .jb-meta { padding-top: 12px; gap: 8px; }
  .jb-kebab { width: 40px; height: 40px; opacity: 1; color: var(--ink-2); }
  .jb-card-add { min-height: 100px; padding: 18px; }
  /* 16px stops iOS Safari zooming into focused fields */
  .jb-input, .jb-search input, .jb-textarea { font-size: 16px; }
  .jb-drawer-head:not(.jb-app-drawer-head) { padding-top: 18px; padding-bottom: 12px; }
  .jb-drawer-head:not(.jb-app-drawer-head) p { display: none; }
  .jb-drawer-body { gap: 20px; padding-top: 16px; padding-bottom: 20px; }
  .jb-drawer-foot .jb-btn-primary { box-shadow: none; }
  .jb-modal-foot .jb-btn-primary, .jb-modal-foot .jb-btn-delete { box-shadow: none; }
  .jb-app-drawer-head { padding-top: 18px; padding-bottom: 16px; }
  .jb-list-row { min-height: 52px; }
}
/* Hide the page-level scrollbar on touch-width screens */
@media (max-width: 767px) {
  html:has(.jb-page), body:has(.jb-page), :has(> .jb-page) { scrollbar-width: none; -ms-overflow-style: none; }
  html:has(.jb-page)::-webkit-scrollbar, body:has(.jb-page)::-webkit-scrollbar, :has(> .jb-page)::-webkit-scrollbar { display: none; width: 0; }
}
`;
