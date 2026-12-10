import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hook/useAuth";

/* ─────────────────────────────────────────────────────────
   ASSETS — files live in src/assets and are imported.
   Change the file names below if yours are different.
   ───────────────────────────────────────────────────────── */
import logoImg from "../assets/hero.png"; // your logo (top-left)
import sideImg from "../assets/login.jpg"; // right-side image

const LOGO_SRC = logoImg;
const SIDE_IMAGE_SRC = sideImg;

export default function LoginPage() {
  const { login, admin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (admin) navigate("/dashboard", { replace: true });
  }, [admin, navigate]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result?.ok === false) {
        setError(result.error || "Invalid credentials.");
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .lp, .lp * { box-sizing: border-box; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
        .lp h1, .lp p { margin: 0; }

        :root { --lp-blue: #2B3AE7; --lp-ink: #111827; --lp-muted: #6b7280; --lp-line: #e5e7eb; }

        /* Blue page with a white card inset from the edges */
        .lp {
          display: flex; align-items: center; justify-content: center;
          height: 100vh; height: 100dvh; width: 100%;
          background: var(--lp-blue); padding: clamp(12px, 3.5vw, 52px);
        }
        .lp-card {
          display: flex; width: 100%; max-width: 1240px; height: 100%; max-height: 860px;
          background: #fff; overflow: hidden;
        }

        /* ───── Form column ───── */
        .lp-left {
          flex: 1 1 0; min-width: 0; min-height: 0; display: flex; flex-direction: column;
          padding: 36px clamp(28px, 6vw, 88px); overflow-y: auto;
        }
        .lp-logo-wrap { height: 48px; display: flex; align-items: center; flex-shrink: 0; }
        .lp-logo-img { height: 100%; width: auto; max-width: 180px; object-fit: contain; display: block; }
        .lp-logo-ph {
          height: 100%; min-width: 140px; padding: 0 14px; border: 1.5px dashed #d1d5db;
          border-radius: 6px; display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 500; color: var(--lp-muted);
        }

        .lp-center { flex: 1; display: flex; align-items: center; padding: 32px 0; }
        .lp-form { width: 100%; max-width: 430px; }

        .lp-title {
          font-size: clamp(28px, 3vw, 36px); font-weight: 800; color: var(--lp-ink);
          letter-spacing: -0.01em; line-height: 1.15; text-transform: uppercase;
        }
        .lp-sub { margin-top: 14px !important; font-size: 15px; line-height: 1.6; color: var(--lp-muted); }

        .lp-fields { margin-top: 44px; display: flex; flex-direction: column; gap: 22px; }
        .lp-field { display: flex; flex-direction: column; gap: 10px; }
        .lp-label { font-size: 14px; font-weight: 500; color: var(--lp-muted); }

        .lp-input-wrap { position: relative; }
        .lp-input {
          width: 100%; height: 54px; padding: 0 20px; font-size: 15px; font-weight: 500;
          color: var(--lp-ink); background: #fff; border: 1px solid var(--lp-line);
          border-radius: 6px; outline: none; transition: border-color .2s ease, box-shadow .2s ease;
        }
        .lp-input::placeholder { color: #a3a9b5; font-weight: 400; }
        .lp-input:focus { border-color: var(--lp-blue); box-shadow: 0 0 0 3px rgba(43,58,231,.12); }
        .lp-input--pw { padding-right: 52px; }

        .lp-eye {
          position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
          width: 40px; height: 40px; border: none; background: none; cursor: pointer;
          color: #9ca3af; display: flex; align-items: center; justify-content: center; border-radius: 50%;
        }
        .lp-eye:hover { color: var(--lp-ink); }
        .lp-eye:focus-visible { outline: 2px solid var(--lp-blue); }

        /* Button: constant blue, no hover colour change */
        .lp-btn {
          margin-top: 32px; width: 100%; height: 54px; border: none; border-radius: 999px;
          background: var(--lp-blue); color: #fff; font-size: 15px; font-weight: 600;
          letter-spacing: .01em; cursor: pointer;
        }
        .lp-btn:hover:not(:disabled), .lp-btn:active:not(:disabled) { background: var(--lp-blue); }
        .lp-btn:focus-visible { outline: 3px solid rgba(43,58,231,.35); outline-offset: 3px; }
        .lp-btn:disabled { opacity: .7; cursor: not-allowed; }

        .lp-error {
          margin-top: 24px; padding: 12px 14px; border-radius: 6px; background: #fef2f2;
          border: 1px solid #fecaca; color: #b91c1c; font-size: 14px; line-height: 1.4;
          display: flex; align-items: flex-start; gap: 8px;
        }

        .lp-foot { font-size: 13px; color: #9ca3af; flex-shrink: 0; }

        @keyframes lpSpin { to { transform: rotate(360deg); } }

        /* ───── Image column: fills the full height of the card, edge to edge ───── */
        .lp-right { flex: 0 0 48%; position: relative; min-width: 0; background: #fff; }
        .lp-side-img {
          position: absolute; inset: 0; width: 100%; height: 100%;
          padding: clamp(16px, 3vw, 48px);
          /* contain = whole illustration always visible at any size.
             For a full-bleed photo, change to: object-fit: cover; padding: 0; */
          object-fit: contain; object-position: center; display: block;
        }
        .lp-side-ph {
          position: absolute; inset: 0; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 8px; text-align: center; padding: 24px;
          border: 2px dashed #b9bffa; color: #5a66d6;
        }
        .lp-side-ph strong { font-size: 18px; font-weight: 700; }
        .lp-side-ph span { font-size: 14px; color: #7b85dd; }

        /* ───── Responsive ───── */
        @media (max-width: 1024px) {
          .lp-right { flex-basis: 44%; }
          .lp-left { padding: 32px 32px; }
        }
        @media (max-width: 860px) {
          .lp { height: auto; min-height: 100dvh; padding: 0; background: #fff; align-items: stretch; }
          .lp-card { max-height: none; height: auto; min-height: 100dvh; }
          .lp-right { display: none; }
          .lp-left { padding: 24px 20px; overflow-y: visible; }
          .lp-center { align-items: flex-start; padding-top: 40px; }
          .lp-form { max-width: 440px; margin: 0 auto; }
        }
        @media (max-width: 480px) {
          .lp-fields { margin-top: 32px; }
          .lp-input, .lp-btn { height: 52px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lp *, .lp *::before, .lp *::after { animation: none !important; transition-duration: .01ms !important; }
        }
      `}</style>

      <div className="lp">
        <div className="lp-card">
          {/* ── LEFT: form ── */}
          <div className="lp-left">
            <div className="lp-logo-wrap">
              {logoFailed ? (
                <div className="lp-logo-ph">Logo not found</div>
              ) : (
                <img
                  src={LOGO_SRC}
                  alt="Accelia"
                  className="lp-logo-img"
                  onError={() => setLogoFailed(true)}
                />
              )}
            </div>

            <div className="lp-center">
              <div className="lp-form">
                <h1 className="lp-title">Welcome back</h1>
                <p className="lp-sub">Sign in to access your dashboard.</p>

                {error && (
                  <div role="alert" className="lp-error">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="#dc2626"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    >
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                    </svg>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="lp-fields">
                    <div className="lp-field">
                      <label htmlFor="lp-email" className="lp-label">
                        Email
                      </label>
                      <input
                        id="lp-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="lp-input"
                      />
                    </div>

                    <div className="lp-field">
                      <label htmlFor="lp-password" className="lp-label">
                        Password
                      </label>
                      <div className="lp-input-wrap">
                        <input
                          id="lp-password"
                          type={showPw ? "text" : "password"}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setError("");
                          }}
                          placeholder="Enter your password"
                          autoComplete="current-password"
                          className="lp-input lp-input--pw"
                        />
                        <button
                          type="button"
                          className="lp-eye"
                          aria-label={
                            showPw ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowPw(!showPw)}
                        >
                          {showPw ? (
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M12 5C7 5 2.7 8.1 1 12.5 2.7 16.9 7 20 12 20s9.3-3.1 11-7.5C21.3 8.1 17 5 12 5zm0 12.5a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z" />
                            </svg>
                          ) : (
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            >
                              <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="lp-btn">
                    {loading ? (
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 10,
                        }}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="white"
                          strokeWidth="2.5"
                          style={{ animation: "lpSpin .8s linear infinite" }}
                        >
                          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                          <path d="M12 2a10 10 0 0110 10" />
                        </svg>
                        Signing in...
                      </span>
                    ) : (
                      "Login"
                    )}
                  </button>
                </form>
              </div>
            </div>

            <p className="lp-foot">
              © 2026 Accelia Clinical Solutions. All rights reserved.
            </p>
          </div>

          {/* ── RIGHT: image ── */}
          <div className="lp-right" aria-hidden="true">
            {imageFailed ? (
              <div className="lp-side-ph">
                <strong>Image placeholder</strong>
                <span>Add your image to src/assets</span>
              </div>
            ) : (
              <img
                src={SIDE_IMAGE_SRC}
                alt=""
                className="lp-side-img"
                onError={() => setImageFailed(true)}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
