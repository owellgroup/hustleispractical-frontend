import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, coverUrl, money } from "../api.js";
import { useDesk } from "../components/Chrome.jsx";

const slides = [
  {
    src: "/slider.jpg",
    alt: "Two men studying a rising candlestick chart",
    kicker: "Courses",
    title: "Learn the chart beside someone.",
    text: "Free lessons open after you confirm your email. Paid lessons show the fee before you pay.",
    href: "/courses",
    cta: "Browse courses",
    mosaic: true
  },
  {
    src: "/slider2.jpg",
    alt: "A man teaching from a market chart",
    kicker: "Forex signals",
    title: "The call, then a text to your phone.",
    text: "The signal fee is on the page before you upload a receipt. Approved clients get the note by SMS.",
    href: "/signals",
    cta: "See the signal fee",
    mosaic: true
  },
  {
    src: "/slider3.jpg",
    alt: "A trading desk with charts and a calculator",
    kicker: "Crypto desk",
    title: "Send the numbers. A person reads them.",
    text: "Buy, sell, swap or ask for an OTC quote. The request lands in the admin desk and in the desk inbox.",
    href: "/exchange",
    cta: "Send a request",
    mosaic: true
  },
  {
    src: "/slider.jpg",
    alt: "Clients studying a chart beside partner broker marks",
    kicker: "Brokers",
    title: "We work with advanced brokers.",
    text: "Open Weltrade, XM or HFM on our partner link, then fund the account that fits you.",
    href: "/brokers",
    cta: "Compare brokers",
    mosaic: false
  }
];

export default function Home() {
  const desk = useDesk();
  const [index, setIndex] = useState(0);
  const [courses, setCourses] = useState([]);
  const [rates, setRates] = useState({});
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", requestType: "BUY", fromAsset: "NAD", toAsset: "USDT", amount: "", note: "" });
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/public/courses", { auth: false }).then((rows) => setCourses(Array.isArray(rows) ? rows : [])).catch(() => setCourses([]));
    fetch("https://open.er-api.com/v6/latest/USD")
      .then((response) => response.json())
      .then((payload) => setRates(payload.rates || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => setIndex((value) => (value + 1) % slides.length), 3800);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[index];

  async function sendExchange(event) {
    event.preventDefault();
    setError("");
    setNote("");
    try {
      const result = await api("/api/public/crypto", { method: "POST", body: form, auth: false });
      setNote(result.message);
      setForm({ fullName: "", email: "", phone: "", requestType: "BUY", fromAsset: "NAD", toAsset: "USDT", amount: "", note: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <section className="film">
        {slides.map((item, itemIndex) => (
          <img key={item.kicker} className={itemIndex === index ? "film-photo is-on" : "film-photo"} src={item.src} alt={itemIndex === index ? item.alt : ""} />
        ))}
        <div className="film-shade" />
        <div className="film-caption">
          <p className="kicker">{slide.kicker}</p>
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
          <Link className="btn" to={slide.href}>{slide.cta}</Link>
        </div>
        <div className="film-nav">
          {slides.map((item, itemIndex) => (
            <button key={item.kicker} type="button" className={itemIndex === index ? "is-on" : ""} onClick={() => setIndex(itemIndex)} aria-label={"Show " + item.kicker}>
              <img src={item.src} alt="" />
            </button>
          ))}
        </div>
      </section>

      <section className="logo-band">
        <div className="wrap">
          <p>We trade with advanced brokers</p>
          <div className="logo-row">
            <img src="/weltrade.jpeg" alt="Weltrade" />
            <img src="/xm.png" alt="XM" />
            <img src="/hfm.png" alt="HFM" />
          </div>
        </div>
      </section>

      <section className="rate-band">
        <div className="wrap rate-board" aria-label="US dollar rates">
          {[["NAD", "Namibia Dollar"], ["ZAR", "South African Rand"], ["EUR", "Euro"], ["GBP", "British Pound"]].map(([code, name]) => (
            <article className="rate-card" key={code}>
              <div className="pair">USD/{code} <span className="live">LIVE</span></div>
              <div className="name">{name}</div>
              <div className="value">{rates[code] ? Number(rates[code]).toLocaleString("en-NA", { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : "—"}</div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">What we run</p>
              <h2>Three desks. One account.</h2>
            </div>
            <p>Education, a signal line, and a crypto request desk, run from {desk?.city || "Windhoek"}.</p>
          </div>
          <div className="mosaic">
            {slides.filter((item) => item.mosaic).map((item) => (
              <Link className="mosaic-card" key={item.href} to={item.href}>
                <img src={item.src} alt={item.alt} />
                <div className="mosaic-copy">
                  <span>{item.kicker}</span>
                  <strong>{item.title}</strong>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section story">
        <div className="wrap story-grid">
          <img src="/desk.jpg" alt="A woman reviewing printed forex charts at her desk" />
          <div>
            <p className="kicker">From {desk?.city || "Windhoek"}</p>
            <h2>A receipt is checked before a paid seat opens.</h2>
            <p>Someone at the desk looks at the proof. The course or the signal feed does not open from a screenshot alone.</p>
            <p className="fine">{desk ? money(desk.signalPriceNad) + " for " + desk.signalAccessDays + " days of signals." : ""}</p>
            <p><Link className="btn" to="/register">Open an account</Link></p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">On the desk now</p>
              <h2>Courses</h2>
            </div>
            <p><Link to="/courses">All courses</Link></p>
          </div>
          <div className="course-list">
            {(!Array.isArray(courses) || courses.length === 0) && <p className="fine">No courses posted yet.</p>}
            {(Array.isArray(courses) ? courses : []).slice(0, 4).map((course) => (
              <Link className="course-row" key={course.id} to={"/courses/" + course.id}>
                <img src={course.hasCover ? coverUrl(course.id) : "/slider.jpg"} alt="" />
                <div>
                  <span className="stamp">{course.free ? "Free" : money(course.priceNad)}</span>
                  <h3>{course.title}</h3>
                  <p>{course.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="exchange" style={{ background: "#f4f6f8" }}>
        <div className="wrap exchange-hero">
          <img src="/slider3.jpg" alt="Charts on a trading screen" />
          <div>
            <p className="kicker">Crypto desk</p>
            <h2>Tell us the request type.</h2>
            <form className="exchange-panel" onSubmit={sendExchange}>
              {error && <div className="error">{error}</div>}
              {note && <div className="note">{note}</div>}
              <div className="row2">
                <label>Full name<input required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
                <label>Email<input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
              </div>
              <div className="row2">
                <label>Mobile<input required placeholder="081 000 0000" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
                <label>Request type
                  <select value={form.requestType} onChange={(event) => setForm({ ...form, requestType: event.target.value })}>
                    <option value="BUY">Buy</option>
                    <option value="SELL">Sell</option>
                    <option value="SWAP">Swap</option>
                    <option value="OTC">OTC</option>
                  </select>
                </label>
              </div>
              <div className="row2">
                <label>From<input required value={form.fromAsset} onChange={(event) => setForm({ ...form, fromAsset: event.target.value })} /></label>
                <label>To<input required value={form.toAsset} onChange={(event) => setForm({ ...form, toAsset: event.target.value })} /></label>
              </div>
              <label>Amount<input required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
              <label>Note<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></label>
              <div className="form-actions"><button className="btn" type="submit">Send to the desk</button></div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
