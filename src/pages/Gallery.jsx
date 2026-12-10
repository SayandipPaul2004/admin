// src/admin/Gallery.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as Team.jsx
import { useState, useEffect, useMemo, useRef, useCallback } from "react";

/* ───────────── Config ───────────── */
const CATEGORIES = ["Events", "Team", "Office", "Achievements"];
const CAT_CLASS = {
  Events: "dp-blue",
  Team: "dp-violet",
  Office: "dp-teal",
  Achievements: "dp-amber",
};
const FILTERS = ["All", ...CATEGORIES];
const MAX_MB = 5;
const SORTS = [
  { id: "default", label: "Default order" },
  { id: "newest", label: "Newest first" },
  { id: "title", label: "Title (A–Z)" },
];

const today = () => new Date().toISOString().split("T")[0];
const EMPTY_FORM = {
  title: "",
  category: "Events",
  caption: "",
  date: today(),
  status: "Published",
};

/* ───────────── Helpers ───────────── */
function str(val) {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object") return val.name || val.title || val.label || "";
  return String(val);
}
const getAPI = (path) => {
  try {
    return `${import.meta.env.VITE_API_URL || ""}${path}`;
  } catch {
    return path;
  }
};
const imgSrc = (url) => {
  const u = str(url);
  if (!u) return "";
  if (/^(https?:|data:|blob:)/.test(u)) return u;
  return getAPI(u.startsWith("/") ? u : `/${u}`);
};
const fmtDate = (d) => {
  if (!d) return "";
  const x = new Date(d);
  return isNaN(x)
    ? ""
    : x.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
const toInputDate = (d) => {
  const x = d ? new Date(d) : null;
  return x && !isNaN(x) ? x.toISOString().split("T")[0] : today();
};
const stripExt = (name = "") =>
  name
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
const extractArray = (d) => {
  if (Array.isArray(d)) return d;
  for (const k of ["data", "gallery", "images", "items", "results"])
    if (Array.isArray(d?.[k])) return d[k];
  return [];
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
const ImageIcon = ({ size = 22 }) => (
  <Icon size={size} stroke={1.6}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5-8 8" />
  </Icon>
);
const CalendarIcon = () => (
  <Icon size={15}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);
const EyeOffIcon = ({ size = 13 }) => (
  <Icon size={size}>
    <path d="M17.9 17.9A10 10 0 0112 20C5 20 1 12 1 12a18 18 0 015-5.9M9.9 4.2A9 9 0 0112 4c7 0 11 8 11 8a18 18 0 01-2.2 3.2M1 1l22 22" />
  </Icon>
);
const CheckCircleIcon = () => (
  <Icon size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const ChevronIcon = () => (
  <Icon size={13} stroke={2.2}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);
const MoreIcon = () => (
  <Icon size={18}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </Icon>
);
const ChevL = () => (
  <Icon size={22} stroke={2}>
    <path d="M15 6l-6 6 6 6" />
  </Icon>
);
const ChevR = () => (
  <Icon size={22} stroke={2}>
    <path d="M9 6l6 6-6 6" />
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
    <div className="gl-menu-wrap" ref={ref}>
      <button
        type="button"
        className="gl-kebab"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="gl-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <EditIcon /> Edit photo
          </button>
          <div className="gl-menu-sep" />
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
function GalleryCard({ item, index, onOpen, onEdit, onDelete }) {
  const cat = str(item.category) || "Events";
  const src = imgSrc(item.imageUrl);
  const [broken, setBroken] = useState(false);
  const title = str(item.title) || "Untitled";

  return (
    <article
      className={`gl-card ${item.isActive ? "" : "is-off"}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <button
        type="button"
        className="gl-media"
        onClick={() => onOpen(item)}
        aria-label={`View ${title}`}
      >
        {src && !broken ? (
          <img
            src={src}
            alt={str(item.title)}
            loading="lazy"
            onError={() => setBroken(true)}
          />
        ) : (
          <span className="gl-media-art">
            <ImageIcon size={32} />
          </span>
        )}
        <span className="gl-badges">
          <span className={`gl-pill ${CAT_CLASS[cat] || ""}`}>{cat}</span>
          {!item.isActive && (
            <span className="gl-hidden-chip">
              <EyeOffIcon /> Hidden
            </span>
          )}
        </span>
      </button>

      <div className="gl-body">
        <div className="gl-title-row">
          <h3 className="gl-name">{title}</h3>
          <RowMenu
            label={title}
            onEdit={() => onEdit(item)}
            onDelete={() => onDelete(item)}
          />
        </div>
        {item.caption && <p className="gl-caption">{str(item.caption)}</p>}
        {item.date && (
          <div className="gl-meta-item">
            <CalendarIcon />
            <span>{fmtDate(item.date)}</span>
          </div>
        )}
      </div>
    </article>
  );
}

function Lightbox({ items, index, onClose, onNav }) {
  const item = items[index];
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") onNav(-1);
      if (e.key === "ArrowRight") onNav(1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onNav]);
  if (!item) return null;
  const cat = str(item.category) || "Events";
  return (
    <div
      className="gl-lightbox"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <button
        className="gl-lb-close"
        onClick={onClose}
        aria-label="Close preview"
      >
        <CloseIcon />
      </button>
      {items.length > 1 && (
        <>
          <button
            className="gl-lb-nav prev"
            onClick={() => onNav(-1)}
            aria-label="Previous photo"
          >
            <ChevL />
          </button>
          <button
            className="gl-lb-nav next"
            onClick={() => onNav(1)}
            aria-label="Next photo"
          >
            <ChevR />
          </button>
        </>
      )}
      <figure className="gl-lb-fig">
        <img src={imgSrc(item.imageUrl)} alt={str(item.title)} />
        <figcaption>
          <div className="gl-lb-top">
            <strong>{str(item.title) || "Untitled"}</strong>
            <span>
              {index + 1} / {items.length}
            </span>
          </div>
          <p>
            {cat}
            {item.date ? ` · ${fmtDate(item.date)}` : ""}
            {item.caption ? ` · ${str(item.caption)}` : ""}
          </p>
        </figcaption>
      </figure>
    </div>
  );
}

function ConfirmModal({ item, loading, onConfirm, onCancel }) {
  if (!item) return null;
  return (
    <div
      className="gl-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="gl-modal gl-modal-sm" role="dialog" aria-modal="true">
        <div className="gl-modal-head">
          <div>
            <h2 className="gl-danger-text">Delete photo</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="gl-close" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="gl-modal-body">
          <p className="gl-confirm">
            Are you sure you want to delete{" "}
            <strong>“{str(item.title) || "this photo"}”</strong>? It will be
            removed from the website immediately.
          </p>
        </div>
        <div className="gl-modal-foot">
          <button
            className="gl-btn gl-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="gl-btn gl-btn-delete"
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

/* ───────────── Upload zone ───────────── */
function UploadZone({ multiple, files, existing, onAdd, onRemove, error }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);

  const handle = (list) => onAdd(Array.from(list || []));

  const showDrop = multiple || (!existing && files.length === 0);
  return (
    <div className="gl-field">
      <label>
        {multiple ? "Photos" : "Photo"} <span className="gl-req">*</span>
      </label>

      {!multiple && (existing || files[0]) && (
        <div className="gl-photo">
          <img src={files[0]?.preview || existing} alt="Selected" />
          <div className="gl-photo-actions">
            <button
              type="button"
              className="gl-chip"
              onClick={() => ref.current?.click()}
            >
              <EditIcon /> Change
            </button>
          </div>
        </div>
      )}

      {showDrop && (
        <button
          type="button"
          className={`gl-drop ${drag ? "drag" : ""} ${error ? "has-error" : ""}`}
          onClick={() => ref.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            handle(e.dataTransfer.files);
          }}
        >
          <span className="gl-drop-icon">
            <ImageIcon />
          </span>
          <strong>
            {multiple ? "Drop photos or browse" : "Drop a photo or browse"}
          </strong>
          <small>PNG, JPG or WebP · up to {MAX_MB} MB each</small>
        </button>
      )}

      {multiple && files.length > 0 && (
        <div className="gl-thumbs">
          {files.map((f) => (
            <div key={f.id} className="gl-thumb">
              <img src={f.preview} alt="" />
              <button
                type="button"
                onClick={() => onRemove(f.id)}
                aria-label="Remove photo"
              >
                <CloseIcon size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
      {multiple && files.length > 0 && (
        <span className="gl-ok">
          {files.length} photo{files.length > 1 ? "s" : ""} ready to upload.
        </span>
      )}
      {error && <span className="gl-error">{error}</span>}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ───────────── Drawer ───────────── */
function GalleryDrawer({
  open,
  editId,
  form,
  setForm,
  files,
  existing,
  onAddFiles,
  onRemoveFile,
  errors,
  saving,
  progress,
  onSave,
  onClose,
}) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const isEdit = !!editId;
  return (
    <>
      <div
        className={`gl-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`gl-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="gl-drawer-head">
          <div>
            <h2>{isEdit ? "Edit photo" : "Add photos"}</h2>
            <p>
              {isEdit
                ? "Update the photo details."
                : "Upload one or many photos at once."}
            </p>
          </div>
          <button className="gl-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="gl-drawer-body">
          <UploadZone
            multiple={!isEdit}
            files={files}
            existing={existing}
            onAdd={onAddFiles}
            onRemove={onRemoveFile}
            error={errors.image}
          />

          <div className="gl-field">
            <label>Category</label>
            <div className="gl-cats">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`${form.category === c ? "on" : ""} ${CAT_CLASS[c]}`}
                  onClick={() => setForm((f) => ({ ...f, category: c }))}
                >
                  <span className="gl-dot" />
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="gl-field">
            <label>Title</label>
            <input
              className="gl-input"
              placeholder={
                isEdit ? "Photo title" : "Optional. Defaults to the file name."
              }
              value={form.title}
              onChange={set("title")}
            />
            {!isEdit && files.length > 1 && (
              <span className="gl-hint">
                This title is used for every photo in this upload.
              </span>
            )}
          </div>

          <div className="gl-field">
            <label>Caption</label>
            <textarea
              className="gl-input gl-textarea"
              placeholder="Short description shown under the photo…"
              value={form.caption}
              onChange={set("caption")}
            />
          </div>

          <div className="gl-field">
            <label>Date</label>
            <input
              className="gl-input"
              type="date"
              value={form.date}
              onChange={set("date")}
            />
          </div>

          <div className="gl-field">
            <label>Status</label>
            <div className="gl-pills">
              {["Published", "Hidden"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${s === "Published" ? "p-on" : "p-off"}`}
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                >
                  <span className="gl-dot" />
                  {s}
                </button>
              ))}
            </div>
            <span className="gl-hint">
              Hidden photos stay in the admin but are not shown on the website.
            </span>
          </div>
        </div>

        <div className="gl-drawer-foot">
          <button
            className="gl-btn gl-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="gl-btn gl-btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving
              ? progress.total > 1
                ? `Uploading ${progress.done + 1} of ${progress.total}…`
                : "Saving…"
              : isEdit
                ? "Save changes"
                : files.length > 1
                  ? `Upload ${files.length} photos`
                  : "Upload photo"}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function Gallery() {
  const token = localStorage.getItem("token") || "";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState(false);
  const [editId, setEditId] = useState(null);
  const [existing, setExisting] = useState("");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");
  const [lightbox, setLightbox] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();
  const filesRef = useRef([]);
  filesRef.current = files;

  const showToast = useCallback((msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg: str(msg), type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /* fetch */
  const fetchGallery = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(getAPI("/api/gallery?admin=true"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      const raw = extractArray(await r.json());
      setItems(
        raw.map((p) => ({
          ...p,
          isActive: p.isActive !== false && p.published !== false,
        })),
      );
    } catch {
      setItems([]);
      showToast("Failed to load gallery", "error");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  /* free preview URLs on unmount */
  useEffect(
    () => () => filesRef.current.forEach((f) => URL.revokeObjectURL(f.preview)),
    [],
  );

  /* panel helpers */
  const clearFiles = () => {
    filesRef.current.forEach((f) => URL.revokeObjectURL(f.preview));
    setFiles([]);
  };
  const openNew = () => {
    clearFiles();
    setEditId(null);
    setExisting("");
    setForm({
      ...EMPTY_FORM,
      category:
        FILTERS.includes(filter) && filter !== "All" ? filter : "Events",
    });
    setErrors({});
    setPanel(true);
  };
  const openEdit = (it) => {
    clearFiles();
    setEditId(it._id);
    setExisting(imgSrc(it.imageUrl));
    setForm({
      title: str(it.title),
      category: str(it.category) || "Events",
      caption: str(it.caption),
      date: toInputDate(it.date),
      status: it.isActive ? "Published" : "Hidden",
    });
    setErrors({});
    setPanel(true);
  };
  const closePanel = () => {
    if (saving) return;
    setPanel(false);
    setEditId(null);
    clearFiles();
  };

  const addFiles = (list) => {
    const valid = [];
    let skipped = 0;
    list.forEach((file) => {
      if (!file.type.startsWith("image/") || file.size > MAX_MB * 1024 * 1024)
        skipped++;
      else
        valid.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          preview: URL.createObjectURL(file),
        });
    });
    if (skipped)
      showToast(
        `${skipped} file${skipped > 1 ? "s" : ""} skipped (images up to ${MAX_MB} MB only).`,
        "error",
      );
    if (!valid.length) return;
    setErrors((e) => ({ ...e, image: "" }));
    if (editId) {
      filesRef.current.forEach((f) => URL.revokeObjectURL(f.preview));
      setFiles([valid[0]]);
      valid.slice(1).forEach((f) => URL.revokeObjectURL(f.preview));
    } else {
      setFiles((fs) => [...fs, ...valid]);
    }
  };
  const removeFile = (id) =>
    setFiles((fs) => {
      const gone = fs.find((f) => f.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return fs.filter((f) => f.id !== id);
    });

  /* save */
  async function send(url, method, fd) {
    const r = await fetch(getAPI(url), {
      method,
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.message || d.error || "Save failed");
    return d;
  }
  const buildFD = (file, title) => {
    const fd = new FormData();
    fd.append("title", title);
    fd.append("category", form.category);
    fd.append("caption", form.caption.trim());
    fd.append("date", form.date);
    fd.append("isActive", String(form.status === "Published"));
    if (file) fd.append("image", file);
    return fd;
  };

  async function save() {
    const e = {};
    if (editId ? !existing && !files.length : !files.length)
      e.image = editId ? "Please add a photo." : "Add at least one photo.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      if (editId) {
        await send(
          `/api/gallery/${editId}`,
          "PUT",
          buildFD(files[0]?.file, form.title.trim()),
        );
        showToast("Photo updated.");
      } else {
        setProgress({ done: 0, total: files.length });
        let ok = 0;
        let lastErr = "";
        for (let i = 0; i < files.length; i++) {
          try {
            await send(
              "/api/gallery",
              "POST",
              buildFD(
                files[i].file,
                form.title.trim() || stripExt(files[i].file.name),
              ),
            );
            ok++;
          } catch (err) {
            lastErr = err.message;
          }
          setProgress({ done: i + 1, total: files.length });
        }
        if (ok === 0) throw new Error(lastErr || "Upload failed");
        showToast(
          ok === files.length
            ? `${ok} photo${ok > 1 ? "s" : ""} uploaded.`
            : `${ok} of ${files.length} uploaded. ${files.length - ok} failed.`,
          ok === files.length ? "success" : "error",
        );
      }
      setSaving(false);
      setPanel(false);
      setEditId(null);
      clearFiles();
      fetchGallery();
    } catch (err) {
      showToast(err.message || "Network error", "error");
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteItem) return;
    setDeleting(true);
    try {
      const r = await fetch(getAPI(`/api/gallery/${deleteItem._id}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      showToast("Photo deleted.");
      setDeleteItem(null);
      fetchGallery();
    } catch {
      showToast("Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  /* derived */
  const counts = useMemo(() => {
    const c = { All: items.length };
    CATEGORIES.forEach(
      (k) => (c[k] = items.filter((i) => str(i.category) === k).length),
    );
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const ts = (i) => Date.parse(i.date || i.createdAt || "") || 0;
    const list = items.filter((i) => {
      const matchQ =
        !q ||
        str(i.title).toLowerCase().includes(q) ||
        str(i.caption).toLowerCase().includes(q);
      const matchF = filter === "All" || str(i.category) === filter;
      const matchS =
        statusFilter === "All" ||
        (statusFilter === "Published" ? i.isActive : !i.isActive);
      return matchQ && matchF && matchS;
    });
    if (sort === "newest") list.sort((a, b) => ts(b) - ts(a));
    else if (sort === "title")
      list.sort((a, b) => str(a.title).localeCompare(str(b.title)));
    return list;
  }, [items, search, filter, statusFilter, sort]);

  const published = items.filter((i) => i.isActive).length;
  const hiddenCount = items.length - published;
  const hasFilters =
    filter !== "All" || statusFilter !== "All" || !!search.trim();
  const clearFilters = () => {
    setSearch("");
    setFilter("All");
    setStatusFilter("All");
  };

  const stats = [
    {
      key: "All",
      label: "Total photos",
      val: items.length,
      tone: "neutral",
      Ic: ImageIcon,
    },
    {
      key: "Published",
      label: "Published",
      val: published,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Hidden",
      label: "Hidden",
      val: hiddenCount,
      tone: "amber",
      Ic: EyeOffIcon,
    },
  ];

  /* lightbox */
  const openLightbox = (it) => {
    const idx = visible.findIndex((v) => v._id === it._id);
    if (idx >= 0) setLightbox(idx);
  };
  const navLightbox = useCallback(
    (d) =>
      setLightbox((i) =>
        i == null ? i : (i + d + visible.length) % visible.length,
      ),
    [visible.length],
  );

  /* Escape closes the top-most layer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (lightbox != null) setLightbox(null);
      else if (deleteItem) setDeleteItem(null);
      else if (panel) closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, deleteItem, panel, saving]);

  return (
    <div className="gl-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`gl-toast ${toast.type}`} role="status">
          <span className="gl-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="gl-header">
        <div>
          <h1 className="gl-title">Gallery</h1>
          <p className="gl-subtitle">
            Photos of your events, team, office and achievements.
          </p>
        </div>
        <div className="gl-header-right">
          <button className="gl-btn gl-btn-primary gl-add" onClick={openNew}>
            <PlusIcon /> Add photos
          </button>
        </div>
      </header>

      {/* Stats (click to filter by status) */}
      <section className="gl-stats">
        {stats.map(({ key, label, val, tone, Ic }) => {
          const on = statusFilter === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`gl-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
              onClick={() => setStatusFilter(on || key === "All" ? "All" : key)}
            >
              <span className="gl-stat-ic">
                <Ic size={18} />
              </span>
              <span className="gl-stat-text">
                <span className="gl-stat-label">{label}</span>
                <span className="gl-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="gl-toolbar">
        <div className="gl-toolbar-row">
          <div className="gl-search">
            <SearchIcon />
            <input
              placeholder="Search by title or caption"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="gl-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
          <label className="gl-sort">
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
        <div className="gl-chips">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={filter === f ? "on" : ""}
              onClick={() => setFilter(f)}
            >
              {f === "All" ? "All albums" : f}
              <span className="gl-chip-n">{counts[f]}</span>
            </button>
          ))}
        </div>
      </section>

      {!loading && (
        <p className="gl-count">
          Showing <strong>{visible.length}</strong> of {items.length} photos
          {statusFilter !== "All" && <> · {statusFilter}</>}
          {search && (
            <>
              {" "}
              matching “<strong>{search}</strong>”
            </>
          )}
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="gl-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="gl-skel">
              <div
                className="gl-shimmer"
                style={{ aspectRatio: "4 / 3", borderRadius: 14 }}
              />
              <div
                className="gl-shimmer"
                style={{ height: 14, width: "70%" }}
              />
              <div
                className="gl-shimmer"
                style={{ height: 12, width: "40%" }}
              />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="gl-empty">
          <div className="gl-empty-icon">
            <ImageIcon size={26} />
          </div>
          <h3>{items.length === 0 ? "No photos yet" : "No photos found"}</h3>
          <p>
            {items.length === 0
              ? "Upload photos of your events, team, office or achievements."
              : "Try a different search, album or status."}
          </p>
          {items.length === 0 ? (
            <button className="gl-btn gl-btn-primary" onClick={openNew}>
              <PlusIcon /> Add photos
            </button>
          ) : (
            hasFilters && (
              <button className="gl-btn gl-btn-ghost" onClick={clearFilters}>
                Clear filters
              </button>
            )
          )}
        </div>
      ) : (
        <section className="gl-grid">
          {visible.map((it, i) => (
            <GalleryCard
              key={it._id}
              item={it}
              index={i}
              onOpen={openLightbox}
              onEdit={openEdit}
              onDelete={setDeleteItem}
            />
          ))}
          {!hasFilters && (
            <button type="button" className="gl-card-add" onClick={openNew}>
              <span className="gl-card-add-ic">
                <PlusIcon />
              </span>
              <strong>Add photos</strong>
              <span>Upload one or many at once</span>
            </button>
          )}
        </section>
      )}

      <GalleryDrawer
        open={panel}
        editId={editId}
        form={form}
        setForm={setForm}
        files={files}
        existing={existing}
        onAddFiles={addFiles}
        onRemoveFile={removeFile}
        errors={errors}
        saving={saving}
        progress={progress}
        onSave={save}
        onClose={closePanel}
      />
      <ConfirmModal
        item={deleteItem}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteItem(null)}
      />
      {lightbox != null && visible[lightbox] && (
        <Lightbox
          items={visible}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onNav={navLightbox}
        />
      )}
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.gl-page, .gl-page *, .gl-overlay, .gl-overlay *, .gl-drawer, .gl-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.gl-page, .gl-overlay, .gl-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.gl-page, .gl-overlay, .gl-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.gl-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
/* Header (sticky) */
.gl-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.gl-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.gl-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
.gl-header-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
/* Buttons */
.gl-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.gl-btn:focus-visible, .gl-close:focus-visible, .gl-chips button:focus-visible, .gl-kebab:focus-visible, .gl-stat:focus-visible, .gl-card-add:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.gl-btn:disabled { opacity: .55; cursor: not-allowed; }
.gl-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.gl-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.gl-btn-primary:active:not(:disabled) { transform: scale(.98); }
.gl-add { height: 46px; padding: 0 20px; font-size: 14px; border-radius: 14px; }
.gl-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.gl-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.gl-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.gl-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.gl-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.gl-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.gl-sm { height: 36px; padding: 0 14px; font-size: 13px; border-radius: 10px; }
.gl-grow { flex: 1; }
.gl-square { width: 46px; padding: 0; flex-shrink: 0; }
.gl-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.gl-link:hover { text-decoration: underline; }
.gl-muted { color: var(--ink-3); font-style: italic; }
/* Stats (compact, clickable filters) */
.gl-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.gl-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s; }
.gl-stat:hover { border-color: var(--ink-3); }
.gl-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.gl-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: var(--soft); color: var(--c); flex-shrink: 0; }
.gl-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.gl-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.gl-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.gl-stat.tone-neutral { --c: var(--ink-2); } .gl-stat.tone-green { --c: #16A34A; } .gl-stat.tone-amber { --c: #D97706; } .gl-stat.tone-red { --c: #DC2626; } .gl-stat.tone-sky { --c: #0284C7; }
.gl-stat.is-zero .gl-stat-ic, .gl-stat.is-zero .gl-stat-val { color: var(--ink-3); }
/* Toolbar */
.gl-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.gl-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.gl-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.gl-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.gl-search svg { flex-shrink: 0; }
.gl-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.gl-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.gl-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.gl-clear:hover { background: var(--line); }
.gl-sort { position: relative; display: flex; align-items: center; gap: 8px; flex-shrink: 0; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 38px 0 16px; height: 52px; color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: border-color .2s; }
.gl-sort:hover, .gl-sort:focus-within { border-color: var(--ink-3); }
.gl-sort select { appearance: none; -webkit-appearance: none; border: 0; outline: 0; background: transparent; color: var(--ink); font-size: 14px; font-weight: 600; height: 100%; cursor: pointer; padding-right: 4px; }
.gl-sort select option, .gl-select option { color: var(--ink); background: var(--card); }
.gl-sort svg { position: absolute; right: 16px; pointer-events: none; color: var(--ink-2); }
.gl-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.gl-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s, opacity .2s; }
.gl-chips button:hover:not(.on):not(:disabled) { border-color: var(--ink-3); color: var(--ink); }
.gl-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.gl-chips button:disabled { opacity: .45; cursor: default; }
.gl-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.gl-chips button.on .gl-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.gl-count { font-size: 13px; color: var(--ink-3); font-weight: 500; margin: 0 0 16px; }
.gl-count strong { color: var(--ink-2); }
/* Grid + cards */
.gl-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.gl-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 16px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease, opacity .2s, background .2s; animation: glRise .45s cubic-bezier(.2,.7,.2,1) both; }
.gl-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.gl-card:has(.gl-menu) { z-index: 6; }
.gl-name { font-size: 17px; font-weight: 700; letter-spacing: -0.005em; color: var(--ink); line-height: 1.3; }
.gl-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.gl-status.st-on { color: #15803D; } .gl-status.st-off { color: #B45309; }
.gl-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.gl-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; padding: 5px 12px; border-radius: 999px; background: var(--chip); color: var(--ink-2); white-space: nowrap; }
.gl-pill.dp-violet { background: #EDE9FE; color: #6D28D9; } .gl-pill.dp-blue { background: #DBEAFE; color: #1D4ED8; } .gl-pill.dp-green { background: #D1FAE5; color: #047857; } .gl-pill.dp-amber { background: #FEF3C7; color: #B45309; } .gl-pill.dp-teal { background: #CCFBF1; color: #0F766E; }
.gl-meta { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.gl-meta-grid { display: flex; flex-wrap: wrap; gap: 8px 18px; }
.gl-meta-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ink-2); font-weight: 500; min-width: 0; }
.gl-meta-item svg { color: var(--ink-3); flex-shrink: 0; }
.gl-meta-item strong { color: var(--ink); font-weight: 700; }
.gl-meta-item span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gl-avatar { border-radius: 16px; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; color: var(--av); background: color-mix(in srgb, var(--av) 14%, var(--card)); box-shadow: 0 0 0 1px var(--line); }
/* "⋯" menu */
.gl-menu-wrap { position: relative; flex-shrink: 0; }
.gl-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); display: grid; place-items: center; cursor: pointer; opacity: .75; transition: background .15s, color .15s, opacity .15s; }
.gl-card:hover .gl-kebab, .gl-kebab[aria-expanded="true"], .gl-kebab:focus-visible { opacity: 1; }
.gl-kebab:hover, .gl-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
.gl-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: glFade .12s ease both; }
.gl-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 38px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.gl-menu button:hover { background: var(--soft); color: var(--ink); }
.gl-menu button.danger { color: #EF4444; }
.gl-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.gl-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }
/* "+ Add" placeholder */
.gl-card-add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 220px; padding: 24px; background: transparent; border: 1.5px dashed var(--line); border-radius: 20px; color: var(--ink-2); cursor: pointer; text-align: center; transition: border-color .2s, background .2s, color .2s; animation: glRise .45s cubic-bezier(.2,.7,.2,1) both; }
.gl-card-add:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
.gl-card-add strong { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.gl-card-add > span:last-child { font-size: 12.5px; font-weight: 500; color: var(--ink-3); }
.gl-card-add-ic { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; margin-bottom: 6px; }
/* States */
.gl-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.gl-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: glShimmer 1.4s infinite; border-radius: 10px; }
.gl-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.gl-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.gl-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.gl-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 340px; line-height: 1.6; }
.gl-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: glToast .35s cubic-bezier(.2,.7,.2,1) both; }
.gl-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.gl-toast.error .gl-toast-dot { background: #F87171; }
/* Forms */
.gl-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.gl-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.gl-req { color: #EF4444; }
.gl-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.gl-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.gl-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.gl-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.gl-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.gl-input.has-error { border-color: #EF4444; }
.gl-input::placeholder { color: var(--ink-3); }
.gl-textarea { height: auto; min-height: 96px; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.gl-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.gl-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.gl-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.gl-pills button.on { border-color: currentColor; }
.gl-pills button.on.p-on { background: #DCFCE7; color: #15803D; }
.gl-pills button.on.p-off { background: var(--chip); color: var(--ink-2); }
/* Modal */
.gl-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: glFade .2s ease both; }
.gl-modal { background: var(--card); width: 100%; max-width: 560px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: glPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.gl-modal-sm { max-width: 420px; }
.gl-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.gl-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.gl-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.gl-danger-text { color: #EF4444; }
.gl-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.gl-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.gl-confirm strong { color: var(--ink); }
.gl-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.gl-modal-foot .gl-btn { height: 44px; padding: 0 22px; }
.gl-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.gl-close:hover { background: var(--line); }
/* Drawer */
.gl-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.gl-scrim.open { opacity: 1; pointer-events: auto; }
.gl-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.gl-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.gl-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.gl-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.gl-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.gl-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; }
.gl-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.gl-drawer-foot .gl-btn { height: 46px; flex: 1; }
.gl-drawer-foot .gl-square { flex: none; }
/* Dark mode */
:root[data-theme="dark"] .gl-page, :root[data-theme="dark"] .gl-overlay, :root[data-theme="dark"] .gl-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .gl-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .gl-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .gl-btn-danger { background: rgba(239,68,68,.12); }
:root[data-theme="dark"] .gl-btn-danger:hover:not(:disabled) { background: #EF4444; }
:root[data-theme="dark"] .gl-toast { background: #262626; }
:root[data-theme="dark"] .gl-overlay, :root[data-theme="dark"] .gl-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .gl-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .gl-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .gl-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .gl-stat.tone-amber { --c: #FBBF24; } :root[data-theme="dark"] .gl-stat.tone-red { --c: #F87171; } :root[data-theme="dark"] .gl-stat.tone-sky { --c: #7DD3FC; }
:root[data-theme="dark"] .gl-status.st-on { color: #4ADE80; } :root[data-theme="dark"] .gl-status.st-off { color: #FBBF24; }
:root[data-theme="dark"] .gl-pill.dp-violet { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .gl-pill.dp-blue { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .gl-pill.dp-green { background: rgba(16,185,129,.16); color: #6EE7B7; }
:root[data-theme="dark"] .gl-pill.dp-amber { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .gl-pill.dp-teal { background: rgba(20,184,166,.16); color: #5EEAD4; }
:root[data-theme="dark"] .gl-pills button.on.p-on { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .gl-sort select option, :root[data-theme="dark"] .gl-select option { background: #151515; color: #F2F2F2; }
/* Animations */
@keyframes glRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes glFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes glPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes glSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes glToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes glShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
@keyframes glSpin { to { transform: rotate(360deg); } }
/* Responsive */
@media (max-width: 1024px) { .gl-page { --pad-x: 24px; --pad-t: 28px; } }
@media (max-width: 640px) {
  .gl-page { --pad-x: 14px; --pad-t: 16px; }
  .gl-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; }
  .gl-title { font-size: 21px; } .gl-subtitle { display: none; }
  .gl-add { height: 42px; padding: 0 14px; font-size: 13px; border-radius: 12px; }
  .gl-stats { grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 16px; }
  .gl-stat { padding: 10px 12px; gap: 8px; border-radius: 14px; } .gl-stat-ic { display: none; } .gl-stat-label { font-size: 11.5px; } .gl-stat-val { font-size: 20px; }
  .gl-toolbar-row { flex-wrap: wrap; }
  .gl-search { height: 48px; border-radius: 14px; flex-basis: 100%; }
  .gl-sort { width: 100%; height: 46px; border-radius: 14px; } .gl-sort select { flex: 1; }
  .gl-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .gl-chips::-webkit-scrollbar { display: none; }
  .gl-grid { grid-template-columns: 1fr; gap: 14px; }
  .gl-card { padding: 18px; border-radius: 18px; }
  .gl-overlay { align-items: flex-end; padding: 0; }
  .gl-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: glSheet; }
  .gl-two { grid-template-columns: 1fr; }
  .gl-modal-head, .gl-modal-body, .gl-modal-foot { padding-left: 20px; padding-right: 20px; }
  .gl-modal-foot .gl-btn { flex: 1; }
  .gl-drawer { width: 100vw; }
  .gl-drawer-head, .gl-drawer-body, .gl-drawer-foot { padding-left: 18px; padding-right: 18px; }
}
@media (prefers-reduced-motion: reduce) { .gl-page *, .gl-overlay *, .gl-drawer *, .gl-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }


/* Gallery-specific */
.gl-grid { grid-template-columns: repeat(auto-fill, 300px); }
.gl-card { padding: 10px; gap: 14px; }
.gl-card.is-off .gl-media img { filter: grayscale(.5); opacity: .85; }
.gl-media { position: relative; display: grid; place-items: center; width: 100%; aspect-ratio: 4 / 3; border: 0; padding: 0; border-radius: 14px; overflow: hidden; cursor: zoom-in; background: var(--soft); }
.gl-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .45s ease, filter .3s, opacity .3s; }
.gl-card:hover .gl-media img { transform: scale(1.05); }
.gl-media:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.gl-media::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,.28), transparent 45%); pointer-events: none; }
.gl-media-art { color: var(--ink-3); }
.gl-badges { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; z-index: 1; pointer-events: none; }
.gl-badges .gl-pill { background-color: var(--card); box-shadow: 0 2px 8px -2px rgba(0,0,0,.25); }
.gl-hidden-chip { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; background: rgba(15,23,42,.78); color: #fff; border-radius: 999px; padding: 5px 10px; }
.gl-body { flex: 1; padding: 0 10px 6px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.gl-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; min-width: 0; }
.gl-title-row .gl-name { font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-top: 4px; }
.gl-title-row .gl-menu-wrap { margin: -2px -6px 0 0; }
.gl-caption { font-size: 13.5px; line-height: 1.6; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; }
.gl-card-add { min-height: 280px; }

/* Forms / upload */
.gl-ok { font-size: 12.5px; color: #15803D; font-weight: 600; }
.gl-cats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.gl-cats button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.gl-cats button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.gl-cats button.on { border-color: currentColor; }
.gl-cats button.on.dp-blue { background: #DBEAFE; color: #1D4ED8; } .gl-cats button.on.dp-violet { background: #EDE9FE; color: #6D28D9; } .gl-cats button.on.dp-teal { background: #CCFBF1; color: #0F766E; } .gl-cats button.on.dp-amber { background: #FEF3C7; color: #B45309; }
:root[data-theme="dark"] .gl-cats button.on.dp-blue { background: rgba(59,130,246,.18); color: #93C5FD; }
:root[data-theme="dark"] .gl-cats button.on.dp-violet { background: rgba(139,92,246,.18); color: #C4B5FD; }
:root[data-theme="dark"] .gl-cats button.on.dp-teal { background: rgba(20,184,166,.16); color: #5EEAD4; }
:root[data-theme="dark"] .gl-cats button.on.dp-amber { background: rgba(245,158,11,.14); color: #FBBF24; }
.gl-drop { width: 100%; border: 1.5px dashed var(--line); background: var(--hover); border-radius: 16px; padding: 30px 12px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; color: var(--ink-2); transition: border-color .2s, background .2s; }
.gl-drop:hover, .gl-drop.drag { border-color: var(--ink-3); background: var(--card); }
.gl-drop.has-error { border-color: #EF4444; }
.gl-drop-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 6px; }
.gl-drop strong { font-size: 14px; color: var(--ink); font-weight: 700; }
.gl-drop small { font-size: 12.5px; font-weight: 500; }
.gl-thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(86px, 1fr)); gap: 10px; }
.gl-thumb { position: relative; aspect-ratio: 1; border-radius: 12px; overflow: hidden; background: var(--soft); }
.gl-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.gl-thumb button { position: absolute; top: 5px; right: 5px; width: 24px; height: 24px; border: 0; border-radius: 50%; background: rgba(15,23,42,.72); color: #fff; display: grid; place-items: center; cursor: pointer; transition: background .15s; }
.gl-thumb button:hover { background: #EF4444; }
.gl-photo { position: relative; height: 200px; border-radius: 16px; overflow: hidden; }
.gl-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.gl-photo-actions { position: absolute; inset: 0; background: rgba(0,0,0,.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .2s; }
.gl-photo:hover .gl-photo-actions, .gl-photo:focus-within .gl-photo-actions { opacity: 1; }
@media (hover: none) { .gl-photo-actions { opacity: 1; background: rgba(0,0,0,.35); } }
.gl-chip { display: inline-flex; align-items: center; gap: 6px; border: 0; height: 36px; padding: 0 14px; border-radius: 10px; background: #6366F1; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }

/* Lightbox */
.gl-lightbox { position: fixed; inset: 0; z-index: 1200; background: rgba(8,12,28,.9); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 64px 72px 40px; animation: glFade .2s ease both; }
.gl-lb-fig { margin: 0; max-width: 100%; max-height: 100%; display: flex; flex-direction: column; align-items: center; gap: 16px; animation: glPop .3s cubic-bezier(.2,.7,.2,1) both; }
.gl-lb-fig img { max-width: 100%; max-height: calc(100vh - 200px); border-radius: 16px; object-fit: contain; box-shadow: 0 30px 80px -20px rgba(0,0,0,.6); }
.gl-lb-fig figcaption { color: #fff; text-align: center; max-width: 640px; }
.gl-lb-top { display: flex; align-items: baseline; justify-content: center; gap: 12px; }
.gl-lb-top strong { font-size: 17px; font-weight: 700; }
.gl-lb-top span { font-size: 12.5px; font-weight: 600; opacity: .6; }
.gl-lb-fig figcaption p { margin-top: 6px; font-size: 13.5px; opacity: .75; font-weight: 500; line-height: 1.6; }
.gl-lb-close, .gl-lb-nav { position: absolute; border: 0; border-radius: 50%; background: rgba(255,255,255,.12); color: #fff; display: grid; place-items: center; cursor: pointer; transition: background .2s, transform .2s; }
.gl-lb-close:hover, .gl-lb-nav:hover { background: rgba(255,255,255,.26); transform: scale(1.06); }
.gl-lb-close { top: 18px; right: 18px; width: 44px; height: 44px; }
.gl-lb-nav { top: 50%; width: 48px; height: 48px; margin-top: -24px; }
.gl-lb-nav.prev { left: 16px; } .gl-lb-nav.next { right: 16px; }

@media (max-width: 767px) { .gl-page { padding-bottom: 96px; } }
@media (max-width: 640px) {
  .gl-page { padding-bottom: 96px; }
  .gl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .gl-card { padding: 8px; border-radius: 18px; gap: 10px; }
  .gl-media { border-radius: 12px; }
  .gl-badges { top: 8px; left: 8px; right: 8px; }
  .gl-pill { font-size: 11px; padding: 4px 9px; }
  .gl-body { padding: 0 4px 4px; }
  .gl-title-row .gl-name { font-size: 14px; }
  .gl-caption { font-size: 12.5px; -webkit-line-clamp: 1; }
  .gl-card-add { min-height: 160px; }
  .gl-lightbox { padding: 64px 12px 24px; }
  .gl-lb-nav { top: auto; bottom: 14px; margin-top: 0; width: 44px; height: 44px; }
  .gl-lb-nav.prev { left: 14px; } .gl-lb-nav.next { right: 14px; }
  .gl-lb-fig img { max-height: calc(100vh - 220px); }
}
@media (max-width: 340px) { .gl-grid { grid-template-columns: 1fr; } }

:root[data-theme="dark"] .gl-badges .gl-pill { background-color: var(--card); }
`;
