// Admin → Expertise (Plus Jakarta Sans, light + dark)
import { useState, useEffect, useMemo, useRef } from "react";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const getToken = () => localStorage.getItem("token");
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// 👉 Change this to the public page that shows your expertise areas
const WEBSITE_EXPERTISE_URL = "/expertise";

const SORTS = [
  { id: "manual", label: "Display order" },
  { id: "title", label: "Title (A–Z)" },
  { id: "visibility", label: "Visible first" },
];

/* ───────────── Icons ───────────── */
const Icon = ({ size = 16, children, stroke = 1.7 }) => (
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
const EyeOffIcon = ({ size = 15 }) => (
  <Icon size={size}>
    <path d="M17.9 17.9A10.1 10.1 0 0112 20c-7 0-10-8-10-8a17 17 0 014.1-5.2M9.9 4.2A9.7 9.7 0 0112 4c7 0 10 8 10 8a17 17 0 01-2.2 3.4" />
    <path d="M1 1l22 22" />
  </Icon>
);
const EyeOnIcon = () => (
  <Icon size={15}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
    <circle cx="12" cy="12" r="3" />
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
const ChevronIcon = () => (
  <Icon size={13} stroke={2.2}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);
const LayersIcon = () => (
  <Icon size={18}>
    <path d="M12 3l9 5-9 5-9-5 9-5z" />
    <path d="M3 13l9 5 9-5" />
  </Icon>
);
const CheckCircleIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const HashIcon = () => (
  <Icon size={15}>
    <path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16" />
  </Icon>
);

/* ───────────── Small parts ───────────── */
function StatusBadge({ active }) {
  return (
    <span className={`ex-status ${active ? "st-on" : "st-off"}`}>
      <span className="ex-status-dot" />
      {active ? "Visible" : "Hidden"}
    </span>
  );
}

// "⋯" menu: Edit / Hide-Show / Delete
function RowMenu({ item, onEdit, onDelete, onToggle }) {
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
    <div className="ex-menu-wrap" ref={ref}>
      <button
        type="button"
        className="ex-kebab"
        aria-label={`Actions for ${item.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="ex-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(item);
            }}
          >
            <EditIcon /> Edit
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onToggle(item);
            }}
          >
            {item.isActive ? <EyeOffIcon /> : <EyeOnIcon />}
            {item.isActive ? "Hide from website" : "Show on website"}
          </button>
          <div className="ex-menu-sep" />
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={() => {
              setOpen(false);
              onDelete(item);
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
function ExpertiseCard({ item, index, canReorder, dnd, ...actions }) {
  const initial = (item.title || "?").trim().charAt(0).toUpperCase();

  return (
    <article
      className={`ex-card ${item.isActive ? "" : "is-hidden"} ${dnd.cls}`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      {...dnd.props}
    >
      <div className="ex-card-head">
        <div className="ex-monogram">{initial}</div>
        <div className="ex-head-right">
          {canReorder && (
            <span className="ex-grip" title="Drag to reorder">
              <GripIcon />
            </span>
          )}
          <RowMenu item={item} {...actions} />
        </div>
      </div>

      <div className="ex-card-body">
        <h3 className="ex-card-title">{item.title}</h3>
        <p className="ex-card-desc">
          {item.desc || <span className="ex-muted">No description</span>}
        </p>
      </div>

      <div className="ex-meta">
        <StatusBadge active={item.isActive} />
        <span className="ex-meta-item">
          <HashIcon /> Order <strong>{item.order || "–"}</strong>
        </span>
      </div>
    </article>
  );
}

/* ───────────── List row ───────────── */
function ExpertiseRow({ item, index, canReorder, dnd, ...actions }) {
  const initial = (item.title || "?").trim().charAt(0).toUpperCase();

  return (
    <div
      className={`ex-row ${item.isActive ? "" : "is-hidden"} ${dnd.cls}`}
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
      {...dnd.props}
    >
      {canReorder && (
        <span className="ex-grip" title="Drag to reorder">
          <GripIcon />
        </span>
      )}
      <div className="ex-monogram ex-monogram-sm">{initial}</div>
      <div className="ex-row-main">
        <h3 className="ex-card-title">{item.title}</h3>
        <p className="ex-row-desc">
          {item.desc || <span className="ex-muted">No description</span>}
        </p>
      </div>
      <StatusBadge active={item.isActive} />
      <span className="ex-row-order">
        Order <strong>{item.order || "–"}</strong>
      </span>
      <RowMenu item={item} {...actions} />
    </div>
  );
}

/* ───────────── Add / Edit modal ───────────── */
function ExpertiseModal({ item, onClose, onSave }) {
  const isNew = !item?._id;
  const [form, setForm] = useState({
    title: item?.title || "",
    desc: item?.desc || "",
    order: item?.order ?? "",
    isActive: item?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k) => (e) => {
    setErr("");
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setErr("Title is required.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        ...item,
        ...form,
        title: form.title.trim(),
        order: Number(form.order) || 0,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="ex-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ex-modal" role="dialog" aria-modal="true">
        <div className="ex-modal-head">
          <div>
            <h2>{isNew ? "Add expertise" : "Edit expertise"}</h2>
            <p>
              {isNew
                ? "Create a new expertise area for the website."
                : "Update the details shown on the website."}
            </p>
          </div>
          <button className="ex-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="ex-modal-body">
          <div className="ex-field">
            <label>
              Title <span className="ex-req">*</span>
            </label>
            <input
              className={`ex-input ${err ? "has-error" : ""}`}
              placeholder="e.g. Cardiology"
              value={form.title}
              onChange={set("title")}
              autoFocus
            />
            {err && <span className="ex-error">{err}</span>}
          </div>

          <div className="ex-field">
            <label>Description</label>
            <textarea
              className="ex-input ex-textarea"
              placeholder="Brief description shown on the website…"
              value={form.desc}
              onChange={set("desc")}
            />
          </div>

          <div className="ex-two">
            <div className="ex-field">
              <label>Display order</label>
              <input
                className="ex-input"
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={form.order}
                onChange={set("order")}
              />
            </div>
            <div className="ex-field">
              <label>Visibility</label>
              <select
                className="ex-input"
                value={form.isActive ? "true" : "false"}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    isActive: e.target.value === "true",
                  }))
                }
              >
                <option value="true">Visible</option>
                <option value="false">Hidden</option>
              </select>
            </div>
          </div>
        </div>

        <div className="ex-modal-foot">
          <button className="ex-btn ex-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="ex-btn ex-btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : isNew ? "Add expertise" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Delete modal ───────────── */
function DeleteModal({ item, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const confirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="ex-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ex-modal ex-modal-sm" role="dialog" aria-modal="true">
        <div className="ex-modal-head">
          <div>
            <h2 className="ex-danger-text">Delete expertise</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="ex-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="ex-modal-body">
          <p className="ex-confirm-text">
            Are you sure you want to delete <strong>“{item?.title}”</strong>? It
            will be removed from the website immediately.
          </p>
        </div>
        <div className="ex-modal-foot">
          <button className="ex-btn ex-btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="ex-btn ex-btn-delete"
            onClick={confirm}
            disabled={loading}
          >
            {loading ? "Deleting…" : "Yes, delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Page ───────────── */
export default function AdminExpertise() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("manual");
  const [viewMode, setViewMode] = useState("grid");
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  const flash = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/expertise`, {
        headers: getAuthHeaders(),
      });
      const data = await res.json();
      setItems(Array.isArray(data.data) ? data.data : []);
    } catch {
      flash("Failed to load expertise.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (data) => {
    const isNew = !data._id;
    try {
      const res = await fetch(
        isNew ? `${API_URL}/expertise` : `${API_URL}/expertise/${data._id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: getAuthHeaders(),
          body: JSON.stringify(data),
        },
      );
      if (!res.ok) throw new Error();
      await load();
      setShowAdd(false);
      setEditItem(null);
      flash(isNew ? "Expertise added." : "Expertise updated.");
    } catch {
      flash("Something went wrong.", "error");
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`${API_URL}/expertise/${deleteItem._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error();
      await load();
      setDeleteItem(null);
      flash("Expertise deleted.");
    } catch {
      flash("Delete failed.", "error");
    }
  };

  const handleToggle = async (item) => {
    try {
      const res = await fetch(`${API_URL}/expertise/${item._id}/toggle`, {
        method: "PATCH",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error();
      await load();
      flash(`“${item.title}” is now ${item.isActive ? "hidden" : "visible"}.`);
    } catch {
      flash("Update failed.", "error");
    }
  };

  const total = items.length;
  const activeCount = items.filter((x) => x.isActive).length;
  const hiddenCount = total - activeCount;

  const hasFilters = filter !== "All" || !!search.trim();
  const canReorder = sort === "manual" && !hasFilters;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => {
        const matchQ =
          !q ||
          x.title?.toLowerCase().includes(q) ||
          x.desc?.toLowerCase().includes(q);
        const matchF =
          filter === "All" || (filter === "Active" ? x.isActive : !x.isActive);
        return matchQ && matchF;
      });

    const byOrder = (a, b) =>
      (a.x.order || 99) - (b.x.order || 99) || a.i - b.i;
    list.sort((a, b) => {
      if (sort === "title")
        return (a.x.title || "").localeCompare(b.x.title || "");
      if (sort === "visibility")
        return Number(b.x.isActive) - Number(a.x.isActive) || byOrder(a, b);
      return byOrder(a, b);
    });
    return list.map(({ x }) => x);
  }, [items, search, filter, sort]);

  /* Drag-to-reorder (only with "Display order" sort and no filters/search) */
  const handleReorder = async (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) return;
    const ids = filtered.map((x) => x._id);
    const from = ids.indexOf(fromId);
    const to = ids.indexOf(toId);
    if (from < 0 || to < 0) return;

    const next = [...ids];
    next.splice(to, 0, next.splice(from, 1)[0]);
    const orderMap = Object.fromEntries(next.map((id, i) => [id, i + 1]));

    const snapshot = items;
    const changed = items.filter((x) => (x.order || 0) !== orderMap[x._id]);
    setItems((prev) =>
      prev.map((x) => ({ ...x, order: orderMap[x._id] ?? x.order })),
    );

    try {
      await Promise.all(
        changed.map(async (x) => {
          const res = await fetch(`${API_URL}/expertise/${x._id}`, {
            method: "PATCH",
            headers: getAuthHeaders(),
            body: JSON.stringify({ order: orderMap[x._id] }),
          });
          if (!res.ok) throw new Error();
        }),
      );
      flash("Order saved.");
    } catch {
      setItems(snapshot);
      flash("Could not save the new order.", "error");
    }
  };

  const getDnd = (x) =>
    canReorder
      ? {
          cls: `${dragId === x._id ? "is-dragging" : ""} ${
            overId === x._id && dragId !== x._id ? "is-over" : ""
          }`,
          props: {
            draggable: true,
            onDragStart: (e) => {
              setDragId(x._id);
              e.dataTransfer.effectAllowed = "move";
              try {
                e.dataTransfer.setData("text/plain", x._id);
              } catch {}
            },
            onDragOver: (e) => {
              e.preventDefault();
              if (overId !== x._id) setOverId(x._id);
            },
            onDrop: (e) => {
              e.preventDefault();
              handleReorder(dragId, x._id);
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

  const stats = [
    { key: "All", label: "Total", val: total, tone: "neutral", Ic: LayersIcon },
    {
      key: "Active",
      label: "Active",
      val: activeCount,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Hidden",
      label: "Hidden",
      val: hiddenCount,
      tone: "amber",
      Ic: () => <EyeOffIcon size={18} />,
    },
  ];

  const actions = {
    onEdit: setEditItem,
    onDelete: setDeleteItem,
    onToggle: handleToggle,
  };

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
  };

  const showAddPlaceholder = !loading && items.length > 0 && !hasFilters;

  return (
    <div className="ex-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`ex-toast ${toast.type}`} role="status">
          <span className="ex-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="ex-header">
        <div>
          <h1 className="ex-title">Manage your expertise</h1>
          <p className="ex-subtitle">
            Control the expertise areas shown on your website.
          </p>
        </div>
        <div className="ex-header-right">
          <div className="ex-view" role="group" aria-label="View mode">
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
            className="ex-btn ex-btn-ghost ex-preview"
            href={WEBSITE_EXPERTISE_URL}
            target="_blank"
            rel="noreferrer"
            title="Open the expertise page on your website"
          >
            <ExternalIcon />
            <span>Preview on website</span>
          </a>
          <button
            className="ex-btn ex-btn-primary ex-add"
            onClick={() => setShowAdd(true)}
          >
            <span className="ex-add-ic">
              <PlusIcon />
            </span>
            Add expertise
          </button>
        </div>
      </header>

      {/* Stats (click to filter) */}
      <section className="ex-stats">
        {stats.map(({ key, label, val, tone, Ic }) => {
          const on = filter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`ex-stat tone-${tone} ${on ? "on" : ""} ${
                val === 0 ? "is-zero" : ""
              }`}
              onClick={() => setFilter(on || key === "All" ? "All" : key)}
            >
              <span className="ex-stat-ic">
                <Ic />
              </span>
              <span className="ex-stat-text">
                <span className="ex-stat-label">{label}</span>
                <span className="ex-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="ex-toolbar">
        <div className="ex-search">
          <SearchIcon />
          <input
            placeholder="Search by title or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="ex-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <label className="ex-sort">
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
      </section>

      {!loading && (
        <p className="ex-count">
          Showing <strong>{filtered.length}</strong> of {total} items
          {filter !== "All" && <> · {filter}</>}
          {search && (
            <>
              {" "}
              matching “<strong>{search}</strong>”
            </>
          )}
          {canReorder && filtered.length > 1 && (
            <span> · Drag the handle to reorder</span>
          )}
        </p>
      )}

      {/* Content */}
      {loading ? (
        <div className="ex-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="ex-skel">
              <div
                className="ex-shimmer"
                style={{ width: 48, height: 48, borderRadius: 16 }}
              />
              <div
                className="ex-shimmer"
                style={{ height: 14, width: "60%" }}
              />
              <div
                className="ex-shimmer"
                style={{ height: 12, width: "90%" }}
              />
              <div
                className="ex-shimmer"
                style={{ height: 12, width: "70%" }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="ex-empty">
          <div className="ex-empty-icon">
            <SearchIcon />
          </div>
          <h3>{hasFilters ? "No results found" : "No expertise yet"}</h3>
          <p>
            {hasFilters
              ? "Try a different search or filter."
              : "Add your first expertise area to display it on the website."}
          </p>
          {hasFilters ? (
            <button className="ex-btn ex-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          ) : (
            <button
              className="ex-btn ex-btn-primary"
              onClick={() => setShowAdd(true)}
            >
              <PlusIcon /> Add expertise
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <section className="ex-grid">
          {filtered.map((item, i) => (
            <ExpertiseCard
              key={item._id}
              item={item}
              index={i}
              canReorder={canReorder}
              dnd={getDnd(item)}
              {...actions}
            />
          ))}
          {showAddPlaceholder && (
            <button
              type="button"
              className="ex-card-add"
              onClick={() => setShowAdd(true)}
            >
              <span className="ex-card-add-ic">
                <PlusIcon />
              </span>
              <strong>Add expertise</strong>
              <span>Show another area on your website</span>
            </button>
          )}
        </section>
      ) : (
        <section className="ex-list">
          {filtered.map((item, i) => (
            <ExpertiseRow
              key={item._id}
              item={item}
              index={i}
              canReorder={canReorder}
              dnd={getDnd(item)}
              {...actions}
            />
          ))}
          {showAddPlaceholder && (
            <button
              type="button"
              className="ex-add-row"
              onClick={() => setShowAdd(true)}
            >
              <PlusIcon /> Add expertise
            </button>
          )}
        </section>
      )}

      {(showAdd || editItem) && (
        <ExpertiseModal
          item={editItem}
          onClose={() => {
            setShowAdd(false);
            setEditItem(null);
          }}
          onSave={handleSave}
        />
      )}
      {deleteItem && (
        <DeleteModal
          item={deleteItem}
          onClose={() => setDeleteItem(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

html, body, #root { min-height: 100%; }

.ex-page, .ex-page *, .ex-overlay, .ex-overlay * {
  font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important;
  box-sizing: border-box;
}
.ex-page {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF;
  --modal-foot: #FCFCFE; --hidden-card: #FAFAFC;
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative;
  word-spacing: 0.04em;
}

/* Header (sticky) */
.ex-header {
  position: sticky; top: 0; z-index: 30;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px;
  padding: 20px var(--pad-x) 16px;
  background: color-mix(in srgb, var(--bg) 90%, transparent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.ex-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; margin: 0; color: var(--ink); line-height: 1.2; }
.ex-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.ex-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

.ex-view { display: inline-flex; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 4px; gap: 2px; height: 46px; }
.ex-view button { width: 38px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); cursor: pointer; display: grid; place-items: center; transition: background .2s, color .2s; }
.ex-view button:hover:not(.on) { background: var(--hover); color: var(--ink); }
.ex-view button.on { background: var(--solid); color: var(--on-solid); }

/* Buttons */
.ex-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.ex-btn:focus-visible, .ex-close:focus-visible, .ex-view button:focus-visible, .ex-kebab:focus-visible, .ex-stat:focus-visible, .ex-card-add:focus-visible, .ex-add-row:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.ex-btn:disabled { opacity: .65; cursor: not-allowed; }
.ex-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.ex-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.ex-btn-primary:active:not(:disabled) { transform: scale(.98); }
.ex-add, .ex-preview { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; flex-shrink: 0; }
.ex-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.ex-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.ex-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.ex-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }

.ex-add-ic { display: contents; }

/* Stats (compact, clickable filters) */
.ex-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.ex-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s; }
.ex-stat:hover { border-color: var(--ink-3); }
.ex-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.ex-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.ex-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.ex-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.ex-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.tone-neutral { --c: var(--ink-2); } .tone-green { --c: #16A34A; } .tone-amber { --c: #D97706; }
.ex-stat.is-zero .ex-stat-ic, .ex-stat.is-zero .ex-stat-val { color: var(--ink-3); }

/* Toolbar */
.ex-toolbar { display: flex; align-items: stretch; gap: 12px; margin-bottom: 16px; }
.ex-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.ex-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.ex-search svg { flex-shrink: 0; }
.ex-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.ex-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.ex-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.ex-clear:hover { background: var(--line); }
.ex-clear svg { width: 14px; height: 14px; }

.ex-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; }
.ex-sort:hover, .ex-sort:focus-within { border-color: var(--ink-3); }
.ex-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; }
.ex-sort select option { color: var(--ink); background: var(--card); }
.ex-sort svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }

.ex-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.ex-count strong { color: var(--ink-2); }

/* Grid + cards (fixed card width) */
.ex-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.ex-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s; animation: exRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ex-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.ex-card:has(.ex-menu), .ex-row:has(.ex-menu) { z-index: 6; }
.ex-card.is-hidden, .ex-row.is-hidden { background: var(--hidden-card); }
.ex-card.is-hidden .ex-card-body, .ex-row.is-hidden .ex-row-main { opacity: .6; }
.ex-card.is-hidden .ex-monogram, .ex-row.is-hidden .ex-monogram { color: var(--ink-3); }

.ex-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.ex-head-right { display: flex; align-items: center; gap: 2px; margin: -4px -6px 0 0; }
.ex-monogram { width: 48px; height: 48px; border-radius: 15px; display: grid; place-items: center; background: var(--soft); color: var(--ink-2); font-size: 19px; font-weight: 700; flex-shrink: 0; box-shadow: 0 0 0 1px var(--line); }
.ex-monogram-sm { width: 42px; height: 42px; border-radius: 13px; font-size: 17px; }

.ex-card-body { flex: 1; transition: opacity .2s; }
.ex-card-title { margin: 0 0 6px; font-size: 17px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); line-height: 1.3; }
.ex-card-desc { margin: 0; font-size: 14px; line-height: 1.65; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.ex-muted { color: var(--ink-3); font-style: italic; font-size: 13px; }

/* Status (dot + text) + meta */
.ex-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.ex-status-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.ex-status.st-on { color: #15803D; }
.ex-status.st-off { color: #B45309; }
.ex-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.ex-meta-item { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; color: var(--ink-2); font-weight: 500; }
.ex-meta-item svg { color: var(--ink-3); }
.ex-meta-item strong { color: var(--ink); font-weight: 700; }

/* "⋯" menu */
.ex-menu-wrap { position: relative; }
.ex-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); display: grid; place-items: center; cursor: pointer; opacity: .75; transition: background .15s, color .15s, opacity .15s; }
.ex-card:hover .ex-kebab, .ex-row:hover .ex-kebab, .ex-kebab[aria-expanded="true"], .ex-kebab:focus-visible { opacity: 1; }
.ex-kebab:hover, .ex-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
.ex-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 190px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: exFade .12s ease both; }
.ex-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 38px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.ex-menu button:hover { background: var(--soft); color: var(--ink); }
.ex-menu button.danger { color: #EF4444; }
.ex-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.ex-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }

/* Drag handle + drag states */
.ex-grip { width: 28px; height: 34px; display: grid; place-items: center; color: var(--ink-3); cursor: grab; flex-shrink: 0; border-radius: 8px; transition: color .15s, background .15s; }
.ex-grip:hover { color: var(--ink); background: var(--soft); }
.ex-grip:active { cursor: grabbing; }
.is-dragging { opacity: .4; }
.is-over { outline: 2px dashed var(--ink-3); outline-offset: 3px; }

/* "+ Add" placeholders */
.ex-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 200px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: exRise .45s cubic-bezier(.2,.7,.2,1) both; }
.ex-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.ex-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.ex-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.ex-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }
.ex-add-row { display: flex; align-items: center; justify-content: center; gap: 8px; height: 56px; background: transparent; border: 1.5px dashed var(--line); border-radius: 18px; color: var(--ink-2); font-size: 14px; font-weight: 600; cursor: pointer; transition: border-color .2s, background .2s, color .2s; }
.ex-add-row:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }

/* List */
.ex-list { display: flex; flex-direction: column; gap: 10px; }
.ex-row { position: relative; display: flex; align-items: center; gap: 16px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px 12px 18px; transition: box-shadow .2s ease, border-color .2s ease, opacity .2s; animation: exRise .4s cubic-bezier(.2,.7,.2,1) both; }
.ex-row:hover { border-color: var(--ink-3); box-shadow: 0 12px 28px -18px rgba(0,0,0,.35); }
.ex-row-main { flex: 1; min-width: 160px; transition: opacity .2s; }
.ex-row-main .ex-card-title { font-size: 15px; margin: 0; }
.ex-row-desc { margin: 2px 0 0; font-size: 13px; color: var(--ink-2); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 640px; }
.ex-row-order { font-size: 13px; color: var(--ink-3); font-weight: 500; white-space: nowrap; min-width: 70px; text-align: right; }
.ex-row-order strong { color: var(--ink); }
.ex-row .ex-status { min-width: 66px; }

/* States */
.ex-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.ex-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: exShimmer 1.4s infinite; border-radius: 10px; }
.ex-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.ex-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.ex-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.ex-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 320px; line-height: 1.6; }

/* Toast */
.ex-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: exToast .35s cubic-bezier(.2,.7,.2,1) both; }
.ex-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.ex-toast.error .ex-toast-dot { background: #F87171; }

/* Modal */
.ex-overlay { position: fixed; inset: 0; z-index: 1000; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: exFade .2s ease both; }
.ex-modal { background: var(--card); width: 100%; max-width: 520px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: exPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.ex-modal-sm { max-width: 420px; }
.ex-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 18px; }
.ex-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.ex-modal-head p { margin: 0; font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.ex-danger-text { color: #EF4444; }
.ex-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.ex-close:hover { background: var(--line); }
.ex-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.ex-field { display: flex; flex-direction: column; gap: 7px; }
.ex-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.ex-req { color: #EF4444; }
.ex-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.ex-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.ex-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.ex-input.has-error { border-color: #EF4444; }
.ex-textarea { height: auto; min-height: 110px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.ex-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.ex-confirm-text { margin: 0; font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.ex-confirm-text strong { color: var(--ink); }
.ex-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.ex-modal-foot .ex-btn { height: 44px; padding: 0 22px; }

/* Dark mode: darker page, lighter cards with a 1px border; purple only on primary actions */
:root[data-theme="dark"] .ex-page {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373;
  --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A;
  --modal-foot: #111111; --hidden-card: #101010;
}
:root[data-theme="dark"] .ex-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .ex-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .ex-toast { background: #262626; }
:root[data-theme="dark"] .ex-overlay { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .ex-modal { box-shadow: 0 30px 80px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .ex-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .ex-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .tone-green { --c: #4ADE80; }
:root[data-theme="dark"] .tone-amber { --c: #FBBF24; }
:root[data-theme="dark"] .ex-status.st-on { color: #4ADE80; }
:root[data-theme="dark"] .ex-status.st-off { color: #FBBF24; }
:root[data-theme="dark"] .ex-sort select option { background: #151515; color: #F2F2F2; }

/* Animations */
@keyframes exRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes exFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes exPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes exSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes exToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes exShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

/* Responsive */
@media (max-width: 1100px) {
  .ex-row { flex-wrap: wrap; row-gap: 12px; }
  .ex-row-main { flex: 1 1 200px; }
  .ex-row-order { display: none; }
}
@media (max-width: 1024px) {
  .ex-page { --pad-x: 24px; --pad-t: 28px; }
}
@media (max-width: 900px) {
  .ex-preview span { display: none; }
  .ex-preview { padding: 0; width: 46px; }
}
@media (max-width: 640px) {
  .ex-page { --pad-x: 14px; --pad-t: 16px; padding-bottom: calc(152px + env(safe-area-inset-bottom, 0px)); }

  /* Header: bold title, compact controls */
  .ex-header { flex-direction: column; align-items: stretch; gap: 12px; padding-top: 14px; padding-bottom: 12px; margin-bottom: 14px; }
  .ex-title { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
  .ex-subtitle { display: none; }
  .ex-header-right { gap: 8px; }
  .ex-view { height: 40px; padding: 3px; border-radius: 12px; }
  .ex-view button { width: 34px; border-radius: 9px; }
  .ex-preview { width: 40px; height: 40px; border-radius: 12px; }
  /* "Add expertise": floating pill above the bottom nav */
  .ex-header { -webkit-backdrop-filter: none; backdrop-filter: none; background: var(--bg); }
  .ex-add { position: fixed; right: 16px; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); height: 48px; padding: 0 20px 0 6px; gap: 10px; font-size: 14px; border-radius: 999px; box-shadow: 0 10px 24px -6px rgba(79,70,229,.5); }
  .ex-btn-primary.ex-add:hover:not(:disabled), .ex-btn-primary.ex-add:active:not(:disabled) { transform: none; }
  .ex-add-ic { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.18); }
  .ex-page:has(.ex-menu) .ex-add { visibility: hidden; }

  /* Stats and toolbar */
  .ex-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px; }
  .ex-stat { justify-content: center; text-align: center; padding: 9px 8px; border-radius: 12px; }
  .ex-stat-ic { display: none; }
  .ex-stat-text { align-items: center; }
  .ex-stat-label { font-size: 11.5px; }
  .ex-stat-val { font-size: 19px; font-weight: 800; }
  .ex-toolbar { flex-direction: column; gap: 8px; margin-bottom: 12px; }
  .ex-search { height: 44px; border-radius: 12px; flex: none; gap: 10px; padding: 0 14px; }
  .ex-sort { width: 100%; height: 42px; border-radius: 12px; }
  .ex-count { font-size: 12px; margin-bottom: 12px; }

  /* Cards: avatar, title and actions on one line */
  .ex-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .ex-card { display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; align-items: center; column-gap: 12px; row-gap: 10px; padding: 14px; border-radius: 16px; }
  .ex-card:hover { transform: none; }
  .ex-card-head, .ex-card-body { display: contents; }
  .ex-card .ex-monogram { grid-area: 1 / 1; }
  .ex-card .ex-card-title { grid-area: 1 / 2; margin: 0; overflow-wrap: anywhere; }
  .ex-head-right { grid-area: 1 / 3; margin: 0 -6px 0 0; }
  .ex-card-desc { grid-area: 2 / 1 / 3 / -1; font-size: 13px; line-height: 1.55; -webkit-line-clamp: 2; }
  .ex-meta { grid-area: 3 / 1 / 4 / -1; padding-top: 10px; }
  .ex-card.is-hidden .ex-card-title, .ex-card.is-hidden .ex-card-desc { opacity: .6; }
  .ex-card-title { font-size: 15.5px; font-weight: 800; }
  .ex-monogram, .ex-monogram-sm { width: 42px; height: 42px; border-radius: 50%; font-size: 17px; font-weight: 800; background: var(--brand-tint); color: var(--brand); box-shadow: none; }
  .ex-status, .ex-meta-item { font-size: 12px; }
  .ex-kebab { opacity: 1; width: 32px; }
  .ex-grip { width: 24px; }

  /* "+ Add" placeholder: slim row instead of a tall box */
  .ex-card-add { flex-direction: row; min-height: 0; height: 52px; padding: 0 16px; gap: 10px; border-radius: 14px; }
  .ex-card-add-ic { width: 28px; height: 28px; border-radius: 9px; margin: 0; }
  .ex-card-add strong { font-size: 13.5px; }
  .ex-card-add > span:last-child { display: none; }
  .ex-add-row { height: 52px; border-radius: 14px; }

  /* List view: tidy two-line rows */
  .ex-row { display: grid; grid-template-columns: auto 42px minmax(0, 1fr) auto; align-items: center; column-gap: 10px; row-gap: 2px; padding: 12px; border-radius: 14px; }
  .ex-row > .ex-grip { grid-area: 1 / 1 / 3 / 2; }
  .ex-row > .ex-monogram { grid-area: 1 / 2 / 3 / 3; }
  .ex-row-main { grid-area: 1 / 3; min-width: 0; }
  .ex-row > .ex-status { grid-area: 2 / 3; }
  .ex-row > .ex-menu-wrap { grid-area: 1 / 4 / 3 / 5; }

  /* Modals open as bottom sheets */
  .ex-overlay { align-items: flex-end; padding: 0; }
  .ex-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: exSheet; }
  .ex-two { grid-template-columns: 1fr; }
  .ex-modal-head, .ex-modal-body, .ex-modal-foot { padding-left: 20px; padding-right: 20px; }
  .ex-modal-foot .ex-btn { flex: 1; }
}
@media (max-width: 640px) {
  :root[data-theme="dark"] .ex-page .ex-monogram { background: var(--soft); }
  :root[data-theme="dark"] .ex-page .ex-card:not(.is-hidden) .ex-monogram,
  :root[data-theme="dark"] .ex-page .ex-row:not(.is-hidden) .ex-monogram { color: var(--ink); }
}
@media (max-width: 380px) {
  .ex-stat-val { font-size: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .ex-page *, .ex-overlay * { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
`;
