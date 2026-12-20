import React, { useEffect, useState, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Phone,
  Mail,
  Globe2,
  UserRound,
  UserRoundPlus,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Pause,
  Play,
  IdCard,
  FileSearch,
  ShieldCheck,
  UsersRound,
  Scale,
  Landmark,
  BookOpen,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  MapPin,
  IndianRupee,
  ScanLine,
  ClipboardCheck,
  Download,
  Maximize2,
  ExternalLink,
} from "lucide-react";
import { AppCtx, api, Modal, Brand, Button, useApp, Fallback } from "./ui";
import { defaults } from "./shared";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/noto-sans-tamil/index.css";
import "@fontsource/lora/latin-600.css";
import "@fontsource/lora/latin-700.css";
import "./style.css";
import "./finish.css";
const Membership = lazy(() => import("./Membership"));
const nav = [
  ["/", "Home", "முகப்பு"],
  ["/#about", "About Us", "எங்களைப் பற்றி"],
  ["/#leadership", "Leadership", "தலைமை"],
  ["/#news", "News & Events", "செய்திகள்"],
  ["/#gallery", "Gallery", "படங்கள்"],
  ["/#contact", "Contact", "தொடர்பு"],
];
function Header() {
  const { t, lang, toggle, c, path } = useApp(),
    [menu, setMenu] = useState(false),
    [drop, setDrop] = useState(false);
  useEffect(() => {
    function close(e) {
      if (
        !e.target.closest("header") ||
        e.target.closest("a") ||
        e.key === "Escape"
      ) {
        setMenu(false);
        setDrop(false);
      }
    }
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <>
      <div className="utility">
        <div className="wrap row between">
          <div className="row">
            <a href={"tel:+91" + c.phone}>
              <Phone />
              {"+91 " + c.phone}
            </a>
            <a className="email" href={"mailto:" + c.email}>
              <Mail />
              {c.email}
            </a>
          </div>
          <div className="row tools">
            <div className="langs">
              <Globe2 />
              <button
                className={lang === 0 ? "chosen" : ""}
                onClick={() => toggle(0)}
              >
                English
              </button>
              <span>|</span>
              <button
                lang="ta"
                className={lang === 1 ? "chosen" : ""}
                onClick={() => toggle(1)}
              >
                தமிழ்
              </button>
            </div>
            <a href="/member">
              <UserRound />
              {t("Member services", "உறுப்பினர் சேவைகள்")}
            </a>
          </div>
        </div>
      </div>
      <header>
        <div className="wrap row between">
          <Brand />
          <nav className={menu ? "show" : ""}>
            {nav.map(([url, en, ta], i) =>
              i === 1 ? (
                <div key={url} className="drop">
                  <button onClick={() => setDrop(!drop)} aria-expanded={drop}>
                    {t(en, ta)} <ChevronDown size={15} />
                  </button>
                  {drop && (
                    <div className="dropdown">
                      <a href="/#about">
                        {t("About the Party", "கட்சியைப் பற்றி")}
                      </a>
                      <a href="/history">{t("Our History", "நமது வரலாறு")}</a>
                      <a href="/#principles">
                        {t("Core Principles", "கொள்கைகள்")}
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <a
                  className={path === "/" && i === 0 ? "active" : ""}
                  key={url}
                  href={url}
                >
                  {t(en, ta)}
                </a>
              ),
            )}
            <a href="/#membership">{t("Membership", "உறுப்பினர் சேர்க்கை")}</a>
            <a className="mobile" href="/download">
              {t("Download ID Card", "அட்டையைப் பதிவிறக்கவும்")}
            </a>
          </nav>
          <a className="btn join" href="/register">
            <UserRoundPlus />
            <span>{t("Become a Member", "உறுப்பினராக இணைய")}</span>
            <span className="mobile">{t("Join", "இணைய")}</span>
          </a>
          <button
            className="mobile icon"
            aria-label="Menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}
const quick = [
  [
    "/register",
    UserRoundPlus,
    "New Membership",
    "புதிய உறுப்பினர்",
    "Register online",
    "இணையப் பதிவு",
  ],
  [
    "/status",
    FileSearch,
    "Application Status",
    "விண்ணப்ப நிலை",
    "Track your application",
    "நிலையைக் காண்க",
  ],
  [
    "/download",
    IdCard,
    "Download ID Card",
    "அட்டைப் பதிவிறக்கம்",
    "Get your digital card",
    "அட்டையைப் பெறுக",
  ],
  [
    "/verify",
    ShieldCheck,
    "Verify Membership",
    "உறுப்பினர் சரிபார்ப்பு",
    "Check an ID card",
    "அட்டையைச் சரிபார்க்கவும்",
  ],
];
function Quick() {
  const { t } = useApp();
  return (
    <section className="wrap shortcuts">
      {quick.map(([url, I, en, ta, sub, s]) => (
        <a href={url} key={en}>
          <span className="qicon">
            <I />
          </span>
          <span>
            {t(en, ta)}
            <small>{t(sub, s)}</small>
          </span>
          <ChevronRight className="qchev" />
        </a>
      ))}
    </section>
  );
}
function Hero() {
  const { c, t, fee } = useApp(),
    [at, select] = useState(0),
    [pause, stop] = useState(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    start = useRef(0);
  const seema =
    c.leaders.find((l) => l.name[0] === "Seema Athawale") ||
    defaults.leaders[2];
  const slides = [
    c.banners[0],
    {
      label: ["National leadership", "தேசியத் தலைமை"],
      title: seema.name,
      accent: seema.role,
      copy: [
        "Republican Party of India (Athawale)",
        "இந்திய குடியரசுக் கட்சி (அத்வாலே)",
      ],
      image: "/art/seema.webp",
    },
    ...c.banners.slice(1),
  ];
  const count = slides.length;
  useEffect(() => {
    if (!pause) {
      const timer = setTimeout(() => select((at + 1) % count), 7000);
      return () => clearTimeout(timer);
    }
  }, [at, pause, count]);
  const actions = [
    [
      "/register",
      UserRoundPlus,
      t("Become a Member", "உறுப்பினராக இணைய"),
      "/#about",
      t("Explore Our Party", "கட்சியை அறிய"),
    ],
    [
      "/#leadership",
      UsersRound,
      t("Meet our leaders", "நமது தலைமை"),
      "/#contact",
      t("Contact us", "தொடர்புக்கு"),
    ],
    [
      "/history",
      BookOpen,
      t("Our History", "நமது வரலாறு"),
      "/#principles",
      t("Our Principles", "கொள்கைகள்"),
    ],
    [
      "/register",
      IdCard,
      t("Register Online", "இணையப் பதிவு"),
      "/status",
      t("Check Application Status", "விண்ணப்ப நிலை"),
    ],
  ];
  return (
    <section
      className="hero edition"
      aria-label={t("Party highlights", "சிறப்பம்சங்கள்")}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let d = start.current - e.changedTouches[0].clientX;
        if (Math.abs(d) > 65) select((at + (d > 0 ? 1 : count - 1)) % count);
      }}
      onFocus={(e) => {
        if (e.target.closest(".heroText")) stop(true);
      }}
    >
      {slides.map((b, i) => {
        let [href, I, primary, secondary, alt] = actions[i];
        return (
          <article
            className={
              "slide slide" + [0, 3, 1, 2][i] + (at === i ? " current" : "")
            }
            key={i}
            inert={i !== at}
          >
            <picture className="scene">
              {b.mobile && (
                <source media="(max-width:720px)" srcSet={b.mobile} />
              )}
              <img
                src={
                  i === 1 || b.image.startsWith("/api/media/")
                    ? b.image
                    : [
                        "/art/trio.webp",
                        null,
                        "/art/town.webp",
                        "/art/group.webp",
                      ][i]
                }
                alt={i === 1 ? t(...seema.name) : ""}
                fetchPriority={i ? "low" : "high"}
              />
            </picture>
            <div className="wrap heroInner">
              <div className="heroText">
                <div className="kicker">{t(...b.label)}</div>
                <h1>
                  {t(...b.title)}
                  <em>{t(...b.accent)}</em>
                </h1>
                <p>{t(...b.copy)}</p>
                <div className="actions">
                  <a className="btn gold" href={href}>
                    <I />
                    {primary}
                  </a>
                  <a className="btn glass" href={secondary}>
                    {alt}
                  </a>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      <div className="wrap controls">
        <div className="pager">
          {slides.map((_, i) => (
            <button
              key={i}
              aria-label={t("Banner ", "படம் ") + (i + 1)}
              aria-pressed={at === i}
              onClick={() => select(i)}
            />
          ))}
          <button
            className="play"
            aria-label={pause ? t("Play", "தொடரவும்") : t("Pause", "நிறுத்தவும்")}
            onClick={() => stop(!pause)}
          >
            {pause ? <Play /> : <Pause />}
          </button>
        </div>
        <div className="row">
          <button
            aria-label={t("Previous slide", "முந்தைய படம்")}
            onClick={() => select((at + count - 1) % count)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label={t("Next slide", "அடுத்த படம்")}
            onClick={() => select((at + 1) % count)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
const values = [
  [Scale, "Social justice", "சமூக நீதி"],
  [UsersRound, "Equality", "சமத்துவம்"],
  [Landmark, "Constitutional values", "அரசியலமைப்பு விழுமியங்கள்"],
  [GraduationCap, "Education", "கல்வி"],
  [HandHeart, "Empowerment", "அதிகாரமளித்தல்"],
  [HeartHandshake, "Human dignity", "மனித கண்ணியம்"],
];
function About({ history = false }) {
  const { c, t } = useApp();
  return (
    <section className="wrap about pad" id="about">
      <div className="picture">
        <img
          src="/art/history.webp"
          alt={t("Dr. B.R. Ambedkar", "டாக்டர் பி. ஆர். அம்பேத்கர்")}
        />
      </div>
      <div>
        <div className="kicker">{t("About the Party", "கட்சியைப் பற்றி")}</div>
        <h2>
          {history
            ? t("Our History", "நமது வரலாறு")
            : t(
                "Rooted in social justice",
                "சமூக நீதியை அடிப்படையாகக் கொண்ட இயக்கம்",
              )}
        </h2>
        <p>{t(...c.about)}</p>
        {history ? (
          <>
            <p>{t(...c.history)}</p>
            <a href="/#leadership" className="btn">
              {t("Meet our leaders", "நமது தலைமை")}
            </a>
          </>
        ) : (
          <a className="btn light" href="/history">
            {t("Read Our History", "வரலாற்றைப் படிக்க")}
          </a>
        )}
      </div>
    </section>
  );
}
function Gallery() {
  const { c, t } = useApp(),
    [filter, f] = useState(""),
    [ix, set] = useState(-1),
    start = useRef(0);
  const images = c.gallery.filter((g) => !filter || g.category === filter);
  const move = (d) => set((ix + images.length + d) % images.length);
  return (
    <section className="wrap pad" id="gallery">
      <div className="row between wraprow">
        <h2>{t("Photo Gallery", "புகைப்படங்கள்")}</h2>
        <div className="tabs">
          {[
            ["", "All", "அனைத்தும்"],
            ["leadership", "Leadership", "தலைமை"],
            ["archive", "Archives", "ஆவணங்கள்"],
          ].map(([key, a, b]) => (
            <button
              key={key}
              className={key === filter ? "sel" : ""}
              onClick={() => f(key)}
            >
              {t(a, b)}
            </button>
          ))}
        </div>
      </div>
      <div className="masonry">
        {images.map((g, i) => (
          <button key={i} onClick={() => set(i)}>
            <img loading="lazy" alt={t(...g.title)} src={g.image} />
            <Maximize2 />
          </button>
        ))}
      </div>
      {ix >= 0 && (
        <Modal wide title={t(...images[ix].title)} close={() => set(-1)}>
          <div
            className="viewer"
            onTouchStart={(e) => (start.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let x = start.current - e.changedTouches[0].clientX;
              if (Math.abs(x) > 40) move(x > 0 ? 1 : -1);
            }}
          >
            <button aria-label="Previous" onClick={() => move(-1)}>
              <ChevronLeft />
            </button>
            <img src={images[ix].image} alt="" />
            <button aria-label="Next" onClick={() => move(1)}>
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
function Home() {
  const { t, c, fee } = useApp();
  return (
    <>
      <Hero />
      <Quick />
      <About />
      <div className="tint" id="leadership">
        <section className="wrap pad">
          <div className="kicker">{t("Leadership", "தலைமை")}</div>
          <h2>{t("Inspiration & leadership", "வழிகாட்டிகளும் தலைவர்களும்")}</h2>
          <div className="grid3">
            {c.leaders.map((l, i) => (
              <article key={i} className="profile">
                <div className={"leaderimg leader" + i}>
                  <img loading="lazy" src={l.image} alt={t(...l.name)} />
                </div>
                <div>
                  <h3>{t(...l.name)}</h3>
                  <b>{t(...l.role)}</b>
                  <p>{t(...l.bio)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <section className="wrap pad" id="principles">
        <h2>{t("Core principles", "முக்கியக் கொள்கைகள்")}</h2>
        <div className="principles">
          {values.map(([I, en, ta]) => (
            <div key={en}>
              <I />
              {t(en, ta)}
            </div>
          ))}
        </div>
      </section>
      <section className="process" id="membership">
        <div className="wrap pad">
          <div className="kicker">
            {t("Membership services", "உறுப்பினர் சேவைகள்")}
          </div>
          <h2>{t("How to become a member", "உறுப்பினராக இணைவது எப்படி")}</h2>
          <div className="principles">
            {[
              [ClipboardCheck, "Register online", "இணையத்தில் பதிவு செய்க"],
              [IdCard, "Add your photo", "புகைப்படத்தைச் சேர்க்கவும்"],
              [
                ShieldCheck,
                "Contribute ₹20 and enter your 12-digit UTR",
                "₹20 பங்களித்து, 12 இலக்க UTR எண்ணை சேர்க்கவும்",
              ],
              [Download, "Download ID card", "அட்டையைப் பதிவிறக்குக"],
              [
                Download,
                "Download welcome letter",
                "வரவேற்புக் கடிதத்தைப் பதிவிறக்குக",
              ],
            ].map(([I, a, b]) => (
              <div key={a}>
                <I />
                {t(a, b)}
              </div>
            ))}
          </div>
          <div className="actions">
            <a href="/register" className="btn gold">
              {t("Start Registration", "பதிவைத் தொடங்க")}
            </a>
            <a href="/status" className="btn glass">
              {t("Track Application", "விண்ணப்ப நிலை")}
            </a>
          </div>
        </div>
      </section>
      <section className="wrap pad" id="news">
        <h2>{t("News & Events", "செய்திகள் மற்றும் நிகழ்வுகள்")}</h2>
        <div className="grid2">
          {c.news.map((x, i) => (
            <article className="news" key={i}>
              <img src={x.image} loading="lazy" alt="" />
              <div>
                <small>{x.date || t("Party archive", "கட்சி ஆவணம்")}</small>
                <h3>{t(...x.title)}</h3>
                <p>{t(...x.body)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Gallery />
    </>
  );
}
function Footer() {
  const { t, c } = useApp();
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="footgrid">
          <div>
            <Brand />
            <p>
              {t(
                "Republican Party of India (Athawale)",
                "இந்திய குடியரசுக் கட்சி (அத்வாலே)",
              )}
            </p>
            {["facebook", "instagram", "youtube"]
              .filter((k) => c[k])
              .map((k) => (
                <a key={k} href={c[k]}>
                  {k}
                  <ExternalLink size={16} />
                </a>
              ))}
          </div>
          <div>
            <h3>{t("Member services", "உறுப்பினர் சேவைகள்")}</h3>
            {quick.map(([u, , e, a]) => (
              <a key={u} href={u}>
                {t(e, a)}
              </a>
            ))}
          </div>
          <div>
            <h3>{t("Contact Us", "தொடர்புக்கு")}</h3>
            <a
              href={
                "https://maps.google.com/?q=" + encodeURIComponent(c.address[0])
              }
            >
              <MapPin />
              {t(...c.address)}
            </a>
            <a href={"tel:+91" + c.phone}>
              <Phone />
              +91 {c.phone}
            </a>
            {["www.rpiathawaletn.com","rpiathawaletn.com"].includes(location.hostname) && (
              <a href="https://www.rpiathawaletn.com/">www.rpiathawaletn.com</a>
            )}
            <a href={"mailto:" + c.email}>
              <Mail />
              {c.email}
            </a>
          </div>
        </div>
        <div className="row between legal">
          <span>© {new Date().getFullYear()} RPI (Athawale) · Tamil Nadu</span>
          <a href="/terms">{t("Membership terms", "விதிமுறைகள்")}</a>
          <a href="/privacy">{t("Privacy", "தனியுரிமை")}</a>
          <a href="/admin">{t("Administration", "நிர்வாகம்")}</a>
        </div>
      </div>
    </footer>
  );
}
function App() {
  const [lang, toggle] = useState(() =>
      Number(localStorage.getItem("rpi-lang") === "1"),
    ),
    t = (en, ta) => (lang ? ta : en),
    path = location.pathname.replace(/\/$/, "") || "/";
  const [info, update] = useState({ c: defaults, fee: 0 }),
    [ready, loaded] = useState(false);
  const refresh = () =>
    api("settings")
      .then((r) => update(r))
      .catch(() => {})
      .finally(() => loaded(true));
  useEffect(() => {
    refresh();
    if (location.hash)
      requestAnimationFrame(() =>
        document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      );
  }, []);
  useEffect(() => {
    localStorage.setItem("rpi-lang", String(lang));
    document.documentElement.lang = lang ? "ta" : "en";
  }, [lang]);
  const { c } = info;
  return (
    <AppCtx.Provider value={{ ...info, t, lang, toggle, path, refresh, ready }}>
      <Header />
      <main>
        <Suspense fallback={<Fallback />}>
          {path === "/" ? (
            <Home />
          ) : path === "/history" ? (
            <About history />
          ) : ["/privacy", "/terms"].includes(path) ? (
            <section className="wrap pad narrow">
              <h1>
                {path === "/privacy"
                  ? t("Privacy notice", "தனியுரிமை அறிவிப்பு")
                  : t("Membership terms", "உறுப்பினர் விதிமுறைகள்")}
              </h1>
              <p>{t(...c[path.slice(1)])}</p>
            </section>
          ) : [
              "/member",
              "/register",
              "/download",
              "/status",
              "/welcome",
              "/verify",
            ].includes(path) ? (
            <Membership />
          ) : (
            <div className="wrap pad">
              <h2>{t("Page not found", "பக்கம் கிடைக்கவில்லை")}</h2>
              <a href="/" className="btn">
                {t("Home", "முகப்பு")}
              </a>
            </div>
          )}
        </Suspense>
      </main>
      <Footer />
    </AppCtx.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
