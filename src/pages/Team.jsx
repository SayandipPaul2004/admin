// src/admin/Team.jsx — Admin panel (Plus Jakarta Sans, light + dark)
import { useState, useEffect, useMemo, useRef } from "react";
import {
  fetchAdminTeam,
  createMember,
  updateMember,
  deleteMember,
} from "../services/teamApi";

/* ───────────── Config ───────────── */
// 👉 Change this to the public page that shows your team
const WEBSITE_TEAM_URL = "/team";

const DEPARTMENTS = [
  "All",
  "Oncology Research",
  "Cardiovascular",
  "Neurology",
  "Medical Affairs",
  "Data Science",
  "Regulatory Affairs",
];
const STATUS_OPTIONS = ["Active", "On Leave", "Inactive"];

const SORTS = [
  { id: "manual", label: "Manual order" },
  { id: "name", label: "Name (A–Z)" },
  { id: "joined", label: "Newest joined" },
  { id: "department", label: "Department" },
];

const EMPTY_FORM = {
  name: "",
  role: "",
  email: "",
  department: "Oncology Research",
  status: "Active",
  avatar: null,
  projects: 0,
  order: 0,
};

const STATUS_CLASS = {
  Active: "st-active",
  "On Leave": "st-leave",
  Inactive: "st-off",
};

const DEPT_CLASS = {
  "Oncology Research": "dp-violet",
  Cardiovascular: "dp-red",
  Neurology: "dp-blue",
  "Medical Affairs": "dp-green",
  "Data Science": "dp-sky",
  "Regulatory Affairs": "dp-amber",
};

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

// "Aug 2026" → timestamp (falls back to createdAt, then 0)
const joinedValue = (m) => {
  const hit = /^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/.exec(m.joined || "");
  if (hit) {
    const mi = MONTHS.indexOf(hit[1].toLowerCase());
    if (mi >= 0) return new Date(Number(hit[2]), mi, 1).getTime();
  }
  const t = Date.parse(m.createdAt || "");
  return Number.isNaN(t) ? 0 : t;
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
const PlusIcon = () => (
  <Icon size={18} stroke={2.2}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
const CloseIcon = () => (
  <Icon size={18}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
const MailIcon = () => (
  <Icon size={15}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 8l9 6 9-6" />
  </Icon>
);
const FolderIcon = () => (
  <Icon size={15}>
    <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
  </Icon>
);
const CalendarIcon = () => (
  <Icon size={15}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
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
const CameraIcon = () => (
  <Icon size={16}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
);
const ChevronIcon = () => (
  <Icon size={13} stroke={2.2}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);
const UsersIcon = () => (
  <Icon size={18}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </Icon>
);
const CheckCircleIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const ClockIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);
const MoreIcon = () => (
  <Icon size={18}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </Icon>
);
const GripIcon = () => (
  <Icon size={18}>
    <circle cx="9" cy="6" r="1.3" fill="currentColor" />
    <circle cx="15" cy="6" r="1.3" fill="currentColor" />
    <circle cx="9" cy="12" r="1.3" fill="currentColor" />
    <circle cx="15" cy="12" r="1.3" fill="currentColor" />
    <circle cx="9" cy="18" r="1.3" fill="currentColor" />
    <circle cx="15" cy="18" r="1.3" fill="currentColor" />
  </Icon>
);
const ExternalIcon = () => (
  <Icon size={16}>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4" />
  </Icon>
);

/* ───────────── Small parts ───────────── */
function Avatar({ member, size = 56 }) {
  return (
    <div
      className="tm-avatar"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {member.avatar ? (
        <img src={member.avatar} alt={member.name} />
      ) : (
        <span>{getInitials(member.name)}</span>
      )}
    </div>
  );
}

// Read-only status: small dot + text (change it from the Edit form)
function StatusBadge({ status }) {
  return (
    <span className={`tm-status ${STATUS_CLASS[status] || "st-off"}`}>
      <span className="tm-status-dot" />
      {status}
    </span>
  );
}

// "⋯" menu: Edit / Delete
function RowMenu({ member, onEdit, onDelete }) {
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
    <div className="tm-menu-wrap" ref={ref}>
      <button
        type="button"
        className="tm-kebab"
        aria-label={`Actions for ${member.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="tm-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(member);
            }}
          >
            <EditIcon /> Edit member
          </button>
          <div className="tm-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setOpen(false);
              onDelete(member._id, member.name);
            }}
          >
            <TrashIcon /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────── Grid card ───────────── */
function MemberCard({ member, index, canReorder, dnd, onEdit, onDelete }) {
  return (
    <article
      className={`tm-card ${dnd.cls}`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      {...dnd.props}
    >
      <div className="tm-card-head">
        <Avatar member={member} />
        <div className="tm-head-right">
          {canReorder && (
            <span className="tm-grip" title="Drag to reorder">
              <GripIcon />
            </span>
          )}
          <RowMenu member={member} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>

      <div className="tm-card-body">
        <h3 className="tm-name">{member.name}</h3>
        <p className="tm-role">{member.role || "No role set"}</p>
        <div className="tm-tags">
          <span className={`tm-dept ${DEPT_CLASS[member.department] || ""}`}>
            {member.department}
          </span>
          <StatusBadge status={member.status} />
        </div>
      </div>

      <div className="tm-meta">
        <div className="tm-meta-item tm-email">
          <MailIcon />
          <span>{member.email}</span>
        </div>
        <div className="tm-meta-grid">
          <div className="tm-meta-item">
            <FolderIcon />
            <span>
              <strong>{member.projects ?? 0}</strong> projects
            </span>
          </div>
          {member.joined && (
            <div className="tm-meta-item">
              <CalendarIcon />
              <span>Joined {member.joined}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/* ───────────── List row ───────────── */
function MemberRow({ member, index, canReorder, dnd, onEdit, onDelete }) {
  return (
    <div
      className={`tm-row ${dnd.cls}`}
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
      {...dnd.props}
    >
      {canReorder && (
        <span className="tm-grip" title="Drag to reorder">
          <GripIcon />
        </span>
      )}
      <Avatar member={member} size={44} />
      <div className="tm-row-main">
        <h3 className="tm-name">{member.name}</h3>
        <p className="tm-role">{member.role || "No role set"}</p>
      </div>
      <span className={`tm-dept ${DEPT_CLASS[member.department] || ""}`}>
        {member.department}
      </span>
      <StatusBadge status={member.status} />
      <span className="tm-row-proj">
        <strong>{member.projects ?? 0}</strong> projects
      </span>
      <RowMenu member={member} onEdit={onEdit} onDelete={onDelete} />
    </div>
  );
}

/* ───────────── Add / Edit modal ───────────── */
function MemberModal({
  isEdit,
  form,
  setForm,
  onConfirm,
  onClose,
  saving,
  error,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setNum = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: Number(e.target.value) }));

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = (ev) => setForm((f) => ({ ...f, avatar: ev.target.result }));
    r.readAsDataURL(file);
  };

  return (
    <div
      className="tm-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="tm-modal" role="dialog" aria-modal="true">
        <div className="tm-modal-head">
          <div>
            <h2>{isEdit ? "Edit member" : "Add member"}</h2>
            <p>
              {isEdit
                ? "Update this team member’s details."
                : "Add a new person to your team."}
            </p>
          </div>
          <button className="tm-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="tm-modal-body">
          <div className="tm-upload">
            <label className="tm-upload-pic">
              <Avatar member={form} size={84} />
              <span className="tm-upload-cam">
                <CameraIcon />
              </span>
              <input type="file" accept="image/*" onChange={onFile} hidden />
            </label>
            <div>
              <p className="tm-upload-title">Profile photo</p>
              <p className="tm-upload-sub">
                Click the picture to upload a photo.
              </p>
              {form.avatar && (
                <button
                  type="button"
                  className="tm-link"
                  onClick={() => setForm((f) => ({ ...f, avatar: null }))}
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          {error && <div className="tm-alert">{error}</div>}

          <div className="tm-field">
            <label>
              Full name <span className="tm-req">*</span>
            </label>
            <input
              className="tm-input"
              placeholder="e.g. Dr. Jane Doe"
              value={form.name}
              onChange={set("name")}
              autoFocus
            />
          </div>

          <div className="tm-two">
            <div className="tm-field">
              <label>Role / title</label>
              <input
                className="tm-input"
                placeholder="e.g. Medical Director"
                value={form.role}
                onChange={set("role")}
              />
            </div>
            <div className="tm-field">
              <label>
                Email <span className="tm-req">*</span>
              </label>
              <input
                className="tm-input"
                type="email"
                placeholder="name@company.com"
                value={form.email}
                onChange={set("email")}
              />
            </div>
          </div>

          <div className="tm-field">
            <label>Department</label>
            <select
              className="tm-input"
              value={form.department}
              onChange={set("department")}
            >
              {DEPARTMENTS.slice(1).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="tm-two">
            <div className="tm-field">
              <label>Projects</label>
              <input
                className="tm-input"
                type="number"
                min="0"
                value={form.projects}
                onChange={setNum("projects")}
              />
            </div>
            <div className="tm-field">
              <label>Display order</label>
              <input
                className="tm-input"
                type="number"
                min="0"
                value={form.order}
                onChange={setNum("order")}
              />
            </div>
          </div>

          <div className="tm-field">
            <label>Status</label>
            <div className="tm-pills">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${STATUS_CLASS[s]}`}
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                >
                  <span className="tm-status-dot" />
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="tm-modal-foot">
          <button
            className="tm-btn tm-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="tm-btn tm-btn-primary"
            onClick={onConfirm}
            disabled={saving}
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add member"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Delete dialog ───────────── */
function DeleteDialog({ name, onConfirm, onCancel, loading }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="tm-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="tm-modal tm-modal-sm" role="dialog" aria-modal="true">
        <div className="tm-modal-head">
          <div>
            <h2 className="tm-danger-text">Remove member</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="tm-close" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="tm-modal-body">
          <p className="tm-confirm">
            Are you sure you want to remove <strong>“{name}”</strong> from the
            team? They will disappear from the website immediately.
          </p>
        </div>
        <div className="tm-modal-foot">
          <button
            className="tm-btn tm-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="tm-btn tm-btn-delete"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Removing…" : "Yes, remove"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Page ───────────── */
export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sort, setSort] = useState("manual");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    (async () => {
      try {
        setMembers(await fetchAdminTeam());
      } catch {
        showToast("Failed to load team members", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const hasFilters =
    filter !== "All" || statusFilter !== "All" || !!search.trim();
  const canReorder = sort === "manual" && !hasFilters;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = members
      .map((m, i) => ({ m, i }))
      .filter(({ m }) => {
        const matchDept = filter === "All" || m.department === filter;
        const matchStatus = statusFilter === "All" || m.status === statusFilter;
        const matchSearch =
          !q ||
          m.name?.toLowerCase().includes(q) ||
          m.role?.toLowerCase().includes(q) ||
          m.email?.toLowerCase().includes(q);
        return matchDept && matchStatus && matchSearch;
      });

    const byName = (a, b) => (a.m.name || "").localeCompare(b.m.name || "");
    list.sort((a, b) => {
      if (sort === "name") return byName(a, b);
      if (sort === "joined")
        return joinedValue(b.m) - joinedValue(a.m) || byName(a, b);
      if (sort === "department")
        return (
          DEPARTMENTS.indexOf(a.m.department) -
            DEPARTMENTS.indexOf(b.m.department) || byName(a, b)
        );
      return (a.m.order ?? 0) - (b.m.order ?? 0) || a.i - b.i; // manual
    });
    return list.map(({ m }) => m);
  }, [members, filter, statusFilter, search, sort]);

  const deptCounts = useMemo(() => {
    const c = { All: members.length };
    members.forEach((m) => {
      c[m.department] = (c[m.department] || 0) + 1;
    });
    return c;
  }, [members]);

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
    setStatusFilter("All");
  };

  const closeModal = () => {
    setShowModal(false);
    setIsEdit(false);
    setCurrentId(null);
    setForm(EMPTY_FORM);
    setModalError("");
  };

  const openAdd = () => {
    setIsEdit(false);
    setCurrentId(null);
    setForm(EMPTY_FORM);
    setModalError("");
    setShowModal(true);
  };

  const handleEdit = (m) => {
    setIsEdit(true);
    setCurrentId(m._id);
    setForm({
      name: m.name,
      role: m.role,
      email: m.email,
      department: m.department,
      status: m.status,
      avatar: m.avatar,
      projects: m.projects,
      order: m.order ?? 0,
    });
    setModalError("");
    setShowModal(true);
  };

  const handleConfirm = async () => {
    if (!form.name.trim()) return setModalError("Name is required.");
    if (!form.email.trim()) return setModalError("Email is required.");
    setModalError("");
    setSaving(true);
    try {
      if (isEdit) {
        const updated = await updateMember(currentId, form);
        setMembers((prev) =>
          prev.map((m) => (m._id === currentId ? updated : m)),
        );
        showToast(`${updated.name} updated`);
      } else {
        const created = await createMember({
          ...form,
          joined: new Date().toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
        });
        setMembers((prev) => [...prev, created]);
        showToast(`${created.name} added to the team`);
      }
      closeModal();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMember(deleteTarget.id);
      setMembers((prev) => prev.filter((m) => m._id !== deleteTarget.id));
      showToast(`${deleteTarget.name} removed`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  };

  /* Drag-to-reorder (only in "Manual order" with no filters/search) */
  const handleReorder = async (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    const ids = filtered.map((m) => m._id);
    const from = ids.indexOf(fromId);
    const to = ids.indexOf(toId);
    if (from < 0 || to < 0) return;

    const next = [...ids];
    next.splice(to, 0, next.splice(from, 1)[0]);
    const orderMap = Object.fromEntries(next.map((id, i) => [id, i]));

    const snapshot = members;
    const changed = members.filter((m) => (m.order ?? 0) !== orderMap[m._id]);
    setMembers((prev) =>
      prev.map((m) => ({ ...m, order: orderMap[m._id] ?? m.order })),
    );

    try {
      await Promise.all(
        changed.map((m) => updateMember(m._id, { order: orderMap[m._id] })),
      );
      showToast("Order saved");
    } catch (err) {
      setMembers(snapshot);
      showToast(err.message || "Could not save the new order", "error");
    }
  };

  const getDnd = (m) =>
    canReorder
      ? {
          cls: `${dragId === m._id ? "is-dragging" : ""} ${
            overId === m._id && dragId !== m._id ? "is-over" : ""
          }`,
          props: {
            draggable: true,
            onDragStart: (e) => {
              setDragId(m._id);
              e.dataTransfer.effectAllowed = "move";
              try {
                e.dataTransfer.setData("text/plain", m._id);
              } catch {}
            },
            onDragOver: (e) => {
              e.preventDefault();
              if (overId !== m._id) setOverId(m._id);
            },
            onDrop: (e) => {
              e.preventDefault();
              handleReorder(dragId, m._id);
              setDragId(null);
              setOverId(null);
            },
            onDragEnd: () => {
              setDragId(null);
              setOverId(null);
            },
          },
        }
      : { cls: "", props: {} };

  const activeCount = members.filter((m) => m.status === "Active").length;
  const onLeaveCount = members.filter((m) => m.status === "On Leave").length;

  const stats = [
    {
      key: "All",
      label: "Total members",
      val: members.length,
      tone: "neutral",
      Ic: UsersIcon,
    },
    {
      key: "Active",
      label: "Active",
      val: activeCount,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "On Leave",
      label: "On leave",
      val: onLeaveCount,
      tone: "amber",
      Ic: ClockIcon,
    },
  ];

  const rowHandlers = {
    onEdit: handleEdit,
    onDelete: (id, name) => setDeleteTarget({ id, name }),
  };

  const showAddPlaceholder = !loading && members.length > 0 && !hasFilters;

  return (
    <div className="tm-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`tm-toast ${toast.type}`} role="status">
          <span className="tm-toast-dot" />
          {toast.message}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="tm-header">
        <div>
          <h1 className="tm-title">Manage your team</h1>
          <p className="tm-subtitle">
            Add, update and organise the people shown on your website.
          </p>
        </div>
        <div className="tm-header-right">
          <div className="tm-view" role="group" aria-label="View mode">
            <button
              className={viewMode === "grid" ? "on" : ""}
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              title="Grid view"
            >
              <GridIcon />
            </button>
            <button
              className={viewMode === "list" ? "on" : ""}
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              title="List view"
            >
              <ListIcon />
            </button>
          </div>
          <a
            className="tm-btn tm-btn-ghost tm-preview"
            href={WEBSITE_TEAM_URL}
            target="_blank"
            rel="noreferrer"
            title="Open the team page on your website"
          >
            <ExternalIcon />
            <span>Preview on website</span>
          </a>
          <button className="tm-btn tm-btn-primary tm-add" onClick={openAdd}>
            <PlusIcon /> Add member
          </button>
        </div>
      </header>

      {/* Stats (click to filter by status) */}
      <section className="tm-stats">
        {stats.map(({ key, label, val, tone, Ic }) => {
          const on = statusFilter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`tm-stat tone-${tone} ${on ? "on" : ""} ${
                val === 0 ? "is-zero" : ""
              }`}
              onClick={() => setStatusFilter(on || key === "All" ? "All" : key)}
            >
              <span className="tm-stat-ic">
                <Ic />
              </span>
              <span className="tm-stat-text">
                <span className="tm-stat-label">{label}</span>
                <span className="tm-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="tm-toolbar">
        <div className="tm-toolbar-row">
          <div className="tm-search">
            <SearchIcon />
            <input
              placeholder="Search by name, role or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="tm-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon />
              </button>
            )}
          </div>

          <label className="tm-sort">
            <span>Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronIcon />
          </label>
        </div>

        <div className="tm-chips">
          {DEPARTMENTS.map((d) => {
            const count = deptCounts[d] || 0;
            const empty = d !== "All" && count === 0 && filter !== d;
            return (
              <button
                key={d}
                className={filter === d ? "on" : ""}
                onClick={() => setFilter(d)}
                disabled={empty}
              >
                {d}
                <span className="tm-chip-n">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {!loading && (
        <p className="tm-count">
          Showing <strong>{filtered.length}</strong> of {members.length} members
          {statusFilter !== "All" && <> · {statusFilter}</>}
          {search && (
            <>
              {" "}
              matching “<strong>{search}</strong>”
            </>
          )}
          {canReorder && filtered.length > 1 && (
            <span className="tm-hint"> · Drag the handle to reorder</span>
          )}
        </p>
      )}

      {/* Content */}
      {loading ? (
        <div className="tm-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="tm-skel">
              <div
                className="tm-shimmer"
                style={{ width: 56, height: 56, borderRadius: 18 }}
              />
              <div
                className="tm-shimmer"
                style={{ height: 14, width: "65%" }}
              />
              <div
                className="tm-shimmer"
                style={{ height: 12, width: "45%" }}
              />
              <div
                className="tm-shimmer"
                style={{ height: 38, marginTop: 8 }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="tm-empty">
          <div className="tm-empty-icon">
            <SearchIcon />
          </div>
          <h3>No members found</h3>
          <p>
            {hasFilters
              ? "Try a different search, department or status."
              : "Add your first team member to show them on the website."}
          </p>
          {hasFilters ? (
            <button className="tm-btn tm-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          ) : (
            <button className="tm-btn tm-btn-primary" onClick={openAdd}>
              <PlusIcon /> Add member
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <section className="tm-grid">
          {filtered.map((m, i) => (
            <MemberCard
              key={m._id}
              member={m}
              index={i}
              canReorder={canReorder}
              dnd={getDnd(m)}
              {...rowHandlers}
            />
          ))}
          {showAddPlaceholder && (
            <button type="button" className="tm-card-add" onClick={openAdd}>
              <span className="tm-card-add-ic">
                <PlusIcon />
              </span>
              <strong>Add team member</strong>
              <span>Show another person on your website</span>
            </button>
          )}
        </section>
      ) : (
        <section className="tm-list">
          {filtered.map((m, i) => (
            <MemberRow
              key={m._id}
              member={m}
              index={i}
              canReorder={canReorder}
              dnd={getDnd(m)}
              {...rowHandlers}
            />
          ))}
          {showAddPlaceholder && (
            <button type="button" className="tm-add-row" onClick={openAdd}>
              <PlusIcon /> Add team member
            </button>
          )}
        </section>
      )}

      {showModal && (
        <MemberModal
          isEdit={isEdit}
          form={form}
          setForm={setForm}
          onConfirm={handleConfirm}
          onClose={closeModal}
          saving={saving}
          error={modalError}
        />
      )}

      {deleteTarget && (
        <DeleteDialog
          name={deleteTarget.name}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

html, body, #root { min-height: 100%; }

.tm-page, .tm-page *, .tm-overlay, .tm-overlay * {
  font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important;
  box-sizing: border-box;
}
.tm-page {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF;
  --modal-foot: #FCFCFE;
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative;
  word-spacing: 0.04em;
}

/* Header (sticky) */
.tm-header {
  position: sticky; top: 0; z-index: 30;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px;
  padding: 20px var(--pad-x) 16px;
  background: color-mix(in srgb, var(--bg) 90%, transparent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.tm-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; margin: 0; line-height: 1.2; color: var(--ink); }
.tm-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.tm-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

.tm-view { display: inline-flex; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 4px; gap: 2px; height: 46px; }
.tm-view button { width: 38px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); cursor: pointer; display: grid; place-items: center; transition: background .2s, color .2s; }
.tm-view button:hover:not(.on) { background: var(--hover); color: var(--ink); }
.tm-view button.on { background: var(--solid); color: var(--on-solid); }

/* Buttons */
.tm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.tm-btn:focus-visible, .tm-close:focus-visible, .tm-view button:focus-visible, .tm-chips button:focus-visible, .tm-kebab:focus-visible, .tm-stat:focus-visible, .tm-card-add:focus-visible, .tm-add-row:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.tm-btn:disabled { opacity: .65; cursor: not-allowed; }
.tm-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.tm-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.tm-btn-primary:active:not(:disabled) { transform: scale(.98); }
.tm-add, .tm-preview { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; }
.tm-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.tm-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.tm-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.tm-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }

/* Stats (compact, clickable filters) */
.tm-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.tm-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s, transform .2s; }
.tm-stat:hover { border-color: var(--ink-3); }
.tm-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.tm-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.tm-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.tm-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.tm-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.tone-neutral { --c: var(--ink-2); } .tone-green { --c: #16A34A; } .tone-amber { --c: #D97706; }
.tm-stat.is-zero .tm-stat-ic { color: var(--ink-3); }
.tm-stat.is-zero .tm-stat-val { color: var(--ink-3); }

/* Toolbar */
.tm-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.tm-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.tm-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.tm-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.tm-search svg { flex-shrink: 0; }
.tm-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.tm-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.tm-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.tm-clear:hover { background: var(--line); }
.tm-clear svg { width: 14px; height: 14px; }

.tm-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; }
.tm-sort:hover, .tm-sort:focus-within { border-color: var(--ink-3); }
.tm-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; }
.tm-sort select option { color: var(--ink); background: var(--card); }
.tm-sort svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }

.tm-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.tm-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s, opacity .2s; }
.tm-chips button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.tm-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.tm-chips button:disabled { opacity: .45; cursor: default; }
.tm-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.tm-chips button.on .tm-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }

.tm-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.tm-count strong { color: var(--ink-2); }
.tm-hint { color: var(--ink-3); }

/* Grid + cards (fixed card width) */
.tm-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.tm-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s; animation: tmRise .45s cubic-bezier(.2,.7,.2,1) both; }
.tm-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.tm-card:has(.tm-menu), .tm-row:has(.tm-menu) { z-index: 6; }
.tm-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.tm-head-right { display: flex; align-items: center; gap: 2px; margin: -4px -6px 0 0; }
.tm-card-body { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; }
.tm-name { margin: 0; font-size: 17px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); line-height: 1.3; }
.tm-role { margin: 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.tm-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-top: 10px; }

.tm-avatar { border-radius: 16px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; font-weight: 700; overflow: hidden; flex-shrink: 0; box-shadow: 0 0 0 1px var(--line); }
.tm-avatar img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }

/* Status (read-only: dot + text) */
.tm-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.tm-status-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.tm-status.st-active { color: #15803D; }
.tm-status.st-leave { color: #B45309; }
.tm-status.st-off { color: var(--ink-3); }

/* Department badge */
.tm-dept { display: inline-flex; align-items: center; font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 999px; background: var(--chip); color: var(--ink-2); white-space: nowrap; }
.dp-violet { background: #EDE9FE; color: #6D28D9; }
.dp-red { background: #FEE2E2; color: #B91C1C; }
.dp-blue { background: #DBEAFE; color: #1D4ED8; }
.dp-green { background: #D1FAE5; color: #047857; }
.dp-sky { background: #E0F2FE; color: #0369A1; }
.dp-amber { background: #FEF3C7; color: #B45309; }

/* Meta */
.tm-meta { flex: 1; display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.tm-meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 500; min-width: 0; }
.tm-meta-item svg { color: var(--ink-3); flex-shrink: 0; }
.tm-meta-item strong { color: var(--ink); font-weight: 700; }
.tm-email span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tm-meta-grid { display: flex; flex-wrap: wrap; gap: 8px 18px; }

/* "⋯" menu */
.tm-menu-wrap { position: relative; }
.tm-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); display: grid; place-items: center; cursor: pointer; opacity: .75; transition: background .15s, color .15s, opacity .15s; }
.tm-card:hover .tm-kebab, .tm-row:hover .tm-kebab, .tm-kebab[aria-expanded="true"], .tm-kebab:focus-visible { opacity: 1; }
.tm-kebab:hover, .tm-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
.tm-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: tmFade .12s ease both; }
.tm-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 38px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.tm-menu button:hover { background: var(--soft); color: var(--ink); }
.tm-menu button.danger { color: #EF4444; }
.tm-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.tm-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }

/* Drag handle + drag states */
.tm-grip { width: 28px; height: 34px; display: grid; place-items: center; color: var(--ink-3); cursor: grab; flex-shrink: 0; border-radius: 8px; transition: color .15s, background .15s; }
.tm-grip:hover { color: var(--ink); background: var(--soft); }
.tm-grip:active { cursor: grabbing; }
.is-dragging { opacity: .4; }
.is-over { outline: 2px dashed var(--ink-3); outline-offset: 3px; }

/* "+ Add team member" placeholders */
.tm-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 220px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: tmRise .45s cubic-bezier(.2,.7,.2,1) both; }
.tm-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.tm-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.tm-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.tm-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }
.tm-add-row { display: flex; align-items: center; justify-content: center; gap: 8px; height: 56px; background: transparent; border: 1.5px dashed var(--line); border-radius: 18px; color: var(--ink-2); font-size: 14px; font-weight: 600; cursor: pointer; transition: border-color .2s, background .2s, color .2s; }
.tm-add-row:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }

/* List */
.tm-list { display: flex; flex-direction: column; gap: 10px; }
.tm-row { position: relative; display: flex; align-items: center; gap: 16px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px 12px 18px; transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease, opacity .2s; animation: tmRise .4s cubic-bezier(.2,.7,.2,1) both; }
.tm-row:hover { border-color: var(--ink-3); box-shadow: 0 12px 28px -18px rgba(0,0,0,.35); }
.tm-row .tm-avatar { border-radius: 14px; }
.tm-row-main { flex: 1; min-width: 160px; }
.tm-row-main .tm-name { font-size: 15px; }
.tm-row-main .tm-role { margin: 2px 0 0; font-size: 13px; }
.tm-row-proj { font-size: 13px; color: var(--ink-3); font-weight: 500; white-space: nowrap; min-width: 84px; text-align: right; }
.tm-row-proj strong { color: var(--ink); }
.tm-row .tm-status { min-width: 74px; }

/* States */
.tm-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.tm-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: tmShimmer 1.4s infinite; border-radius: 10px; }
.tm-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.tm-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.tm-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.tm-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 320px; line-height: 1.6; }

/* Toast */
.tm-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: tmToast .35s cubic-bezier(.2,.7,.2,1) both; }
.tm-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.tm-toast.error .tm-toast-dot { background: #F87171; }

/* Modal */
.tm-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: tmFade .2s ease both; }
.tm-modal { background: var(--card); width: 100%; max-width: 540px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: tmPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.tm-modal-sm { max-width: 420px; }
.tm-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.tm-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.tm-modal-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.tm-danger-text { color: #EF4444; }
.tm-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.tm-close:hover { background: var(--line); }
.tm-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.tm-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.tm-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.tm-req { color: #EF4444; }
.tm-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.tm-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.tm-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.tm-alert { padding: 11px 14px; border-radius: 12px; font-size: 13px; font-weight: 500; color: #B91C1C; background: #FEF2F2; border: 1px solid #FECACA; }
.tm-confirm { margin: 0; font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.tm-confirm strong { color: var(--ink); }

.tm-upload { display: flex; align-items: center; gap: 18px; padding: 16px; background: var(--hover); border: 1px dashed var(--line); border-radius: 18px; }
.tm-upload-pic { position: relative; cursor: pointer; flex-shrink: 0; border-radius: 24px; transition: transform .2s; }
.tm-upload-pic:hover { transform: scale(1.03); }
.tm-upload-pic .tm-avatar { border-radius: 24px; }
.tm-upload-cam { position: absolute; right: -4px; bottom: -4px; width: 30px; height: 30px; border-radius: 50%; background: var(--solid); color: var(--on-solid); display: grid; place-items: center; border: 3px solid var(--card); }
.tm-upload-title { margin: 0 0 3px; font-size: 14px; font-weight: 700; }
.tm-upload-sub { margin: 0 0 6px; font-size: 12.5px; color: var(--ink-2); font-weight: 500; }
.tm-link { border: 0; background: none; padding: 0; color: #EF4444; font-size: 12.5px; font-weight: 600; cursor: pointer; }
.tm-link:hover { text-decoration: underline; }

.tm-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.tm-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 42px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
.tm-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.tm-pills button.on { border-color: currentColor; }
.tm-pills button.on.st-active { background: #DCFCE7; color: #15803D; }
.tm-pills button.on.st-leave { background: #FEF3C7; color: #B45309; }
.tm-pills button.on.st-off { background: var(--chip); color: var(--ink-2); }

.tm-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.tm-modal-foot .tm-btn { height: 44px; padding: 0 22px; }

/* Dark mode: darker page, lighter cards with a 1px border; purple only on primary actions */
:root[data-theme="dark"] .tm-page {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373;
  --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A;
  --modal-foot: #111111;
}
:root[data-theme="dark"] .tm-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .tm-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .tm-toast { background: #262626; }
:root[data-theme="dark"] .tm-overlay { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .tm-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tm-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tm-alert { background: rgba(239,68,68,.1); border-color: rgba(239,68,68,.3); color: #F87171; }
:root[data-theme="dark"] .tone-green { --c: #4ADE80; }
:root[data-theme="dark"] .tone-amber { --c: #FBBF24; }
:root[data-theme="dark"] .tm-status.st-active, :root[data-theme="dark"] .tm-pills button.on.st-active { color: #4ADE80; }
:root[data-theme="dark"] .tm-status.st-leave, :root[data-theme="dark"] .tm-pills button.on.st-leave { color: #FBBF24; }
:root[data-theme="dark"] .tm-pills button.on.st-active { background: rgba(34,197,94,.14); }
:root[data-theme="dark"] .tm-pills button.on.st-leave { background: rgba(245,158,11,.14); }
:root[data-theme="dark"] .tm-pills button.on.st-off { background: rgba(148,163,184,.14); color: #A3A3A3; }
:root[data-theme="dark"] .dp-violet { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .dp-red { background: rgba(239,68,68,.16); color: #F87171; }
:root[data-theme="dark"] .dp-blue { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .dp-green { background: rgba(16,185,129,.16); color: #6EE7B7; }
:root[data-theme="dark"] .dp-sky { background: rgba(14,165,233,.16); color: #7DD3FC; }
:root[data-theme="dark"] .dp-amber { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .tm-sort select option { background: #151515; color: #F2F2F2; }

/* Animations */
@keyframes tmRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes tmFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tmPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes tmSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes tmToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes tmShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

/* Responsive */
@media (max-width: 1100px) {
  .tm-row { flex-wrap: wrap; row-gap: 12px; }
  .tm-row-main { flex: 1 1 200px; }
  .tm-row-proj { display: none; }
}
@media (max-width: 1024px) {
  .tm-page { --pad-x: 24px; --pad-t: 28px; }
}
@media (max-width: 900px) {
  .tm-preview span { display: none; }
  .tm-preview { padding: 0; width: 46px; }
}
@media (max-width: 640px) {
  .tm-page { --pad-x: 14px; --pad-t: 16px; }
  .tm-header { flex-direction: column; align-items: stretch; gap: 12px; padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .tm-title { font-size: 21px; }
  .tm-subtitle { display: none; }
  .tm-header-right { justify-content: space-between; }
  .tm-add { flex: 1; }
  .tm-stats { grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; }
  .tm-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; }
  .tm-stat-ic { display: none; }
  .tm-stat-label { font-size: 11.5px; }
  .tm-stat-val { font-size: 20px; }
  .tm-toolbar-row { flex-wrap: wrap; }
  .tm-search { height: 48px; border-radius: 14px; flex-basis: 100%; }
  .tm-sort { width: 100%; height: 46px; border-radius: 14px; }
  .tm-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .tm-chips::-webkit-scrollbar { display: none; }
  .tm-grid { grid-template-columns: 1fr; gap: 14px; }
  .tm-card { padding: 18px; border-radius: 18px; }
  .tm-row { padding: 12px; border-radius: 14px; }
  .tm-overlay { align-items: flex-end; padding: 0; }
  .tm-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: tmSheet; }
  .tm-two { grid-template-columns: 1fr; }
  .tm-modal-head, .tm-modal-body, .tm-modal-foot { padding-left: 20px; padding-right: 20px; }
  .tm-modal-foot .tm-btn { flex: 1; }
}
@media (max-width: 380px) {
  .tm-upload { flex-direction: column; text-align: center; }
  .tm-stat-val { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .tm-page *, .tm-overlay * { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
