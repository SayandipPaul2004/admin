// src/admin/Locations.jsx — Admin panel (Plus Jakarta Sans, light + dark) — same design as ContactAdmin.jsx
import { useState, useRef, useEffect, useMemo } from "react";

function getAPI(path) {
  try {
    const base =
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      (typeof process !== "undefined" && process.env?.REACT_APP_API_URL) ||
      "";
    return `${base}${path}`;
  } catch {
    return path;
  }
}
const LOC_API = () => getAPI("/api/locations");
const getToken = () => localStorage.getItem("token") || "";

/* ───────────── Location artwork (shown when there is no photo) ───────────── */
const Art = ({ children }) => (
  <svg
    viewBox="0 0 48 48"
    aria-hidden="true"
    style={{ width: "100%", height: "100%", display: "block" }}
  >
    <ellipse cx="24" cy="44" rx="17" ry="2.5" fill="#0F172A" opacity=".14" />
    {children}
  </svg>
);

const ICONS = {
  pin: (
    <Art>
      <path
        d="M24 3C15.7 3 9 9.6 9 17.8 9 28.5 24 44 24 44s15-15.5 15-26.2C39 9.6 32.3 3 24 3z"
        fill="#EA4335"
      />
      <path
        d="M24 3c8.3 0 15 6.6 15 14.8C39 28.5 24 44 24 44z"
        fill="#C5221F"
      />
      <circle cx="24" cy="18" r="6.5" fill="#fff" />
      <path
        d="M14 15c1-4 4-6.8 8-7.5"
        fill="none"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </Art>
  ),
  building: (
    <Art>
      <path d="M10 8h20v36H10z" fill="#5B7FA8" />
      <path d="M30 14l9 4v26h-9z" fill="#3F5D80" />
      <path d="M8 5h24v4H8z" fill="#2F4764" />
      <path
        d="M13 12h5v5h-5zM22 12h5v5h-5zM13 20h5v5h-5zM22 20h5v5h-5zM13 28h5v5h-5zM22 28h5v5h-5z"
        fill="#CDE7FF"
      />
      <path d="M33 21l3 1.3v4L33 25zM33 29l3 1.3v4L33 33z" fill="#A9CBEA" />
      <path d="M16 36h8v8h-8z" fill="#22344A" />
      <path d="M20 36v8" stroke="#8FB6DC" strokeWidth="1" />
    </Art>
  ),
  office: (
    <Art>
      <path d="M6 18h36v26H6z" fill="#E9D8BC" />
      <path d="M4 13h40v6H4z" fill="#B5653B" />
      <path d="M14 7h20v6H14z" fill="#9A5230" />
      <path
        d="M10 23h7v6h-7zM20.5 23h7v6h-7zM31 23h7v6h-7zM10 33h7v6h-7zM31 33h7v6h-7z"
        fill="#4A90C2"
      />
      <path
        d="M10 23h7l-7 5zM20.5 23h7l-7 5zM31 23h7l-7 5zM10 33h7l-7 5zM31 33h7l-7 5z"
        fill="#A8D4F0"
      />
      <path d="M20 33h8v11h-8z" fill="#6B4A32" />
      <circle cx="26" cy="39" r="1" fill="#F5C84B" />
    </Art>
  ),
  lab: (
    <Art>
      <path
        d="M18 7h12v13l10 18c2 3.2-.3 6-3.5 6h-25C8.3 44 6 41.2 8 38l10-18z"
        fill="#DDF1FA"
        stroke="#4B7F99"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 30h21L39 38.5c1.1 2.1-.2 3.8-2.5 3.8h-25c-2.3 0-3.6-1.7-2.5-3.8z"
        fill="#14B8A6"
      />
      <path d="M16 5h16v4H16z" fill="#4B7F99" />
      <circle cx="19" cy="36" r="2.3" fill="#fff" opacity=".8" />
      <circle cx="28" cy="34" r="1.4" fill="#fff" opacity=".8" />
      <circle cx="26" cy="25" r="1.8" fill="#14B8A6" />
      <path
        d="M21 12v9l-5 9"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Art>
  ),
};

const ICON_OPTIONS = ["pin", "building", "office", "lab"];
const STATUS_OPTIONS = ["Active", "Inactive", "Coming Soon"];
const STATUS_CLASS = {
  Active: "st-active",
  "Coming Soon": "st-soon",
  Inactive: "st-off",
};

const EMPTY = {
  city: "",
  state: "",
  tagline: "",
  isHQ: false,
  status: "Active",
  icon: "pin",
  address: "",
  phone: "",
  email: "",
  image: null,
};

/* ───────────── UI icons ───────────── */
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
const PinIcon = ({ size = 14 }) => (
  <Icon size={size}>
    <path d="M12 21s7-5.5 7-11a7 7 0 10-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);
const ImageIcon = () => (
  <Icon size={22} stroke={1.6}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M21 16l-5-5-8 8" />
  </Icon>
);
const CheckCircleIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.7 2.7L16 9.8" />
  </Icon>
);
const ClockIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);
const PauseIcon = ({ size = 18 }) => (
  <Icon size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M10 9v6M14 9v6" />
  </Icon>
);

const MoreIcon = () => (
  <Icon size={18}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" />
  </Icon>
);
const PhoneIcon = () => (
  <Icon size={14}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  </Icon>
);
const MailIcon = () => (
  <Icon size={14}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M4 7.5l8 6 8-6" />
  </Icon>
);
const StarIcon = () => (
  <Icon size={14}>
    <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7l-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z" />
  </Icon>
);

/* ───────────── "⋯" menu ───────────── */
function CardMenu({ loc, onEdit, onDelete }) {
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

  const run = (fn) => () => {
    setOpen(false);
    fn(loc);
  };

  return (
    <div className="lc-menu-wrap" ref={ref}>
      <button
        type="button"
        className="lc-kebab"
        aria-label={`Actions for ${loc.city}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MoreIcon />
      </button>
      {open && (
        <div className="lc-menu" role="menu">
          <button type="button" role="menuitem" onClick={run(onEdit)}>
            <EditIcon /> Edit
          </button>
          <button
            type="button"
            role="menuitem"
            className="danger"
            onClick={run(onDelete)}
          >
            <TrashIcon /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────── Location card ───────────── */
function LocationCard({ loc, index, onEdit, onDelete }) {
  const [brokenSrc, setBrokenSrc] = useState(null);
  const showImage = !!loc.image && brokenSrc !== loc.image;

  return (
    <article
      className={`lc-card ${loc.isHQ ? "is-hq" : ""} ${loc.status === "Inactive" ? "is-off" : ""}`}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="lc-card-head">
        <div className="lc-avatar">
          <span>{ICONS[loc.icon] || ICONS.pin}</span>
        </div>
        <div className="lc-head-text">
          <h3 className="lc-city">{loc.city}</h3>
          <p className="lc-state">{loc.state}</p>
        </div>
        <CardMenu loc={loc} onEdit={onEdit} onDelete={onDelete} />
      </div>

      {showImage && (
        <div className="lc-media">
          <img
            src={loc.image}
            alt={loc.city}
            onError={() => setBrokenSrc(loc.image)}
          />
        </div>
      )}

      <div className="lc-body">
        <p className="lc-tag">
          {loc.tagline || <span className="lc-muted">No description</span>}
        </p>
        {(loc.address || loc.phone || loc.email) && (
          <ul className="lc-info">
            {loc.address && (
              <li>
                <PinIcon />
                <span>{loc.address}</span>
              </li>
            )}
            {loc.phone && (
              <li>
                <PhoneIcon />
                <a href={`tel:${loc.phone.replace(/\s+/g, "")}`}>{loc.phone}</a>
              </li>
            )}
            {loc.email && (
              <li>
                <MailIcon />
                <a href={`mailto:${loc.email}`}>{loc.email}</a>
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="lc-meta">
        <span className={`lc-status ${STATUS_CLASS[loc.status] || "st-off"}`}>
          <span className="lc-dot" />
          {loc.status}
        </span>
        {loc.isHQ && (
          <span className="lc-hq">
            <StarIcon /> Headquarters
          </span>
        )}
      </div>
    </article>
  );
}

/* ───────────── Confirm delete ───────────── */
function ConfirmModal({ target, onConfirm, onClose, loading }) {
  useEffect(() => {
    if (!target) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, onClose]);

  if (!target) return null;
  return (
    <div
      className="lc-overlay"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="lc-modal" role="dialog" aria-modal="true">
        <div className="lc-modal-head">
          <div>
            <h2 className="lc-danger-text">Remove location</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="lc-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <div className="lc-modal-body">
          <p className="lc-confirm">
            Are you sure you want to remove <strong>“{target.city}”</strong>? It
            will disappear from the map immediately.
          </p>
        </div>
        <div className="lc-modal-foot">
          <button
            className="lc-btn lc-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="lc-btn lc-btn-delete"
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

function Heading({ icon, title, hint }) {
  return (
    <div className="lc-head">
      <span className="lc-head-ic">{icon}</span>
      <div>
        <h3>{title}</h3>
        {hint && <p>{hint}</p>}
      </div>
    </div>
  );
}

/* ───────────── Add / Edit drawer ───────────── */
function Drawer({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [errs, setErrs] = useState({});
  const fileRef = useRef();
  const isEdit = !!initial?._id;

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...EMPTY, ...initial } : EMPTY);
      setErrs({});
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [open, initial]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const set = (k) => (v) => {
    setErrs((e) => ({ ...e, [k]: undefined }));
    setForm((f) => ({ ...f, [k]: v }));
  };
  const text = (k) => (e) => set(k)(e.target.value);

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrs((er) => ({ ...er, image: "Photo must be 5 MB or smaller." }));
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => set("image")(ev.target.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    set("image")(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const validate = () => {
    const e = {};
    if (!form.city.trim()) e.city = "City is required.";
    if (!form.state.trim()) e.state = "State is required.";
    setErrs(e);
    return !Object.keys(e).length;
  };

  const submit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const ok = await onSave({
        ...form,
        city: form.city.trim(),
        state: form.state.trim(),
      });
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div
        className={`lc-scrim ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`lc-drawer ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
      >
        <div className="lc-drawer-head">
          <div>
            <h2>
              {isEdit ? `Edit ${initial?.city || "location"}` : "Add location"}
            </h2>
            <p>
              {isEdit
                ? "Update the details shown on the map."
                : "Add a new office or site to your map."}
            </p>
          </div>
          <button className="lc-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="lc-drawer-body">
          {/* Photo */}
          <div className="lc-section">
            <Heading
              icon={<ImageIcon />}
              title="Location photo"
              hint="Wide (16:9) photos fit best."
            />
            {form.image ? (
              <div className="lc-photo">
                <img src={form.image} alt="Preview" />
                <div className="lc-photo-actions">
                  <button
                    type="button"
                    className="lc-chip lc-chip-main"
                    onClick={() => fileRef.current?.click()}
                  >
                    <EditIcon /> Change
                  </button>
                  <button
                    type="button"
                    className="lc-chip lc-chip-red"
                    onClick={removeImage}
                  >
                    <TrashIcon /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="lc-drop"
                onClick={() => fileRef.current?.click()}
              >
                <span className="lc-drop-icon">
                  <ImageIcon />
                </span>
                <strong>Upload a photo</strong>
                <small>PNG or JPG, up to 5 MB</small>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImage}
            />
            {errs.image && <span className="lc-error">{errs.image}</span>}
          </div>

          {/* Icon style */}
          <div className="lc-section">
            <Heading
              icon={<StarIcon />}
              title="Icon style"
              hint="Shown beside the city name on the card."
            />
            <div className="lc-icons">
              {ICON_OPTIONS.map((ic) => (
                <button
                  type="button"
                  key={ic}
                  className={form.icon === ic ? "on" : ""}
                  onClick={() => set("icon")(ic)}
                >
                  <span className="lc-icons-art">{ICONS[ic]}</span>
                  <span>{ic}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lc-section">
            <Heading icon={<PinIcon size={20} />} title="Location details" />
            <div className="lc-two">
              <div className="lc-field">
                <label>
                  City / area <span className="lc-req">*</span>
                </label>
                <input
                  className={`lc-input ${errs.city ? "has-error" : ""}`}
                  value={form.city}
                  onChange={text("city")}
                  placeholder="Enter city or area name"
                />
                {errs.city && <span className="lc-error">{errs.city}</span>}
              </div>
              <div className="lc-field">
                <label>
                  State <span className="lc-req">*</span>
                </label>
                <input
                  className={`lc-input ${errs.state ? "has-error" : ""}`}
                  value={form.state}
                  onChange={text("state")}
                  placeholder="Enter state name"
                />
                {errs.state && <span className="lc-error">{errs.state}</span>}
              </div>
            </div>
            <div className="lc-field">
              <label>Tagline</label>
              <input
                className="lc-input"
                value={form.tagline}
                onChange={text("tagline")}
                placeholder="Enter a short line about this location"
              />
            </div>
            <div className="lc-field">
              <label>Full address</label>
              <input
                className="lc-input"
                value={form.address}
                onChange={text("address")}
                placeholder="Building, street, area and PIN code"
              />
            </div>
          </div>

          {/* Contact */}
          <div className="lc-section">
            <Heading icon={<PhoneIcon />} title="Contact" hint="Optional" />
            <div className="lc-two">
              <div className="lc-field">
                <label>Phone</label>
                <input
                  className="lc-input"
                  type="tel"
                  value={form.phone}
                  onChange={text("phone")}
                  placeholder="Enter office phone number"
                />
              </div>
              <div className="lc-field">
                <label>Email</label>
                <input
                  className="lc-input"
                  type="email"
                  value={form.email}
                  onChange={text("email")}
                  placeholder="Enter office email address"
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="lc-section">
            <Heading icon={<CheckCircleIcon size={20} />} title="Status" />
            <div className="lc-pills">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`${form.status === s ? "on" : ""} ${STATUS_CLASS[s]}`}
                  onClick={() => set("status")(s)}
                >
                  <span className="lc-dot" />
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* HQ */}
          <div className="lc-switch-row">
            <div>
              <strong>Mark as headquarters</strong>
              <small>Highlights this location as your HQ.</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!!form.isHQ}
              aria-label="Mark as headquarters"
              className={`lc-switch ${form.isHQ ? "on" : ""}`}
              onClick={() => set("isHQ")(!form.isHQ)}
            >
              <span />
            </button>
          </div>
        </div>

        <div className="lc-drawer-foot">
          <button
            className="lc-btn lc-btn-ghost"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            className="lc-btn lc-btn-primary"
            onClick={submit}
            disabled={saving}
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Add location"}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ───────────── Page ───────────── */
export default function Locations() {
  const [locs, setLocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStat, setFilterStat] = useState("All");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const showToast = (msg, type = "ok") => {
    clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const fetchLocs = async () => {
    setLoading(true);
    try {
      const r = await fetch(LOC_API());
      const d = await r.json();
      setLocs(Array.isArray(d.locations) ? d.locations : []);
    } catch (e) {
      console.error("Locations fetch error:", e);
      showToast("Failed to load locations", "err");
      setLocs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocs();
  }, []);

  const openAdd = () => {
    setEditTarget(null);
    setDrawerOpen(true);
  };
  const openEdit = (l) => {
    setEditTarget(l);
    setDrawerOpen(true);
  };
  const closeDrawer = () => setDrawerOpen(false);

  // returns true when saved, so the drawer only closes on success
  const handleSave = async (payload) => {
    const isEdit = !!editTarget?._id;
    try {
      const r = await fetch(
        isEdit ? `${LOC_API()}/${editTarget._id}` : LOC_API(),
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(payload),
        },
      );
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        showToast(d.message || "Save failed", "err");
        return false;
      }
      showToast(isEdit ? "Location updated." : "Location added.");
      fetchLocs();
      return true;
    } catch {
      showToast("Save failed", "err");
      return false;
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const r = await fetch(`${LOC_API()}/${deleteTarget._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!r.ok) throw new Error();
      showToast(`${deleteTarget.city} removed.`);
      setDeleteTarget(null);
      fetchLocs();
    } catch {
      showToast("Delete failed", "err");
    } finally {
      setDeleting(false);
    }
  };

  const counts = {
    total: locs.length,
    active: locs.filter((l) => l.status === "Active").length,
    soon: locs.filter((l) => l.status === "Coming Soon").length,
    inactive: locs.filter((l) => l.status === "Inactive").length,
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locs.filter((l) => {
      const mQ =
        !q ||
        l.city?.toLowerCase().includes(q) ||
        l.state?.toLowerCase().includes(q) ||
        (l.tagline || "").toLowerCase().includes(q);
      const mS = filterStat === "All" || l.status === filterStat;
      return mQ && mS;
    });
  }, [locs, search, filterStat]);

  // Stat cards — click to filter by status (same as ContactAdmin)
  const stats = [
    {
      key: "All",
      label: "Total locations",
      val: counts.total,
      tone: "neutral",
      Ic: PinIcon,
    },
    {
      key: "Active",
      label: "Active",
      val: counts.active,
      tone: "green",
      Ic: CheckCircleIcon,
    },
    {
      key: "Coming Soon",
      label: "Coming soon",
      val: counts.soon,
      tone: "amber",
      Ic: ClockIcon,
    },
    {
      key: "Inactive",
      label: "Inactive",
      val: counts.inactive,
      tone: "sky",
      Ic: PauseIcon,
    },
  ];

  const tabs = [
    { key: "All", n: counts.total },
    { key: "Active", n: counts.active },
    { key: "Coming Soon", n: counts.soon },
    { key: "Inactive", n: counts.inactive },
  ];

  const hasFilters = !!search.trim() || filterStat !== "All";
  const clearFilters = () => {
    setSearch("");
    setFilterStat("All");
  };

  return (
    <div className="lc-page">
      <style>{CSS}</style>

      {toast && (
        <div className={`lc-toast ${toast.type}`} role="status">
          <span className="lc-toast-dot" />
          {toast.msg}
        </div>
      )}

      {/* Header (sticky) */}
      <header className="lc-header">
        <div>
          <h1 className="lc-title">Manage your locations</h1>
          <p className="lc-subtitle">
            Control the offices and sites shown on your India map.
          </p>
        </div>
        <button className="lc-btn lc-btn-primary lc-add" onClick={openAdd}>
          <span className="lc-add-ic">
            <PlusIcon />
          </span>
          Add location
        </button>
      </header>

      {/* Stats (click to filter by status) */}
      <section className="lc-stats">
        {stats.map(({ key, label, val, tone, Ic }) => {
          const on = filterStat === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              className={`lc-stat tone-${tone} ${on ? "on" : ""} ${val === 0 ? "is-zero" : ""}`}
              onClick={() => setFilterStat(on || key === "All" ? "All" : key)}
            >
              <span className="lc-stat-ic">
                <Ic size={18} />
              </span>
              <span className="lc-stat-text">
                <span className="lc-stat-label">{label}</span>
                <span className="lc-stat-val">{val}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="lc-toolbar">
        <div className="lc-toolbar-row">
          <div className="lc-search">
            <SearchIcon />
            <input
              placeholder="Search by city, state or tagline"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                className="lc-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <CloseIcon size={14} />
              </button>
            )}
          </div>
        </div>
        <div className="lc-chips">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={filterStat === t.key ? "on" : ""}
              onClick={() => setFilterStat(t.key)}
            >
              {t.key}
              <span className="lc-chip-n">{t.n}</span>
            </button>
          ))}
        </div>
      </section>

      {!loading && (
        <div className="lc-countrow">
          <p className="lc-count">
            Showing <strong>{filtered.length}</strong> of {locs.length}{" "}
            locations
          </p>
          {hasFilters && (
            <button className="lc-link" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="lc-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="lc-skel">
              <div
                className="lc-shimmer"
                style={{ height: 150, borderRadius: 14 }}
              />
              <div
                className="lc-shimmer"
                style={{ height: 16, width: "60%" }}
              />
              <div
                className="lc-shimmer"
                style={{ height: 12, width: "40%" }}
              />
              <div
                className="lc-shimmer"
                style={{ height: 40, marginTop: 6 }}
              />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="lc-empty">
          <div className="lc-empty-icon">
            <PinIcon size={24} />
          </div>
          <h3>
            {locs.length === 0 ? "No locations yet" : "No locations found"}
          </h3>
          <p>
            {locs.length === 0
              ? "Add your first location to show it on the map."
              : "Try a different search or status."}
          </p>
          {locs.length === 0 ? (
            <button className="lc-btn lc-btn-primary" onClick={openAdd}>
              <PlusIcon /> Add location
            </button>
          ) : (
            <button className="lc-btn lc-btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <section className="lc-grid">
          {filtered.map((loc, i) => (
            <LocationCard
              key={loc._id}
              loc={loc}
              index={i}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
          <button className="lc-add-card" onClick={openAdd}>
            <span>
              <PlusIcon />
            </span>
            Add location
          </button>
        </section>
      )}

      <Drawer
        open={drawerOpen}
        onClose={closeDrawer}
        onSave={handleSave}
        initial={editTarget}
      />
      <ConfirmModal
        target={deleteTarget}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}

/* ───────────── Styles ───────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
html, body, #root { min-height: 100%; }
.lc-page, .lc-page *, .lc-overlay, .lc-overlay *, .lc-drawer, .lc-drawer * { font-family: 'Plus Jakarta Sans', -apple-system, 'Segoe UI', sans-serif !important; box-sizing: border-box; }
:where(.lc-page, .lc-overlay, .lc-drawer) :where(h1, h2, h3, h4, p) { margin: 0; }
.lc-page, .lc-overlay, .lc-drawer {
  --ink: #0F172A; --ink-2: #475569; --ink-3: #94A3B8;
  --line: #E3E6EE; --line-2: #EEF0F5;
  --brand: #4F46E5; --brand-dark: #4338CA; --brand-tint: #EEF0FF;
  --bg: #F3F4F8; --card: #FFFFFF; --soft: #F1F3F8; --chip: #F1F5F9; --hover: #F8FAFC;
  --solid: #0F172A; --on-solid: #FFFFFF; --modal-foot: #FCFCFE;
}
.lc-page {
  --pad-x: 36px; --pad-t: 32px;
  min-height: 100vh; height: auto; flex: 0 0 auto; width: 100%;
  background: var(--bg);
  box-shadow: 0 100vh 0 0 var(--bg), 0 200vh 0 0 var(--bg), 0 300vh 0 0 var(--bg);
  padding: var(--pad-t) var(--pad-x) 72px; color: var(--ink); position: relative; word-spacing: 0.04em;
}
/* Header (sticky) */
.lc-header { position: sticky; top: 0; z-index: 30; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: calc(var(--pad-t) * -1) calc(var(--pad-x) * -1) 22px; padding: 20px var(--pad-x) 16px; background: color-mix(in srgb, var(--bg) 90%, transparent); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.lc-title { font-size: 26px; font-weight: 700; letter-spacing: -0.01em; line-height: 1.2; color: var(--ink); }
.lc-subtitle { margin: 4px 0 0; font-size: 14px; color: var(--ink-2); font-weight: 500; }
/* Buttons */
.lc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; cursor: pointer; font-size: 13.5px; font-weight: 600; border-radius: 12px; padding: 0 16px; height: 40px; white-space: nowrap; text-decoration: none; transition: transform .18s ease, box-shadow .18s ease, background .18s ease, color .18s ease, opacity .18s; }
.lc-btn:focus-visible, .lc-close:focus-visible, .lc-chips button:focus-visible, .lc-stat:focus-visible, .lc-link:focus-visible, .lc-add-card:focus-visible, .lc-switch:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.lc-btn:disabled { opacity: .55; cursor: not-allowed; }
.lc-btn-primary { background: var(--brand); color: #fff; box-shadow: 0 6px 16px -4px rgba(79,70,229,.45); }
.lc-btn-primary:hover:not(:disabled) { background: var(--brand-dark); transform: translateY(-1px); box-shadow: 0 10px 22px -6px rgba(79,70,229,.55); }
.lc-btn-primary:active:not(:disabled) { transform: scale(.98); }
.lc-add { height: 48px; padding: 0 20px 0 6px; gap: 10px; font-size: 14px; border-radius: 999px; flex-shrink: 0; }
.lc-add-ic { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.18); }
.lc-btn-ghost { background: var(--card); color: var(--ink-2); border: 1px solid var(--line); }
.lc-btn-ghost:hover:not(:disabled) { background: var(--hover); color: var(--ink); }
.lc-btn-delete { background: #EF4444; color: #fff; box-shadow: 0 6px 16px -4px rgba(239,68,68,.45); }
.lc-btn-delete:hover:not(:disabled) { background: #DC2626; transform: translateY(-1px); }
.lc-btn-soft { background: var(--soft); color: var(--ink-2); }
.lc-btn-soft:hover:not(:disabled) { background: var(--line); color: var(--ink); }
.lc-btn-danger { background: rgba(239,68,68,.1); color: #EF4444; }
.lc-btn-danger:hover:not(:disabled) { background: #EF4444; color: #fff; }
.lc-grow { flex: 1; }
.lc-link { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; padding: 0; color: var(--ink); font-size: 13px; font-weight: 600; cursor: pointer; }
.lc-link:hover { text-decoration: underline; }
/* Stats */
.lc-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 230px)); justify-content: start; gap: 12px; margin-bottom: 20px; }
.lc-stat { display: flex; align-items: center; gap: 12px; text-align: left; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 12px 16px; cursor: pointer; color: inherit; transition: border-color .2s, box-shadow .2s; }
.lc-stat:hover { border-color: var(--ink-3); }
.lc-stat.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.lc-stat-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 12%, transparent); color: var(--c); flex-shrink: 0; }
.lc-stat-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.lc-stat-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); line-height: 1.2; }
.lc-stat-val { font-size: 22px; font-weight: 700; line-height: 1; color: var(--ink); }
.lc-stat.tone-neutral { --c: var(--ink-2); } .lc-stat.tone-green { --c: #16A34A; } .lc-stat.tone-amber { --c: #D97706; } .lc-stat.tone-sky { --c: #0284C7; }
.lc-stat.is-zero .lc-stat-ic, .lc-stat.is-zero .lc-stat-val { color: var(--ink-3); }
/* Toolbar */
.lc-toolbar { display: flex; flex-direction: column; gap: 14px; margin-bottom: 16px; }
.lc-toolbar-row { display: flex; gap: 12px; align-items: stretch; }
.lc-search { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 0 16px; height: 52px; color: var(--ink-3); transition: border-color .2s, box-shadow .2s, color .2s; }
.lc-search:focus-within { border-color: var(--ink-2); color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.lc-search svg { flex-shrink: 0; }
.lc-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: transparent; font-size: 14.5px; font-weight: 500; color: var(--ink); height: 100%; }
.lc-search input::placeholder { color: var(--ink-3); font-weight: 500; }
.lc-clear { border: 0; background: var(--chip); color: var(--ink-2); width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.lc-clear:hover { background: var(--line); }
.lc-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.lc-chips button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line); background: var(--card); color: var(--ink-2); font-size: 13px; font-weight: 600; height: 38px; padding: 0 8px 0 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .2s, color .2s, border-color .2s; }
.lc-chips button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink); }
.lc-chips button.on { background: var(--solid); border-color: var(--solid); color: var(--on-solid); }
.lc-chip-n { min-width: 22px; height: 22px; padding: 0 7px; border-radius: 999px; display: inline-grid; place-items: center; background: var(--chip); color: var(--ink-2); font-size: 11.5px; font-weight: 700; }
.lc-chips button.on .lc-chip-n { background: rgba(127,127,127,.28); color: var(--on-solid); }
.lc-countrow { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; margin-bottom: 14px; }
.lc-count { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.lc-count strong { color: var(--ink-2); }
/* Grid + cards */
.lc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 340px)); justify-content: start; gap: 20px; align-items: stretch; }
.lc-card { position: relative; min-width: 0; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 14px; transition: box-shadow .25s ease, border-color .25s ease; animation: lcRise .45s cubic-bezier(.2,.7,.2,1) backwards; }
.lc-card:hover { border-color: var(--ink-3); box-shadow: 0 16px 32px -20px rgba(0,0,0,.35); }
.lc-card:has(.lc-menu) { z-index: 6; }
.lc-card.is-hq { border-color: color-mix(in srgb, var(--brand) 55%, var(--line)); }
.lc-card.is-off .lc-avatar, .lc-card.is-off .lc-head-text, .lc-card.is-off .lc-media, .lc-card.is-off .lc-body { opacity: .6; }
.lc-card-head { display: flex; align-items: center; gap: 12px; }
.lc-avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--brand-tint); display: grid; place-items: center; flex-shrink: 0; }
.lc-avatar > span { width: 24px; height: 24px; display: block; }
.lc-head-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.lc-city { font-size: 16px; font-weight: 800; letter-spacing: -0.005em; line-height: 1.3; color: var(--ink); }
.lc-state { font-size: 12.5px; font-weight: 600; color: var(--ink-2); margin-top: 2px; }
.lc-media { aspect-ratio: 16 / 9; border-radius: 12px; overflow: hidden; background: var(--soft); flex-shrink: 0; }
.lc-media img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; }
.lc-body { flex: 1; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.lc-tag { font-size: 13.5px; line-height: 1.6; color: var(--ink-2); font-weight: 500; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.lc-muted { color: var(--ink-3); font-style: italic; font-size: 13px; }
.lc-info { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 7px; }
.lc-info li { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; line-height: 1.5; font-weight: 500; color: var(--ink-2); min-width: 0; overflow-wrap: anywhere; }
.lc-info li > span, .lc-info li > a { min-width: 0; }
.lc-info svg { color: var(--ink-3); flex-shrink: 0; margin-top: 2px; }
.lc-info a { color: inherit; text-decoration: none; }
.lc-info a:hover { color: var(--ink); text-decoration: underline; }
.lc-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-top: 12px; border-top: 1px solid var(--line-2); }
.lc-status, .lc-hq { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.lc-hq { color: var(--brand); }
.lc-dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; flex-shrink: 0; }
.st-active { color: #15803D; } .st-soon { color: #B45309; } .st-off { color: var(--ink-2); }
/* "⋯" menu */
.lc-menu-wrap { position: relative; flex-shrink: 0; margin-right: -6px; }
.lc-kebab { width: 34px; height: 34px; border: 0; background: transparent; border-radius: 10px; color: var(--ink-3); display: grid; place-items: center; cursor: pointer; }
.lc-kebab:hover, .lc-kebab[aria-expanded="true"] { background: var(--soft); color: var(--ink); }
.lc-kebab:focus-visible, .lc-menu button:focus-visible { outline: 2px solid var(--ink-2); outline-offset: 2px; }
.lc-menu { position: absolute; right: 0; top: calc(100% + 6px); min-width: 160px; background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 6px; box-shadow: 0 18px 40px -12px rgba(0,0,0,.35); z-index: 40; animation: lcFade .12s ease both; }
.lc-menu button { display: flex; align-items: center; gap: 10px; width: 100%; height: 40px; padding: 0 10px; border: 0; background: transparent; border-radius: 9px; font-size: 13.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-align: left; }
.lc-menu button:hover { background: var(--soft); color: var(--ink); }
.lc-menu button.danger { color: #EF4444; }
.lc-menu button.danger:hover { background: rgba(239,68,68,.1); }
.lc-add-card { min-height: 280px; border-radius: 20px; border: 1.5px dashed var(--line); background: transparent; color: var(--ink-3); font-size: 14px; font-weight: 600; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; transition: border-color .2s, color .2s, background .2s; animation: lcRise .45s ease both; }
.lc-add-card span { width: 44px; height: 44px; border-radius: 14px; background: var(--soft); display: grid; place-items: center; }
.lc-add-card:hover { border-color: var(--ink-3); background: var(--card); color: var(--ink); }
/* States */
.lc-skel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.lc-shimmer { background: linear-gradient(90deg, var(--chip) 25%, var(--line) 50%, var(--chip) 75%); background-size: 200% 100%; animation: lcShimmer 1.4s infinite; border-radius: 10px; }
.lc-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 72px 20px; background: var(--card); border: 1px dashed var(--line); border-radius: 22px; }
.lc-empty-icon { width: 56px; height: 56px; border-radius: 18px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 16px; }
.lc-empty h3 { margin: 0 0 6px; font-size: 17px; font-weight: 700; }
.lc-empty p { margin: 0 0 20px; font-size: 14px; color: var(--ink-2); max-width: 320px; line-height: 1.6; }
.lc-toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 9999; display: flex; align-items: center; gap: 10px; background: #0F172A; color: #fff; font-size: 13.5px; font-weight: 600; padding: 12px 18px; border-radius: 14px; box-shadow: 0 16px 40px -10px rgba(15,23,42,.45); max-width: calc(100vw - 32px); animation: lcToast .35s cubic-bezier(.2,.7,.2,1) both; }
.lc-toast-dot { width: 8px; height: 8px; border-radius: 50%; background: #22C55E; flex-shrink: 0; }
.lc-toast.err .lc-toast-dot { background: #F87171; }
/* Modal */
.lc-overlay { position: fixed; inset: 0; z-index: 1100; background: rgba(15,23,42,.5); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: lcFade .2s ease both; }
.lc-modal { background: var(--card); width: 100%; max-width: 420px; border-radius: 24px; overflow: hidden; box-shadow: 0 30px 80px -20px rgba(15,23,42,.45); animation: lcPop .3s cubic-bezier(.2,.7,.2,1) both; color: var(--ink); border: 1px solid var(--line); }
.lc-modal-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 24px 26px 16px; }
.lc-modal-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.lc-modal-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.lc-danger-text { color: #EF4444; }
.lc-modal-body { padding: 4px 26px 22px; }
.lc-confirm { font-size: 14.5px; line-height: 1.7; color: var(--ink-2); font-weight: 500; }
.lc-confirm strong { color: var(--ink); }
.lc-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 26px 22px; border-top: 1px solid var(--line-2); background: var(--modal-foot); }
.lc-modal-foot .lc-btn { height: 44px; padding: 0 22px; }
.lc-close { border: 0; background: var(--chip); color: var(--ink-2); width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; cursor: pointer; flex-shrink: 0; transition: background .15s; }
.lc-close:hover { background: var(--line); }
/* Drawer */
.lc-scrim { position: fixed; inset: 0; z-index: 998; background: rgba(15,23,42,.45); backdrop-filter: blur(5px); opacity: 0; pointer-events: none; transition: opacity .3s ease; }
.lc-scrim.open { opacity: 1; pointer-events: auto; }
.lc-drawer { position: fixed; top: 0; right: 0; height: 100%; z-index: 999; width: min(520px, 100vw); background: var(--card); border-left: 1px solid var(--line); display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s linear .38s; box-shadow: -24px 0 60px -20px rgba(15,23,42,.25); color: var(--ink); }
.lc-drawer.open { transform: none; visibility: visible; transition: transform .38s cubic-bezier(.32,.72,0,1), visibility 0s; }
.lc-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 24px 26px 18px; border-bottom: 1px solid var(--line-2); background: var(--hover); flex-shrink: 0; }
.lc-drawer-head h2 { margin: 0 0 4px; font-size: 20px; font-weight: 700; letter-spacing: -0.01em; }
.lc-drawer-head p { font-size: 13.5px; color: var(--ink-2); font-weight: 500; }
.lc-drawer-body { flex: 1; overflow-y: auto; padding: 22px 26px; display: flex; flex-direction: column; gap: 20px; }
.lc-drawer-foot { display: flex; gap: 10px; padding: 16px 26px 20px; border-top: 1px solid var(--line-2); background: var(--modal-foot); flex-shrink: 0; padding-bottom: max(20px, env(safe-area-inset-bottom)); }
.lc-drawer-foot .lc-btn { flex: 1; height: 46px; }
/* Forms */
.lc-field { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
.lc-field label { font-size: 13px; font-weight: 600; color: var(--ink); }
.lc-req { color: #EF4444; }
.lc-hint { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.lc-two { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.lc-input { width: 100%; height: 46px; padding: 0 14px; font-size: 14.5px; font-weight: 500; color: var(--ink); background: var(--hover); border: 1.5px solid var(--line); border-radius: 12px; outline: 0; transition: border-color .2s, box-shadow .2s, background .2s; }
.lc-input:focus { background: var(--card); border-color: var(--ink-2); box-shadow: 0 0 0 4px rgba(148,163,184,.18); }
.lc-input.has-error { border-color: #EF4444; }
.lc-input::placeholder { color: var(--ink-3); }
.lc-error { font-size: 12.5px; color: #EF4444; font-weight: 500; }
.lc-section { background: var(--hover); border: 1px solid var(--line-2); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 14px; }
.lc-section h4 { font-size: 14px; font-weight: 700; color: var(--ink); }
.lc-section .lc-input { background: var(--card); }
.lc-drop { width: 100%; border: 1.5px dashed var(--line); background: var(--hover); border-radius: 16px; padding: 24px 12px; display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; color: var(--ink-2); transition: border-color .2s, background .2s; }
.lc-drop:hover { border-color: var(--ink-2); background: var(--card); }
.lc-drop-icon { width: 48px; height: 48px; border-radius: 14px; background: var(--soft); color: var(--ink-2); display: grid; place-items: center; margin-bottom: 6px; }
.lc-drop strong { font-size: 14px; color: var(--ink); font-weight: 700; }
.lc-drop small { font-size: 12.5px; font-weight: 500; }
.lc-photo { position: relative; aspect-ratio: 16 / 9; flex-shrink: 0; border-radius: 16px; overflow: hidden; }
.lc-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
.lc-photo-actions { position: absolute; inset: 0; background: rgba(15,23,42,.5); display: flex; align-items: center; justify-content: center; gap: 10px; opacity: 0; transition: opacity .2s; }
.lc-photo:hover .lc-photo-actions, .lc-photo:focus-within .lc-photo-actions { opacity: 1; }
@media (hover: none) { .lc-photo-actions { opacity: 1; background: rgba(15,23,42,.35); } }
.lc-chip { display: inline-flex; align-items: center; gap: 6px; border: 0; height: 36px; padding: 0 14px; border-radius: 10px; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer; }
.lc-chip-main { background: var(--brand); } .lc-chip-red { background: #EF4444; }
.lc-icons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.lc-icons button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--hover); cursor: pointer; font-size: 12px; font-weight: 600; color: var(--ink-3); text-transform: capitalize; transition: all .2s; }
.lc-icons button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.lc-icons button.on { border-color: var(--ink); background: var(--soft); color: var(--ink); }
.lc-icons-art { width: 30px; height: 30px; display: block; }
.lc-pills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.lc-pills button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 42px; border-radius: 12px; border: 1.5px solid var(--line); background: var(--hover); color: var(--ink-3); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; white-space: nowrap; }
.lc-pills button:hover:not(.on) { border-color: var(--ink-3); color: var(--ink-2); }
.lc-pills button.on { border-color: currentColor; }
.lc-pills button.on.st-active { background: #DCFCE7; color: #15803D; }
.lc-pills button.on.st-soon { background: #FEF3C7; color: #B45309; }
.lc-pills button.on.st-off { background: var(--chip); color: var(--ink-2); }
.lc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 16px 18px; border-radius: 16px; background: var(--hover); border: 1px solid var(--line-2); }
.lc-switch-row strong { display: block; font-size: 14px; font-weight: 700; }
.lc-switch-row small { font-size: 12.5px; color: var(--ink-3); font-weight: 500; }
.lc-switch { position: relative; width: 46px; height: 26px; border-radius: 999px; border: 0; background: #CBD5E1; cursor: pointer; flex-shrink: 0; transition: background .25s; padding: 0; }
.lc-switch.on { background: var(--solid); }
.lc-switch span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--card); box-shadow: 0 1px 4px rgba(0,0,0,.25); transition: transform .25s cubic-bezier(.34,1.56,.64,1); }
.lc-switch.on span { transform: translateX(20px); }
/* Drawer form */
.lc-btn { border-radius: 999px; }
.lc-drawer { width: min(580px, 100vw); height: 100dvh; }
.lc-drawer-head { background: var(--card); align-items: center; }
.lc-drawer-head h2 { font-size: 23px; font-weight: 800; }
.lc-close { border-radius: 50%; width: 40px; height: 40px; }
.lc-drawer-body { background: var(--bg); gap: 14px; padding: 18px 22px; overscroll-behavior: contain; }
.lc-drawer-body > * { flex-shrink: 0; }
.lc-section { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 18px; gap: 16px; }
.lc-head { display: flex; align-items: center; gap: 12px; }
.lc-head-ic { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; background: var(--brand-tint); color: var(--brand); }
.lc-head-ic svg { width: 20px; height: 20px; }
.lc-head h3 { font-size: 17px; font-weight: 800; letter-spacing: -0.01em; line-height: 1.3; color: var(--ink); }
.lc-head p { font-size: 12.5px; font-weight: 500; color: var(--ink-2); margin-top: 2px; }
.lc-field label { font-size: 14px; font-weight: 700; }
.lc-input { height: 50px; border-radius: 14px; font-size: 16px; }
.lc-input::placeholder { font-size: 14px; }
.lc-section .lc-input { background: var(--hover); }
.lc-section .lc-input:focus { background: var(--card); }
.lc-drop { aspect-ratio: 16 / 9; justify-content: center; gap: 6px; padding: 12px; }
.lc-drop-icon { width: 54px; height: 54px; border-radius: 50%; background: var(--brand-tint); color: var(--brand); }
.lc-drop strong { font-size: 16px; font-weight: 800; }
.lc-chip { border-radius: 999px; height: 40px; padding: 0 18px; }
.lc-icons { gap: 10px; }
.lc-icons button { gap: 8px; padding: 14px 4px 12px; border-radius: 18px; font-size: 13px; font-weight: 700; color: var(--ink-2); min-width: 0; }
.lc-icons button.on { border: 2px solid var(--brand); background: var(--brand-tint); color: var(--ink); padding: 13.5px 3.5px 11.5px; }
.lc-icons-art { width: 44px; height: 44px; }
.lc-pills button { height: 46px; border-radius: 999px; min-width: 0; font-weight: 700; }
.lc-switch-row { background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 18px; }
.lc-switch-row strong { font-size: 16px; font-weight: 800; }
.lc-drawer-foot { background: var(--card); padding: 14px 22px max(16px, env(safe-area-inset-bottom)); }
.lc-drawer-foot .lc-btn { height: 52px; font-size: 15px; font-weight: 700; min-width: 0; }
.lc-avatar > span { width: 28px; height: 28px; }
/* Dark mode */
:root[data-theme="dark"] .lc-page, :root[data-theme="dark"] .lc-overlay, :root[data-theme="dark"] .lc-drawer {
  --ink: #F2F2F2; --ink-2: #A8A8A8; --ink-3: #737373; --line: #2C2C2C; --line-2: #242424;
  --brand: #818CF8; --brand-dark: #6366F1; --brand-tint: rgba(129,140,248,.16);
  --bg: #050505; --card: #151515; --soft: #202020; --chip: #202020; --hover: #1B1B1B;
  --solid: #F2F2F2; --on-solid: #0A0A0A; --modal-foot: #111111;
}
:root[data-theme="dark"] .lc-btn-primary { background: #6366F1; }
:root[data-theme="dark"] .lc-avatar { background: var(--soft); }
:root[data-theme="dark"] .lc-btn-primary:hover:not(:disabled) { background: #5558E6; }
:root[data-theme="dark"] .lc-toast { background: #262626; }
:root[data-theme="dark"] .lc-overlay, :root[data-theme="dark"] .lc-scrim { background: rgba(0,0,0,.65); }
:root[data-theme="dark"] .lc-card:hover { box-shadow: 0 16px 32px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .lc-drawer { box-shadow: -24px 0 60px -20px rgba(0,0,0,.8); }
:root[data-theme="dark"] .lc-stat.tone-green { --c: #4ADE80; } :root[data-theme="dark"] .lc-stat.tone-amber { --c: #FBBF24; } :root[data-theme="dark"] .lc-stat.tone-sky { --c: #7DD3FC; }
:root[data-theme="dark"] .st-active { color: #4ADE80; } :root[data-theme="dark"] .st-soon { color: #FBBF24; }
:root[data-theme="dark"] .lc-pills button.on.st-active { background: rgba(34,197,94,.14); color: #4ADE80; }
:root[data-theme="dark"] .lc-pills button.on.st-soon { background: rgba(245,158,11,.14); color: #FBBF24; }
:root[data-theme="dark"] .lc-switch { background: #3A3A3A; }
/* Animations */
@keyframes lcRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes lcFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes lcPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
@keyframes lcSheet { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes lcToast { from { opacity: 0; transform: translate(-50%, -12px); } to { opacity: 1; transform: translate(-50%, 0); } }
@keyframes lcShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
/* Responsive */
@media (max-width: 1024px) { .lc-page { --pad-x: 24px; --pad-t: 28px; } .lc-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .lc-page { --pad-x: 14px; --pad-t: 16px; padding-bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
  .lc-header { flex-wrap: wrap; gap: 10px; padding-top: 14px; padding-bottom: 12px; margin-bottom: 14px; }
  .lc-title { font-size: 21px; font-weight: 800; } .lc-subtitle { display: none; }
  .lc-add { height: 42px; padding: 0 16px 0 5px; gap: 8px; font-size: 13px; margin-left: auto; }
  .lc-add-ic { width: 32px; height: 32px; }
  .lc-stats { gap: 8px; margin-bottom: 14px; }
  .lc-stat { padding: 10px; gap: 10px; border-radius: 14px; }
  .lc-stat-ic { width: 34px; height: 34px; border-radius: 50%; }
  .lc-stat-label { font-size: 11.5px; } .lc-stat-val { font-size: 19px; font-weight: 800; }
  .lc-toolbar { gap: 10px; margin-bottom: 10px; }
  .lc-search { height: 46px; border-radius: 14px; }
  .lc-chips { gap: 6px; }
  .lc-chips button { height: 34px; font-size: 12.5px; gap: 6px; padding: 0 6px 0 12px; }
  .lc-countrow { min-height: 0; margin-bottom: 12px; }
  .lc-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .lc-card { padding: 14px; border-radius: 16px; }
  .lc-add-card { min-height: 52px; flex-direction: row; border-radius: 14px; gap: 8px; }
  .lc-add-card span { width: 28px; height: 28px; border-radius: 9px; }
  .lc-overlay { align-items: flex-end; padding: 0; }
  .lc-modal { max-width: 100%; border-radius: 24px 24px 0 0; animation-name: lcSheet; }
  .lc-modal-head, .lc-modal-body, .lc-modal-foot { padding-left: 20px; padding-right: 20px; }
  .lc-modal-foot .lc-btn { flex: 1; }
  .lc-drawer { width: 100vw; height: 100dvh; }
  .lc-drawer-head, .lc-drawer-body, .lc-drawer-foot { padding-left: 14px; padding-right: 14px; }
  .lc-two { grid-template-columns: 1fr; }
  .lc-drawer-body { padding-top: 12px; padding-bottom: 12px; gap: 12px; }
  .lc-section, .lc-switch-row { padding: 14px; border-radius: 18px; }
  .lc-icons { gap: 6px; }
  .lc-icons-art { width: 38px; height: 38px; }
  .lc-pills { gap: 6px; }
  .lc-pills button { font-size: 12px; gap: 5px; padding: 0 4px; }
}
@media (max-width: 380px) {
  .lc-icons { grid-template-columns: repeat(2, 1fr); }
  .lc-pills button { font-size: 11.5px; }
  .lc-pills .lc-dot { display: none; }
}
@media (prefers-reduced-motion: reduce) { .lc-page *, .lc-overlay *, .lc-drawer *, .lc-scrim { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;
