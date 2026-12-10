// src/admin/News.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as Jobs.jsx
import { useState, useEffect, useRef, useMemo } from "react";

const NEWS_CATS = [
  "Research",
  "Company News",
  "Education",
  "Partnership",
  "Regulatory",
  "Clinical Trial",
];
const EVENT_TYPES = [
  "Conference",
  "Webinar",
  "Workshop",
  "Symposium",
  "Summit",
  "Training",
];

const today = () => new Date().toISOString().split("T")[0];

const EMPTY_NEWS = {
  title: "",
  category: "Research",
  status: "Draft",
  author: "",
  content: "",
  tag: "",
  body: "",
  date: today(),
};
const EMPTY_EVENT = {
  title: "",
  type: "Conference",
  location: "",
  date: today(),
  time: "",
  description: "",
  status: "Upcoming",
  imagePreview: null,
  imageFile: null,
};

/* ───────────── Helpers ───────────── */
function str(val) {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object")
    return val.name || val.title || val.label || val._id?.toString() || "";
  return String(val);
}
function getAPI(path) {
  try {
    return `${import.meta.env.VITE_API_URL || ""}${path}`;
  } catch {
    return path;
  }
}
function fmtDate(d) {
  if (!d) return "";
  const x = new Date(d);
  if (isNaN(x)) return "";
  return x.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
function fmtTime(t) {
  // "14:30" -> "2:30 pm"; leaves anything else untouched
  const m = /^(\d{1,2}):(\d{2})/.exec(t || "");
  if (!m) return str(t);
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "am" : "pm"}`;
}
function toInputDate(d) {
  const x = d ? new Date(d) : null;
  return x && !isNaN(x) ? x.toISOString().split("T")[0] : today();
}
function safeImageUrl(preview) {
  if (!preview) return "";
  if (typeof preview === "string" && preview.startsWith("data:")) return "";
  return preview;
}
const slug = (s) =>
  String(s || "general")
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
const PinIcon = () => (
  <Icon size={14}>
    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const CalendarIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);
const NewsIcon = ({ size = 17 }) => (
  <Icon size={size}>
    <path d="M5 4h11a2 2 0 012 2v14H7a2 2 0 01-2-2V4z" />
    <path d="M18 9h2v9a2 2 0 01-2 2M9 8h5M9 12h5M9 16h3" />
  </Icon>
);
const ImageIcon = () => (
  <Icon size={22} stroke={1.6}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5-8 8" />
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
// "⋯" menu: Edit / Delete
function RowMenu({ label, editLabel, onEdit, onDelete }) {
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
    <div className="nw-menu-wrap" ref={ref}>
      <button
        type="button"
        className="nw-kebab"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="nw-menu" role="menu">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            <EditIcon /> {editLabel}
          </button>
          <div className="nw-menu-sep" />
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

function ConfirmModal({ item, loading, onConfirm, onCancel, noun }) {
  if (!item) return null;
  return (
    <div
      className="nw-overlay"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="nw-modal" role="dialog" aria-modal="true">
        <div className="nw-modal-head">
          <div>
            <h2 className="nw-danger-text">Delete {noun}</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="nw-close" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="nw-modal-body">
          <p className="nw-confirm">
            Are you sure you want to delete{" "}
            <strong>“{str(item.title || item.name)}”</strong>? It will be
            removed from the website immediately.
          </p>
        </div>
        <div className="nw-modal-foot">
          <button
            className="nw-btn nw-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="nw-btn nw-btn-delete"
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

function ImageUpload({ preview, onChange }) {
  const ref = useRef();
  const [drag, setDrag] = useState(false);

  const handle = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target.result, file);
    reader.readAsDataURL(file);
  };

  return (
    <>
      {preview ? (
        <div className="nw-photo">
          <img src={preview} alt="Banner preview" />
          <div className="nw-photo-actions">
            <button
              type="button"
              className="nw-chip nw-chip-main"
              onClick={() => ref.current?.click()}
            >
              <EditIcon /> Change
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className={`nw-drop ${drag ? "drag" : ""}`}
          onClick={() => ref.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            handle(e.dataTransfer.files[0]);
          }}
        >
          <span className="nw-drop-icon">
            <ImageIcon />
          </span>
          <strong>Drop an image or browse</strong>
          <small>PNG, JPG or WebP</small>
        </button>
      )}
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handle(e.target.files?.[0])}
      />
    </>
  );
}

/* ───────────── Cards (minimal) ───────────── */
function NewsCard({ post, index, onEdit, onDelete }) {
  const description = str(post.description) || str(post.content);
  const category = post.category?.name || str(post.category) || "General";
  const live = !!post.isActive;

  return (
    <article
      className={`nw-card ${live ? "" : "is-draft"}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="nw-card-top">
        <h3 className="nw-card-title">{str(post.title)}</h3>
        <RowMenu
          label={str(post.title)}
          editLabel="Edit post"
          onEdit={() => onEdit(post)}
          onDelete={() => onDelete(post)}
        />
      </div>

      {description && <p className="nw-desc">{description}</p>}

      <div className="nw-card-foot">
        <span className="nw-foot-meta">
          <span className={`nw-cat cat-${slug(category)}`}>
            <span className="nw-dot" />
            {category}
          </span>
          {post.date && (
            <>
              <span className="nw-sep" />
              <span>{fmtDate(post.date)}</span>
            </>
          )}
        </span>
        <span className={`nw-status ${live ? "st-on" : "st-draft"}`}>
          <span className="nw-dot" />
          {live ? "Published" : "Draft"}
        </span>
      </div>
    </article>
  );
}

function EventCard({ ev, index, onEdit, onDelete }) {
  const imgUrl = str(ev.imageUrl);
  const type = str(ev.type) || "Conference";
  const live = !!ev.isActive;
  const location = str(ev.location);

  return (
    <article
      className={`nw-card nw-card-ev ${live ? "" : "is-past"}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className={`nw-media ${imgUrl ? "has-img" : ""}`}>
        {imgUrl ? (
          <img src={imgUrl} alt="" loading="lazy" />
        ) : (
          <span className="nw-media-art">
            <CalendarIcon size={30} />
          </span>
        )}
      </div>

      <div className="nw-ev-body">
        <div className="nw-card-top">
          <h3 className="nw-card-title">{str(ev.title)}</h3>
          <RowMenu
            label={str(ev.title)}
            editLabel="Edit event"
            onEdit={() => onEdit(ev)}
            onDelete={() => onDelete(ev)}
          />
        </div>

        <div className="nw-where">
          {ev.date && (
            <span>
              <CalendarIcon />
              {fmtDate(ev.date)}
              {ev.time && ` · ${fmtTime(ev.time)}`}
            </span>
          )}
          {location && (
            <span>
              <PinIcon />
              <span className="ell">{location}</span>
            </span>
          )}
        </div>

        <div className="nw-card-foot">
          <span className={`nw-cat typ-${slug(type)}`}>
            <span className="nw-dot" />
            {type}
          </span>
          <span className={`nw-status ${live ? "st-on" : "st-past"}`}>
            <span className="nw-dot" />
            {live ? "Upcoming" : "Past"}
          </span>
        </div>
      </div>
    </article>
  );
}

/* ───────────── Drawers ───────────── */
function NewsDrawer({
  open,
  editId,
  form,
  setForm,
  errors,
  saving,
  onSave,
  onClose,
}) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <>
      <div
        className={`nw-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`nw-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="nw-drawer-head">
          <div>
            <h2>{editId ? "Edit post" : "New post"}</h2>
            <p>
              {editId
                ? "Update this article."
                : "Write a new article for your news page."}
            </p>
          </div>
          <button className="nw-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="nw-drawer-body">
          <div className="nw-field">
            <label>
              Title <span className="nw-req">*</span>
            </label>
            <input
              className={`nw-input ${errors.title ? "has-error" : ""}`}
              placeholder="Enter post title…"
              value={form.title}
              onChange={set("title")}
              autoFocus={open}
            />
            {errors.title && <span className="nw-error">{errors.title}</span>}
          </div>

          <div className="nw-two">
            <div className="nw-field">
              <label>Category</label>
              <select
                className="nw-input nw-select"
                value={form.category}
                onChange={set("category")}
              >
                {NEWS_CATS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="nw-field">
              <label>Tag</label>
              <input
                className="nw-input"
                placeholder="e.g. oncology, AI"
                value={form.tag}
                onChange={set("tag")}
              />
            </div>
          </div>

          <div className="nw-field">
            <label>Date</label>
            <input
              className="nw-input"
              type="date"
              value={form.date}
              onChange={set("date")}
            />
          </div>

          <div className="nw-field">
            <label>Status</label>
            <div className="nw-pills">
              {["Draft", "Published"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${s === "Published" ? "p-on" : "p-draft"}`}
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                >
                  <span className="nw-dot" />
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="nw-field">
            <label>Short description</label>
            <textarea
              className="nw-input nw-textarea"
              style={{ minHeight: 84 }}
              placeholder="A brief summary shown on cards…"
              value={form.content}
              onChange={set("content")}
            />
          </div>

          <div className="nw-field">
            <label>Full article</label>
            <textarea
              className={`nw-input nw-textarea ${errors.body ? "has-error" : ""}`}
              style={{ minHeight: 170 }}
              placeholder="Write the full article…"
              value={form.body}
              onChange={set("body")}
            />
            <div className="nw-hint-row">
              {errors.body ? (
                <span className="nw-error">{errors.body}</span>
              ) : (
                <span className="nw-hint">
                  Add a short description or the full article.
                </span>
              )}
              <span className="nw-hint">{form.body.length} characters</span>
            </div>
          </div>
        </div>

        <div className="nw-drawer-foot">
          <button
            className="nw-btn nw-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="nw-btn nw-btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving
              ? "Saving…"
              : editId
                ? "Save changes"
                : form.status === "Published"
                  ? "Publish post"
                  : "Save draft"}
          </button>
        </div>
      </aside>
    </>
  );
}

function EventDrawer({
  open,
  editId,
  form,
  setForm,
  errors,
  saving,
  onSave,
  onClose,
}) {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <>
      <div
        className={`nw-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`nw-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="nw-drawer-head">
          <div>
            <h2>{editId ? "Edit event" : "New event"}</h2>
            <p>
              {editId
                ? "Update the event details."
                : "Add an upcoming event to your website."}
            </p>
          </div>
          <button className="nw-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="nw-drawer-body">
          <div className="nw-field">
            <label>Banner image</label>
            <ImageUpload
              preview={form.imagePreview}
              onChange={(preview, file) =>
                setForm((f) => ({
                  ...f,
                  imagePreview: preview,
                  imageFile: file,
                }))
              }
            />
            {form.imageFile ? (
              <span className="nw-ok">New image ready to upload.</span>
            ) : (
              <input
                className="nw-input"
                placeholder="…or paste an image link (https://…)"
                value={safeImageUrl(form.imagePreview)}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    imagePreview: e.target.value || null,
                    imageFile: null,
                  }))
                }
              />
            )}
          </div>

          <div className="nw-field">
            <label>
              Event title <span className="nw-req">*</span>
            </label>
            <input
              className={`nw-input ${errors.title ? "has-error" : ""}`}
              placeholder="e.g. International Oncology Summit 2026"
              value={form.title}
              onChange={set("title")}
            />
            {errors.title && <span className="nw-error">{errors.title}</span>}
          </div>

          <div className="nw-two">
            <div className="nw-field">
              <label>Event type</label>
              <select
                className="nw-input nw-select"
                value={form.type}
                onChange={set("type")}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="nw-field">
              <label>
                Location <span className="nw-req">*</span>
              </label>
              <input
                className={`nw-input ${errors.location ? "has-error" : ""}`}
                placeholder="City, venue or online"
                value={form.location}
                onChange={set("location")}
              />
              {errors.location && (
                <span className="nw-error">{errors.location}</span>
              )}
            </div>
          </div>

          <div className="nw-two">
            <div className="nw-field">
              <label>
                Date <span className="nw-req">*</span>
              </label>
              <input
                className={`nw-input ${errors.date ? "has-error" : ""}`}
                type="date"
                value={form.date}
                onChange={set("date")}
              />
              {errors.date && <span className="nw-error">{errors.date}</span>}
            </div>
            <div className="nw-field">
              <label>Time (optional)</label>
              <input
                className="nw-input"
                type="time"
                value={form.time}
                onChange={set("time")}
              />
            </div>
          </div>

          <div className="nw-field">
            <label>Status</label>
            <div className="nw-pills">
              {["Upcoming", "Past"].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${s === "Upcoming" ? "p-on" : "p-past"}`}
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                >
                  <span className="nw-dot" />
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="nw-field">
            <label>Description</label>
            <textarea
              className="nw-input nw-textarea"
              style={{ minHeight: 110 }}
              placeholder="Describe the event…"
              value={form.description}
              onChange={set("description")}
            />
          </div>
        </div>

        <div className="nw-drawer-foot">
          <button
            className="nw-btn nw-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="nw-btn nw-btn-primary"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? "Saving…" : editId ? "Save changes" : "Create event"}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function News() {
  const token = localStorage.getItem("token") || "";
  const [tab, setTab] = useState("news");

  // news
  const [posts, setPosts] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsPanel, setNewsPanel] = useState(false);
  const [editNewsId, setEditNewsId] = useState(null);
  const [newsForm, setNewsForm] = useState({ ...EMPTY_NEWS });
  const [newsErrors, setNewsErrors] = useState({});
  const [newsSaving, setNewsSaving] = useState(false);
  const [deleteNewsItem, setDeleteNewsItem] = useState(null);
  const [newsFilter, setNewsFilter] = useState("All");
  const [newsSearch, setNewsSearch] = useState("");

  // events
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventPanel, setEventPanel] = useState(false);
  const [editEventId, setEditEventId] = useState(null);
  const [eventForm, setEventForm] = useState({ ...EMPTY_EVENT });
  const [eventErrors, setEventErrors] = useState({});
  const [eventSaving, setEventSaving] = useState(false);
  const [deleteEventItem, setDeleteEventItem] = useState(null);
  const [eventFilter, setEventFilter] = useState("All");
  const [eventSearch, setEventSearch] = useState("");

  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const showToast = (msg, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ msg: str(msg), type });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  /* fetch */
  async function fetchNews() {
    setNewsLoading(true);
    try {
      const r = await fetch(getAPI("/api/news?limit=100&page=1&admin=true"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      const raw = Array.isArray(d)
        ? d
        : Array.isArray(d.news)
          ? d.news
          : Array.isArray(d.data)
            ? d.data
            : [];
      setPosts(raw.map((p) => ({ ...p, isActive: p.published })));
    } catch {
      setPosts([]);
      showToast("Failed to load news", "error");
    } finally {
      setNewsLoading(false);
    }
  }
  async function fetchEvents() {
    setEventsLoading(true);
    try {
      const r = await fetch(getAPI("/api/events?admin=true"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const d = await r.json();
      setEvents(
        Array.isArray(d)
          ? d
          : Array.isArray(d.events)
            ? d.events
            : Array.isArray(d.data)
              ? d.data
              : [],
      );
    } catch {
      setEvents([]);
      showToast("Failed to load events", "error");
    } finally {
      setEventsLoading(false);
    }
  }
  useEffect(() => {
    fetchNews();
    fetchEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* news actions */
  const openNewNews = () => {
    setEditNewsId(null);
    setNewsForm({ ...EMPTY_NEWS });
    setNewsErrors({});
    setNewsPanel(true);
  };
  const openEditNews = (post) => {
    setNewsForm({
      title: str(post.title),
      category: post.category?.name || str(post.category) || "Research",
      status: post.isActive ? "Published" : "Draft",
      author: str(post.author),
      content: str(post.content) || str(post.description),
      tag: str(post.tag),
      body: str(post.body) || str(post.content) || str(post.description),
      date: toInputDate(post.date),
    });
    setNewsErrors({});
    setEditNewsId(post._id);
    setNewsPanel(true);
  };
  const closeNewsPanel = () => {
    setNewsPanel(false);
    setEditNewsId(null);
  };

  async function saveNews() {
    const e = {};
    if (!newsForm.title.trim()) e.title = "Title is required.";
    if (!newsForm.body.trim() && !newsForm.content.trim())
      e.body = "Add a short description or the full article.";
    setNewsErrors(e);
    if (Object.keys(e).length) return;

    setNewsSaving(true);
    try {
      const r = await fetch(
        editNewsId ? getAPI(`/api/news/${editNewsId}`) : getAPI("/api/news"),
        {
          method: editNewsId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: newsForm.title.trim(),
            category: newsForm.category,
            content: newsForm.content || newsForm.body,
            body: newsForm.body || newsForm.content,
            tag: newsForm.tag,
            date: newsForm.date,
            isActive: newsForm.status === "Published",
          }),
        },
      );
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        showToast(d.message || d.error || "Save failed", "error");
        return;
      }
      showToast(
        editNewsId
          ? "Post updated."
          : newsForm.status === "Published"
            ? "Post published."
            : "Draft saved.",
      );
      closeNewsPanel();
      fetchNews();
    } catch {
      showToast("Network error", "error");
    } finally {
      setNewsSaving(false);
    }
  }

  async function confirmDeleteNews() {
    if (!deleteNewsItem) return;
    setDeleting(true);
    try {
      const r = await fetch(getAPI(`/api/news/${deleteNewsItem._id}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      showToast("Post deleted.");
      setDeleteNewsItem(null);
      fetchNews();
    } catch {
      showToast("Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  /* event actions */
  const openNewEvent = () => {
    setEditEventId(null);
    setEventForm({ ...EMPTY_EVENT });
    setEventErrors({});
    setEventPanel(true);
  };
  const openEditEvent = (ev) => {
    setEventForm({
      title: str(ev.title),
      type: str(ev.type) || "Conference",
      location: str(ev.location),
      date: toInputDate(ev.date),
      time: str(ev.time),
      description: str(ev.description),
      status: ev.isActive ? "Upcoming" : "Past",
      imagePreview: str(ev.imageUrl) || null,
      imageFile: null,
    });
    setEventErrors({});
    setEditEventId(ev._id);
    setEventPanel(true);
  };
  const closeEventPanel = () => {
    setEventPanel(false);
    setEditEventId(null);
  };

  async function saveEvent() {
    const e = {};
    if (!eventForm.title.trim()) e.title = "Title is required.";
    if (!eventForm.location.trim()) e.location = "Location is required.";
    if (!eventForm.date) e.date = "Date is required.";
    setEventErrors(e);
    if (Object.keys(e).length) return;

    setEventSaving(true);
    try {
      const formData = new FormData();
      formData.append("title", eventForm.title.trim());
      formData.append("type", eventForm.type || "Conference");
      formData.append("location", eventForm.location.trim());
      formData.append("date", eventForm.date);
      formData.append("description", eventForm.description.trim());
      formData.append("isActive", String(eventForm.status === "Upcoming"));
      if (eventForm.time?.trim())
        formData.append("time", eventForm.time.trim());
      if (eventForm.imageFile) formData.append("image", eventForm.imageFile);
      else if (safeImageUrl(eventForm.imagePreview))
        formData.append("imageUrl", safeImageUrl(eventForm.imagePreview));

      const r = await fetch(
        editEventId
          ? getAPI(`/api/events/${editEventId}`)
          : getAPI("/api/events"),
        {
          method: editEventId ? "PUT" : "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        },
      );
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        showToast(d.message || d.error || "Save failed", "error");
        return;
      }
      showToast(editEventId ? "Event updated." : "Event created.");
      closeEventPanel();
      fetchEvents();
    } catch (err) {
      showToast("Network error: " + err.message, "error");
    } finally {
      setEventSaving(false);
    }
  }

  async function confirmDeleteEvent() {
    if (!deleteEventItem) return;
    setDeleting(true);
    try {
      const r = await fetch(getAPI(`/api/events/${deleteEventItem._id}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error();
      showToast("Event deleted.");
      setDeleteEventItem(null);
      fetchEvents();
    } catch {
      showToast("Delete failed", "error");
    } finally {
      setDeleting(false);
    }
  }

  /* Escape closes the top-most layer */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (deleteNewsItem) setDeleteNewsItem(null);
      else if (deleteEventItem) setDeleteEventItem(null);
      else if (newsPanel) closeNewsPanel();
      else if (eventPanel) closeEventPanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteNewsItem, deleteEventItem, newsPanel, eventPanel]);

  /* lock page scroll while a drawer is open */
  useEffect(() => {
    const lock = newsPanel || eventPanel;
    document.body.style.overflow = lock ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [newsPanel, eventPanel]);

  /* derived */
  const visibleNews = useMemo(() => {
    const q = newsSearch.trim().toLowerCase();
    return posts.filter((p) => {
      const matchQ =
        !q ||
        str(p.title).toLowerCase().includes(q) ||
        str(p.author).toLowerCase().includes(q);
      const matchF =
        newsFilter === "All" ||
        (newsFilter === "Published" && p.isActive) ||
        (newsFilter === "Draft" && !p.isActive);
      return matchQ && matchF;
    });
  }, [posts, newsSearch, newsFilter]);

  const visibleEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return events.filter((e) => {
      const matchQ =
        !q ||
        str(e.title).toLowerCase().includes(q) ||
        str(e.location).toLowerCase().includes(q);
      const matchF =
        eventFilter === "All" ||
        (eventFilter === "Upcoming" && e.isActive) ||
        (eventFilter === "Past" && !e.isActive);
      return matchQ && matchF;
    });
  }, [events, eventSearch, eventFilter]);

  const nStats = {
    total: posts.length,
    pub: posts.filter((p) => p.isActive).length,
    draft: posts.filter((p) => !p.isActive).length,
  };
  const eStats = {
    total: events.length,
    upcoming: events.filter((e) => e.isActive).length,
    past: events.filter((e) => !e.isActive).length,
  };

  const newsTabs = [
    { key: "All", label: "All", n: nStats.total },
    { key: "Published", label: "Published", n: nStats.pub },
    { key: "Draft", label: "Drafts", n: nStats.draft },
  ];
  const eventTabs = [
    { key: "All", label: "All", n: eStats.total },
    { key: "Upcoming", label: "Upcoming", n: eStats.upcoming },
    { key: "Past", label: "Past", n: eStats.past },
  ];

  const renderToolbar = (
    search,
    setSearch,
    placeholder,
    tabs,
    current,
    setCurrent,
  ) => (
    <section className="nw-toolbar">
      <div className="nw-search">
        <SearchIcon />
        <input
          placeholder={placeholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button
            className="nw-clear"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
      <div className="nw-chips">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={current === t.key ? "on" : ""}
            onClick={() => setCurrent(t.key)}
          >
            {t.label}
            <span className="nw-chip-n">{t.n}</span>
          </button>
        ))}
      </div>
    </section>
  );

  const renderCount = (shown, total, noun, hasFilters, clear) => (
    <div className="nw-countrow">
      <p className="nw-count">
        Showing <strong>{shown}</strong> of {total} {noun}
      </p>
      {hasFilters && (
        <button className="nw-link" onClick={clear}>
          Clear filters
        </button>
      )}
    </div>
  );

  const SkelGrid = ({ media }) => (
    <div className="nw-grid">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="nw-skel">
          {media && (
            <div
              className="nw-shimmer"
              style={{ height: 140, borderRadius: 14 }}
            />
          )}
          <div className="nw-shimmer" style={{ height: 18, width: "75%" }} />
          <div className="nw-shimmer" style={{ height: 12, width: "90%" }} />
          <div className="nw-shimmer" style={{ height: 28, marginTop: 10 }} />
        </div>
      ))}
    </div>
  );

  const newsHasFilters = !!newsSearch.trim() || newsFilter !== "All";
  const eventHasFilters = !!eventSearch.trim() || eventFilter !== "All";

  return (
    <div className="nw-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`nw-toast ${toast.type}`} role="status">
          <span className="nw-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="nw-header">
        <div className="nw-header-text">
          <h1 className="nw-title">News &amp; Events</h1>
          <p className="nw-subtitle">
            Manage publications, announcements and upcoming events.
          </p>
        </div>
        <button
          className="nw-btn nw-btn-primary nw-add"
          onClick={tab === "news" ? openNewNews : openNewEvent}
        >
          <PlusIcon />
          {tab === "news" ? "Post news" : "Post event"}
        </button>
      </header>

      {/* Section pills */}
      <div className="nw-maintabs" role="tablist" aria-label="Section">
        <button
          role="tab"
          aria-selected={tab === "news"}
          className={tab === "news" ? "on" : ""}
          onClick={() => setTab("news")}
        >
          <NewsIcon size={17} /> News <span>{posts.length}</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === "events"}
          className={tab === "events" ? "on" : ""}
          onClick={() => setTab("events")}
        >
          <CalendarIcon size={17} /> Events <span>{events.length}</span>
        </button>
      </div>

      {/* ═════ NEWS ═════ */}
      {tab === "news" && (
        <>
          {renderToolbar(
            newsSearch,
            setNewsSearch,
            "Search by title or author",
            newsTabs,
            newsFilter,
            setNewsFilter,
          )}
          {!newsLoading &&
            posts.length > 0 &&
            renderCount(
              visibleNews.length,
              posts.length,
              "posts",
              newsHasFilters,
              () => {
                setNewsSearch("");
                setNewsFilter("All");
              },
            )}

          {newsLoading ? (
            <SkelGrid />
          ) : visibleNews.length === 0 ? (
            <div className="nw-empty">
              <div className="nw-empty-icon">
                <NewsIcon size={24} />
              </div>
              <h3>{posts.length === 0 ? "No posts yet" : "No posts found"}</h3>
              <p>
                {posts.length === 0
                  ? "Write your first article to show it on the website."
                  : "Try a different search or status."}
              </p>
              {posts.length === 0 ? (
                <button
                  className="nw-btn nw-btn-primary nw-btn-pill"
                  onClick={openNewNews}
                >
                  <PlusIcon /> Post news
                </button>
              ) : (
                <button
                  className="nw-btn nw-btn-ghost nw-btn-pill"
                  onClick={() => {
                    setNewsSearch("");
                    setNewsFilter("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <section className="nw-grid">
              {visibleNews.map((post, i) => (
                <NewsCard
                  key={post._id}
                  post={post}
                  index={i}
                  onEdit={openEditNews}
                  onDelete={setDeleteNewsItem}
                />
              ))}
            </section>
          )}
        </>
      )}

      {/* ═════ EVENTS ═════ */}
      {tab === "events" && (
        <>
          {renderToolbar(
            eventSearch,
            setEventSearch,
            "Search by title or location",
            eventTabs,
            eventFilter,
            setEventFilter,
          )}
          {!eventsLoading &&
            events.length > 0 &&
            renderCount(
              visibleEvents.length,
              events.length,
              "events",
              eventHasFilters,
              () => {
                setEventSearch("");
                setEventFilter("All");
              },
            )}

          {eventsLoading ? (
            <SkelGrid media />
          ) : visibleEvents.length === 0 ? (
            <div className="nw-empty">
              <div className="nw-empty-icon">
                <CalendarIcon size={24} />
              </div>
              <h3>
                {events.length === 0 ? "No events yet" : "No events found"}
              </h3>
              <p>
                {events.length === 0
                  ? "Add your first event to show it on the website."
                  : "Try a different search or status."}
              </p>
              {events.length === 0 ? (
                <button
                  className="nw-btn nw-btn-primary nw-btn-pill"
                  onClick={openNewEvent}
                >
                  <PlusIcon /> Post event
                </button>
              ) : (
                <button
                  className="nw-btn nw-btn-ghost nw-btn-pill"
                  onClick={() => {
                    setEventSearch("");
                    setEventFilter("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <section className="nw-grid">
              {visibleEvents.map((ev, i) => (
                <EventCard
                  key={ev._id}
                  ev={ev}
                  index={i}
                  onEdit={openEditEvent}
                  onDelete={setDeleteEventItem}
                />
              ))}
            </section>
          )}
        </>
      )}

      <NewsDrawer
        open={newsPanel}
        editId={editNewsId}
        form={newsForm}
        setForm={setNewsForm}
        errors={newsErrors}
        saving={newsSaving}
        onSave={saveNews}
        onClose={closeNewsPanel}
      />
      <EventDrawer
        open={eventPanel}
        editId={editEventId}
        form={eventForm}
        setForm={setEventForm}
        errors={eventErrors}
        saving={eventSaving}
        onSave={saveEvent}
        onClose={closeEventPanel}
      />

      <ConfirmModal
        item={deleteNewsItem}
        noun="post"
        loading={deleting}
        onConfirm={confirmDeleteNews}
        onCancel={() => setDeleteNewsItem(null)}
      />
      <ConfirmModal
        item={deleteEventItem}
        noun="event"
        loading={deleting}
        onConfirm={confirmDeleteEvent}
        onCancel={() => setDeleteEventItem(null)}
      />
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.nw-page, .nw-page *, .nw-overlay, .nw-overlay *, .nw-drawer, .nw-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.nw-page, .nw-overlay, .nw-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.nw-page, .nw-overlay, .nw-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.nw-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}

/* Header (sticky) */
.nw-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 18px; padding: 22px var(--pad-x) 14px; background: color-mix(in srgb, var(--bg) 88%, transparent); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.nw-header-text { min-width: 0; }
.nw-title { font-size: 26px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.2; color: var(--ink); }
.nw-subtitle { margin-top: 4px; font-size: 14px; color: var(--ink-2); font-weight: 500; }

/* Section pills */
.nw-maintabs { display: flex; gap: 10px; margin-bottom: 20px; }
.nw-maintabs button { display: inline-flex; align-items: center; gap: 9px; height: 44px; padding: 0 8px 0 18px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--ink-2); font-size: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent; transition: background .2s, color .2s, border-color .2s; }
.nw-maintabs button svg { color: var(--ink-3); transition: color .2s; }
.nw-maintabs button span { min-width: 28px; height: 28px; padding: 0 8px; border-radius: 999px; display: inline-grid; place-items: center; font-size: 12px; font-weight: 700; background: var(--chip); color: var(--ink-2); }
.nw-maintabs button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.nw-maintabs button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.nw-maintabs button.on svg { color: var(--on-solid); }
.nw-maintabs button.on span { background: rgba(127,127,127,.3); color: var(--on-solid); }

/* Buttons */
.nw-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; -webkit-tap-highlight-color: transparent; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.nw-btn:focus-visible, .nw-close:focus-visible, .nw-chips button:focus-visible, .nw-maintabs button:focus-visible, .nw-link:focus-visible, .nw-chip:focus-visible, .nw-kebab:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.nw-btn:disabled { opacity: .55; cursor: not-allowed; }
.nw-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.nw-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.nw-btn-primary:active:not(:disabled) { transform: scale(.98); }
.nw-btn-pill { border-radius: 999px; height: 44px; padding: 0 20px; }
.nw-add { height: 46px; padding: 0 20px 0 6px; gap: 10px; font-size: 14px; border-radius: 999px; flex-shrink: 0; }
.nw-add > svg { width: 34px; height: 34px; padding: 8px; border-radius: 50%; background: rgba(255,255,255,.2); flex-shrink: 0; }
.nw-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.nw-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.nw-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.nw-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.nw-link { align-self: flex-start; display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--brand); font-size: 13px; font-weight: 600; cursor: pointer; }
.nw-link:hover { text-decoration: underline; }

/* Toolbar */
.nw-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 14px; }
.nw-search { min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.nw-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.nw-search svg { flex-shrink: 0; }
.nw-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.nw-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.nw-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.nw-clear:hover { background: var(--line); }
.nw-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.nw-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; flex-shrink: 0; -webkit-tap-highlight-color: transparent; transition: background .2s, color .2s, border-color .2s; }
.nw-chips button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.nw-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.nw-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.nw-chips button.on .nw-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.nw-countrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.nw-count { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.nw-count strong { color: var(--ink-2); }

/* Grid + cards */
.nw-grid { display: grid; grid-template-columns: repeat(auto-fill, 320px); justify-content: start; gap: 20px; align-items: stretch; }
.nw-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px 20px 16px; display: flex; flex-direction: column; gap: 10px; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; animation: nwRise .45s cubic-bezier(.2,.7,.2,1) both; }
.nw-card:hover { transform: translateY(-2px); border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.nw-card:has(.nw-menu) { z-index: 6; }
.nw-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.nw-card-top .nw-menu-wrap { margin: -6px -8px 0 0; }
.nw-card-title { flex: 1; min-width: 0; font-size: 16.5px; font-weight: 700; letter-spacing: -0.005em; line-height: 1.35; color: var(--ink); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.nw-card.is-draft .nw-card-title, .nw-card.is-past .nw-card-title { color: var(--ink-2); }
.nw-desc { font-size: 13.5px; line-height: 1.6; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: break-word; margin-bottom: 4px; }
.nw-card-foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 14px; border-top: 1px solid var(--line-2); }
.nw-foot-meta { display: inline-flex; align-items: center; min-width: 0; font-size: 12.5px; font-weight: 500; color: var(--ink-3); white-space: nowrap; overflow: hidden; }
.nw-sep { width: 3px; height: 3px; border-radius: 50%; background: currentColor; margin: 0 8px; opacity: .8; flex-shrink: 0; }
.nw-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }

/* Category / type label: coloured dot + quiet text */
.nw-cat { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600; color: var(--ink-2); white-space: nowrap; }
.nw-cat .nw-dot { background: var(--cc, var(--ink-3)); }
.cat-research { --cc: #7C3AED; } .cat-company-news { --cc: #2563EB; } .cat-education { --cc: #16A34A; } .cat-partnership { --cc: #D97706; } .cat-regulatory { --cc: #DC2626; } .cat-clinical-trial { --cc: #0D9488; }
.typ-conference { --cc: #2563EB; } .typ-webinar { --cc: #7C3AED; } .typ-workshop { --cc: #DB2777; } .typ-symposium { --cc: #0D9488; } .typ-summit { --cc: #EA580C; } .typ-training { --cc: #16A34A; }

/* Status pill */
.nw-status { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; flex-shrink: 0; }
.st-on { background: #ECFDF3; color: #15803D; }
.st-draft { background: #FFFBEB; color: #B45309; }
.st-past { background: var(--chip); color: var(--ink-3); }

/* Event card */
.nw-card-ev { padding: 8px; gap: 0; }
.nw-media { position: relative; height: 140px; border-radius: 14px; overflow: hidden; background: var(--soft); display: grid; place-items: center; }
.nw-media img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .45s ease; }
.nw-card:hover .nw-media img { transform: scale(1.03); }
.nw-card-ev.is-past .nw-media img { filter: grayscale(.6); opacity: .85; }
.nw-media-art { color: var(--ink-3); }
.nw-ev-body { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 14px 12px 8px; }
.nw-where { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 500; color: var(--ink-2); margin-bottom: 4px; }
.nw-where > span { display: inline-flex; align-items: center; gap: 7px; min-width: 0; white-space: nowrap; }
.nw-where svg { color: var(--ink-3); flex-shrink: 0; }
.nw-where .ell { overflow: hidden; text-overflow: ellipsis; }

/* "⋯" menu */
.nw-menu-wrap { position: relative; flex-shrink: 0; }
.nw-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; opacity: .75; -webkit-tap-highlight-color: transparent; transition: background .15s, color .15s, opacity .15s; }
.nw-card:hover .nw-kebab, .nw-kebab[aria-expanded="true"], .nw-kebab:focus-visible { opacity: 1; }
.nw-kebab:hover, .nw-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
@media (hover: none) { .nw-kebab { opacity: 1; } }
.nw-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 170px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: nwFade .12s ease both; }
.nw-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 40px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; transition: background .15s, color .15s; }
.nw-menu button:hover { background: var(--soft); color: var(--ink); }
.nw-menu button.danger { color: #EF4444; }
.nw-menu button.danger:hover { background: rgba(239,68,68,.1); color: #EF4444; }
.nw-menu-sep { height: 1px; background: var(--line-2); margin: 4px 2px; }

/* States */
.nw-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
.nw-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: nwShimmer 1.4s infinite; border-radius: 10px; }
.nw-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 64px 20px; background: var(--card); border: 1px solid var(--line); border-radius: 24px; }
.nw-empty-icon { width: 56px; height: 56px; border-radius: 50%; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.nw-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.nw-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 300px; line-height: 1.6; }
.nw-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 999px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: nwToast .35s cubic-bezier(.2,.7,.2,1) both; }
.nw-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.nw-toast.error .nw-toast-dot { background: #F87171; }

/* Forms */
.nw-field { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.nw-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.nw-req { color: #EF4444; }
.nw-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.nw-ok { font-size: 12.5px; color: #15803D; font-weight: 600; }
.nw-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.nw-hint-row { display: flex; justify-content: space-between; gap: 10px; }
.nw-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.nw-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.nw-input:focus { background: var(--card); border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--brand) 22%, transparent); }
.nw-input.has-error { border-color: #EF4444; }
.nw-input::placeholder { color: var(--ink-3); }
.nw-textarea { height: auto; padding: 12px 14px; resize: vertical; line-height: 1.6; }
.nw-select { appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; padding-right: 40px; cursor: pointer; }
.nw-select option { color: var(--ink); background: var(--card); }
.nw-pills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.nw-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13.5px; font-weight: 600; cursor: pointer; transition: all .2s; }
.nw-pills button .nw-dot { opacity: .45; }
.nw-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.nw-pills button.on { border-color: transparent; }
.nw-pills button.on .nw-dot { opacity: 1; }
.nw-pills button.on.p-on { background: #DCFCE7; color: #15803D; }
.nw-pills button.on.p-draft { background: #FEF3C7; color: #B45309; }
.nw-pills button.on.p-past { background: var(--chip); color: var(--ink); }
.nw-drop { width: 100%; border: 1.5px dashed var(--line); background: var(--hover); border-radius: 16px; padding: 24px 12px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; color: var(--ink-2); transition: border-color .2s, background .2s; }
.nw-drop:hover, .nw-drop.drag { border-color: var(--ink-2); background: var(--card); }
.nw-drop-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 6px; }
.nw-drop strong { font-size: 14px; color: var(--ink); font-weight: 700; }
.nw-drop small { font-size: 12.5px; font-weight: 500; }
.nw-photo { position: relative; height: 170px; border-radius: 16px; overflow: hidden; }
.nw-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.nw-photo-actions { position: absolute; inset: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .2s; }
.nw-photo:hover .nw-photo-actions, .nw-photo:focus-within .nw-photo-actions { opacity: 1; }
@media (hover: none) { .nw-photo-actions { opacity: 1; background: rgba(15,23,42,.35); } }
.nw-chip { display: inline-flex; align-items: center; gap: 6px; border: 0; height: 36px; padding: 0 14px; border-radius: 999px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
.nw-chip-main { background: var(--brand); }

/* Modal */
.nw-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: nwFade .2s ease both; }
.nw-modal { background: var(--card); width: 100%; max-width: 420px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: nwPop .3s cubic-bezier(.2,.7,.2,1) both; max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); display: flex; flex-direction: column; color: var(--ink); border: 1px solid var(--line); }
.nw-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.nw-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.nw-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.nw-danger-text { color: #EF4444; }
.nw-modal-body { padding: 4px 26px 22px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.nw-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.nw-confirm strong { color: var(--ink); }
.nw-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.nw-modal-foot .nw-btn { height: 44px; padding: 0 22px; }
.nw-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.nw-close:hover { background: var(--line); }

/* Drawer */
.nw-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.nw-scrim.open { opacity: 1; pointer-events: auto; }
.nw-drawer { position: fixed; top: 0; right: 0; height: 100%; height: 100dvh; z-index: 999; width: min(540px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.nw-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.nw-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); flex-shrink: 0; }
.nw-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.nw-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.nw-drawer-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; padding: 22px 26px; display: flex; flex-direction: column; gap: 18px; }
.nw-drawer-body > * { flex-shrink: 0; }
.nw-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.nw-drawer-foot .nw-btn { flex: 1; height: 46px; }

/* Dark mode */
:root[data-theme="dark"] .nw-page, :root[data-theme="dark"] .nw-overlay, :root[data-theme="dark"] .nw-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .nw-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .nw-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .nw-toast { background: #262626; }
:root[data-theme="dark"] .nw-overlay, :root[data-theme="dark"] .nw-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .nw-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .nw-menu { box-shadow: 0 18px 40px -12px rgba(0,0,0,.8); }
:root[data-theme="dark"] .st-on { background: rgba(34,197,94,.12); color: #4ADE80; }
:root[data-theme="dark"] .st-draft { background: rgba(245,158,11,.12); color: #FBBF24; }
:root[data-theme="dark"] .st-past { background: var(--chip); color: var(--ink-3); }
:root[data-theme="dark"] .nw-ok { color: #4ADE80; }
:root[data-theme="dark"] .cat-research, :root[data-theme="dark"] .typ-webinar { --cc: #A78BFA; }
:root[data-theme="dark"] .cat-company-news, :root[data-theme="dark"] .typ-conference { --cc: #60A5FA; }
:root[data-theme="dark"] .cat-education, :root[data-theme="dark"] .typ-training { --cc: #4ADE80; }
:root[data-theme="dark"] .cat-partnership { --cc: #FBBF24; }
:root[data-theme="dark"] .cat-regulatory { --cc: #F87171; }
:root[data-theme="dark"] .cat-clinical-trial, :root[data-theme="dark"] .typ-symposium { --cc: #2DD4BF; }
:root[data-theme="dark"] .typ-workshop { --cc: #F472B6; }
:root[data-theme="dark"] .typ-summit { --cc: #FB923C; }
:root[data-theme="dark"] .nw-pills button.on.p-on { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .nw-pills button.on.p-draft { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .nw-select option { background: #151515; color: #F2F2F2; }

/* Animations */
@keyframes nwRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes nwFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes nwPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes nwSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes nwToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes nwShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

/* Responsive */
@media (max-width: 1024px) {
  .nw-page { --pad-x: 24px; --pad-t: 28px; }
  .nw-grid { grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
}
@media (max-width: 640px) {
  .nw-page { --pad-x: 14px; --pad-t: 16px; }
  .nw-header { padding-top: 14px; padding-bottom: 12px; margin-bottom: 16px; gap: 12px; }
  .nw-title { font-size: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .nw-subtitle { display: none; }
  .nw-add { height: 42px; padding: 0 16px 0 5px; gap: 8px; font-size: 13.5px; box-shadow: 0 4px 12px -4px rgba(79,70,229,.45); }
  .nw-add > svg { width: 32px; height: 32px; padding: 8px; }
  .nw-maintabs { gap: 8px; margin-bottom: 16px; }
  .nw-maintabs button { flex: 1; justify-content: center; height: 46px; padding: 0 6px 0 12px; gap: 8px; font-size: 13.5px; }
  .nw-maintabs button span { min-width: 26px; height: 26px; }
  .nw-search { height: 48px; border-radius: 14px; }
  .nw-search input { font-size: 16px; }
  .nw-chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 calc(var(--pad-x) * -1); padding: 2px var(--pad-x) 6px; scrollbar-width: none; }
  .nw-chips::-webkit-scrollbar { display: none; }
  .nw-grid { grid-template-columns: 1fr; gap: 14px; }
  .nw-card { padding: 16px 16px 14px; border-radius: 18px; }
  .nw-card-ev { padding: 8px; }
  .nw-card:hover { transform: none; }
  .nw-card-title { font-size: 16px; }
  .nw-kebab { width: 40px; height: 40px; opacity: 1; }
  .nw-card-top .nw-menu-wrap { margin: -8px -10px 0 0; }
  .nw-empty { padding: 48px 20px; }
  .nw-overlay { align-items: flex-end; padding: 0; }
  .nw-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: nwSheet; }
  .nw-modal-head, .nw-modal-body, .nw-modal-foot { padding-left: 20px; padding-right: 20px; }
  .nw-modal-foot { padding-bottom: max(18px, env(safe-area-inset-bottom)); }
  .nw-modal-foot .nw-btn { flex: 1; }
  .nw-drawer { width: 100vw; }
  .nw-drawer-head, .nw-drawer-body, .nw-drawer-foot { padding-left: 18px; padding-right: 18px; }
  .nw-drawer-head p { display: none; }
  .nw-input, .nw-textarea { font-size: 16px; }
  .nw-two { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) { .nw-page *, .nw-overlay *, .nw-drawer *, .nw-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;
