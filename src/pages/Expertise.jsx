import { useState, useEffect } from "react";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const getToken = () => localStorage.getItem("token");

// ✅ FIXED: getAuthHeaders is now a function so token is always fresh
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// ── Icons ──────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
    <circle cx="7" cy="7" r="5" stroke="#9CA3AF" strokeWidth="1.5" />
    <path
      d="M11 11l3 3"
      stroke="#9CA3AF"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M2 4h10M5 4V2.5h4V4M5.5 6.5v4M8.5 6.5v4M3 4l.7 7.5h6.6L11 4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const EyeOffIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M1 1l12 12M5.5 5.6A2 2 0 0 0 8.4 8.5M2.5 3.6C1.5 4.6 1 6 1 7s2.5 4 6 4c1 0 2-.2 2.8-.6M4 2.2C4.9 2 5.9 2 7 2c3.5 0 6 3 6 5-.3.9-.8 1.7-1.5 2.4"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);
const EyeOnIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M1 7s2.5-4 6-4 6 4 6 4-2.5 4-6 4-6-4-6-4z"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const PlusIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
    <path
      d="M8 3v10M3 8h10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
    <path
      d="M4 4l10 10M14 4L4 14"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

// ── Card ───────────────────────────────────────────────────────────────────
function ExpertiseCard({ item, onEdit, onDelete, onToggle }) {
  const [hovered, setHovered] = useState(false);
  const date = item.createdAt
    ? new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  return (
    <div
      className="exp-card"
      style={{ ...cs.card, ...(hovered ? cs.cardHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={cs.cardAccent} />
      <div style={cs.cardTop}>
        <span
          style={{ ...cs.badge, ...(item.isActive ? cs.badgeOn : cs.badgeOff) }}
        >
          <span
            style={{
              ...cs.dot,
              background: item.isActive ? "#22c55e" : "#f59e0b",
            }}
          />
          {item.isActive ? "Active" : "Hidden"}
        </span>
        <div style={cs.actions} className="card-actions">
          <button
            style={cs.actionBtn}
            onClick={() => onEdit(item)}
            title="Edit"
          >
            <EditIcon />
          </button>
          <button
            style={{
              ...cs.actionBtn,
              color: item.isActive ? "#f59e0b" : "#6366f1",
            }}
            onClick={() => onToggle(item)}
            title={item.isActive ? "Hide" : "Show"}
          >
            {item.isActive ? <EyeOffIcon /> : <EyeOnIcon />}
          </button>
          <button
            style={{ ...cs.actionBtn, color: "#ef4444" }}
            onClick={() => onDelete(item)}
            title="Delete"
          >
            <TrashIcon />
          </button>
        </div>
      </div>

      <div style={cs.cardBody}>
        <h3 style={cs.cardTitle}>{item.title}</h3>
        <p style={cs.cardDesc}>
          {item.desc?.length > 120
            ? item.desc.slice(0, 120) + "…"
            : item.desc || (
                <span style={{ color: "#D1D5DB", fontStyle: "italic" }}>
                  No description
                </span>
              )}
        </p>
      </div>

      <div style={cs.cardFooter}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={cs.orderBadge}>#{item.order ?? "—"}</div>
        </div>
        <span style={cs.footerDate}>{date}</span>
      </div>
    </div>
  );
}

// ── Modal ──────────────────────────────────────────────────────────────────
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
      await onSave({ ...item, ...form, order: Number(form.order) || 0 });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={md.overlay}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={md.box}>
        <div style={md.header}>
          <div>
            <h2 style={md.title}>
              {isNew ? "Add Expertise" : "Edit Expertise"}
            </h2>
            <p style={md.sub}>
              {isNew ? "Create a new expertise area" : "Update the details"}
            </p>
          </div>
          <button style={md.closeBtn} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div style={md.body}>
          <div style={md.fieldGroup}>
            <label style={md.label}>
              Title <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <input
              style={{
                ...md.input,
                ...(err ? { borderColor: "#ef4444" } : {}),
              }}
              placeholder="e.g. Cardiology"
              value={form.title}
              onChange={set("title")}
            />
            {err && (
              <span style={{ fontSize: 12, color: "#ef4444", marginTop: 2 }}>
                {err}
              </span>
            )}
          </div>

          <div style={md.fieldGroup}>
            <label style={md.label}>Description</label>
            <textarea
              style={{
                ...md.input,
                minHeight: 100,
                resize: "vertical",
                lineHeight: 1.65,
                paddingTop: 12,
              }}
              placeholder="Brief description shown on the website…"
              value={form.desc}
              onChange={set("desc")}
            />
          </div>

          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            <div style={md.fieldGroup}>
              <label style={md.label}>Order</label>
              <input
                style={md.input}
                type="number"
                min="1"
                placeholder="e.g. 1"
                value={form.order}
                onChange={set("order")}
              />
            </div>
            <div style={md.fieldGroup}>
              <label style={md.label}>Visibility</label>
              <select
                style={md.input}
                value={form.isActive ? "true" : "false"}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    isActive: e.target.value === "true",
                  }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Hidden</option>
              </select>
            </div>
          </div>
        </div>

        <div style={md.footer}>
          <button style={md.cancelBtn} onClick={onClose}>
            Cancel
          </button>
          <button
            style={{
              ...md.saveBtn,
              opacity: saving ? 0.75 : 1,
              cursor: saving ? "not-allowed" : "pointer",
            }}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : isNew ? "+ Add" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete Modal ───────────────────────────────────────────────────────────
function DeleteModal({ item, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const confirm = async () => {
    setLoading(true);
    await onConfirm();
    setLoading(false);
  };
  return (
    <div
      style={md.overlay}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{ ...md.box, maxWidth: 380 }}>
        <div style={md.header}>
          <div>
            <h2 style={{ ...md.title, color: "#ef4444" }}>Delete Expertise</h2>
            <p style={md.sub}>This cannot be undone</p>
          </div>
          <button style={md.closeBtn} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <div style={{ padding: "20px 24px" }}>
          <p
            style={{
              fontSize: 14,
              color: "#374151",
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            Delete <strong style={{ color: "#111827" }}>"{item?.title}"</strong>
            ? It will be removed immediately.
          </p>
        </div>
        <div style={md.footer}>
          <button style={md.cancelBtn} onClick={onClose}>
            Cancel
          </button>
          <button
            style={{
              ...md.saveBtn,
              background: "#ef4444",
              boxShadow: "0 4px 12px rgba(239,68,68,0.3)",
              opacity: loading ? 0.7 : 1,
            }}
            onClick={confirm}
            disabled={loading}
          >
            {loading ? "Deleting…" : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function AdminExpertise() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/expertise`, {
        // ✅ FIXED: using getAuthHeaders() function call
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

  const flash = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (data) => {
    const isNew = !data._id;
    try {
      // ✅ FIXED: using getAuthHeaders() function call — was using stale authHeaders constant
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
      flash(isNew ? "Expertise added!" : "Expertise updated!");
    } catch {
      flash("Something went wrong.", "error");
    }
  };

  const handleDelete = async () => {
    try {
      // ✅ FIXED: using getAuthHeaders() function call
      await fetch(`${API_URL}/expertise/${deleteItem._id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      await load();
      setDeleteItem(null);
      flash("Expertise deleted.");
    } catch {
      flash("Delete failed.", "error");
    }
  };

  const handleToggle = async (item) => {
    try {
      // ✅ FIXED: using getAuthHeaders() function call
      await fetch(`${API_URL}/expertise/${item._id}/toggle`, {
        method: "PATCH",
        headers: getAuthHeaders(),
      });
      await load();
      flash(`"${item.title}" is now ${item.isActive ? "hidden" : "active"}.`);
    } catch {
      flash("Update failed.", "error");
    }
  };

  const filtered = items.filter((x) => {
    const q = search.toLowerCase();
    const matchQ =
      x.title?.toLowerCase().includes(q) || x.desc?.toLowerCase().includes(q);
    const matchF =
      filter === "All" || (filter === "Active" ? x.isActive : !x.isActive);
    return matchQ && matchF;
  });

  const total = items.length;
  const activeCount = items.filter((x) => x.isActive).length;
  const hiddenCount = items.filter((x) => !x.isActive).length;

  return (
    <div style={pg.wrap}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .exp-card { animation: fadeUp 0.3s ease both; }
        .exp-add-btn:hover { transform: translateY(-1px) !important; box-shadow: 0 6px 20px rgba(99,102,241,0.5) !important; }
        .exp-add-btn:active { transform: scale(0.97) !important; }
        @media (min-width: 641px) {
          .card-actions { opacity: 0; transition: opacity 0.18s; }
          .exp-card:hover .card-actions { opacity: 1; }
        }
        @media (max-width: 640px) {
          .card-actions { opacity: 1 !important; }
          .exp-page-wrap { padding: 16px 14px 80px !important; }
          .exp-header { flex-direction: row !important; align-items: center !important; margin-bottom: 18px !important; }
          .exp-title { font-size: 20px !important; }
          .exp-add-btn { padding: 9px 14px !important; font-size: 13px !important; }
          .exp-stats-row { grid-template-columns: repeat(3, 1fr) !important; gap: 8px !important; margin-bottom: 16px !important; }
          .exp-stat-card { padding: 12px 10px !important; border-radius: 10px !important; }
          .exp-stat-label { font-size: 8.5px !important; margin-bottom: 6px !important; }
          .exp-stat-val { font-size: 26px !important; }
          .exp-toolbar { gap: 8px !important; margin-bottom: 16px !important; flex-wrap: nowrap !important; }
          .exp-search-box { min-width: 0 !important; padding: 9px 12px !important; }
          .exp-select { padding: 9px 10px !important; font-size: 13px !important; min-width: 0 !important; }
          .exp-count { display: none !important; }
          .exp-grid { grid-template-columns: 1fr !important; gap: 12px !important; }
        }
      `}</style>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 9999,
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            padding: "11px 18px",
            borderRadius: 10,
            whiteSpace: "nowrap",
            background: toast.type === "error" ? "#ef4444" : "#22c55e",
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
            display: "flex",
            alignItems: "center",
            gap: 7,
            animation: "slideDown 0.3s ease",
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          {toast.type === "error" ? "⚠️" : "✓"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="exp-header" style={pg.header}>
        <h1 className="exp-title" style={pg.title}>
          Manage Your Expertise
          <span style={{ marginLeft: 8, fontSize: "0.75em" }}>🧬</span>
        </h1>
        <button
          className="exp-add-btn"
          style={pg.addBtn}
          onClick={() => setShowAdd(true)}
        >
          <PlusIcon /> Add Expertise
        </button>
      </div>

      {/* Stats */}
      <div className="exp-stats-row" style={pg.statsRow}>
        {[
          {
            label: "TOTAL",
            val: total,
            color: "#6366f1",
            bg: "rgba(99,102,241,0.07)",
          },
          {
            label: "ACTIVE",
            val: activeCount,
            color: "#16a34a",
            bg: "rgba(34,197,94,0.07)",
          },
          {
            label: "HIDDEN",
            val: hiddenCount,
            color: "#b45309",
            bg: "rgba(245,158,11,0.07)",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="exp-stat-card"
            style={{
              ...pg.statCard,
              background: s.bg,
              border: `1px solid ${s.color}20`,
            }}
          >
            <div className="exp-stat-label" style={pg.statLabel}>
              {s.label}
            </div>
            <div
              className="exp-stat-val"
              style={{ ...pg.statVal, color: s.color }}
            >
              {s.val}
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="exp-toolbar" style={pg.toolbar}>
        <div className="exp-search-box" style={pg.searchBox}>
          <SearchIcon />
          <input
            style={pg.searchInput}
            placeholder="Search expertise..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <span
              onClick={() => setSearch("")}
              style={{
                cursor: "pointer",
                color: "#9CA3AF",
                fontSize: 12,
                flexShrink: 0,
              }}
            >
              ✕
            </span>
          )}
        </div>
        <select
          className="exp-select"
          style={pg.select}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All</option>
          <option>Active</option>
          <option>Hidden</option>
        </select>
        <span className="exp-count" style={pg.count}>
          {filtered.length}/{total}
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div style={pg.center}>
          <div style={pg.spinner} />
          <p style={{ color: "#9CA3AF", marginTop: 14, fontSize: 13 }}>
            Loading…
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={pg.center}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔬</div>
          <p
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "#374151",
              marginBottom: 6,
            }}
          >
            {search ? "No results found" : "No expertise yet"}
          </p>
          <p
            style={{
              fontSize: 13,
              color: "#9CA3AF",
              marginBottom: 20,
              textAlign: "center",
              lineHeight: 1.6,
            }}
          >
            {search
              ? `Nothing matched "${search}"`
              : "Add your first expertise area to display on the website."}
          </p>
          {!search && (
            <button
              className="exp-add-btn"
              style={pg.addBtn}
              onClick={() => setShowAdd(true)}
            >
              <PlusIcon /> Add Expertise
            </button>
          )}
        </div>
      ) : (
        <div className="exp-grid" style={pg.grid}>
          {[...filtered]
            .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
            .map((item, i) => (
              <ExpertiseCard
                key={item._id}
                item={item}
                onEdit={setEditItem}
                onDelete={setDeleteItem}
                onToggle={handleToggle}
                style={{ animationDelay: `${i * 0.05}s` }}
              />
            ))}
        </div>
      )}

      {/* Modals */}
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

// ── Styles ─────────────────────────────────────────────────────────────────
const pg = {
  wrap: {
    padding: "28px 32px 40px",
    minHeight: "100vh",
    background: "#F9FAFB",
    fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
    position: "relative",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 800,
    color: "#111827",
    letterSpacing: "-0.02em",
    margin: 0,
    display: "flex",
    alignItems: "center",
  },
  addBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "10px 18px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 14px rgba(99,102,241,0.35)",
    transition: "transform 0.15s, box-shadow 0.15s",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    borderRadius: 12,
    padding: "16px 18px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  statLabel: {
    fontSize: 9.5,
    fontWeight: 700,
    color: "#9CA3AF",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  statVal: {
    fontSize: 32,
    fontWeight: 800,
    lineHeight: 1,
    letterSpacing: "-0.02em",
  },
  toolbar: { display: "flex", alignItems: "center", gap: 10, marginBottom: 20 },
  searchBox: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 10,
    padding: "10px 14px",
    minWidth: 0,
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
  },
  searchInput: {
    border: "none",
    outline: "none",
    fontSize: 13.5,
    color: "#111827",
    background: "transparent",
    width: "100%",
    fontFamily: "inherit",
  },
  select: {
    background: "#fff",
    border: "1px solid #E5E7EB",
    borderRadius: 10,
    padding: "10px 12px",
    fontSize: 13.5,
    color: "#374151",
    fontFamily: "inherit",
    cursor: "pointer",
    outline: "none",
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    flexShrink: 0,
  },
  count: {
    fontSize: 12.5,
    fontWeight: 600,
    color: "#9CA3AF",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 16,
  },
  center: {
    textAlign: "center",
    padding: "60px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  spinner: {
    width: 32,
    height: 32,
    border: "3px solid #E5E7EB",
    borderTopColor: "#6366f1",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};
const cs = {
  card: {
    background: "#fff",
    borderRadius: 14,
    border: "1px solid #E5E7EB",
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    transition: "box-shadow 0.2s, transform 0.2s",
    position: "relative",
  },
  cardHover: {
    boxShadow: "0 8px 28px rgba(0,0,0,0.1)",
    transform: "translateY(-2px)",
  },
  cardAccent: {
    height: 3,
    background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
    flexShrink: 0,
  },
  cardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 14px 0",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    fontSize: 11,
    fontWeight: 600,
    padding: "4px 10px",
    borderRadius: 999,
  },
  badgeOn: { background: "rgba(34,197,94,0.1)", color: "#16a34a" },
  badgeOff: { background: "rgba(245,158,11,0.1)", color: "#b45309" },
  dot: { width: 6, height: 6, borderRadius: "50%", flexShrink: 0 },
  actions: { display: "flex", gap: 4 },
  actionBtn: {
    background: "#F3F4F6",
    border: "none",
    borderRadius: 7,
    padding: "6px 8px",
    cursor: "pointer",
    color: "#6B7280",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.15s",
    fontFamily: "inherit",
  },
  cardBody: { padding: "12px 16px 10px", flex: 1 },
  cardTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: "#111827",
    margin: "0 0 6px",
    lineHeight: 1.3,
  },
  cardDesc: { fontSize: 12.5, color: "#6B7280", lineHeight: 1.6, margin: 0 },
  cardFooter: {
    borderTop: "1px solid #F3F4F6",
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderBadge: {
    fontSize: 11.5,
    fontWeight: 700,
    color: "#6366f1",
    background: "rgba(99,102,241,0.08)",
    padding: "3px 9px",
    borderRadius: 6,
  },
  footerDate: { fontSize: 11.5, color: "#9CA3AF" },
};
const md = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(4px)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  box: {
    background: "#fff",
    borderRadius: 18,
    width: "100%",
    maxWidth: 500,
    boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
    overflow: "hidden",
    animation: "slideDown 0.25s ease",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: "22px 24px 16px",
    borderBottom: "1px solid #F3F4F6",
  },
  title: {
    fontSize: 17,
    fontWeight: 800,
    color: "#111827",
    marginBottom: 3,
    letterSpacing: "-0.01em",
  },
  sub: { fontSize: 12.5, color: "#9CA3AF", margin: 0 },
  closeBtn: {
    background: "#F3F4F6",
    border: "none",
    borderRadius: 8,
    padding: 7,
    cursor: "pointer",
    color: "#6B7280",
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    marginLeft: 10,
  },
  body: {
    padding: "18px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 5 },
  label: {
    fontSize: 11,
    fontWeight: 700,
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: "0.07em",
  },
  input: {
    width: "100%",
    padding: "10px 13px",
    fontSize: 14,
    border: "1.5px solid #E5E7EB",
    borderRadius: 9,
    outline: "none",
    fontFamily: "inherit",
    color: "#111827",
    background: "#F9FAFB",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box",
  },
  footer: {
    display: "flex",
    gap: 8,
    justifyContent: "flex-end",
    padding: "14px 24px",
    borderTop: "1px solid #F3F4F6",
  },
  cancelBtn: {
    background: "#F3F4F6",
    color: "#374151",
    border: "none",
    borderRadius: 9,
    padding: "10px 20px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
  },
  saveBtn: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    border: "none",
    borderRadius: 9,
    padding: "10px 22px",
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
    boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
    transition: "opacity 0.15s",
  },
};
