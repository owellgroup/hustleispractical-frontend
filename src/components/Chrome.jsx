import { createContext, useContext, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { api, subscribeBusy } from "../api.js";
import { Icon } from "../icons.jsx";
import { useSession, isStaff } from "../session.jsx";

const DeskContext = createContext(null);
export function useDesk() {
  return useContext(DeskContext);
}

export function BusyWidget() {
  const [busy, setBusy] = useState(false);
  useEffect(() => subscribeBusy((count) => setBusy(count > 0)), []);
  if (!busy) return null;
  return (
    <div className="busy-widget" role="status" aria-live="polite">
      <span className="loader" />
      Working
    </div>
  );
}

export function PageLoader({ label }) {
  return (
    <div className="page-loader" role="status">
      <span className="loader" />
      <p>{label || "Loading"}</p>
    </div>
  );
}

export function PublicLayout() {
  const [desk, setDesk] = useState(null);
  useEffect(() => {
    api("/api/public/desk", { auth: false }).then(setDesk).catch(() => {});
  }, []);
  return (
    <DeskContext.Provider value={desk}>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </DeskContext.Provider>
  );
}

export function SiteHeader() {
  const desk = useDesk();
  const { user, logout } = useSession();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  return (
    <header className="mast">
      <div className="utility">
        <div className="wrap utility-inner">
          <span>Namibia · {desk?.city || "Windhoek"}</span>
          <span className="utility-links">
            <a href={"tel:" + (desk?.supportPhone || "+264818942229")}>{desk?.supportPhone || "+264 81 894 2229"}</a>
            <a data-email href={"mailto:" + (desk?.supportEmail || "info@hustleispractical.com")}>{desk?.supportEmail || "info@hustleispractical.com"}</a>
          </span>
        </div>
      </div>
      <div className={open ? "nav is-open" : "nav"}>
        <Link className="brand" to="/" onClick={() => setOpen(false)}><img src="/logo.png" alt="Hustle Is Practical" /></Link>
        <button className="nav-toggle" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}><Icon name="menu" /> Menu</button>
        <nav className="nav-links" onClick={() => setOpen(false)}>
          <NavLink to="/courses"><Icon name="book" /> Courses</NavLink>
          <NavLink to="/signals"><Icon name="signal" /> Forex signals</NavLink>
          <NavLink to="/brokers"><Icon name="brokers" /> Brokers</NavLink>
          <NavLink to="/copy-trading"><Icon name="copy" /> Copy trading</NavLink>
          <NavLink to="/calendar"><Icon name="calendar" /> Economic calendar</NavLink>
          <NavLink to="/exchange"><Icon name="exchange" /> Crypto exchange</NavLink>
          {!user && <Link to="/login"><Icon name="user" /> Sign in</Link>}
          {!user && <Link className="btn" to="/register"><Icon name="user" /> Open an account</Link>}
          {isStaff(user) && <Link to="/admin"><Icon name="desk" /> Desk</Link>}
          {user && <Link to="/portal"><Icon name="home" /> Portal</Link>}
          {user && <button className="btn quiet" type="button" onClick={() => { logout(); navigate("/"); }}><Icon name="logout" /> Sign out</button>}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const desk = useDesk();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src="/logo.png" alt="Hustle Is Practical" />
            <p>Building knowledge. Exploring markets. Creating opportunities.</p>
          </div>
          <div>
            <h3>Services</h3>
            <Link to="/courses"><Icon name="book" /> Courses</Link>
            <Link to="/signals"><Icon name="signal" /> Forex signals</Link>
            <Link to="/brokers"><Icon name="brokers" /> Brokers</Link>
            <Link to="/copy-trading"><Icon name="copy" /> Copy trading</Link>
            <Link to="/calendar"><Icon name="calendar" /> Economic calendar</Link>
            <Link to="/exchange"><Icon name="exchange" /> Crypto exchange</Link>
            <Link to="/portal"><Icon name="home" /> Client portal</Link>
          </div>
          <div>
            <h3>Desk</h3>
            <p>{desk?.city || "Windhoek"}, Namibia</p>
            <p><a href={"tel:" + (desk?.supportPhone || "")}><Icon name="phone" /> {desk?.supportPhone || "+264 81 894 2229"}</a></p>
            <p><a href={"mailto:" + (desk?.supportEmail || "info@hustleispractical.com")}><Icon name="mail" /> {desk?.supportEmail || "info@hustleispractical.com"}</a></p>
          </div>
        </div>
        <div className="footer-legal">
          <p>Trading forex, crypto and other instruments can lose you money. Courses and signals are this desk’s view, not a promise of profit.</p>
          <p className="powered">Powered by <img src="/owellgraphics-logo-CsB7UbIL.png" alt="Owell Graphics" /></p>
        </div>
      </div>
    </footer>
  );
}

const portalLinks = [
  ["", "Home", "home"],
  ["courses", "Courses", "book"],
  ["signals", "Signals", "signal"],
  ["payments", "Receipts", "receipt"],
  ["exchange", "Exchange", "exchange"],
  ["copy", "Copy trading", "copy"],
  ["settings", "Settings", "settings"]
];

const adminLinks = [
  ["", "Overview", "desk"],
  ["courses", "Courses", "book"],
  ["proofs", "Receipts", "receipt"],
  ["signals", "Signals", "signal"],
  ["sms", "SMS", "sms"],
  ["exchange", "Exchange", "exchange"],
  ["users", "Clients", "users"],
  ["copy", "Copy trading", "copy"],
  ["staff", "Admins", "shield"],
  ["settings", "Settings", "settings"]
];

export function DeskShell({ kind, children }) {
  const { user, logout } = useSession();
  const navigate = useNavigate();
  const links = kind === "admin" ? adminLinks : portalLinks;
  const root = kind === "admin" ? "/admin" : "/portal";
  return (
    <div className="shell">
      <aside className="rail">
        <Link className="brand" to="/"><img src="/logo.png" alt="Hustle Is Practical" /></Link>
        {links.map(([path, label, icon]) => (
          <NavLink key={label} to={path ? root + "/" + path : root} end={!path}><Icon name={icon} /> {label}</NavLink>
        ))}
        <button className="out" type="button" onClick={() => { logout(); navigate("/"); }}><Icon name="logout" /> Sign out</button>
      </aside>
      <div className="workspace">
        <div className="workspace-bar">
          <p>{user ? user.firstName + " " + user.lastName : ""}</p>
          <span className="workspace-actions">
            <Link to="/">Website</Link>
            <button className="btn quiet" type="button" onClick={() => { logout(); navigate("/"); }}><Icon name="logout" /> Sign out</button>
          </span>
        </div>
        <main className="workspace-main">{children}</main>
      </div>
    </div>
  );
}
