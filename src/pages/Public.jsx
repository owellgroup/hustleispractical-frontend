import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, coverUrl, money, topicUrl } from "../api.js";
import { useDesk } from "../components/Chrome.jsx";

export function CoursesPage() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/public/courses", { auth: false }).then((rows) => setCourses(Array.isArray(rows) ? rows : [])).catch((err) => setError(err.message));
  }, []);
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Courses</p>
          <h1>What the desk is teaching.</h1>
          <p className="lede">Open a course for the syllabus. The video, pictures and topic notes live in the portal.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 18 }}>
        <div className="wrap school-grid">
          {error && <p className="error">{error}</p>}
          {Array.isArray(courses) && courses.length === 0 && <p className="fine">Nothing posted yet.</p>}
          {(Array.isArray(courses) ? courses : []).map((course, index) => (
            <Link className="school-card" key={course.id} to={"/courses/" + course.id} style={{ animationDelay: (index * 70) + "ms" }}>
              <img src={course.hasCover ? coverUrl(course.id) : "/slider.jpg"} alt="" />
              <div>
                <span className={course.free ? "price-chip free" : "price-chip"}>{course.free ? "Free" : money(course.priceNad)}</span>
                <h3>{course.title}</h3>
                <p>{course.summary}</p>
                <em>{(course.topics || []).length} lessons</em>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export function CoursePage() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/public/courses/" + id, { auth: false }).then(setCourse).catch((err) => setError(err.message));
  }, [id]);
  if (error) return <main className="section"><div className="wrap"><p className="error">{error}</p></div></main>;
  if (!course) return <main className="section"><div className="wrap"><p className="fine">Loading the course.</p></div></main>;
  return (
    <main className="section">
      <div className="wrap">
        <div className="lesson">
          <div>
            <p className="kicker">{course.free ? "Open after you sign in" : "Paid course"}</p>
            <h1>{course.title}</h1>
            <div className={course.free ? "price-plate free" : "price-plate"}>
              <span>{course.free ? "Course fee" : "You pay"}</span>
              <strong>{course.free ? "Free" : money(course.priceNad)}</strong>
              <em>{course.free ? "Confirm your email, then the lessons open." : "Pay this amount, then upload the receipt. The desk opens the course after approval."}</em>
            </div>
            <p className="lede">{course.summary}</p>
            <p>{course.description}</p>
            {course.details && <p>{course.details}</p>}
            <p className="form-actions"><Link className="btn" to={"/login?next=" + encodeURIComponent("/portal/courses/" + course.id)}>Open in the portal</Link></p>
          </div>
          <div>{course.hasCover && <img src={coverUrl(course.id)} alt="" />}</div>
        </div>
        <h2>Lesson path</h2>
        <div className="school-path">
          {(course.topics || []).map((topic, index) => (
            <article className="school-step" key={topic.id} style={{ animationDelay: (index * 80) + "ms" }}>
              <div className="step-no">{String(index + 1).padStart(2, "0")}</div>
              {topic.hasImage && <img src={topicUrl(course.id, topic.id)} alt="" />}
              <div>
                <h3>{topic.title}</h3>
                <p>Opens in the portal once this course is on your account.</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

export function SignalsPage() {
  const desk = useDesk();
  return (
    <main>
      <section className="page-hero">
        <div className="wrap layout-2">
          <div>
            <p className="kicker">Forex signals</p>
            <h1>SMS, and the same note in the portal.</h1>
            <p className="lede">Subscribe, upload proof of payment, and wait for the desk. After approval, new signals are texted to the mobile number in your portal settings.</p>
            <div className="price-plate">
              <span>Signal fee</span>
              <strong>{desk ? money(desk.signalPriceNad) : "—"}</strong>
              <em>{desk ? "for " + desk.signalAccessDays + " days of SMS and portal access." : "Loading the desk price."}</em>
            </div>
            <p>{desk?.signalPaymentInstructions}</p>
            <p><Link className="btn" to="/login?next=/portal/payments">Upload a receipt</Link></p>
          </div>
          <img className="split-media" src="/slider2.jpg" alt="A man teaching from a market chart" />
        </div>
      </section>
    </main>
  );
}

export function ExchangePage() {
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", requestType: "BUY", fromAsset: "", toAsset: "", amount: "", note: "" });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    setError("");
    setNote("");
    try {
      const result = await api("/api/public/crypto", { method: "POST", body: form, auth: false });
      setNote(result.message);
      setForm({ ...form, fullName: "", email: "", phone: "", fromAsset: "", toAsset: "", amount: "", note: "" });
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <main className="section" style={{ background: "#f4f6f8" }}>
      <div className="wrap exchange-hero">
        <img src="/slider3.jpg" alt="A trading desk with live charts" />
        <div>
          <p className="kicker">Crypto exchange</p>
          <h1>Send the request. We read it.</h1>
          <form className="exchange-panel" onSubmit={submit}>
            {error && <div className="error">{error}</div>}
            {note && <div className="note">{note}</div>}
            <label>Full name<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
            <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
            <label>Mobile<input required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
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
            <div className="form-actions"><button className="btn" type="submit">Send request</button></div>
          </form>
        </div>
      </div>
    </main>
  );
}

const brokers = [
  {
    name: "Weltrade",
    logo: "/weltrade.jpeg",
    href: "https://secure.weltrade.com/login/registration?cxd=46931_396601",
    offer: "MT4 and MT5, with standard and cent accounts for smaller position sizes.",
    deposit: "$10",
    bonus: "Current partner bonus is shown on the Weltrade signup page."
  },
  {
    name: "XM",
    logo: "/xm.png",
    href: "https://www.xm.com/register/profile-account?utm_source=&utm_content=1207222&utm_medium=affiliate&clickid=b5a4b684-f147-40d1-8a81-ffdb8d06b0a7",
    offer: "MT4 and MT5, with standard and ultra-low accounts and a wide instrument list.",
    deposit: "$5",
    bonus: "Regional promotions, when XM is running one, appear after you open the account."
  },
  {
    name: "HFM",
    logo: "/hfm.png",
    href: "https://register.hfm.com/int/en/new-live-account?refid=30492166",
    offer: "MT4 and MT5, with zero-spread and premium accounts.",
    deposit: "$0 to open",
    bonus: "The live HFM offer, including any deposit bonus, is on their registration page."
  }
];

export function BrokersPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Brokers</p>
          <h1>Sign up with a broker we work with.</h1>
          <p className="lede">Hustle Is Practical teaches and sends signals. The trade itself sits at a broker. Open one of these accounts on our partner link, fund it, then use that login when you place the calls we teach.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="wrap">
          <div className="broker-board">
            {brokers.map((broker) => (
              <article className="broker-card" key={broker.name}>
                <img src={broker.logo} alt={broker.name} />
                <h2>{broker.name}</h2>
                <p>{broker.offer}</p>
                <dl>
                  <div><dt>Minimum deposit</dt><dd>{broker.deposit}</dd></div>
                  <div><dt>Bonus</dt><dd>{broker.bonus}</dd></div>
                </dl>
                <a className="btn" href={broker.href} target="_blank" rel="noreferrer">Sign up</a>
              </article>
            ))}
          </div>
          <p className="fine">Minimums and bonuses are the brokers’ published terms and they change. Read their pages before you deposit. Trading can lose the money you fund.</p>
        </div>
      </section>
    </main>
  );
}

export function CalendarPage() {
  const [rows, setRows] = useState(null);
  const [impact, setImpact] = useState("High");
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/public/calendar", { auth: false }).then((list) => setRows(Array.isArray(list) ? list : [])).catch((err) => setError(err.message));
  }, []);
  const shown = (Array.isArray(rows) ? rows : []).filter((row) => impact === "All" || row.impact === impact);
  const groups = [];
  shown.forEach((row) => {
    const when = new Date(row.date);
    const day = when.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Windhoek" });
    const time = when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Windhoek" });
    const last = groups[groups.length - 1];
    const item = { ...row, time };
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  });
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Economic calendar</p>
          <h1>What is due on the tape this week.</h1>
          <p className="lede">Times are Windhoek. High-impact releases move the pairs we teach. Check the forecast and the previous print before you take a signal.</p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 8 }}>
        <div className="wrap">
          <div className="filters">
            {["High", "Medium", "Low", "All"].map((name) => (
              <button key={name} type="button" className={impact === name ? "is-on" : ""} onClick={() => setImpact(name)}>{name}</button>
            ))}
          </div>
          {error && (
            <div className="note">
              <p>{error}</p>
              <button className="btn" type="button" onClick={() => { setError(""); setRows(null); api("/api/public/calendar", { auth: false }).then((list) => setRows(Array.isArray(list) ? list : [])).catch((err) => setError(err.message)); }}>Try again</button>
            </div>
          )}
          {!rows && !error && <div className="page-loader"><span className="loader" /><p>Loading this week.</p></div>}
          {rows && groups.length === 0 && <p className="fine">Nothing in this filter for the week.</p>}
          {groups.map((group) => (
            <section className="cal-day" key={group.day}>
              <h2>{group.day}</h2>
              <div className="cal-list">
                {group.items.map((item) => (
                  <article className={"cal-row impact-" + item.impact.toLowerCase()} key={item.title + item.date}>
                    <time>{item.time}</time>
                    <strong>{item.country}</strong>
                    <div>
                      <b>{item.title}</b>
                      <span>{item.impact}</span>
                    </div>
                    <p>Forecast {item.forecast || "—"}</p>
                    <p>Previous {item.previous || "—"}</p>
                  </article>
                ))}
              </div>
            </section>
          ))}
          <p className="fine">Figures are this week’s public calendar. Actual prints appear on the release.</p>
        </div>
      </section>
    </main>
  );
}

export function CopyTradingPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap layout-2">
          <div>
            <p className="kicker">Copy trading</p>
            <h1>Sign up, then open the account the desk posts.</h1>
            <p className="lede">Create a Hustle Is Practical account and confirm your email. After you sign in, Copy trading in the portal shows the platform, for example MetaTrader 5, the account number, and the password.</p>
            <p>Those details are uploaded by the desk. They are not on this public page.</p>
            <p className="form-actions">
              <Link className="btn" to="/register">Sign up</Link>
              <Link className="btn quiet" to="/login?next=/portal/copy">I already have an account</Link>
            </p>
          </div>
          <img className="split-media" src="/slider2.jpg" alt="A man teaching from a market chart" />
        </div>
      </section>
    </main>
  );
}
