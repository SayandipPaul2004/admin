// src/admin/ContactAdmin.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as Team.jsx
import { useState, useRef, useEffect, useCallback, useMemo } from "react";

const API = `${import.meta.env.VITE_API_URL}/api/contacts`;
const getToken = () => localStorage.getItem("token") || "";
const apiHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

/* ───────────── Helpers ───────────── */
const STATUS = {
  new: { label: "New", cls: "s-new" },
  read: { label: "Read", cls: "s-read" },
  replied: { label: "Replied", cls: "s-replied" },
  archived: { label: "Archived", cls: "s-archived" },
};
const statusKey = (m) => (m?.status || "new").toLowerCase();
const getSty = (s) => STATUS[(s || "new").toLowerCase()] || STATUS.read;

const fmt = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const diff = (new Date() - d) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const AVATAR_TINTS = [
  "#4F46E5",
  "#0284C7",
  "#059669",
  "#D97706",
  "#E11D48",
  "#7C3AED",
];
const tintFor = (name = "") => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h += name.charCodeAt(i);
  return AVATAR_TINTS[h % AVATAR_TINTS.length];
};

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
const TrashIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M3 6h18" />
    <path d="M8 6V4h8v2" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
  </Icon>
);
const EditIcon = () => (
  <Icon size={14}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
  </Icon>
);
const MailIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 8l9 6 9-6" />
  </Icon>
);
const PhoneIcon = () => (
  <Icon size={15}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  </Icon>
);
const BuildingIcon = () => (
  <Icon size={15}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4" />
  </Icon>
);
const GlobeIcon = () => (
  <Icon size={15}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
  </Icon>
);
const BriefcaseIcon = () => (
  <Icon size={15}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18" />
  </Icon>
);
const RefreshIcon = () => (
  <Icon size={17}>
    <path d="M21 12a9 9 0 11-3-6.7" />
    <path d="M21 3v6h-6" />
  </Icon>
);
const GridIcon = () => (
  <Icon size={17}>
    <rect x="3" y="3" width="7" height="7" rx="2" />
    <rect x="14" y="3" width="7" height="7" rx="2" />
    <rect x="3" y="14" width="7" height="7" rx="2" />
    <rect x="14" y="14" width="7" height="7" rx="2" />
  </Icon>
);
const ListIcon = () => (
  <Icon size={17}>
    <path d="M8 6h13M8 12h13M8 18h13" />
    <circle cx="3.5" cy="6" r="1" />
    <circle cx="3.5" cy="12" r="1" />
    <circle cx="3.5" cy="18" r="1" />
  </Icon>
);
const CheckIcon = () => (
  <Icon size={12} stroke={3}>
    <path d="M5 12l5 5 9-10" />
  </Icon>
);
const InboxIcon = ({ size = 24 }) => (
  <Icon size={size}>
    <path d="M3 13l3-8h12l3 8" />
    <path d="M3 13v6a2 2 0 002 2h14a2 2 0 002-2v-6" />
    <path d="M3 13h5l1 3h6l1-3h5" />
  </Icon>
);
const AlertIcon = () => (
  <Icon size={17}>
    <path d="M12 3l10 18H2L12 3z" />
    <path d="M12 10v4M12 17.5h.01" />
  </Icon>
);
const CheckCircleIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const ArchiveIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <rect x="3" y="4" width="18" height="5" rx="1.5" />
    <path d="M5 9v9a2 2 0 002 2h10a2 2 0 002-2V9M10 13h4" />
  </Icon>
);

/* ───────────── Small parts ───────────── */
function Avatar({ name, size = 44 }) {
  const color = tintFor(name);
  const initials = name
    ? name
        .split(" ")
        .filter(Boolean)
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";
  return (
    <div
      className="ct-avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.34,
        "--av": color,
      }}
    >
      {initials}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = getSty(status);
  return (
    <span className={`ct-badge ${s.cls}`}>
      <span className="ct-dot" />
      {s.label}
    </span>
  );
}

function Check({ checked, onClick, label }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      className={`ct-check ${checked ? "on" : ""}`}
      onClick={onClick}
    >
      {checked && <CheckIcon />}
    </button>
  );
}

/* ───────────── Detail drawer ───────────── */
function DetailDrawer({
  contact,
  open,
  onClose,
  onStatusChange,
  onNoteChange,
  onDelete,
}) {
  const [note, setNote] = useState("");
  const [noteEdit, setNoteEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("details");

  useEffect(() => {
    if (contact) {
      setNote(contact.notes || "");
      setNoteEdit(false);
    }
  }, [contact?._id, contact?.notes]);

  useEffect(() => {
    if (open) setTab("details");
  }, [open, contact?._id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const saveNote = async () => {
    setSaving(true);
    try {
      await onNoteChange(contact._id, note);
      setNoteEdit(false);
    } finally {
      setSaving(false);
    }
  };

  const fields = contact
    ? [
        {
          label: "Email",
          value: contact.email,
          icon: <MailIcon />,
          full: true,
        },
        { label: "Phone", value: contact.phone, icon: <PhoneIcon /> },
        { label: "Company", value: contact.company, icon: <BuildingIcon /> },
        { label: "Country", value: contact.country, icon: <GlobeIcon /> },
        { label: "Service", value: contact.service, icon: <BriefcaseIcon /> },
      ]
    : [];

  return (
    <>
      <div
        className={`ct-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`ct-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        {contact && (
          <>
            <div className="ct-drawer-head ct-contact-head">
              <div className="ct-drawer-top">
                <Avatar name={contact.name} size={52} />
                <div className="ct-drawer-id">
                  <h2>{contact.name}</h2>
                  <p>
                    {contact.email}
                    {contact.company ? ` · ${contact.company}` : ""}
                  </p>
                  <div className="ct-drawer-meta">
                    <StatusBadge status={contact.status} />
                    <span>{fmt(contact.createdAt)}</span>
                  </div>
                </div>
                <button
                  className="ct-close"
                  onClick={onClose}
                  aria-label="Close"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="ct-tabs" role="tablist">
                {["details", "message", "actions"].map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    className={tab === t ? "on" : ""}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="ct-drawer-body">
              {tab === "details" && (
                <div className="ct-fields ct-fade">
                  {fields.map((f) => (
                    <div
                      key={f.label}
                      className={`ct-field-box ${f.full ? "full" : ""}`}
                    >
                      <span className="ct-field-label">
                        {f.icon}
                        {f.label}
                      </span>
                      <p>{f.value || "—"}</p>
                    </div>
                  ))}
                </div>
              )}

              {tab === "message" && (
                <div className="ct-fade">
                  <div className="ct-msg-box">
                    <h4>Message</h4>
                    <p>{contact.message}</p>
                  </div>

                  <div className="ct-note">
                    <div className="ct-note-head">
                      <h4>Admin note</h4>
                      {!noteEdit && (
                        <button
                          className="ct-link"
                          onClick={() => setNoteEdit(true)}
                        >
                          <EditIcon /> Edit
                        </button>
                      )}
                    </div>
                    {noteEdit ? (
                      <>
                        <textarea
                          className="ct-input ct-textarea"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          rows={4}
                          placeholder="Add an internal note…"
                          autoFocus
                        />
                        <div className="ct-note-actions">
                          <button
                            className="ct-btn ct-btn-ghost ct-sm"
                            onClick={() => {
                              setNote(contact.notes || "");
                              setNoteEdit(false);
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            className="ct-btn ct-btn-primary ct-sm"
                            onClick={saveNote}
                            disabled={saving}
                          >
                            {saving ? "Saving…" : "Save note"}
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="ct-note-view">
                        {contact.notes || (
                          <span className="ct-muted">No note added yet.</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === "actions" && (
                <div className="ct-fade">
                  <h4 className="ct-sec">Update status</h4>
                  <div className="ct-status-grid">
                    {Object.keys(STATUS).map((s) => (
                      <button
                        key={s}
                        className={`${STATUS[s].cls} ${statusKey(contact) === s ? "on" : ""}`}
                        onClick={() => onStatusChange(contact._id, s)}
                      >
                        <span className="ct-dot" />
                        {STATUS[s].label}
                      </button>
                    ))}
                  </div>

                  <h4 className="ct-sec" style={{ marginTop: 26 }}>
                    Quick actions
                  </h4>
                  <div className="ct-quick">
                    <a
                      href={`mailto:${contact.email}`}
                      className="ct-quick-item"
                    >
                      <MailIcon size={17} />
                      Reply via email
                      <span>→</span>
                    </a>
                    <button
                      className="ct-quick-item danger"
                      onClick={() => onDelete(contact._id)}
                    >
                      <TrashIcon size={17} />
                      Delete message
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="ct-drawer-foot">
              <a
                href={`mailto:${contact.email}`}
                className="ct-btn ct-btn-primary ct-grow"
              >
                <MailIcon size={16} /> Reply via email
              </a>
              <button
                className="ct-btn ct-btn-danger ct-square"
                onClick={() => onDelete(contact._id)}
                aria-label="Delete message"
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

/* ───────────── Confirm delete ───────────── */
function ConfirmModal({ open, count, onConfirm, onClose, loading }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="ct-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ct-modal ct-modal-sm" role="dialog" aria-modal="true">
        <div className="ct-modal-head">
          <div>
            <h2 className="ct-danger-text">
              Delete {count > 1 ? `${count} messages` : "message"}
            </h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="ct-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="ct-modal-body">
          <p className="ct-confirm">
            {count > 1
              ? `These ${count} messages will be permanently removed from your inbox.`
              : "This message will be permanently removed from your inbox."}
          </p>
        </div>
        <div className="ct-modal-foot">
          <button
            className="ct-btn ct-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="ct-btn ct-btn-delete"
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

/* ───────────── Message card ───────────── */
function MessageCard({ msg, isSelected, onSelect, onClick, index }) {
  const isNew = statusKey(msg) === "new";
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
      className={`ct-card ct-msg ${isNew ? "is-new" : ""} ${isSelected ? "is-selected" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="ct-card-head">
        <Check
          checked={isSelected}
          label={`Select message from ${msg.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        />
        <Avatar name={msg.name} size={48} />
        <div className="ct-card-id">
          <h3>{msg.name}</h3>
          <p>{msg.email}</p>
        </div>
        <span className="ct-time">{fmt(msg.createdAt)}</span>
      </div>

      <p className="ct-preview">{msg.message}</p>

      <div className="ct-meta">
        <div className="ct-card-foot">
          <StatusBadge status={msg.status} />
          {msg.company && (
            <span className="ct-meta-item">
              <BuildingIcon />
              <span>{msg.company}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

/* ───────────── Page ───────────── */
export default function ContactAdmin() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchErr, setFetchErr] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState([]);
  const [active, setActive] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deletingIds, setDeletingIds] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [viewMode, setViewMode] = useState("cards");
  const toastTimer = useRef();

  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    setFetchErr("");
    try {
      const res = await fetch(`${API}?limit=200`, { headers: apiHeaders() });
      if (res.status === 401) {
        setFetchErr("Unauthorised — please log in again.");
        return;
      }
      if (!res.ok) throw new Error("Failed to load contacts");
      const data = await res.json();
      const list = data.contacts || data;
      setMessages(Array.isArray(list) ? list : []);
    } catch (err) {
      setFetchErr(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      const mQ =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        (m.company || "").toLowerCase().includes(q) ||
        m.message?.toLowerCase().includes(q);
      const mF = filter === "All" || statusKey(m) === filter.toLowerCase();
      return mQ && mF;
    });
  }, [messages, search, filter]);

  const countOf = (k) => messages.filter((m) => statusKey(m) === k).length;
  const stats = {
    total: messages.length,
    new: countOf("new"),
    read: countOf("read"),
    replied: countOf("replied"),
    archived: countOf("archived"),
  };

  const openDetail = async (msg) => {
    let updated = msg;
    if (statusKey(msg) === "new") {
      try {
        const res = await fetch(`${API}/${msg._id}`, {
          method: "PUT",
          headers: apiHeaders(),
          body: JSON.stringify({ status: "read" }),
        });
        if (res.ok) {
          const saved = await res.json();
          updated = saved;
          setMessages((prev) =>
            prev.map((m) => (m._id === msg._id ? saved : m)),
          );
        }
      } catch (_) {}
    }
    setActive(updated);
    setDrawerOpen(true);
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: apiHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Update failed");
      const saved = await res.json();
      setMessages((prev) => prev.map((m) => (m._id === id ? saved : m)));
      setActive((prev) => (prev?._id === id ? saved : prev));
      showToast(`Marked as ${STATUS[status]?.label || status}`);
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleNoteChange = async (id, notes) => {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: apiHeaders(),
        body: JSON.stringify({ notes }),
      });
      if (!res.ok) throw new Error("Note save failed");
      const saved = await res.json();
      setMessages((prev) => prev.map((m) => (m._id === id ? saved : m)));
      setActive((prev) => (prev?._id === id ? saved : prev));
      showToast("Note saved");
    } catch (err) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const triggerDelete = (ids) => {
    setDeletingIds(ids);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    const ids = [...deletingIds];
    setDeleting(true);
    try {
      const results = await Promise.all(
        ids.map((id) =>
          fetch(`${API}/${id}`, { method: "DELETE", headers: apiHeaders() }),
        ),
      );
      const failed = results.filter((r) => !r.ok).length;
      const okIds = ids.filter((_, i) => results[i].ok);
      setMessages((prev) => prev.filter((m) => !okIds.includes(m._id)));
      if (active && okIds.includes(active._id)) {
        setDrawerOpen(false);
        setActive(null);
      }
      setSelected((prev) => prev.filter((id) => !okIds.includes(id)));
      if (failed)
        showToast(
          `${failed} message${failed > 1 ? "s" : ""} could not be deleted`,
          "error",
        );
      else
        showToast(`${ids.length} message${ids.length > 1 ? "s" : ""} deleted`);
    } catch (err) {
      showToast("Delete failed: " + err.message, "error");
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setDeletingIds([]);
    }
  };

  const toggleSelect = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const allSelected =
    filtered.length > 0 && filtered.every((m) => selected.includes(m._id));
  const toggleAll = () =>
    setSelected(allSelected ? [] : filtered.map((m) => m._id));

  // Stat cards (click to filter by status)
  const statCards = [
    {
      key: "All",
      label: "Total messages",
      val: stats.total,
      tone: "neutral",
      Ic: InboxIcon,
    },
    { key: "New", label: "New", val: stats.new, tone: "sky", Ic: MailIcon },
    {
      key: "Replied",
      label: "Replied",
      val: stats.replied,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Archived",
      label: "Archived",
      val: stats.archived,
      tone: "amber",
      Ic: ArchiveIcon,
    },
  ];

  const tabs = [
    { key: "All", n: stats.total },
    { key: "New", n: stats.new },
    { key: "Read", n: stats.read },
    { key: "Replied", n: stats.replied },
    { key: "Archived", n: stats.archived },
  ];

  const hasFilters = !!search.trim() || filter !== "All";
  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  return (
    <div className="ct-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`ct-toast ${toast.type}`} role="status">
          <span className="ct-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="ct-header">
        <div>
          <h1 className="ct-title">Contact inbox</h1>
          <p className="ct-subtitle">
            Read, reply to and organise messages from your website.
          </p>
        </div>
        <div className="ct-header-right">
          {stats.new > 0 && (
            <span className="ct-new-pill">
              <span className="ct-pulse" />
              {stats.new} new
            </span>
          )}
          <div className="ct-view" role="group" aria-label="View mode">
            <button
              className={viewMode === "cards" ? "on" : ""}
              onClick={() => setViewMode("cards")}
              aria-label="Card view"
              aria-pressed={viewMode === "cards"}
              title="Card view"
            >
              <GridIcon />
            </button>
            <button
              className={viewMode === "table" ? "on" : ""}
              onClick={() => setViewMode("table")}
              aria-label="List view"
              aria-pressed={viewMode === "table"}
              title="List view"
            >
              <ListIcon />
            </button>
          </div>
          <button
            className={`ct-icon-btn ${loading ? "spinning" : ""}`}
            onClick={fetchContacts}
            aria-label="Refresh"
            title="Refresh"
          >
            <RefreshIcon />
          </button>
        </div>
      </header>

      {fetchErr && (
        <div className="ct-alert" role="alert">
          <AlertIcon />
          <span>{fetchErr}</span>
          <button onClick={fetchContacts}>Retry</button>
        </div>
      )}

      {/* Stats (click to filter by status) */}
      <section className="ct-stats">
        {statCards.map(({ key, label, val, tone, Ic }) => {
          const on = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`ct-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
              onClick={() => setFilter(on || key === "All" ? "All" : key)}
            >
              <span className="ct-stat-ic">
                <Ic size={18} />
              </span>
              <span className="ct-stat-text">
                <span className="ct-stat-label">{label}</span>
                <span className="ct-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="ct-toolbar">
        <div className="ct-toolbar-row">
          <div className="ct-search">
            <SearchIcon />
            <input
              placeholder="Search by name, email, company or message"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="ct-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
        </div>
        <div className="ct-chips">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={filter === t.key ? "on" : ""}
              onClick={() => setFilter(t.key)}
            >
              {t.key}
              <span className="ct-chip-n">{t.n}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Count / bulk row */}
      {!loading && (
        <div className="ct-countrow">
          <div className="ct-count-left">
            {viewMode === "cards" && filtered.length > 0 && (
              <button className="ct-selectall" onClick={toggleAll}>
                <Check
                  checked={allSelected}
                  label="Select all"
                  onClick={(e) => e.preventDefault()}
                />
                Select all
              </button>
            )}
            <p className="ct-count">
              Showing <strong>{filtered.length}</strong> of {messages.length}{" "}
              messages
              {search && (
                <>
                  {" "}
                  matching “<strong>{search}</strong>”
                </>
              )}
            </p>
          </div>

          <div className="ct-count-right">
            {selected.length > 0 && (
              <>
                <span className="ct-sel-count">{selected.length} selected</span>
                <button
                  className="ct-btn ct-btn-danger ct-sm"
                  onClick={() => triggerDelete(selected)}
                >
                  <TrashIcon size={14} /> Delete
                </button>
                <button className="ct-link" onClick={() => setSelected([])}>
                  Clear
                </button>
              </>
            )}
            {selected.length === 0 && hasFilters && (
              <button className="ct-link" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="ct-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="ct-skel">
              <div className="ct-skel-row">
                <div
                  className="ct-shimmer"
                  style={{ width: 48, height: 48, borderRadius: 16 }}
                />
                <div style={{ flex: 1, display: "grid", gap: 8 }}>
                  <div
                    className="ct-shimmer"
                    style={{ height: 14, width: "55%" }}
                  />
                  <div
                    className="ct-shimmer"
                    style={{ height: 11, width: "40%" }}
                  />
                </div>
              </div>
              <div
                className="ct-shimmer"
                style={{ height: 12, width: "90%" }}
              />
              <div
                className="ct-shimmer"
                style={{ height: 12, width: "65%" }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="ct-empty">
          <div className="ct-empty-icon">
            <InboxIcon />
          </div>
          <h3>
            {messages.length === 0
              ? "Your inbox is empty"
              : "No messages found"}
          </h3>
          <p>
            {messages.length === 0
              ? "Messages sent from your website contact form will appear here."
              : "Try a different search or status."}
          </p>
          {hasFilters && (
            <button className="ct-btn ct-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "cards" ? (
        <section className="ct-grid">
          {filtered.map((msg, i) => (
            <MessageCard
              key={msg._id}
              msg={msg}
              index={i}
              isSelected={selected.includes(msg._id)}
              onSelect={() => toggleSelect(msg._id)}
              onClick={() => openDetail(msg)}
            />
          ))}
        </section>
      ) : (
        <section className="ct-table">
          <div className="ct-tr ct-thead">
            <Check
              checked={allSelected}
              label="Select all"
              onClick={toggleAll}
            />
            <span>Sender</span>
            <span className="hide-md">Company</span>
            <span className="hide-md">Country</span>
            <span>Status</span>
            <span className="ct-right">Time</span>
          </div>
          {filtered.map((msg, i) => {
            const isNew = statusKey(msg) === "new";
            const isSel = selected.includes(msg._id);
            return (
              <div
                key={msg._id}
                role="button"
                tabIndex={0}
                onClick={() => openDetail(msg)}
                onKeyDown={(e) => e.key === "Enter" && openDetail(msg)}
                className={`ct-tr ct-trow ${isSel ? "is-selected" : ""} ${isNew ? "is-new" : ""}`}
                style={{ animationDelay: `${Math.min(i, 12) * 30}ms` }}
              >
                <Check
                  checked={isSel}
                  label={`Select message from ${msg.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSelect(msg._id);
                  }}
                />
                <div className="ct-sender">
                  <Avatar name={msg.name} size={38} />
                  <div>
                    <strong>{msg.name}</strong>
                    <small>{msg.email}</small>
                  </div>
                </div>
                <span className="hide-md ct-cell">{msg.company || "—"}</span>
                <span className="hide-md ct-cell">{msg.country || "—"}</span>
                <span>
                  <StatusBadge status={msg.status} />
                </span>
                <span className="ct-cell ct-right ct-time">
                  {fmt(msg.createdAt)}
                </span>
              </div>
            );
          })}
        </section>
      )}

      <DetailDrawer
        contact={active}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        onNoteChange={handleNoteChange}
        onDelete={(id) => triggerDelete([id])}
      />
      <ConfirmModal
        open={confirmOpen}
        count={deletingIds.length}
        onConfirm={confirmDelete}
        onClose={() => setConfirmOpen(false)}
        loading={deleting}
      />
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.ct-page, .ct-page *, .ct-overlay, .ct-overlay *, .ct-drawer, .ct-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.ct-page, .ct-overlay, .ct-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.ct-page, .ct-overlay, .ct-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.ct-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
/* Header (sticky) */
.ct-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.ct-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.ct-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.ct-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
/* Buttons */
.ct-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.ct-btn:focus-visible, .ct-close:focus-visible, .ct-chips button:focus-visible, .ct-kebab:focus-visible, .ct-stat:focus-visible, .ct-card-add:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.ct-btn:disabled { opacity: .55; cursor: not-allowed; }
.ct-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.ct-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.ct-btn-primary:active:not(:disabled) { transform: scale(.98); }
.ct-add { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; }
.ct-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.ct-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.ct-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.ct-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.ct-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.ct-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.ct-sm { height: 36px; padding: 0 14px; font-size: 13px; border-radius: 10px; }
.ct-grow { flex: 1; }
.ct-square { width: 46px; padding: 0; flex-shrink: 0; }
.ct-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.ct-link:hover { text-decoration: underline; }
.ct-muted { color: var(--ink-3); font-style: italic; }
/* Stats (compact, clickable filters) */
.ct-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.ct-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s; }
.ct-stat:hover { border-color: var(--ink-3); }
.ct-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.ct-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.ct-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.ct-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.ct-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.ct-stat.tone-neutral { --c: var(--ink-2); } .ct-stat.tone-green { --c: #16A34A; } .ct-stat.tone-amber { --c: #D97706; } .ct-stat.tone-red { --c: #DC2626; } .ct-stat.tone-sky { --c: #0284C7; }
.ct-stat.is-zero .ct-stat-ic, .ct-stat.is-zero .ct-stat-val { color: var(--ink-3); }
/* Toolbar */
.ct-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.ct-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.ct-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.ct-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.ct-search svg { flex-shrink: 0; }
.ct-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.ct-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.ct-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.ct-clear:hover { background: var(--line); }
.ct-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; }
.ct-sort:hover, .ct-sort:focus-within { border-color: var(--ink-3); }
.ct-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; }
.ct-sort select option, .ct-select option { color: var(--ink); background: var(--card); }
.ct-sort svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }
.ct-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.ct-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s, opacity .2s; }
.ct-chips button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.ct-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.ct-chips button:disabled { opacity: .45; cursor: default; }
.ct-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.ct-chips button.on .ct-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.ct-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.ct-count strong { color: var(--ink-2); }
/* Grid + cards */
.ct-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.ct-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s, background .2s; animation: ctRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ct-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.ct-card:has(.ct-menu) { z-index: 6; }
.ct-name { font-size: 17px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); line-height: 1.3; }
.ct-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.ct-status.st-on { color: #15803D; } .ct-status.st-off { color: #B45309; }
.ct-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.ct-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 999px; background: var(--chip); color: var(--ink-2); white-space: nowrap; }
.ct-pill.dp-violet { background: #EDE9FE; color: #6D28D9; } .ct-pill.dp-blue { background: #DBEAFE; color: #1D4ED8; } .ct-pill.dp-green { background: #D1FAE5; color: #047857; } .ct-pill.dp-amber { background: #FEF3C7; color: #B45309; } .ct-pill.dp-teal { background: #CCFBF1; color: #0F766E; }
.ct-meta { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.ct-meta-grid { display: flex; flex-wrap: wrap; gap: 8px 18px; }
.ct-meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 500; min-width: 0; }
.ct-meta-item svg { color: var(--ink-3); flex-shrink: 0; }
.ct-meta-item strong { color: var(--ink); font-weight: 700; }
.ct-meta-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-avatar { border-radius: 16px; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; color: var(--av); background: color-mix(in srgb, var(--av) 14%, var(--card)); box-shadow: 0 0 0 1px var(--line); }
/* "⋯" menu */
.ct-menu-wrap { position: relative; flex-shrink: 0; }
.ct-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); display: grid; place-items: center; cursor: pointer; opacity: .75; transition: background .15s, color .15s, opacity .15s; }
.ct-card:hover .ct-kebab, .ct-kebab[aria-expanded="true"], .ct-kebab:focus-visible { opacity: 1; }
.ct-kebab:hover, .ct-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
.ct-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: ctFade .12s ease both; }
.ct-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 38px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.ct-menu button:hover { background: var(--soft); color: var(--ink); }
.ct-menu button.danger { color: #EF4444; }
.ct-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.ct-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }
/* "+ Add" placeholder */
.ct-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 220px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: ctRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ct-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.ct-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.ct-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.ct-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }
/* States */
.ct-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.ct-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: ctShimmer 1.4s infinite; border-radius: 10px; }
.ct-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.ct-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.ct-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.ct-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.ct-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: ctToast .35s cubic-bezier(.2,.7,.2,1) both; }
.ct-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.ct-toast.error .ct-toast-dot { background: #F87171; }
/* Forms */
.ct-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ct-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.ct-req { color: #EF4444; }
.ct-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.ct-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.ct-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.ct-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.ct-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.ct-input.has-error { border-color: #EF4444; }
.ct-input::placeholder { color: var(--ink-3); }
.ct-textarea { height: auto; min-height: 96px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.ct-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.ct-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.ct-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.ct-pills button.on { border-color: currentColor; }
.ct-pills button.on.p-on { background: #DCFCE7; color: #15803D; }
.ct-pills button.on.p-off { background: var(--chip); color: var(--ink-2); }
/* Modal */
.ct-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: ctFade .2s ease both; }
.ct-modal { background: var(--card); width: 100%; max-width: 560px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: ctPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.ct-modal-sm { max-width: 420px; }
.ct-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.ct-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ct-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.ct-danger-text { color: #EF4444; }
.ct-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.ct-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.ct-confirm strong { color: var(--ink); }
.ct-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.ct-modal-foot .ct-btn { height: 44px; padding: 0 22px; }
.ct-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.ct-close:hover { background: var(--line); }
/* Drawer */
.ct-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.ct-scrim.open { opacity: 1; pointer-events: auto; }
.ct-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.ct-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.ct-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.ct-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ct-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.ct-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; }
.ct-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.ct-drawer-foot .ct-btn { height: 46px; flex: 1; }
.ct-drawer-foot .ct-square { flex: none; }
/* Dark mode */
:root[data-theme="dark"] .ct-page, :root[data-theme="dark"] .ct-overlay, :root[data-theme="dark"] .ct-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .ct-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .ct-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .ct-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .ct-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .ct-toast { background: #262626; }
:root[data-theme="dark"] .ct-overlay, :root[data-theme="dark"] .ct-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .ct-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .ct-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .ct-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .ct-stat.tone-amber { --c: #FBBF24; } :root[data-theme="dark"] .ct-stat.tone-red { --c: #F87171; } :root[data-theme="dark"] .ct-stat.tone-sky { --c: #7DD3FC; }
:root[data-theme="dark"] .ct-status.st-on { color: #4ADE80; } :root[data-theme="dark"] .ct-status.st-off { color: #FBBF24; }
:root[data-theme="dark"] .ct-pill.dp-violet { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .ct-pill.dp-blue { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .ct-pill.dp-green { background: rgba(16,185,129,.16); color: #6EE7B7; }
:root[data-theme="dark"] .ct-pill.dp-amber { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .ct-pill.dp-teal { background: rgba(20,184,166,.16); color: #5EEAD4; }
:root[data-theme="dark"] .ct-pills button.on.p-on { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .ct-sort select option, :root[data-theme="dark"] .ct-select option { background: #151515; color: #F2F2F2; }
/* Animations */
@keyframes ctRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes ctFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes ctPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes ctSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes ctToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes ctShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes ctSpin { to { transform: rotate(360deg); } }
/* Responsive */
@media (max-width: 1024px) { .ct-page { --pad-x: 24px; --pad-t: 28px; } }
@media (max-width: 640px) {
  .ct-page { --pad-x: 14px; --pad-t: 16px; }
  .ct-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .ct-title { font-size: 21px; } .ct-subtitle { display: none; }
  .ct-add { height: 42px; padding: 0 14px; font-size: 13px; border-radius: 12px; }
  .ct-stats { grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; }
  .ct-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; } .ct-stat-ic { display: none; } .ct-stat-label { font-size: 11.5px; } .ct-stat-val { font-size: 20px; }
  .ct-toolbar-row { flex-wrap: wrap; }
  .ct-search { height: 48px; border-radius: 14px; flex-basis: 100%; }
  .ct-sort { width: 100%; height: 46px; border-radius: 14px; } .ct-sort select { flex: 1; }
  .ct-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .ct-chips::-webkit-scrollbar { display: none; }
  .ct-grid { grid-template-columns: 1fr; gap: 14px; }
  .ct-card { padding: 18px; border-radius: 18px; }
  .ct-overlay { align-items: flex-end; padding: 0; }
  .ct-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: ctSheet; }
  .ct-two { grid-template-columns: 1fr; }
  .ct-modal-head, .ct-modal-body, .ct-modal-foot { padding-left: 20px; padding-right: 20px; }
  .ct-modal-foot .ct-btn { flex: 1; }
  .ct-drawer { width: 100vw; }
  .ct-drawer-head, .ct-drawer-body, .ct-drawer-foot { padding-left: 18px; padding-right: 18px; }
}
@media (prefers-reduced-motion: reduce) { .ct-page *, .ct-overlay *, .ct-drawer *, .ct-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }


/* Contact-specific */
.ct-grid { grid-template-columns: repeat(auto-fill, 340px); }
.ct-new-pill { display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 16px; border-radius: 14px; background: var(--card); border: 1px solid var(--line); color: var(--ink); font-size: 13.5px; font-weight: 700; }
.ct-pulse { width: 8px; height: 8px; border-radius: 50%; background: #0EA5E9; animation: ctPulse 2s infinite; }
.ct-view { display: inline-flex; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 4px; gap: 2px; height: 46px; }
.ct-view button { width: 38px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); cursor: pointer; display: grid; place-items: center; transition: background .2s, color .2s; }
.ct-view button:hover:not(.on) { background: var(--hover); color: var(--ink); }
.ct-view button.on { background: var(--solid); color: var(--on-solid); }
.ct-view button:focus-visible, .ct-icon-btn:focus-visible, .ct-check:focus-visible, .ct-tabs button:focus-visible, .ct-card:focus-visible, .ct-trow:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.ct-icon-btn { width: 46px; height: 46px; border-radius: 14px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); cursor: pointer; display: grid; place-items: center; transition: color .2s, border-color .2s; }
.ct-icon-btn:hover { color: var(--ink); border-color: var(--ink-3); }
.ct-icon-btn.spinning svg { animation: ctSpin .8s linear infinite; }
.ct-alert { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-radius: 16px; background: #FEF2F2; border: 1px solid #FECACA; color: #B91C1C; font-size: 14px; font-weight: 500; margin-bottom: 20px; }
.ct-alert span { flex: 1; }
.ct-alert button { border: 0; background: none; color: inherit; font-weight: 700; font-size: 13px; cursor: pointer; text-decoration: underline; }
:root[data-theme="dark"] .ct-alert { background: rgba(239,68,68,.1); border-color: rgba(239,68,68,.3); color: #F87171; }

/* Count row */
.ct-countrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; margin-bottom: 14px; }
.ct-countrow .ct-count { margin: 0; }
.ct-count-left, .ct-count-right { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.ct-sel-count { font-size: 13px; font-weight: 600; color: var(--ink-2); }
.ct-selectall { display: inline-flex; align-items: center; gap: 10px; border: 0; background: none; padding: 0; font-size: 13px; font-weight: 600; color: var(--ink-2); cursor: pointer; }
.ct-selectall .ct-check { pointer-events: none; }
.ct-check { width: 22px; height: 22px; border-radius: 7px; border: 2px solid var(--ink-3); background: var(--card); display: grid; place-items: center; cursor: pointer; flex-shrink: 0; color: var(--on-solid); padding: 0; transition: background .15s, border-color .15s, transform .15s; }
.ct-check:hover { border-color: var(--ink); }
.ct-check.on { background: var(--solid); border-color: var(--solid); }
.ct-check:active { transform: scale(.92); }

/* Status badge */
.ct-badge { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 11px; border-radius: 999px; white-space: nowrap; }
.s-new { background: #E0F2FE; color: #0369A1; }
.s-read { background: var(--chip); color: var(--ink-2); }
.s-replied { background: #DCFCE7; color: #15803D; }
.s-archived { background: var(--chip); color: var(--ink-3); }
:root[data-theme="dark"] .s-new, :root[data-theme="dark"] .ct-status-grid button.on.s-new { background: rgba(14,165,233,.16); color: #38BDF8; }
:root[data-theme="dark"] .s-replied, :root[data-theme="dark"] .ct-status-grid button.on.s-replied { background: rgba(34,197,94,.14); color: #4ADE80; }

/* Message card */
.ct-msg { cursor: pointer; overflow: hidden; gap: 14px; }
.ct-msg.is-new::before { content: ""; position: absolute; left: 0; top: 20px; bottom: 20px; width: 3px; border-radius: 0 4px 4px 0; background: var(--ink); }
.ct-msg.is-selected { background: var(--hover); border-color: var(--ink-2); }
.ct-card-head { display: flex; align-items: center; gap: 12px; }
.ct-card-id { flex: 1; min-width: 0; }
.ct-card-id h3 { font-size: 16px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-msg.is-new .ct-card-id h3 { font-weight: 700; }
.ct-card-id p { margin: 2px 0 0; font-size: 13px; color: var(--ink-3); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-time { font-size: 12.5px; color: var(--ink-3); font-weight: 500; white-space: nowrap; align-self: flex-start; }
.ct-preview { flex: 1; font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
.ct-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; }
.ct-card-foot .ct-meta-item { flex: 1; justify-content: flex-end; }

/* Table */
.ct-table { background: var(--card); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; }
.ct-tr { display: grid; grid-template-columns: 34px minmax(0, 2.2fr) minmax(0, 1.4fr) minmax(0, 1fr) 118px 100px; align-items: center; gap: 12px; padding: 14px 20px; }
.ct-thead { background: var(--hover); border-bottom: 1px solid var(--line); font-size: 13px; font-weight: 700; color: var(--ink-2); }
.ct-trow { border-bottom: 1px solid var(--line-2); cursor: pointer; transition: background .15s; animation: ctRise .4s cubic-bezier(.2,.7,.2,1) both; }
.ct-trow:last-child { border-bottom: 0; }
.ct-trow:hover { background: var(--hover); }
.ct-trow.is-selected { background: var(--soft); }
.ct-sender { display: flex; align-items: center; gap: 12px; min-width: 0; }
.ct-sender > div { min-width: 0; }
.ct-sender strong { display: block; font-size: 14px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-trow.is-new .ct-sender strong { font-weight: 700; }
.ct-sender small { display: block; font-size: 12.5px; color: var(--ink-3); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-cell { font-size: 13.5px; color: var(--ink-2); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-right { text-align: right; justify-self: end; }
.ct-skel-row { display: flex; align-items: center; gap: 12px; }

/* Drawer */
.ct-drawer { width: min(560px, 100vw); }
.ct-contact-head { flex-direction: column; align-items: stretch; gap: 0; padding-bottom: 0; background: var(--hover); }
.ct-drawer-top { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 18px; }
.ct-drawer-id { flex: 1; min-width: 0; }
.ct-drawer-id h2 { font-size: 19px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin: 0; }
.ct-drawer-id p { margin: 3px 0 10px; font-size: 13px; color: var(--ink-2); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ct-drawer-meta { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.ct-tabs { display: flex; gap: 4px; margin-bottom: -1px; }
.ct-tabs button { border: 0; background: none; padding: 12px 18px; font-size: 14px; font-weight: 600; color: var(--ink-3); cursor: pointer; text-transform: capitalize; border-bottom: 2.5px solid transparent; transition: color .2s, border-color .2s; }
.ct-tabs button:hover:not(.on) { color: var(--ink-2); }
.ct-tabs button.on { color: var(--ink); border-bottom-color: var(--ink); }
.ct-drawer-body { display: block; padding: 24px 26px; }
.ct-fade { animation: ctFade .25s ease both; }
.ct-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ct-field-box { background: var(--hover); border: 1px solid var(--line-2); border-radius: 16px; padding: 14px 16px; min-width: 0; }
.ct-field-box.full { grid-column: 1 / -1; }
.ct-field-label { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; color: var(--ink-3); margin-bottom: 8px; }
.ct-field-label svg { color: var(--ink-3); }
.ct-field-box p { font-size: 14.5px; font-weight: 600; color: var(--ink); word-break: break-word; }
.ct-msg-box { background: var(--hover); border: 1px solid var(--line-2); border-radius: 18px; padding: 20px; }
.ct-msg-box h4, .ct-note h4, .ct-sec { margin: 0 0 12px; font-size: 14px; font-weight: 700; color: var(--ink); }
.ct-msg-box p { font-size: 15px; line-height: 1.8; color: var(--ink); font-weight: 500; white-space: pre-wrap; word-break: break-word; }
.ct-note { margin-top: 22px; }
.ct-note-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.ct-note-head h4 { margin: 0; }
.ct-note-view { background: var(--hover); border: 1px solid var(--line-2); border-radius: 14px; padding: 14px 16px; min-height: 52px; font-size: 14px; line-height: 1.7; color: var(--ink); font-weight: 500; white-space: pre-wrap; word-break: break-word; }
.ct-note-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; }
.ct-status-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ct-status-grid button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 46px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.ct-status-grid button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.ct-status-grid button.on { border-color: currentColor; }
.ct-status-grid button.on.s-new { background: #E0F2FE; color: #0369A1; }
.ct-status-grid button.on.s-read, .ct-status-grid button.on.s-archived { background: var(--chip); color: var(--ink-2); }
.ct-status-grid button.on.s-replied { background: #DCFCE7; color: #15803D; }
.ct-quick { display: flex; flex-direction: column; gap: 10px; }
.ct-quick-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 15px 18px; border-radius: 14px; border: 0; background: var(--soft); color: var(--ink); font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; transition: transform .2s, background .2s; }
.ct-quick-item span { margin-left: auto; opacity: .6; }
.ct-quick-item:hover { transform: translateX(3px); background: var(--line); }
.ct-quick-item.danger { background: rgba(239,68,68,.1); color: #EF4444; }
.ct-quick-item.danger:hover { background: rgba(239,68,68,.2); }

@keyframes ctPulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
@media (max-width: 1100px) {
  .ct-tr { grid-template-columns: 34px minmax(0, 2.2fr) 118px 100px; }
  .hide-md { display: none; }
}
@media (max-width: 640px) {
  .ct-header { flex-direction: column; align-items: stretch; gap: 12px; }
  .ct-header-right { justify-content: flex-end; }
  .ct-new-pill { margin-right: auto; height: 42px; }
  .ct-view, .ct-icon-btn { height: 42px; }
  .ct-icon-btn { width: 42px; }
  .ct-countrow { flex-direction: column; align-items: flex-start; }
  .ct-tr { grid-template-columns: 34px minmax(0, 1fr) auto; padding: 12px 14px; }
  .ct-tr > :nth-child(5) { display: none; }
  .ct-fields { grid-template-columns: 1fr; }
  .ct-tabs button { flex: 1; padding: 12px 6px; }
  .ct-drawer-body { padding: 20px 18px; }
}

@media (max-width: 640px) { .ct-grid { grid-template-columns: 1fr; } }
`;
