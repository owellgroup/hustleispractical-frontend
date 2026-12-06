import { useEffect, useState } from "react";
import { Link, Outlet, useParams, useSearchParams } from "react-router-dom";
import { api, apiBlob, coverUrl, fieldMessage, money, topicUrl, when } from "../api.js";
import { DeskShell } from "../components/Chrome.jsx";
import { useSession } from "../session.jsx";
import { PasswordField } from "../icons.jsx";

export function PortalLayout() {
  return <DeskShell kind="portal"><Outlet /></DeskShell>;
}

function stampFor(course) {
  if (course.access === "OPEN") return "Open";
  if (course.access === "PENDING") return "Receipt pending";
  if (course.free) return "Free";
  return "Locked";
}

function ProgressBar({ percent }) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0));
  return (
    <div className="progress">
      <div className="progress-track" aria-hidden="true"><span style={{ width: value + "%" }} /></div>
      <em>{value === 100 ? "Finished" : value + "%"}</em>
    </div>
  );
}

function CourseCard({ course }) {
  const topics = course.topics || [];
  const done = topics.filter((topic) => topic.completed).length;
  return (
    <Link className="school-card" to={"/portal/courses/" + course.id}>
      <img src={course.hasCover ? coverUrl(course.id) : "/slider.jpg"} alt="" />
      <div>
        <span className={course.free ? "price-chip free" : "price-chip"}>{course.free ? "Free" : money(course.priceNad)}</span>
        <span className="stamp">{stampFor(course)}</span>
        <h3>{course.title}</h3>
        <p>{course.summary}</p>
        {topics.length > 0 && <ProgressBar percent={course.progressPercent} />}
        {topics.length > 0 && <p className="fine">{done} of {topics.length} topics finished</p>}
      </div>
    </Link>
  );
}

export function PortalHome() {
  const { user } = useSession();
  const [access, setAccess] = useState(null);
  const [courses, setCourses] = useState([]);
  useEffect(() => {
    api("/api/me/signals/access").then(setAccess).catch(() => {});
    api("/api/me/courses").then(setCourses).catch(() => {});
  }, []);
  const started = courses.filter((course) => (course.progressPercent || 0) > 0 && course.progressPercent < 100).length;
  const finished = courses.filter((course) => course.progressPercent === 100 && (course.topics || []).length > 0).length;
  const paid = courses.filter((course) => !course.free && course.access !== "OPEN");
  return (
    <>
      <section className="portal-welcome">
        <div>
          <p className="kicker">Client portal</p>
          <h1>Good to see you, {user.firstName}</h1>
          <p>Work through each topic. The bar fills as you mark them finished, and a course is complete at 100%.</p>
          <p className="fine">{finished} finished · {started} in progress · {courses.length} on your desk</p>
        </div>
        <img src="/slider.jpg" alt="Two people studying a market chart" />
      </section>
      <div className="panels">
        <article className="panel">
          <p className="kicker">Signals</p>
          <h2>{access?.active ? "Your feed is open" : "Signal seat"}</h2>
          <div className="price-plate">
            <span>You pay</span>
            <strong>{access ? money(access.priceNad) : "—"}</strong>
            <em>{access ? "for " + access.accessDays + " days. Status: " + access.status : "Loading the fee."}</em>
          </div>
          <p><Link className="btn" to={access?.active ? "/portal/signals" : "/portal/payments?purpose=SIGNAL"}>{access?.active ? "Read signals" : "Pay and upload"}</Link></p>
        </article>
        <article className="panel">
          <p className="kicker">Courses still locked</p>
          <h2>{paid.length ? paid.length + " waiting on a receipt" : "Nothing to pay"}</h2>
          {paid.slice(0, 3).map((course) => (
            <p key={course.id}><strong>{course.title}</strong> · {money(course.priceNad)}</p>
          ))}
          {!paid.length && <p>Free courses are already open. Paid courses show their fee on the lesson page.</p>}
          <p><Link className="btn quiet" to="/portal/settings">SMS number is in Settings</Link></p>
        </article>
      </div>
      <h2>Your courses</h2>
      <div className="school-grid">{courses.slice(0, 4).map((course) => <CourseCard key={course.id} course={course} />)}</div>
    </>
  );
}

export function PortalSettings() {
  const { user, setUser } = useSession();
  const [form, setForm] = useState({ firstName: user.firstName, lastName: user.lastName, phone: user.phone });
  const [note, setNote] = useState("");
  async function save(event) {
    event.preventDefault();
    try {
      const updated = await api("/api/me", { method: "PATCH", body: form });
      localStorage.setItem("hustle_user", JSON.stringify(updated));
      setUser(updated);
      setNote("Saved. Signal texts go to this mobile number.");
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  return (
    <>
      <p className="kicker">Settings</p>
      <h1>Where SMS should land</h1>
      <p className="lede">Signal texts use the mobile number on this page. Use a Namibia number you can read, such as 081 000 0000.</p>
      <form className="panel" onSubmit={save}>
        {note && <div className="note">{note}</div>}
        <label>First name<input required value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} /></label>
        <label>Last name<input required value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} /></label>
        <label>Mobile for SMS<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
        <div className="form-actions"><button className="btn" type="submit">Save number</button></div>
      </form>
    </>
  );
}

export function PortalCourses() {
  const [courses, setCourses] = useState([]);
  useEffect(() => { api("/api/me/courses").then(setCourses); }, []);
  return (
    <>
      <p className="kicker">Portal</p>
      <h1>Courses</h1>
      <div className="school-grid">{courses.map((course) => <CourseCard key={course.id} course={course} />)}</div>
    </>
  );
}

export function PortalCourse() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [media, setMedia] = useState(null);
  const [pay, setPay] = useState("");
  useEffect(() => {
    api("/api/me/courses/" + id).then(async (row) => {
      setCourse(row);
      if (row.access === "OPEN" && row.hasMedia) {
        try { setMedia(await api("/api/me/courses/" + id + "/media-url")); } catch (error) { setMedia({ error: error.message }); }
      }
      if (row.access !== "OPEN") {
        const desk = await api("/api/public/desk", { auth: false });
        setPay(desk.coursePaymentInstructions);
      }
    });
  }, [id]);
  if (!course) return <p className="fine">Loading the course.</p>;
  const topics = course.topics || [];
  const done = topics.filter((topic) => topic.completed).length;
  async function toggle(topic) {
    const next = await api("/api/me/courses/" + id + "/topics/" + topic.id + "/progress", {
      method: "POST",
      body: { completed: !topic.completed }
    });
    setCourse(next);
  }
  return (
    <>
      <p className="kicker">{course.access === "OPEN" ? "Open on your desk" : course.free ? "Free course" : "Paid course"}</p>
      <h1>{course.title}</h1>
      <div className={course.free ? "price-plate free" : "price-plate"}>
        <span>{course.free ? "Course fee" : "You pay"}</span>
        <strong>{course.free ? "Free" : money(course.priceNad)}</strong>
        <em>{course.access === "OPEN" ? "This fee is settled. The lessons are open." : course.free ? "Sign-in is enough. There is nothing to pay." : "Pay this amount, then upload the receipt on the next screen."}</em>
      </div>
      {topics.length > 0 && (
        <div className="panel course-progress">
          <ProgressBar percent={course.progressPercent} />
          <p className="fine">{done} of {topics.length} topics finished{course.progressPercent === 100 ? ". This course is complete." : "."}</p>
        </div>
      )}
      {course.hasCover && <img className="lesson-hero" src={coverUrl(course.id)} alt="" />}
      {media?.url && (media.kind === "VIDEO" ? <div className="media-frame"><video controls src={media.url} /></div> : <div className="media-frame"><img src={media.url} alt="" /></div>)}
      {media?.error && <p className="error">{media.error}</p>}
      <p className="lede">{course.summary}</p>
      <p>{course.description}</p>
      {course.details && <p>{course.details}</p>}
      {course.access !== "OPEN" && !course.free && (
        <div className="note">
          <p>Pay {money(course.priceNad)}, then upload the receipt. {pay}</p>
          <p><Link className="btn" to={"/portal/payments?course=" + course.id}>Pay {money(course.priceNad)} and upload receipt</Link></p>
        </div>
      )}
      <div className="school-path">
        {topics.map((topic, index) => (
          <article className={topic.completed ? "school-step is-done" : "school-step"} key={topic.id} style={{ animationDelay: (index * 70) + "ms" }}>
            <div className="step-no">{String(index + 1).padStart(2, "0")}</div>
            {topic.hasImage && <img src={topicUrl(course.id, topic.id)} alt="" />}
            <div>
              <h3>{topic.title}</h3>
              <p>{topic.body || "Notes open with access."}</p>
              {course.access === "OPEN" && (
                <button className={topic.completed ? "btn quiet" : "btn"} type="button" onClick={() => toggle(topic)}>
                  {topic.completed ? "Finished" : "Mark finished"}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function PortalSignals() {
  const [access, setAccess] = useState(null);
  const [rows, setRows] = useState([]);
  useEffect(() => {
    api("/api/me/signals/access").then(async (value) => {
      setAccess(value);
      if (value.active) setRows(await api("/api/me/signals"));
    });
  }, []);
  return (
    <>
      <p className="kicker">Signals</p>
      <h1>Your feed</h1>
      <p>{access?.instructions}</p>
      <div className="price-plate">
        <span>Signal fee</span>
        <strong>{access ? money(access.priceNad) : "—"}</strong>
        <em>{access ? access.accessDays + " days · " + access.status : "Loading the fee."}</em>
      </div>
      {!access?.active && <p className="fine">The feed stays closed until a receipt is approved. Upload it under Receipts and choose Signals.</p>}
      {access?.active && <SignalTable rows={rows} />}
    </>
  );
}

export function SignalTable({ rows }) {
  if (!rows.length) return <p className="fine">No signals posted yet.</p>;
  return (
    <div className="table-wrap">
      <table className="blotter">
        <thead><tr><th>When</th><th>Pair</th><th>Side</th><th>Entry</th><th>Stop</th><th>Target</th><th>Time</th><th>Note</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id || row.createdAt + row.pair}>
              <td>{when(row.createdAt)}</td><td>{row.pair}</td>
              <td className={row.side === "BUY" ? "side-buy" : "side-sell"}>{row.side}</td>
              <td>{row.entryPrice}</td><td>{row.stopLoss}</td><td>{row.takeProfit}</td><td>{row.timeframe}</td><td>{row.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PortalPayments() {
  const [params] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [rows, setRows] = useState([]);
  const [desk, setDesk] = useState(null);
  const [purpose, setPurpose] = useState(params.get("purpose") === "SIGNAL" ? "SIGNAL" : "COURSE");
  const [courseId, setCourseId] = useState(params.get("course") || "");
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [note, setNote] = useState("");
  function load() { api("/api/me/proofs").then(setRows).catch(() => {}); }
  useEffect(() => {
    api("/api/me/courses").then((list) => {
      const paid = list.filter((course) => !course.free);
      setCourses(paid);
      if (!courseId && paid[0]) setCourseId(paid[0].id);
    });
    api("/api/public/desk", { auth: false }).then(setDesk);
    load();
  }, []);
  async function submit(event) {
    event.preventDefault();
    const data = new FormData();
    data.append("purpose", purpose);
    if (purpose === "COURSE") data.append("courseId", courseId);
    data.append("note", text);
    data.append("file", file);
    try {
      await api("/api/me/proofs", { method: "POST", form: data });
      setNote("Receipt received. The desk will approve or reject it.");
      setText("");
      load();
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  async function openFile(id) {
    const blob = await apiBlob("/api/me/proofs/" + id + "/file");
    window.open(URL.createObjectURL(blob), "_blank");
  }
  return (
    <>
      <p className="kicker">Receipts</p>
      <h1>Pay, then upload the receipt</h1>
      <div className="price-plate">
        <span>{purpose === "SIGNAL" ? "Signal fee" : "Course fee"}</span>
        <strong>
          {purpose === "SIGNAL"
            ? (desk ? money(desk.signalPriceNad) : "—")
            : (courses.find((course) => course.id === courseId) ? money(courses.find((course) => course.id === courseId).priceNad) : "—")}
        </strong>
        <em>
          {purpose === "SIGNAL"
            ? (desk ? "for " + desk.signalAccessDays + " days. " + (desk.signalPaymentInstructions || "") : "Loading the signal fee.")
            : (desk?.coursePaymentInstructions || "Pay the course amount shown, then attach the receipt.")}
        </em>
      </div>
      <form className="panel" onSubmit={submit}>
        {note && <div className="note">{note}</div>}
        <label>This receipt is for
          <select value={purpose} onChange={(event) => setPurpose(event.target.value)}>
            <option value="COURSE">A course</option>
            <option value="SIGNAL">Signal access</option>
          </select>
        </label>
        {purpose === "COURSE" && (
          <label>Course
            <select value={courseId} onChange={(event) => setCourseId(event.target.value)}>
              {courses.map((course) => <option key={course.id} value={course.id}>{course.title} · {money(course.priceNad)}</option>)}
            </select>
          </label>
        )}
        <label>Note<input value={text} onChange={(event) => setText(event.target.value)} /></label>
        <label>Photo or PDF<input type="file" required accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(event) => setFile(event.target.files[0])} /></label>
        <div className="form-actions"><button className="btn" type="submit">Upload</button></div>
      </form>
      <div className="table-wrap" style={{ marginTop: 16 }}>
        <table className="blotter">
          <thead><tr><th>When</th><th>For</th><th>Status</th><th>Note</th><th></th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{when(row.createdAt)}</td>
                <td>{row.courseTitle || row.purpose}</td>
                <td><span className={"stamp " + (row.status === "APPROVED" ? "ok" : row.status === "REJECTED" ? "bad" : "wait")}>{row.status}</span></td>
                <td>{row.reviewNote || row.note}</td>
                <td><button className="btn quiet" type="button" onClick={() => openFile(row.id)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function PortalExchange() {
  const { user } = useSession();
  const [form, setForm] = useState({ fullName: user.firstName + " " + user.lastName, email: user.email, phone: user.phone, requestType: "BUY", fromAsset: "", toAsset: "", amount: "", note: "" });
  const [rows, setRows] = useState([]);
  const [note, setNote] = useState("");
  function load() { api("/api/me/crypto").then(setRows).catch(() => {}); }
  useEffect(load, []);
  async function submit(event) {
    event.preventDefault();
    try {
      const result = await api("/api/me/crypto", { method: "POST", body: form });
      setNote(result.message);
      load();
    } catch (error) {
      setNote(fieldMessage(error));
    }
  }
  return (
    <>
      <p className="kicker">Exchange</p>
      <h1>Request a trade</h1>
      <form className="panel" onSubmit={submit}>
        {note && <div className="note">{note}</div>}
        <label>Request type
          <select value={form.requestType} onChange={(event) => setForm({ ...form, requestType: event.target.value })}>
            <option value="BUY">Buy</option><option value="SELL">Sell</option><option value="SWAP">Swap</option><option value="OTC">OTC</option>
          </select>
        </label>
        <div className="row2">
          <label>From<input required value={form.fromAsset} onChange={(event) => setForm({ ...form, fromAsset: event.target.value })} /></label>
          <label>To<input required value={form.toAsset} onChange={(event) => setForm({ ...form, toAsset: event.target.value })} /></label>
        </div>
        <label>Amount<input required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
        <label>Note<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
        <div className="form-actions"><button className="btn" type="submit">Send</button></div>
      </form>
      <div className="course-list" style={{ marginTop: 16 }}>
        {rows.map((row) => (
          <article className="panel" key={row.id}>
            <p className="kicker">{row.requestType} · {row.status}</p>
            <h3>{row.amount} {row.fromAsset} → {row.toAsset}</h3>
            <p className="fine">{when(row.createdAt)}</p>
          </article>
        ))}
      </div>
    </>
  );
}

export function PortalCopy() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/me/copy-accounts").then(setRows).catch((err) => setError(err.message));
  }, []);
  async function copy(value) {
    try { await navigator.clipboard.writeText(value); } catch { /* the fields stay selectable */ }
  }
  return (
    <>
      <p className="kicker">Copy trading</p>
      <h1>Your terminal logins</h1>
      <p className="lede">The desk posts the platform, account number and password here. Use them in the trading platform, for example MetaTrader 5.</p>
      {error && <p className="error">{error}</p>}
      {!rows && !error && <div className="page-loader"><span className="loader" /><p>Loading your accounts.</p></div>}
      {rows && rows.length === 0 && <p className="fine">No terminal has been posted for you yet. The desk adds it after you sign up.</p>}
      <div className="credential-grid">
        {rows?.map((row) => (
          <article className="credential" key={row.id}>
            <p className="kicker">{row.platform}</p>
            <h2>{row.accountNumber}</h2>
            <label>Platform<input readOnly value={row.platform} /></label>
            <label>Account number<input readOnly value={row.accountNumber} /></label>
            <PasswordField label="Password" readOnly value={row.loginPassword} />
            {row.server && <label>Server<input readOnly value={row.server} /></label>}
            {row.note && <p>{row.note}</p>}
            <div className="form-actions">
              <button className="btn quiet" type="button" onClick={() => copy(row.accountNumber)}>Copy account</button>
              <button className="btn quiet" type="button" onClick={() => copy(row.loginPassword)}>Copy password</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
