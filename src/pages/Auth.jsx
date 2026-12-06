import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, fieldMessage } from "../api.js";
import { PasswordField } from "../icons.jsx";
import { useSession, isStaff } from "../session.jsx";

export function LoginPage() {
  const { user, login } = useSession();
  const [params] = useSearchParams();
  const next = params.get("next") || "/portal";
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [resent, setResent] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });
  const [resendEmail, setResendEmail] = useState("");
  const [wait, setWait] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (next.startsWith("/admin") && isStaff(user)) navigate(next, { replace: true });
    else navigate(isStaff(user) ? "/admin" : "/portal", { replace: true });
  }, [user, next, navigate]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setWait(true);
    try {
      const result = await api("/api/auth/login", { method: "POST", body: form, auth: false });
      login(result.token, result.user);
      if (next.startsWith("/admin") && !isStaff(result.user)) navigate("/portal");
      else navigate(isStaff(result.user) && next === "/portal" ? "/admin" : next);
    } catch (err) {
      setError(err.status === 403 ? "Confirm your email first. Use the resend form under this one if the message did not arrive." : fieldMessage(err));
      setWait(false);
    }
  }

  async function resend(event) {
    event.preventDefault();
    try {
      const result = await api("/api/auth/resend", { method: "POST", body: { email: resendEmail }, auth: false });
      setResent(result.message);
    } catch (err) {
      setResent(err.message);
    }
  }

  const staffEntry = next.startsWith("/admin");

  return (
    <div className="auth-layout">
      <div className="auth-visual">
        <img className="cover" src="/slider.jpg" alt="" />
        <div className="veil">
          <Link className="brand" to="/"><img src="/logo.png" alt="Hustle Is Practical" /></Link>
          <div>
            <h1>{staffEntry ? "Staff desk." : "Client access."}</h1>
            <p>{staffEntry ? "Admins sign in with an account the super admin created. There is no staff sign-up." : "Courses, signals and exchange requests in one portal. Staff continue to the desk."}</p>
          </div>
        </div>
      </div>
      <div className="auth-form">
        <h1>Sign in</h1>
        <form onSubmit={submit}>
          {error && <div className="error">{error}</div>}
          <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
          <PasswordField label="Password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          <div className="form-actions"><button className="btn" type="submit" disabled={wait}>{wait ? "Signing in" : "Sign in"}</button></div>
        </form>
        {!staffEntry && <p className="fine">No account yet? <Link to="/register">Create one</Link>.</p>}
        {!staffEntry && (
        <form onSubmit={resend}>
          <p className="kicker">Did the confirmation email miss you?</p>
          {resent && <div className="note">{resent}</div>}
          <label>Email<input type="email" required value={resendEmail} onChange={(event) => setResendEmail(event.target.value)} /></label>
          <div className="form-actions"><button className="btn ghost" type="submit">Resend</button></div>
        </form>
        )}
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  function set(key) {
    return (event) => setForm({ ...form, [key]: event.target.value });
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setSentTo("");
    const email = form.email.trim();
    try {
      const result = await api("/api/auth/register", { method: "POST", body: form, auth: false });
      if (!result.emailSent) {
        setError(result.message || "The confirmation email could not be sent.");
        return;
      }
      setSentTo(email);
      setForm({ firstName: "", lastName: "", email: "", phone: "", password: "" });
    } catch (err) {
      setError(fieldMessage(err));
    }
  }
  return (
    <div className="auth-layout">
      <div className="auth-visual">
        <img className="cover" src="/slider2.jpg" alt="" />
        <div className="veil">
          <Link className="brand" to="/"><img src="/logo.png" alt="Hustle Is Practical" /></Link>
          <div>
            <h1>Open an account.</h1>
            <p>We email you a confirmation link. After you confirm, sign in with the same email and password.</p>
          </div>
        </div>
      </div>
      <div className="auth-form">
        {sentTo ? (
          <>
            <h1>Check your email</h1>
            <p>We sent a confirmation message to <strong>{sentTo}</strong>.</p>
            <p>Open that email and press confirm. Then come back and sign in. The link lasts 24 hours.</p>
            <p className="form-actions"><Link className="btn" to="/login">Sign in</Link></p>
          </>
        ) : (
          <>
            <h1>Your details</h1>
            <form onSubmit={submit}>
              {error && <div className="error">{error}</div>}
              <div className="row2">
                <label>First name<input required value={form.firstName} onChange={set("firstName")} /></label>
                <label>Last name<input required value={form.lastName} onChange={set("lastName")} /></label>
              </div>
              <label>Email<input type="email" required value={form.email} onChange={set("email")} /></label>
              <label>Mobile<input required value={form.phone} onChange={set("phone")} placeholder="081 000 0000" /></label>
              <PasswordField label="Password" required minLength={8} value={form.password} onChange={set("password")} />
              <div className="form-actions"><button className="btn" type="submit">Create account</button></div>
            </form>
            <p className="fine">Already confirmed? <Link to="/login">Sign in</Link>.</p>
          </>
        )}
      </div>
    </div>
  );
}

export function VerifyPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [state, setState] = useState({ title: "Confirming your email", text: "One moment.", ok: false, ready: false });
  useEffect(() => {
    let live = true;
    api("/api/auth/verify?token=" + encodeURIComponent(token), { auth: false })
      .then(() => {
        if (live) setState({ title: "Email confirmed", text: "Your account is open. Sign in with the email and password you chose.", ok: true, ready: true });
      })
      .catch((err) => {
        if (live) setState({ title: "This link did not confirm", text: err.message, ok: false, ready: true });
      });
    return () => { live = false; };
  }, [token]);
  return (
    <main className="verify-page">
      <div className="verify-card">
        <Link className="brand" to="/"><img src="/logo.png" alt="Hustle Is Practical" /></Link>
        <h1>{state.title}</h1>
        <p className={state.ok || !state.ready ? "" : "error"}>{state.text}</p>
        {state.ok && <p><Link className="btn" to="/login">Sign in</Link></p>}
        {state.ready && !state.ok && <p><Link className="btn quiet" to="/login">Back to sign in</Link></p>}
      </div>
    </main>
  );
}
