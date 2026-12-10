// src/admin/Solutions.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as Team.jsx
import { useState, useRef, useEffect, useMemo } from "react";

const API = "https://accelia-backend.onrender.com/api/solutions";
const getToken = () => localStorage.getItem("token");
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const IMG_SEEDS = [
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=600&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1581093458791-9f3c3250a8b0?w=600&auto=format&fit=crop&q=80",
];

const EMPTY_FORM = {
  title: "",
  icon: "🔬",
  desc: "",
  imageUrl: "",
  order: 0,
  isActive: true,
};

const EMOJI_PRESETS = [
  "🔬",
  "🧪",
  "🧬",
  "💊",
  "🩺",
  "🧠",
  "📊",
  "🤖",
  "🛡️",
  "📋",
  "🌐",
  "⚙️",
];
const MAX_UPLOAD_MB = 8;

// keep only the first emoji/character the user typed or pasted
const firstEmoji = (str) => {
  const v = (str || "").trim();
  if (!v) return "";
  try {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return [...seg.segment(v)][0]?.segment || "";
  } catch {
    return Array.from(v)[0] || "";
  }
};
const isEmoji = (v) => /\p{Extended_Pictographic}/u.test(v || "");

// shrink uploads to max 1280px wide JPEG so the request stays small
const compressImage = (file, maxW = 1280, quality = 0.82) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode"));
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const SORTS = [
  { id: "order", label: "Display order" },
  { id: "title", label: "Title (A–Z)" },
  { id: "updated", label: "Recently updated" },
];

const formatDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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
const CloseIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
const ImageIcon = () => (
  <Icon size={22} stroke={1.6}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5-8 8" />
  </Icon>
);
const SparkIcon = ({ size = 24 }) => (
  <Icon size={size}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    <path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" />
  </Icon>
);
const CheckCircleIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const EyeOffIcon = () => (
  <Icon size={18}>
    <path d="M17.9 17.9A10 10 0 0112 20C5 20 1 12 1 12a18 18 0 015-5.9M9.9 4.2A9 9 0 0112 4c7 0 11 8 11 8a18 18 0 01-2.2 3.2M1 1l22 22" />
  </Icon>
);
const CalendarIcon = () => (
  <Icon size={15}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);
const HashIcon = () => (
  <Icon size={15}>
    <path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16" />
  </Icon>
);
const ChevronIcon = () => (
  <Icon size={13} stroke={2.2}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);
const SortIcon = () => (
  <Icon size={18}>
    <path d="M4 7h10M4 12h7M4 17h4" />
    <path d="M17 6v12M17 18l-3-3M17 18l3-3" />
  </Icon>
);
const MoreIcon = () => (
  <Icon size={18}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </Icon>
);

/* ───────────── "⋯" menu ───────────── */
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
    <div className="sl-menu-wrap" ref={ref}>
      <button
        type="button"
        className="sl-kebab"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="sl-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <EditIcon /> Edit solution
          </button>
          <div className="sl-menu-sep" />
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

/* ───────────── Card ───────────── */
function SolutionCard({ sol, index, onEdit, onDelete }) {
  const active = !!sol.isActive;
  return (
    <article
      className={`sl-card ${active ? "" : "is-off"}`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <div className={`sl-media ${sol.imageUrl ? "has-img" : ""}`}>
        {sol.imageUrl ? (
          <img src={sol.imageUrl} alt={sol.title} loading="lazy" />
        ) : (
          <span className="sl-art">{sol.icon || "🔬"}</span>
        )}
        <div className="sl-badges">
          <span className="sl-icon-tile">{sol.icon || "🔬"}</span>
          <span className={`sl-status ${active ? "st-on" : "st-off"}`}>
            <span className="sl-dot" />
            {active ? "Active" : "Hidden"}
          </span>
        </div>
      </div>

      <div className="sl-body">
        <div className="sl-title-row">
          <h3 className="sl-name">{sol.title}</h3>
          <RowMenu
            label={sol.title}
            onEdit={() => onEdit(sol)}
            onDelete={() => onDelete(sol)}
          />
        </div>
        <p className="sl-desc">{sol.desc}</p>
      </div>

      <div className="sl-meta">
        <div className="sl-meta-grid">
          <div className="sl-meta-item">
            <HashIcon />
            <span>
              Order <strong>{sol.order ?? 0}</strong>
            </span>
          </div>
          {(sol.updatedAt || sol.createdAt) && (
            <div className="sl-meta-item">
              <CalendarIcon />
              <span>{formatDate(sol.updatedAt || sol.createdAt)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/* ───────────── Add / Edit modal ───────────── */
function SolutionModal({ onClose, onSave, editData, saving, nextOrder = 0 }) {
  const [form, setForm] = useState(() =>
    editData
      ? {
          title: editData.title || "",
          icon: editData.icon || "🔬",
          desc: editData.desc || "",
          imageUrl: editData.imageUrl || "",
          order: editData.order ?? 0,
          isActive: editData.isActive ?? true,
        }
      : { ...EMPTY_FORM, order: nextOrder },
  );
  const [errors, setErrors] = useState({});
  const [imgBroken, setImgBroken] = useState(false);
  const fileRef = useRef();
  const bodyRef = useRef();
  // don't pop the keyboard open on phones/tablets
  const isTouch =
    typeof window !== "undefined" &&
    !!window.matchMedia?.("(pointer: coarse)").matches;

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const setImage = (v) => {
    setImgBroken(false);
    setErrors((er) => ({ ...er, image: "" }));
    set("imageUrl", v);
  };

  const imageError = (msg) => setErrors((er) => ({ ...er, image: msg }));

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!file.type.startsWith("image/"))
      return imageError("Please choose an image file.");
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024)
      return imageError(`Image is too large (max ${MAX_UPLOAD_MB} MB).`);
    try {
      setImage(await compressImage(file));
    } catch {
      imageError("Couldn't read that image. Try another one.");
    }
  };

  const handleSave = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.desc.trim()) e.desc = "Description is required.";
    if (form.icon && !isEmoji(form.icon)) e.icon = "Pick an emoji, e.g. 🔬";
    if (Object.keys(e).length) {
      setErrors(e);
      setTimeout(
        () =>
          bodyRef.current
            ?.querySelector(".has-error")
            ?.scrollIntoView({ block: "center", behavior: "smooth" }),
        50,
      );
      return;
    }
    onSave({
      ...form,
      title: form.title.trim(),
      desc: form.desc.trim(),
      imageUrl: form.imageUrl || IMG_SEEDS[0],
    });
  };

  const showPreview = form.imageUrl && !imgBroken;

  return (
    <div
      className="sl-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sl-modal" role="dialog" aria-modal="true">
        <div className="sl-modal-head">
          <div>
            <h2>{editData ? "Edit solution" : "Add solution"}</h2>
            <p>
              {editData
                ? "Update the details shown on the website."
                : "Create a new solution for your website."}
            </p>
          </div>
          <button className="sl-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="sl-modal-body" ref={bodyRef}>
          {/* Cover image */}
          <div className="sl-field">
            <label>Cover image</label>
            {showPreview ? (
              <div className="sl-photo">
                <img
                  src={form.imageUrl}
                  alt="Preview"
                  onError={() => setImgBroken(true)}
                />
                <div className="sl-photo-actions">
                  <button
                    type="button"
                    className="sl-chip sl-chip-main"
                    onClick={() => fileRef.current?.click()}
                  >
                    <EditIcon /> Change
                  </button>
                  <button
                    type="button"
                    className="sl-chip sl-chip-red"
                    onClick={() => setImage("")}
                  >
                    <TrashIcon /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="sl-drop"
                onClick={() => fileRef.current?.click()}
              >
                <span className="sl-drop-icon">
                  <ImageIcon />
                </span>
                <span className="sl-drop-text">
                  <strong>Upload an image</strong>
                  <small>PNG or JPG · max {MAX_UPLOAD_MB} MB</small>
                </span>
                <span className="sl-drop-cta">Browse</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFile}
            />

            <input
              className="sl-input"
              value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl}
              onChange={(e) => setImage(e.target.value)}
              placeholder={
                form.imageUrl.startsWith("data:")
                  ? "Uploaded image in use"
                  : "…or paste an image link"
              }
            />
            {errors.image && <span className="sl-error">{errors.image}</span>}

            <div className="sl-picks">
              <span>Quick picks</span>
              {IMG_SEEDS.slice(0, 4).map((src) => (
                <button
                  type="button"
                  key={src}
                  className={form.imageUrl === src ? "on" : ""}
                  onClick={() => setImage(src)}
                  aria-label="Use this image"
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
            {!form.imageUrl && (
              <span className="sl-hint">
                No image? A default photo will be used.
              </span>
            )}
          </div>

          <div className="sl-field">
            <label>
              Title <span className="sl-req">*</span>
            </label>
            <input
              className={`sl-input ${errors.title ? "has-error" : ""}`}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Clinical Data Management"
              autoFocus={!isTouch}
            />
            {errors.title && <span className="sl-error">{errors.title}</span>}
          </div>

          <div className="sl-two">
            <div className="sl-field">
              <label>Icon</label>
              <input
                className={`sl-input sl-emoji sl-emoji-input ${errors.icon ? "has-error" : ""}`}
                value={form.icon}
                onChange={(e) => set("icon", firstEmoji(e.target.value))}
                placeholder="🔬"
                aria-label="Icon emoji"
              />
            </div>
            <div className="sl-field">
              <label>Display order</label>
              <input
                className="sl-input"
                type="number"
                inputMode="numeric"
                min="0"
                value={form.order}
                onChange={(e) => set("order", parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
          {errors.icon && <span className="sl-error">{errors.icon}</span>}
          <div className="sl-emoji-row" role="group" aria-label="Icon presets">
            {EMOJI_PRESETS.map((em) => (
              <button
                type="button"
                key={em}
                className={form.icon === em ? "on" : ""}
                onClick={() => set("icon", em)}
                aria-label={`Use ${em}`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="sl-field">
            <label>
              Description <span className="sl-req">*</span>
            </label>
            <textarea
              className={`sl-input sl-textarea ${errors.desc ? "has-error" : ""}`}
              value={form.desc}
              onChange={(e) => set("desc", e.target.value)}
              placeholder="Describe what this solution provides…"
              rows={3}
            />
            {errors.desc && <span className="sl-error">{errors.desc}</span>}
          </div>

          <div className="sl-switch-row">
            <div>
              <strong>
                {form.isActive ? "Visible on website" : "Hidden from website"}
              </strong>
              <small>
                Hidden solutions stay here but are not shown to visitors.
              </small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.isActive}
              className={`sl-switch ${form.isActive ? "on" : ""}`}
              onClick={() => set("isActive", !form.isActive)}
            >
              <span />
            </button>
          </div>
        </div>

        <div className="sl-modal-foot">
          <button
            className="sl-btn sl-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="sl-btn sl-btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Saving…" : editData ? "Save changes" : "Create solution"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Delete confirm ───────────── */
function DeleteConfirm({ target, onClose, onConfirm, loading }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="sl-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sl-modal sl-modal-sm" role="dialog" aria-modal="true">
        <div className="sl-modal-head">
          <div>
            <h2 className="sl-danger-text">Delete solution</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="sl-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="sl-modal-body">
          <p className="sl-confirm">
            Are you sure you want to delete <strong>“{target?.title}”</strong>?
            It will be removed from the website immediately.
          </p>
        </div>
        <div className="sl-modal-foot">
          <button
            className="sl-btn sl-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="sl-btn sl-btn-delete"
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

/* ───────────── Page ───────────── */
export default function Solutions() {
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sort, setSort] = useState("order");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const fetchSolutions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}?admin=true`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      const data = await res.json();
      setSolutions(Array.isArray(data) ? data : []);
    } catch {
      showToast("Failed to load solutions", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolutions();
  }, []);

  const openAdd = () => {
    setEditData(null);
    setShowModal(true);
  };
  const openEdit = (s) => {
    setEditData(s);
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  const handleSave = async (form) => {
    setSaving(true);
    try {
      const isEdit = !!editData;
      const res = await fetch(isEdit ? `${API}/${editData._id}` : API, {
        method: isEdit ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      const saved = await res.json();
      setSolutions((s) =>
        isEdit
          ? s.map((x) => (x._id === editData._id ? saved : x))
          : [...s, saved],
      );
      showToast(isEdit ? "Solution updated." : "Solution created.");
      setShowModal(false);
    } catch {
      showToast("Failed to save solution", "error");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API}/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error();
      setSolutions((s) => s.filter((x) => x._id !== deleteTarget._id));
      showToast("Solution deleted.");
      setDeleteTarget(null);
    } catch {
      showToast("Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  const total = solutions.length;
  const activeCount = solutions.filter((s) => s.isActive).length;
  const hiddenCount = total - activeCount;
  // new solutions go to the end of the list by default
  const nextOrder =
    solutions.reduce((m, s) => Math.max(m, Number(s.order ?? -1)), -1) + 1;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const ts = (s) => new Date(s.updatedAt || s.createdAt || 0).getTime() || 0;
    return solutions
      .filter((s) => {
        const matchSearch =
          !q ||
          s.title?.toLowerCase().includes(q) ||
          s.desc?.toLowerCase().includes(q);
        const matchStatus =
          filterStatus === "All" ||
          (filterStatus === "Active" ? s.isActive : !s.isActive);
        return matchSearch && matchStatus;
      })
      .sort((a, b) => {
        if (sort === "title")
          return (a.title || "").localeCompare(b.title || "");
        if (sort === "updated") return ts(b) - ts(a);
        return (a.order ?? 99) - (b.order ?? 99);
      });
  }, [solutions, search, filterStatus, sort]);

  const hasFilters = filterStatus !== "All" || !!search.trim();
  const showAddPlaceholder = !loading && total > 0 && !hasFilters;

  const stats = [
    {
      key: "All",
      label: "Total solutions",
      short: "Total",
      val: total,
      tone: "neutral",
      Ic: SparkIcon,
    },
    {
      key: "Active",
      label: "Active",
      short: "Active",
      val: activeCount,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Hidden",
      label: "Hidden",
      short: "Hidden",
      val: hiddenCount,
      tone: "amber",
      Ic: EyeOffIcon,
    },
  ];

  return (
    <div className="sl-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`sl-toast ${toast.type}`} role="status">
          <span className="sl-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="sl-header">
        <div className="sl-header-text">
          <h1 className="sl-title">Manage your solutions</h1>
          <p className="sl-subtitle">
            Control the solutions shown on your website.
          </p>
        </div>
        <div className="sl-header-right">
          <button
            className="sl-btn sl-btn-primary sl-add"
            onClick={openAdd}
            aria-label="Add solution"
          >
            <PlusIcon />
            <span className="lbl-full">Add solution</span>
            <span className="lbl-short">Add</span>
          </button>
        </div>
      </header>

      {/* Stats (click to filter by status) */}
      <section className="sl-stats">
        {stats.map(({ key, label, short, val, tone, Ic }) => {
          // "Total" is the default view, so it is never drawn as a selected filter
          const on = key !== "All" && filterStatus === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`sl-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
              onClick={() => setFilterStatus(on || key === "All" ? "All" : key)}
            >
              <span className="sl-stat-ic">
                <Ic size={18} />
              </span>
              <span className="sl-stat-text">
                <span className="sl-stat-label">
                  <span className="lbl-full">{label}</span>
                  <span className="lbl-short">{short}</span>
                </span>
                <span className="sl-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="sl-toolbar">
        <div className="sl-toolbar-row">
          <div className="sl-search">
            <SearchIcon />
            <input
              placeholder="Search by title or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="sl-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
          <label className="sl-sort">
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort solutions"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronIcon />
            <span className="sl-sort-ic">
              <SortIcon />
            </span>
          </label>
        </div>
      </section>

      {!loading && (
        <p className="sl-count">
          Showing <strong>{filtered.length}</strong> of {total} solutions
          {filterStatus !== "All" && <> · {filterStatus}</>}
          {search && (
            <>
              {" "}
              matching “<strong>{search}</strong>”
            </>
          )}
        </p>
      )}

      {/* Content */}
      {loading ? (
        <div className="sl-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="sl-skel">
              <div
                className="sl-shimmer"
                style={{ height: 160, borderRadius: 16 }}
              />
              <div
                className="sl-shimmer"
                style={{ height: 16, width: "60%" }}
              />
              <div
                className="sl-shimmer"
                style={{ height: 12, width: "90%" }}
              />
              <div
                className="sl-shimmer"
                style={{ height: 38, marginTop: 6 }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="sl-empty">
          <div className="sl-empty-icon">
            <SparkIcon />
          </div>
          <h3>{total === 0 ? "No solutions yet" : "No solutions found"}</h3>
          <p>
            {total === 0
              ? "Add your first solution to show it on the website."
              : "Try a different search or status."}
          </p>
          {total === 0 ? (
            <button className="sl-btn sl-btn-primary" onClick={openAdd}>
              <PlusIcon /> Add solution
            </button>
          ) : (
            <button
              className="sl-btn sl-btn-ghost"
              onClick={() => {
                setSearch("");
                setFilterStatus("All");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <section className="sl-grid">
          {filtered.map((sol, i) => (
            <SolutionCard
              key={sol._id}
              sol={sol}
              index={i}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
          {showAddPlaceholder && (
            <button type="button" className="sl-card-add" onClick={openAdd}>
              <span className="sl-card-add-ic">
                <PlusIcon />
              </span>
              <strong>Add solution</strong>
              <span>Show another solution on your website</span>
            </button>
          )}
        </section>
      )}

      {showModal && (
        <SolutionModal
          key={editData?._id || "new"}
          onClose={closeModal}
          onSave={handleSave}
          editData={editData}
          saving={saving}
          nextOrder={nextOrder}
        />
      )}
      {deleteTarget && (
        <DeleteConfirm
          target={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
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
.sl-page, .sl-page *, .sl-overlay, .sl-overlay *, .sl-drawer, .sl-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.sl-page, .sl-overlay, .sl-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.sl-page, .sl-overlay, .sl-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.sl-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
.lbl-short { display: none; }
/* Header (sticky) */
.sl-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.sl-header-text { min-width: 0; }
.sl-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.sl-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.sl-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
/* Buttons */
.sl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.sl-btn:focus-visible, .sl-close:focus-visible, .sl-chips button:focus-visible, .sl-kebab:focus-visible, .sl-stat:focus-visible, .sl-card-add:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.sl-btn:disabled { opacity: .55; cursor: not-allowed; }
.sl-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.sl-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.sl-btn-primary:active:not(:disabled) { transform: scale(.98); }
.sl-add { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; }
.sl-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.sl-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.sl-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.sl-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.sl-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.sl-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.sl-sm { height: 36px; padding: 0 14px; font-size: 13px; border-radius: 10px; }
.sl-grow { flex: 1; }
.sl-square { width: 46px; padding: 0; flex-shrink: 0; }
.sl-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.sl-link:hover { text-decoration: underline; }
.sl-muted { color: var(--ink-3); font-style: italic; }
/* Stats (compact, clickable filters) */
.sl-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.sl-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; min-width: 0; -webkit-tap-highlight-color: transparent; transition: border-color .2s, box-shadow .2s, background .2s; }
.sl-stat:hover { border-color: var(--ink-3); }
.sl-stat.on { border-color: var(--brand); background: var(--brand-tint); box-shadow: none; }
.sl-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.sl-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sl-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sl-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.sl-stat.tone-neutral { --c: var(--ink-2); } .sl-stat.tone-green { --c: #16A34A; } .sl-stat.tone-amber { --c: #D97706; } .sl-stat.tone-red { --c: #DC2626; } .sl-stat.tone-sky { --c: #0284C7; }
.sl-stat.is-zero .sl-stat-ic, .sl-stat.is-zero .sl-stat-val { color: var(--ink-3); }
/* Toolbar */
.sl-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.sl-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.sl-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.sl-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.sl-search svg { flex-shrink: 0; }
.sl-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.sl-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.sl-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.sl-clear:hover { background: var(--line); }
.sl-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; }
.sl-sort:hover, .sl-sort:focus-within { border-color: var(--ink-3); }
.sl-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; }
.sl-sort select option, .sl-select option { color: var(--ink); background: var(--card); }
.sl-sort > svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }
.sl-sort-ic { display: none; }
.sl-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.sl-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s, opacity .2s; }
.sl-chips button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.sl-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.sl-chips button:disabled { opacity: .45; cursor: default; }
.sl-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.sl-chips button.on .sl-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.sl-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.sl-count strong { color: var(--ink-2); }
/* Grid + cards */
.sl-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.sl-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s, background .2s; animation: slRise .45s cubic-bezier(.2,.7,.2,1) both; }
.sl-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.sl-card:has(.sl-menu) { z-index: 6; }
.sl-name { font-size: 17px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); line-height: 1.3; }
.sl-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.sl-status.st-on { color: #15803D; } .sl-status.st-off { color: #B45309; }
.sl-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.sl-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 999px; background: var(--chip); color: var(--ink-2); white-space: nowrap; }
.sl-pill.dp-violet { background: #EDE9FE; color: #6D28D9; } .sl-pill.dp-blue { background: #DBEAFE; color: #1D4ED8; } .sl-pill.dp-green { background: #D1FAE5; color: #047857; } .sl-pill.dp-amber { background: #FEF3C7; color: #B45309; } .sl-pill.dp-teal { background: #CCFBF1; color: #0F766E; }
.sl-meta { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.sl-meta-grid { display: flex; flex-wrap: wrap; gap: 8px 18px; }
.sl-meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 500; min-width: 0; }
.sl-meta-item svg { color: var(--ink-2); flex-shrink: 0; }
.sl-meta-item strong { color: var(--ink); font-weight: 700; }
.sl-meta-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sl-avatar { border-radius: 16px; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; color: var(--av); background: color-mix(in srgb, var(--av) 14%, var(--card)); box-shadow: 0 0 0 1px var(--line); }
/* "⋯" menu */
.sl-menu-wrap { position: relative; flex-shrink: 0; }
.sl-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; opacity: .75; -webkit-tap-highlight-color: transparent; transition: background .15s, color .15s, opacity .15s; }
.sl-card:hover .sl-kebab, .sl-kebab[aria-expanded="true"], .sl-kebab:focus-visible { opacity: 1; }
.sl-kebab:hover, .sl-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
@media (hover: none) { .sl-kebab { opacity: 1; } }
.sl-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: slFade .12s ease both; }
.sl-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 40px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.sl-menu button:hover { background: var(--soft); color: var(--ink); }
.sl-menu button.danger { color: #EF4444; }
.sl-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.sl-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }
/* "+ Add" placeholder */
.sl-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 220px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: slRise .45s cubic-bezier(.2,.7,.2,1) both; }
.sl-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.sl-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.sl-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.sl-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }
/* States */
.sl-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.sl-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: slShimmer 1.4s infinite; border-radius: 10px; }
.sl-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.sl-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.sl-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.sl-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.sl-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: slToast .35s cubic-bezier(.2,.7,.2,1) both; }
.sl-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.sl-toast.error .sl-toast-dot { background: #F87171; }
/* Forms */
.sl-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.sl-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.sl-req { color: #EF4444; }
.sl-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.sl-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.sl-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.sl-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.sl-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.sl-input.has-error { border-color: #EF4444; }
.sl-input::placeholder { color: var(--ink-3); }
.sl-textarea { height: auto; min-height: 96px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.sl-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.sl-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.sl-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.sl-pills button.on { border-color: currentColor; }
.sl-pills button.on.p-on { background: #DCFCE7; color: #15803D; }
.sl-pills button.on.p-off { background: var(--chip); color: var(--ink-2); }
/* Modal */
.sl-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: slFade .2s ease both; }
.sl-modal { background: var(--card); width: 100%; max-width: 560px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: slPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.sl-modal-sm { max-width: 420px; }
.sl-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.sl-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.sl-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.sl-danger-text { color: #EF4444; }
.sl-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; }
.sl-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.sl-confirm strong { color: var(--ink); }
.sl-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.sl-modal-foot .sl-btn { height: 44px; padding: 0 22px; }
.sl-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.sl-close:hover { background: var(--line); }
/* Drawer */
.sl-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.sl-scrim.open { opacity: 1; pointer-events: auto; }
.sl-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.sl-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.sl-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.sl-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.sl-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.sl-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; }
.sl-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.sl-drawer-foot .sl-btn { height: 46px; flex: 1; }
.sl-drawer-foot .sl-square { flex: none; }
/* Dark mode */
:root[data-theme="dark"] .sl-page, :root[data-theme="dark"] .sl-overlay, :root[data-theme="dark"] .sl-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .sl-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .sl-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .sl-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .sl-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .sl-toast { background: #262626; }
:root[data-theme="dark"] .sl-overlay, :root[data-theme="dark"] .sl-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .sl-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .sl-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .sl-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .sl-stat.tone-amber { --c: #FBBF24; } :root[data-theme="dark"] .sl-stat.tone-red { --c: #F87171; } :root[data-theme="dark"] .sl-stat.tone-sky { --c: #7DD3FC; }
:root[data-theme="dark"] .sl-status.st-on { color: #4ADE80; } :root[data-theme="dark"] .sl-status.st-off { color: #FBBF24; }
:root[data-theme="dark"] .sl-pill.dp-violet { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .sl-pill.dp-blue { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .sl-pill.dp-green { background: rgba(16,185,129,.16); color: #6EE7B7; }
:root[data-theme="dark"] .sl-pill.dp-amber { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .sl-pill.dp-teal { background: rgba(20,184,166,.16); color: #5EEAD4; }
:root[data-theme="dark"] .sl-pills button.on.p-on { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .sl-sort select option, :root[data-theme="dark"] .sl-select option { background: #151515; color: #F2F2F2; }
/* Animations */
@keyframes slRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes slFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes slPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes slSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes slToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes slShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes slSpin { to { transform: rotate(360deg); } }
/* Responsive */
@media (max-width: 1024px) {
  .sl-page { --pad-x: 24px; --pad-t: 28px; }
  .sl-grid { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
}
@media (max-width: 640px) {
  .sl-page { --pad-x: 14px; --pad-t: 16px; }
  .sl-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .sl-title { font-size: 19px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sl-subtitle { display: none; }
  .sl-add { height: 40px; padding: 0 14px; font-size: 13px; border-radius: 12px; box-shadow: none; }
  .sl-add .lbl-full, .sl-stat .lbl-full { display: none; }
  .sl-add .lbl-short, .sl-stat .lbl-short { display: inline; }
  .sl-stats { grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; }
  .sl-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; } .sl-stat-ic { display: none; } .sl-stat-label { font-size: 11.5px; } .sl-stat-val { font-size: 20px; }
  .sl-toolbar { margin-bottom: 12px; }
  .sl-toolbar-row { flex-wrap: nowrap; gap: 8px; }
  .sl-search { height: 48px; border-radius: 14px; flex: 1 1 0; padding: 0 14px; gap: 10px; }
  .sl-sort { width: 48px; height: 48px; padding: 0; border-radius: 14px; justify-content: center; color: var(--ink-2); }
  .sl-sort > span:first-child { display: none; }
  .sl-sort > svg { display: none; }
  .sl-sort select { position: absolute; inset: 0; width: 100%; opacity: 0; font-size: 16px; }
  .sl-sort-ic { display: flex; pointer-events: none; }
  .sl-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .sl-chips::-webkit-scrollbar { display: none; }
  .sl-grid { grid-template-columns: 1fr; gap: 14px; }
  .sl-overlay { align-items: flex-end; padding: 0; }
  .sl-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: slSheet; }
  .sl-two { grid-template-columns: 1fr; }
  .sl-modal-head, .sl-modal-body, .sl-modal-foot { padding-left: 20px; padding-right: 20px; }
  .sl-modal-foot .sl-btn { flex: 1; }
  .sl-drawer { width: 100vw; }
  .sl-drawer-head, .sl-drawer-body, .sl-drawer-foot { padding-left: 18px; padding-right: 18px; }
}
@media (prefers-reduced-motion: reduce) { .sl-page *, .sl-overlay *, .sl-drawer *, .sl-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }


/* Solutions-specific */
.sl-emoji { font-family: 'Plus Jakarta Sans', 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif !important; }
.sl-card { padding: 10px; gap: 14px; }
.sl-card.is-off .sl-body { opacity: .65; }
.sl-card.is-off .sl-media img { filter: grayscale(.6); opacity: .85; }
.sl-media { position: relative; height: 160px; border-radius: 14px; overflow: hidden; background: var(--soft); display: grid; place-items: center; }
.sl-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .45s ease, filter .3s, opacity .3s; }
.sl-card:hover .sl-media img { transform: scale(1.05); }
.sl-media.has-img::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,.3), transparent 50%); pointer-events: none; }
.sl-art, .sl-icon-tile { font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif !important; }
.sl-art { font-size: 54px; line-height: 1; }
.sl-badges { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; align-items: center; justify-content: space-between; z-index: 1; pointer-events: none; }
.sl-icon-tile { width: 38px; height: 38px; border-radius: 12px; background: color-mix(in srgb, var(--card) 88%, transparent); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); display: grid; place-items: center; font-size: 20px; box-shadow: 0 2px 8px -2px rgba(0,0,0,.25); }
.sl-badges .sl-status { padding: 5px 11px; border-radius: 999px; background: color-mix(in srgb, var(--card) 88%, transparent); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); box-shadow: 0 2px 8px -2px rgba(0,0,0,.2); }
.sl-body { flex: 1; padding: 0 10px; display: flex; flex-direction: column; gap: 6px; transition: opacity .2s; }
.sl-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.sl-title-row .sl-menu-wrap { margin: -4px -6px 0 0; }
.sl-desc { font-size: 14px; line-height: 1.6; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.sl-card .sl-meta { margin: 0 10px 4px; }

/* Image upload */
.sl-drop { width: 100%; border: 1.5px dashed var(--line); background: var(--hover); border-radius: 16px; padding: 22px 12px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; color: var(--ink-2); transition: border-color .2s; }
.sl-drop:hover { border-color: var(--ink-3); }
.sl-drop-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 6px; }
.sl-drop strong { font-size: 14px; color: var(--ink); font-weight: 700; }
.sl-drop small { font-size: 12.5px; font-weight: 500; }
.sl-photo { position: relative; height: 170px; border-radius: 16px; overflow: hidden; }
.sl-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sl-photo-actions { position: absolute; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; gap: 10px; opacity: 0; transition: opacity .2s; }
.sl-photo:hover .sl-photo-actions, .sl-photo:focus-within .sl-photo-actions { opacity: 1; }
@media (hover: none) { .sl-photo-actions { opacity: 1; background: rgba(0,0,0,.35); } }
.sl-chip { display: inline-flex; align-items: center; gap: 6px; border: 0; height: 36px; padding: 0 14px; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
.sl-chip-main { background: #6366F1; } .sl-chip-red { background: #EF4444; }
.sl-picks { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.sl-picks span { font-size: 12.5px; color: var(--ink-3); font-weight: 500; margin-right: 4px; }
.sl-picks button { width: 52px; height: 38px; padding: 0; border-radius: 10px; overflow: hidden; border: 2px solid transparent; background: none; cursor: pointer; transition: border-color .15s, transform .15s; }
.sl-picks button:hover { transform: translateY(-1px); }
.sl-picks button.on { border-color: var(--ink); }
.sl-picks img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sl-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 16px 18px; border-radius: 16px; background: var(--hover); border: 1px solid var(--line-2); }
.sl-switch-row strong { display: block; font-size: 14px; font-weight: 700; }
.sl-switch-row small { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.sl-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; border: 0; background: #CBD5E1; cursor: pointer; flex-shrink: 0; transition: background .25s; }
.sl-switch.on { background: #16A34A; }
.sl-switch span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.25); transition: transform .25s cubic-bezier(.34,1.56,.64,1); }
.sl-switch.on span { transform: translateX(20px); }
.sl-switch:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
:root[data-theme="dark"] .sl-switch { background: #3A3A3A; }
:root[data-theme="dark"] .sl-switch.on { background: #22C55E; }

/* ── Mobile polish (placed last so it wins over the card rules above) ── */
@media (max-width: 640px) {
  .sl-card { padding: 8px; gap: 12px; border-radius: 18px; }
  .sl-media { height: 124px; border-radius: 12px; }
  .sl-body { padding: 0 8px; gap: 4px; }
  .sl-name { font-size: 16px; }
  .sl-desc { font-size: 13.5px; -webkit-line-clamp: 2; }
  .sl-card .sl-meta { margin: 0 8px 2px; padding-top: 10px; }
  .sl-kebab { width: 40px; height: 40px; opacity: 1; color: var(--ink-2); }
  .sl-title-row .sl-menu-wrap { margin: -8px -10px 0 0; }
  .sl-card-add { min-height: 120px; padding: 18px; }
  .sl-card:hover { transform: none; }
  /* 16px stops iOS Safari zooming into focused fields */
  .sl-input, .sl-search input, .sl-textarea { font-size: 16px; }
  .sl-modal { max-height: 92vh; max-height: 92dvh; }
  .sl-modal-foot { padding-bottom: max(18px, env(safe-area-inset-bottom)); }
}
/* ── Add / Edit modal polish ── */
.sl-modal-body { scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
/* children of the scrolling flex column must never shrink (this clipped the emoji row) */
.sl-modal-body > * { flex-shrink: 0; }
.sl-modal-body::-webkit-scrollbar { width: 6px; }
.sl-modal-body::-webkit-scrollbar-track { background: transparent; }
.sl-modal-body::-webkit-scrollbar-thumb { background: var(--line); border-radius: 999px; }
/* soft brand focus ring instead of a heavy white one */
.sl-input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 22%, transparent); }
/* compact upload row */
.sl-drop { flex-direction: row; text-align: left; gap: 14px; padding: 12px 14px; min-height: 72px; }
.sl-drop-icon { margin: 0; width: 44px; height: 44px; flex-shrink: 0; }
.sl-drop-text { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.sl-drop-cta { flex-shrink: 0; font-size: 13px; font-weight: 700; color: var(--brand); background: var(--brand-tint); padding: 9px 14px; border-radius: 10px; }
/* quick picks: one scrollable row, 44px touch targets */
.sl-picks { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding: 2px 0; }
.sl-picks::-webkit-scrollbar { display: none; }
.sl-picks span { white-space: nowrap; flex-shrink: 0; }
.sl-picks button { flex-shrink: 0; width: 60px; height: 44px; }
/* emoji picker */
.sl-emoji-input { text-align: center; font-size: 22px; padding: 0 8px; }
.sl-emoji-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: -4px; }
.sl-emoji-row button { width: 40px; height: 40px; flex-shrink: 0; display: grid; place-items: center; border-radius: 10px; border: 1.5px solid var(--line); background: var(--hover); font-size: 20px; line-height: 1; cursor: pointer; font-family: 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif !important; transition: border-color .15s, background .15s, transform .15s; -webkit-tap-highlight-color: transparent; }
.sl-emoji-row button:hover { border-color: var(--ink-3); }
.sl-emoji-row button:active { transform: scale(.94); }
.sl-emoji-row button.on { border-color: var(--brand); background: var(--brand-tint); }
@media (max-width: 640px) {
  .sl-two { grid-template-columns: 1fr 1fr; gap: 10px; }
  .sl-modal-head { padding-top: 18px; padding-bottom: 10px; }
  .sl-modal-head p { display: none; }
  .sl-modal-body { gap: 14px; padding-bottom: 16px; }
  .sl-photo { height: 132px; }
  .sl-textarea { min-height: 84px; }
  .sl-emoji-row { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; margin-left: -20px; margin-right: -20px; padding: 2px 20px; }
  .sl-emoji-row::-webkit-scrollbar { display: none; }
  .sl-modal-foot .sl-btn-primary { box-shadow: none; }
}
/* Hide the page-level scrollbar on touch-width screens */
@media (max-width: 767px) {
  html:has(.sl-page), body:has(.sl-page), :has(> .sl-page) { scrollbar-width: none; -ms-overflow-style: none; }
  html:has(.sl-page)::-webkit-scrollbar, body:has(.sl-page)::-webkit-scrollbar, :has(> .sl-page)::-webkit-scrollbar { display: none; width: 0; }
}
`;
