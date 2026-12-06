import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api, apiBlob, coverUrl, fieldMessage, money, topicUrl, when } from "../api.js";
import { DeskShell } from "../components/Chrome.jsx";
import { useSession } from "../session.jsx";
import { SignalTable } from "./Portal.jsx";
import { PasswordField } from "../icons.jsx";

export function AdminLayout() {
  return <DeskShell kind="admin"><Outlet /></DeskShell>;
}

export function AdminHome() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/admin/dashboard").then(setData).catch((err) => setError(err.message));
  }, []);
  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="fine">Loading the desk.</p>;
  const stats = [
    [data.pendingProofs, "Receipts waiting"],
    [data.openCrypto, "New exchange requests"],
    [data.activeSignalMembers, "Active signal seats"],
    [data.users, "Accounts"],
    [data.courses, "Courses"],
    [data.signals, "Signals posted"]
  ];
  return (
    <>
      <p className="kicker">Admin</p>
      <h1>Desk</h1>
      <div className="stat-row">{stats.map(([value, label]) => <article className="stat" key={label}><b>{value}</b><span>{label}</span></article>)}</div>
      <p className="panel">{data.smsConfigured ? (data.smsTestMode ? "SMSPortal is connected in test mode. Phones will not be texted until test mode is off." : "SMSPortal is live.") : "SMSPortal credentials are not set. Add SMS_CLIENT_ID and SMS_API_SECRET, then restart the API."}</p>
    </>
  );
}

export function AdminCourses() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api("/api/admin/courses").then(setRows); }, []);
  return (
    <>
      <p className="kicker">Courses</p>
      <h1>Lessons</h1>
      <p><Link className="btn" to="/admin/courses/new">New course</Link></p>
      <div className="course-list">
        {rows.map((course) => (
          <Link className="course-row" key={course.id} to={"/admin/courses/" + course.id}>
            {course.hasCover && course.published ? <img src={coverUrl(course.id)} alt="" /> : course.hasCover ? <CoverFallback course={course} /> : <img src="/slider.jpg" alt="" />}
            <div>
              <span className="stamp">{course.published ? (course.free ? "Free" : money(course.priceNad)) : "Draft"}</span>
              <h3>{course.title}</h3>
              <p>{course.summary}</p>
              <p className="fine">{(course.topics || []).length} topics</p>
              <div className="topic-row">
                {(course.topics || []).filter((topic) => topic.hasImage).slice(0, 4).map((topic) => (
                  <img className="topic-chip" key={topic.id} src={topicUrl(course.id, topic.id)} alt="" />
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function CoverFallback({ course }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (!course.hasCover) return;
    apiBlob("/api/admin/courses/" + course.id + "/cover").then((blob) => setSrc(URL.createObjectURL(blob))).catch(() => {});
  }, [course.id, course.hasCover]);
  if (src) return <img src={src} alt="" />;
  return <div className="ph">{course.title.slice(0, 1)}</div>;
}

export function AdminCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const blank = { title: "", body: "", file: null, preview: "" };
  const [form, setForm] = useState({ title: "", summary: "", description: "", details: "", free: true, priceNad: "", published: true });
  const [topics, setTopics] = useState([blank]);
  const [cover, setCover] = useState(null);
  const [media, setMedia] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!id) return;
    api("/api/admin/courses/" + id).then(async (course) => {
      setForm({ title: course.title, summary: course.summary, description: course.description, details: course.details || "", free: course.free, priceNad: course.priceNad ?? "", published: course.published });
      const loaded = [];
      for (const topic of course.topics || []) {
        let preview = "";
        if (topic.hasImage) {
          try { preview = URL.createObjectURL(await apiBlob("/api/admin/courses/" + id + "/topics/" + topic.id + "/image")); } catch { preview = ""; }
        }
        loaded.push({ id: topic.id, title: topic.title, body: topic.body, file: null, preview });
      }
      setTopics(loaded.length ? loaded : [blank]);
    });
  }, [id]);

  function patchTopic(index, patch) {
    setTopics((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  }

  async function save(event) {
    event.preventDefault();
    setNote("");
    const payload = {
      ...form,
      priceNad: form.free || form.priceNad === "" ? null : Number(form.priceNad),
      topics: topics.map((topic, index) => ({ id: topic.id || null, title: topic.title, body: topic.body, position: index + 1 }))
    };
    try {
      const saved = id
        ? await api("/api/admin/courses/" + id, { method: "PUT", body: payload })
        : await api("/api/admin/courses", { method: "POST", body: payload });
      if (cover) {
        const data = new FormData();
        data.append("file", cover);
        await api("/api/admin/courses/" + saved.id + "/cover", { method: "POST", form: data });
      }
      if (media) {
        const data = new FormData();
        data.append("file", media);
        await api("/api/admin/courses/" + saved.id + "/media", { method: "POST", form: data });
      }
      for (let index = 0; index < topics.length; index += 1) {
        if (!topics[index].file || !saved.topics[index]) continue;
        const data = new FormData();
        data.append("file", topics[index].file);
        await api("/api/admin/courses/" + saved.id + "/topics/" + saved.topics[index].id + "/image", { method: "POST", form: data });
      }
      navigate("/admin/courses");
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }

  async function remove() {
    if (!id || !confirm("Delete this course?")) return;
    await api("/api/admin/courses/" + id, { method: "DELETE" });
    navigate("/admin/courses");
  }

  return (
    <>
      <p className="kicker">Course</p>
      <h1>{id ? "Edit the lesson" : "Write the lesson"}</h1>
      <form className="panel" onSubmit={save}>
        {note && <div className="note">{note}</div>}
        <label>Title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label>Short line<input required maxLength={320} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label>
        <label>Description<textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label>More detail<textarea value={form.details} onChange={(event) => setForm({ ...form, details: event.target.value })} /></label>
        <label><input type="checkbox" checked={form.free} onChange={(event) => setForm({ ...form, free: event.target.checked })} /> Free course</label>
        <label>Price in NAD<input type="number" min="0" step="0.01" disabled={form.free} value={form.priceNad} onChange={(event) => setForm({ ...form, priceNad: event.target.value })} /></label>
        <label><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })} /> Published</label>
        <label>Cover image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setCover(event.target.files[0])} /></label>
        <label>Lesson picture or video<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(event) => setMedia(event.target.files[0])} /></label>
        <h2>Topics</h2>
        <p className="fine">Each topic can carry its own picture. The pictures upload when you save.</p>
        {topics.map((topic, index) => (
          <div className="topic editor-topic" key={topic.id || index}>
            <label>Topic title<input required value={topic.title} onChange={(event) => patchTopic(index, { title: event.target.value })} /></label>
            <label>Topic notes<textarea required value={topic.body} onChange={(event) => patchTopic(index, { body: event.target.value })} /></label>
            <label>Topic image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => patchTopic(index, { file: event.target.files[0], preview: URL.createObjectURL(event.target.files[0]) })} /></label>
            {topic.preview && <img className="topic-preview" src={topic.preview} alt="" />}
            <button className="btn quiet" type="button" onClick={() => setTopics((rows) => rows.filter((_, rowIndex) => rowIndex !== index))}>Remove topic</button>
          </div>
        ))}
        <div className="form-actions">
          <button className="btn quiet" type="button" onClick={() => setTopics((rows) => [...rows, blank])}>Add topic</button>
          <button className="btn" type="submit">Save course</button>
          {id && <button className="btn danger" type="button" onClick={remove}>Delete</button>}
        </div>
      </form>
    </>
  );
}

export function AdminProofs() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const [rows, setRows] = useState([]);
  function load() {
    api("/api/admin/proofs" + (status ? "?status=" + status : "")).then(setRows);
  }
  useEffect(load, [status]);
  async function openFile(id) {
    const blob = await apiBlob("/api/admin/proofs/" + id + "/file");
    window.open(URL.createObjectURL(blob), "_blank");
  }
  async function decide(row, approved) {
    const reviewNote = prompt(approved ? "Note to the client, optional" : "Why is this rejected?") || "";
    let accessUntil = null;
    if (approved && row.purpose === "SIGNAL") {
      accessUntil = prompt("Access until (YYYY-MM-DD). Leave blank to use the default period.", "");
      if (!accessUntil) accessUntil = null;
    }
    await api("/api/admin/proofs/" + row.id + "/decision", { method: "POST", body: { status: approved ? "APPROVED" : "REJECTED", reviewNote, accessUntil } });
    load();
  }
  return (
    <>
      <p className="kicker">Receipts</p>
      <h1>Queue</h1>
      <div className="filters">
        {["", "PENDING", "APPROVED", "REJECTED"].map((value) => (
          <button key={value || "all"} type="button" className={status === value ? "is-on" : ""} onClick={() => setParams(value ? { status: value } : {})}>{value || "All"}</button>
        ))}
      </div>
      {rows.map((row) => (
        <article className="panel" key={row.id} style={{ marginBottom: 12 }}>
          <p className="kicker">{when(row.createdAt)} · {row.purpose}</p>
          <h2>{row.userName}</h2>
          <p>{row.userEmail} · {row.courseTitle || "Signal subscription"}</p>
          <p>{row.note}</p>
          <p><span className={"stamp " + (row.status === "APPROVED" ? "ok" : row.status === "REJECTED" ? "bad" : "wait")}>{row.status}</span></p>
          <div className="form-actions">
            <button className="btn quiet" type="button" onClick={() => openFile(row.id)}>Open file</button>
            <button className="btn" type="button" onClick={() => decide(row, true)}>Approve</button>
            <button className="btn danger" type="button" onClick={() => decide(row, false)}>Reject</button>
          </div>
        </article>
      ))}
      {rows.length === 0 && <p className="fine">The queue is empty.</p>}
    </>
  );
}

export function AdminSignals() {
  const [rows, setRows] = useState([]);
  const [hint, setHint] = useState("");
  const [note, setNote] = useState("");
  const [form, setForm] = useState({ pair: "", side: "BUY", entryPrice: "", stopLoss: "", takeProfit: "", timeframe: "H1", note: "", sendSms: true, testMode: true });
  function load() { api("/api/admin/signals").then(setRows); }
  useEffect(() => {
    api("/api/admin/sms/balance").then((balance) => {
      setForm((value) => ({ ...value, testMode: balance.testMode }));
      setHint(balance.detail || (balance.balance ? "Balance " + balance.balance : ""));
    });
    load();
  }, []);
  async function submit(event) {
    event.preventDefault();
    try {
      const result = await api("/api/admin/signals", { method: "POST", body: form });
      setNote(result.smsNote);
      load();
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  async function resend(id) {
    const result = await api("/api/admin/signals/" + id + "/resend?testMode=" + form.testMode, { method: "POST" });
    setNote(result.smsNote);
    load();
  }
  return (
    <>
      <p className="kicker">Signals</p>
      <h1>Post a call</h1>
      <p className="fine">{hint}</p>
      <form className="panel" onSubmit={submit}>
        {note && <div className="note">{note}</div>}
        <div className="row2">
          <label>Pair<input required value={form.pair} onChange={(event) => setForm({ ...form, pair: event.target.value })} /></label>
          <label>Side
            <select value={form.side} onChange={(event) => setForm({ ...form, side: event.target.value })}>
              <option>BUY</option><option>SELL</option>
            </select>
          </label>
        </div>
        <div className="row2">
          <label>Entry<input required value={form.entryPrice} onChange={(event) => setForm({ ...form, entryPrice: event.target.value })} /></label>
          <label>Stop<input required value={form.stopLoss} onChange={(event) => setForm({ ...form, stopLoss: event.target.value })} /></label>
        </div>
        <div className="row2">
          <label>Target<input required value={form.takeProfit} onChange={(event) => setForm({ ...form, takeProfit: event.target.value })} /></label>
          <label>Time<input required value={form.timeframe} onChange={(event) => setForm({ ...form, timeframe: event.target.value })} /></label>
        </div>
        <label>Note<input value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
        <label><input type="checkbox" checked={form.sendSms} onChange={(event) => setForm({ ...form, sendSms: event.target.checked })} /> Send SMS</label>
        <label><input type="checkbox" checked={form.testMode} onChange={(event) => setForm({ ...form, testMode: event.target.checked })} /> Test mode</label>
        <div className="form-actions"><button className="btn" type="submit">Post signal</button></div>
      </form>
      <div style={{ marginTop: 16 }}>
        <SignalTable rows={rows} />
        {rows.map((row) => <button className="btn quiet" key={row.id} type="button" onClick={() => resend(row.id)}>Resend {row.pair}</button>)}
      </div>
    </>
  );
}

export function AdminSms() {
  const [form, setForm] = useState({ message: "", audience: "SUBSCRIBERS", phone: "", testMode: true });
  const [hint, setHint] = useState("");
  const [note, setNote] = useState("");
  const [rows, setRows] = useState([]);
  function logs() { api("/api/admin/sms").then(setRows); }
  useEffect(() => {
    api("/api/admin/sms/balance").then((balance) => {
      setForm((value) => ({ ...value, testMode: balance.testMode }));
      setHint(balance.configured ? (balance.balance ? "Balance " + balance.balance : (balance.detail || "Connected")) : balance.detail);
    });
    logs();
  }, []);
  async function submit(event) {
    event.preventDefault();
    try {
      const result = await api("/api/admin/sms", { method: "POST", body: form });
      setNote(result.message);
      logs();
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  return (
    <>
      <p className="kicker">SMSPortal</p>
      <h1>Send a message</h1>
      <p className="fine">{hint}</p>
      <form className="panel" onSubmit={submit}>
        {note && <div className="note">{note}</div>}
        <label>Audience
          <select value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>
            <option value="SUBSCRIBERS">Approved signal subscribers</option>
            <option value="ALL_VERIFIED">Every confirmed client</option>
            <option value="NUMBER">One number</option>
          </select>
        </label>
        {form.audience === "NUMBER" && <label>Mobile<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>}
        <label>Message<textarea required maxLength={640} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
        <label><input type="checkbox" checked={form.testMode} onChange={(event) => setForm({ ...form, testMode: event.target.checked })} /> Test mode</label>
        <div className="form-actions"><button className="btn" type="submit">Send</button></div>
      </form>
      <h2>Log</h2>
      <div className="table-wrap">
        <table className="blotter">
          <thead><tr><th>When</th><th>Phone</th><th>State</th><th>Detail</th><th>Message</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row.id}><td>{when(row.createdAt)}</td><td>{row.phone}</td><td>{row.state}</td><td>{row.detail}</td><td>{row.body}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

export function AdminExchange() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api("/api/admin/crypto").then(setRows); }, []);
  async function update(id, status) {
    await api("/api/admin/crypto/" + id, { method: "PATCH", body: { status } });
  }
  return (
    <>
      <p className="kicker">Exchange</p>
      <h1>Requests</h1>
      {rows.map((row) => (
        <article className="panel" key={row.id} style={{ marginBottom: 12 }}>
          <p className="kicker">{row.source} · {when(row.createdAt)} · email {row.emailDelivered ? "sent" : "not sent"}</p>
          <h2>{row.requestType} · {row.amount} {row.fromAsset} → {row.toAsset}</h2>
          <p>{row.fullName} · {row.email} · +{row.phone}</p>
          <p>{row.note}</p>
          <label>Status
            <select defaultValue={row.status} onChange={(event) => update(row.id, event.target.value)}>
              {["NEW", "IN_REVIEW", "DONE", "DECLINED"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
        </article>
      ))}
    </>
  );
}

function roleLabel(role) {
  if (role === "SUPER_ADMIN") return "Super admin";
  if (role === "ADMIN") return "Admin";
  return "Client";
}

function PeopleTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="blotter">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Joined</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}><td>{row.firstName} {row.lastName}</td><td>{row.email}</td><td>+{row.phone}</td><td>{roleLabel(row.role)}</td><td>{row.emailVerified ? "Confirmed" : "Waiting"}</td><td>{when(row.createdAt)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdminClients() {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    api("/api/admin/users").then((list) => setRows(list.filter((row) => row.role === "USER")));
  }, []);
  return (
    <>
      <p className="kicker">Clients</p>
      <h1>Client accounts</h1>
      <p className="fine">People who signed up on the website. Staff accounts are under Admins.</p>
      {rows.length === 0 ? <p className="fine">No clients yet.</p> : <PeopleTable rows={rows} />}
    </>
  );
}

export function AdminStaff() {
  const { user } = useSession();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  function load() {
    api("/api/admin/users").then((list) => setRows(list.filter((row) => row.role === "ADMIN" || row.role === "SUPER_ADMIN")));
  }
  useEffect(load, []);
  function set(key) {
    return (event) => setForm({ ...form, [key]: event.target.value });
  }
  async function addAdmin(event) {
    event.preventDefault();
    setNote("");
    setError("");
    try {
      await api("/api/admin/staff", { method: "POST", body: form });
      setForm({ firstName: "", lastName: "", email: "", phone: "", password: "" });
      setNote("Admin added. They sign in at the desk. There is no staff sign-up.");
      load();
    } catch (err) {
      setError(fieldMessage(err));
    }
  }
  return (
    <>
      <p className="kicker">Staff</p>
      <h1>Admins</h1>
      {user?.role === "SUPER_ADMIN" && (
        <form className="panel" onSubmit={addAdmin} style={{ marginBottom: 16 }}>
          <h2>Add an admin</h2>
          <p className="fine">Admins do not register. You create the login, and they sign in.</p>
          {error && <div className="error">{error}</div>}
          {note && <div className="note">{note}</div>}
          <div className="row2">
            <label>First name<input required value={form.firstName} onChange={set("firstName")} /></label>
            <label>Last name<input required value={form.lastName} onChange={set("lastName")} /></label>
          </div>
          <div className="row2">
            <label>Email<input type="email" required value={form.email} onChange={set("email")} /></label>
            <label>Mobile<input required placeholder="081 000 0000" value={form.phone} onChange={set("phone")} /></label>
          </div>
          <PasswordField label="Password" required minLength={8} value={form.password} onChange={set("password")} />
          <div className="form-actions"><button className="btn" type="submit">Add admin</button></div>
        </form>
      )}
      {user?.role !== "SUPER_ADMIN" && <p className="fine">Only the super admin can add another admin.</p>}
      <PeopleTable rows={rows} />
    </>
  );
}

export function AdminSettings() {
  const [form, setForm] = useState(null);
  const [note, setNote] = useState("");
  useEffect(() => { api("/api/admin/settings").then(setForm); }, []);
  if (!form) return <p className="fine">Loading settings.</p>;
  function set(key) {
    return (event) => setForm({ ...form, [key]: event.target.value });
  }
  async function save(event) {
    event.preventDefault();
    try {
      await api("/api/admin/settings", { method: "PUT", body: { ...form, signalPriceNad: Number(form.signalPriceNad), signalAccessDays: Number(form.signalAccessDays) } });
      setNote("Settings saved.");
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  return (
    <>
      <p className="kicker">Desk</p>
      <h1>Payment details and prices</h1>
      <form className="panel" onSubmit={save}>
        {note && <div className="note">{note}</div>}
        <div className="row2">
          <label>Company name<input required value={form.companyName} onChange={set("companyName")} /></label>
          <label>City<input required value={form.city} onChange={set("city")} /></label>
        </div>
        <div className="row2">
          <label>Support email<input type="email" required value={form.supportEmail} onChange={set("supportEmail")} /></label>
          <label>Support phone<input required value={form.supportPhone} onChange={set("supportPhone")} /></label>
        </div>
        <div className="row2">
          <label>Signal price (NAD)<input type="number" required value={form.signalPriceNad} onChange={set("signalPriceNad")} /></label>
          <label>Signal access days<input type="number" required value={form.signalAccessDays} onChange={set("signalAccessDays")} /></label>
        </div>
        <label>How to pay for a course<textarea required value={form.coursePaymentInstructions} onChange={set("coursePaymentInstructions")} /></label>
        <label>How to pay for signals<textarea required value={form.signalPaymentInstructions} onChange={set("signalPaymentInstructions")} /></label>
        <div className="form-actions"><button className="btn" type="submit">Save</button></div>
      </form>
    </>
  );
}

export function AdminCopy() {
  const [clients, setClients] = useState([]);
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ userId: "", platform: "MetaTrader 5", accountNumber: "", loginPassword: "", server: "", note: "" });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  function load() {
    api("/api/admin/users").then((list) => setClients(list.filter((row) => row.role === "USER"))).catch(() => {});
    api("/api/admin/copy-accounts").then(setRows).catch((err) => setError(err.message));
  }
  useEffect(load, []);
  function set(key) {
    return (event) => setForm({ ...form, [key]: event.target.value });
  }
  async function save(event) {
    event.preventDefault();
    setNote("");
    setError("");
    try {
      await api("/api/admin/copy-accounts", { method: "POST", body: form });
      setNote("Terminal posted to that client.");
      setForm({ ...form, accountNumber: "", loginPassword: "", server: "", note: "" });
      load();
    } catch (err) {
      setError(fieldMessage(err));
    }
  }
  async function remove(id) {
    await api("/api/admin/copy-accounts/" + id, { method: "DELETE" });
    load();
  }
  return (
    <>
      <p className="kicker">Copy trading</p>
      <h1>Post a terminal login</h1>
      <p className="lede">Choose the client, then the platform, account number and password they should see in the portal.</p>
      <form className="panel" onSubmit={save}>
        {note && <div className="note">{note}</div>}
        {error && <div className="error">{error}</div>}
        <label>Client
          <select required value={form.userId} onChange={set("userId")}>
            <option value="">Select a client</option>
            {clients.map((client) => <option key={client.id} value={client.id}>{client.firstName} {client.lastName} · {client.email}</option>)}
          </select>
        </label>
        <label>Platform
          <select value={form.platform} onChange={set("platform")}>
            <option>MetaTrader 5</option>
            <option>MetaTrader 4</option>
            <option>cTrader</option>
          </select>
        </label>
        <div className="row2">
          <label>Account number<input required value={form.accountNumber} onChange={set("accountNumber")} /></label>
          <PasswordField label="Password" required value={form.loginPassword} onChange={set("loginPassword")} />
        </div>
        <label>Server<input value={form.server} onChange={set("server")} placeholder="Broker server name" /></label>
        <label>Note<textarea value={form.note} onChange={set("note")} /></label>
        <div className="form-actions"><button className="btn" type="submit">Post to the client</button></div>
      </form>
      <div className="credential-grid">
        {rows.map((row) => (
          <article className="credential" key={row.id}>
            <p className="kicker">{row.platform}</p>
            <h2>{row.clientName}</h2>
            <p className="fine">{row.email}</p>
            <p>Account {row.accountNumber}</p>
            <p>Password {row.loginPassword}</p>
            {row.server && <p>Server {row.server}</p>}
            <button className="btn danger" type="button" onClick={() => remove(row.id)}>Remove</button>
          </article>
        ))}
      </div>
    </>
  );
}
