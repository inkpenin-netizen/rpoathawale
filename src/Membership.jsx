import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { upiLink } from "./upi";
import {
  Check,
  CheckCircle2,
  ShieldCheck,
  LogOut,
  Copy,
  Download,
  Upload,
  LockKeyhole,
  RefreshCw,
  UserPlus,
  UserRound,
  Phone,
  ScanLine,
  Wallet,
  ArrowLeft,
  ImageUp,
} from "lucide-react";
import { useApp, api, Button, useAction, Modal, Fallback } from "./ui";
import {
  steps,
  fields,
  choices,
  distName,
  fmt,
  statuses,
  dateIN,
  declarations,
} from "./shared";
import { Card, Downloads, getImage } from "./Card";
import { Photo, photoFile } from "./Photo";
import "./member.css";
const validMobile = (x) => /^[6-9]\d{9}$/.test(x);
export function Status({ state }) {
  const { t } = useApp();
  return (
    <span className={"status " + state}>
      {t(...(statuses[state] || ["Invalid card", "செல்லாத அட்டை"]))}
    </span>
  );
}
export function QR({ value, download = false }) {
  const { t } = useApp(),
    [src, set] = useState("");
  useEffect(() => {
    let stop = false;
    set("");
    QRCode.toDataURL(value, {
      width: 1080,
      margin: 4,
      errorCorrectionLevel: "M",
    }).then((s) => {
      if (!stop) set(s);
    });
    return () => (stop = true);
  }, [value]);
  return (
    <div className="qr">
      {src && <img alt="QR" src={src} />}
      {download && src && (
        <a download="RPI-UPI.png" href={src} className="textbtn">
          <Download />
          {t("Download QR code", "QR பதிவிறக்கம்")}
        </a>
      )}
    </div>
  );
}
export function PaymentDestination({ p, preview = false }) {
  const { t } = useApp(),
    [copied, copy] = useState(""),
    a = useAction(),
    u = upiLink(p);
  if (!u)
    return (
      <div className="notice">
        {t(
          "Enter a valid UPI ID, payee name and fee to create the payment QR.",
          "QR உருவாக்கச் சரியான UPI முகவரி, பெறுநரின் பெயர், தொகை ஆகியவற்றை உள்ளிடவும்.",
        )}
      </div>
    );
  return (
    <div className="payee center">
      <h3>
        {preview
          ? t("Payment QR preview", "கட்டண QR முன்னோட்டம்")
          : t("Scan & pay with UPI", "UPI மூலம் செலுத்தவும்")}{" "}
        · ₹{p.fee}
      </h3>
      <QR key={u} value={u} download />
      <strong>{p.payee}</strong>
      <button
        type="button"
        className="textbtn"
        title={t("Copy UPI ID", "UPI முகவரியை நகலெடு")}
        onClick={() =>
          a.run(async () => {
            await navigator.clipboard.writeText(p.upi.trim());
            copy(p.upi);
          })
        }
      >
        {p.upi}
        {copied === p.upi ? <Check /> : <Copy />}
      </button>
      {p.gpay && <small>Google Pay · +91 {p.gpay}</small>}
      {a.error}
      <p className="small">{t(...p.instructions)}</p>
      {!preview && (
        <a className="btn" href={u}>
          <Wallet />
          {t("Open UPI app", "UPI செயலியைத் திறக்கவும்")}
        </a>
      )}
    </div>
  );
}
function Field({ name: k, form, set }) {
  const { t, c } = useApp(),
    value = form[k] || "",
    opt = ["instagram", "constituency"].includes(k),
    type = k === "dob" ? "date" : k === "email" ? "email" : "text";
  const list =
    k === "district" ? c.districts.map((s) => [s, distName(s)]) : choices[k];
  const props = {
    required: !opt,
    value,
    onChange: (e) => set(k, e.target.value),
    name: k,
  };
  return (
    <label className={["name", "email", "address"].includes(k) ? "full" : ""}>
      {t(...fields[k])}
      {list ? (
        <select {...props}>
          <option value="">{t("Select", "தேர்ந்தெடுக்கவும்")}</option>
          {list.map((o) => (
            <option value={o[0]} key={o[0]}>
              {t(...o)}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...props}
          type={type}
          min={k === "dob" ? "1900-01-02" : undefined}
          max={k === "dob" ? dateIN() : undefined}
          minLength={["name", "parent"].includes(k) ? 2 : 1}
          autoComplete={
            {
              name: "name",
              email: "email",
              address: "street-address",
              pin: "postal-code",
              dob: "bday",
            }[k] || "off"
          }
          maxLength={
            k === "pin"
              ? 6
              : ["name", "parent", "instagram"].includes(k)
                ? 58
                : 150
          }
          pattern={
            k === "pin"
              ? "[1-9][0-9]{5}"
              : k === "email"
                ? "[^@ ]+@[^@ ]+[.][A-Za-z]{2,}"
                : undefined
          }
          inputMode={k === "pin" ? "numeric" : undefined}
        />
      )}
      {k === "email" && (
        <small>
          {t(
            "We use this address for your welcome email and private download link. Check it before payment.",
            "வரவேற்பு மின்னஞ்சலும் தனிப்பட்ட பதிவிறக்க இணைப்பும் பெற இந்த முகவரியைச் சரிபார்க்கவும்.",
          )}
        </small>
      )}
    </label>
  );
}
export function Review({ form }) {
  const { t } = useApp();
  return (
    <dl className="review">
      {Object.entries(fields)
        .filter(([k]) => form[k])
        .map(([k, v]) => (
          <div key={k}>
            <dt>{t(...v)}</dt>
            <dd>
              {k === "district"
                ? t(form[k], distName(form[k]))
                : k === "dob"
                  ? fmt(form[k])
                  : choices[k]
                    ? t(
                        ...(choices[k].find((x) => x[0] === form[k]) || [
                          form[k],
                          form[k],
                        ]),
                      )
                    : form[k]}
            </dd>
          </div>
        ))}
    </dl>
  );
}
function Steps({ step }) {
  const { t } = useApp();
  return (
    <ol className="steps">
      {steps.map((l, i) => (
        <li
          key={i}
          className={i === step ? "here" : i < step ? "done" : ""}
          aria-current={i === step ? "step" : undefined}
        >
          <span>{i < step ? <Check /> : i + 1}</span>
          {t(...l)}
        </li>
      ))}
    </ol>
  );
}
// Serialize writes so the first guest cookie is established before another
// save or the final submission. Send the photo only when it changes.
function useDraft(form, photo, step, paused, restored) {
  const last = useRef({ form, photo });
  const pending = useRef(Promise.resolve());
  const writing = useRef(false);
  const previousStep = useRef(step);
  const [status, setStatus] = useState(restored ? "saved" : "idle");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (paused) return;
    const moved = previousStep.current !== step;
    previousStep.current = step;
    if (
      !writing.current &&
      last.current.form === form &&
      last.current.photo === photo
    )
      return;
    let active = true,
      queued = false;
    setStatus("saving");
    function flush() {
      if (queued || !active) return;
      queued = true;
      pending.current = pending.current.then(async () => {
        if (!active) return;
        writing.current = true;
        try {
          await api("draft", {
            form,
            ...(last.current.photo !== photo ? { photo } : {}),
          });
          last.current = { form, photo };
          if (active) setStatus("saved");
        } catch {
          if (active) setStatus("error");
        } finally {
          writing.current = false;
        }
      });
    }
    const timer = setTimeout(
      flush,
      moved || photo !== last.current.photo ? 0 : 850,
    );
    const hide = () => {
      if (document.hidden) flush();
    };
    globalThis.document?.addEventListener("visibilitychange", hide);
    return () => {
      active = false;
      clearTimeout(timer);
      globalThis.document?.removeEventListener("visibilitychange", hide);
    };
  }, [form, photo, step, paused, attempt]);
  return {
    status,
    pending,
    retry: () => {
      previousStep.current = -1;
      retry((n) => n + 1);
    },
  };
}
function Register({ session, setSession, correcting }) {
  const { t, c, lang, payment, refresh } = useApp(),
    r = session.record,
    reuse = r?.utr && r.state !== "failed",
    [utr, setUtr] = useState(""),
    [form, update] = useState(() => {
      const initial = r?.form || session.draft?.form || {};
      // A previous "Son of" selection cannot identify which parent was named.
      return initial.relation &&
        !choices.relation.some(([key]) => key === initial.relation)
        ? { ...initial, relation: "" }
        : initial;
    }),
    [photo, setPhoto] = useState(r?.photo || session.draft?.photo || ""),
    [step, go] = useState(0),
    [accept, tick] = useState(Array(7).fill(false)),
    [notify, consent] = useState(false),
    [missing, miss] = useState(false),
    [validation, invalid] = useState(false),
    [policy, open] = useState(""),
    a = useAction();
  const draft = useDraft(form, photo, step, !!r || a.busy, !!session.draft);
  function set(k, v) {
    tick(Array(7).fill(false));
    update((x) => ({ ...x, [k]: v }));
  }
  function move(n) {
    go(n);
    a.reset();
    invalid(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function submit(e) {
    e.preventDefault();
    invalid(false);
    if (!photo) {
      miss(true);
      return;
    }
    if (step < 3) return move(step + 1);
    if (!reuse && (!payment || !/^\d{12}$/.test(utr))) return invalid(true);
    a.run(async () => {
      await draft.pending.current;
      const x = await api("apply", {
        form,
        photo,
        accept,
        ...(reuse ? {} : { utr, upi: payment.upi }),
        notify,
        lang,
        terms: JSON.stringify([c.terms, c.privacy, declarations]),
      });
      setSession({ ...session, ...x });
      window.scrollTo(0, 0);
    });
  }
  const keys = Object.keys(fields);
  return (
    <section className="workpage">
      <div className="wrap">
        <div className="row between wraprow">
          <div>
            <div className="kicker">
              {t("Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு")}
            </div>
            <h1>{t("Membership registration", "உறுப்பினர் சேர்க்கை")}</h1>
            <p>
              {t(
                "Contribute ₹20 and become a member. To complete registration, enter the 12-digit UTR from your UPI payment.",
                "₹20 பங்களித்து உறுப்பினராகுங்கள். பதிவை முடிக்க, UPI பரிவர்த்தனையின் 12 இலக்க UTR எண்ணை உள்ளிடவும்.",
              )}
            </p>
          </div>
        </div>
        <Steps step={step} />
        <div className="registration registration-form">
          <div className="stack">
            <form
              onSubmit={submit}
              onInvalid={() => invalid(true)}
              className="panel stack"
            >
              <div className="row between wraprow">
                <h2>{t(...steps[step])}</h2>
                {!r && (
                  <small role="status">
                    {draft.status === "error" ? (
                      <>
                        {t("Draft not saved. ", "வரைவு சேமிக்கப்படவில்லை. ")}
                        <button
                          type="button"
                          className="textbtn"
                          onClick={draft.retry}
                        >
                          {t("Retry", "மீண்டும் முயலவும்")}
                        </button>
                      </>
                    ) : draft.status === "saving" ? (
                      t("Saving…", "சேமிக்கப்படுகிறது…")
                    ) : draft.status === "saved" ? (
                      t("Draft saved", "வரைவு சேமிக்கப்பட்டது")
                    ) : (
                      t(
                        "Your details save automatically",
                        "விவரங்கள் தானாகச் சேமிக்கப்படும்",
                      )
                    )}
                  </small>
                )}
              </div>
              {correcting && <div className="notice">{r.reason}</div>}
              {step === 0 && (
                <>
                  <Photo
                    photo={photo}
                    onChange={(v) => {
                      setPhoto(v);
                      tick(Array(7).fill(false));
                      miss(false);
                    }}
                  />
                  {missing && (
                    <div className="error">
                      {t(
                        "Add and confirm your photograph.",
                        "உங்கள் புகைப்படத்தைச் சேர்த்து உறுதிப்படுத்தவும்.",
                      )}
                    </div>
                  )}
                  <div className="grid2 fields">
                    {[
                      "name",
                      "parent",
                      "relation",
                      "dob",
                      "gender",
                      "email",
                    ].map((k) => (
                      <Field key={k} name={k} form={form} set={set} />
                    ))}
                  </div>
                  <small>
                    {t(
                      "Check your details before submitting. Do not enter Aadhaar details.",
                      "விவரங்களைச் சரிபார்க்கவும். ஆதார் எண்ணை உள்ளிட வேண்டாம்.",
                    )}
                  </small>
                </>
              )}
              {step === 1 && (
                <>
                  <label>
                    {t(...fields.mobile)}
                    <div className="row contactNumber">
                      <span>+91</span>
                      <input
                        required
                        name="mobile"
                        type="tel"
                        autoComplete="tel-national"
                        inputMode="numeric"
                        pattern="[6-9][0-9]{9}"
                        value={form.mobile || ""}
                        readOnly={correcting}
                        onChange={(e) =>
                          set(
                            "mobile",
                            e.target.value
                              .replace(/\D/g, "")
                              .replace(/^91(?=\d{10}$)/, "")
                              .slice(0, 10),
                          )
                        }
                      />
                    </div>
                    <small>
                      {t(
                        "Enter a 10-digit contact number.",
                        "10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.",
                      )}
                    </small>
                  </label>
                  <div className="grid2 fields">
                    {keys.slice(7).map((k) => (
                      <Field key={k} name={k} form={form} set={set} />
                    ))}
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="row between">
                    <strong>
                      {t("Review your application", "விண்ணப்பத்தைச் சரிபார்க்கவும்")}
                    </strong>
                    <button
                      type="button"
                      className="textbtn"
                      onClick={() => move(0)}
                    >
                      {t("Edit", "திருத்துக")}
                    </button>
                  </div>
                  <Review form={form} />
                  <div className="actions">
                    {["terms", "privacy"].map((k) => (
                      <button
                        type="button"
                        key={k}
                        className="textbtn"
                        onClick={() => open(k)}
                      >
                        {k === "terms"
                          ? t("Membership terms", "உறுப்பினர் விதிமுறைகள்")
                          : t("Privacy notice", "தனியுரிமை அறிவிப்பு")}
                      </button>
                    ))}
                  </div>
                  {policy && (
                    <Modal
                      title={
                        policy === "terms"
                          ? t("Membership terms", "உறுப்பினர் விதிமுறைகள்")
                          : t("Privacy notice", "தனியுரிமை அறிவிப்பு")
                      }
                      close={() => open("")}
                    >
                      <p>{t(...c[policy])}</p>
                    </Modal>
                  )}
                  {declarations.map((d, i) => (
                    <label className="check" key={i}>
                      <input
                        required
                        type="checkbox"
                        checked={accept[i]}
                        onChange={(e) =>
                          tick(
                            accept.map((x, j) =>
                              i === j ? e.target.checked : x,
                            ),
                          )
                        }
                      />
                      {t(...d)}
                    </label>
                  ))}
                  <label className="check optional">
                    <input
                      type="checkbox"
                      checked={notify}
                      onChange={(e) => consent(e.target.checked)}
                    />
                    {t(
                      "Send me application updates by SMS, email or WhatsApp (optional).",
                      "விண்ணப்ப நிலையை குறுஞ்செய்தி, மின்னஞ்சல் அல்லது WhatsApp வழியாக அனுப்பவும் (விருப்பம்).",
                    )}
                  </label>
                </>
              )}
              {step === 3 &&
                (reuse ? (
                  <p>
                    {t(
                      "Payment details already received. Do not pay again.",
                      "கட்டண விவரங்கள் பெறப்பட்டன. மீண்டும் செலுத்த வேண்டாம்.",
                    )}
                  </p>
                ) : !payment ? (
                  <div className="notice">
                    {t(
                      "Payment details could not load. If you already paid, please do not pay again.",
                      "கட்டண விவரங்கள் கிடைக்கவில்லை. ஏற்கெனவே செலுத்தியிருந்தால் மீண்டும் செலுத்த வேண்டாம்.",
                    )}
                    <button type="button" className="textbtn" onClick={refresh}>
                      {t("Retry", "மீண்டும் முயலவும்")}
                    </button>
                  </div>
                ) : (
                  <>
                    <PaymentDestination p={payment} />
                    <p>
                      {t(
                        "Already contributed ₹20? Skip the QR and add your payment details below.",
                        "ஏற்கெனவே ₹20 பங்களித்திருந்தால் கீழே கட்டண விவரங்களை மட்டும் சேர்க்கவும்.",
                      )}
                    </p>
                    <label className="field">
                      {t(
                        "UPI UTR number (12 digits)",
                        "UPI UTR எண் (12 இலக்கங்கள்)",
                      )}{" "}
                      *
                      <input
                        required
                        inputMode="numeric"
                        pattern="[0-9]{12}"
                        autoComplete="off"
                        placeholder="0000 0000 0000"
                        value={utr}
                        onChange={(e) =>
                          setUtr(e.target.value.replace(/[\s-]/g, ""))
                        }
                      />
                      <small>
                        {t(
                          "Open your ₹20 payment details and copy the UPI reference number (UTR/RRN). The app transaction ID may be different.",
                          "₹20 பரிவர்த்தனை விவரங்களில் உள்ள UPI குறிப்பு எண்ணை (UTR/RRN) உள்ளிடவும். செயலியின் பரிவர்த்தனை ID வேறுபடலாம்.",
                        )}
                      </small>
                    </label>
                  </>
                ))}
              {validation && (
                <div className="error">
                  {t(
                    "Complete all required fields and check the format.",
                    "தேவையான விவரங்களைச் சரியாக நிரப்பவும்.",
                  )}
                </div>
              )}
              {a.error}
              <div className="actions formbar">
                {step > 0 && (
                  <button
                    type="button"
                    className="textbtn"
                    onClick={() => move(step - 1)}
                  >
                    {t("Back", "பின்செல்க")}
                  </button>
                )}
                <Button
                  type="submit"
                  busy={a.busy}
                  disabled={
                    (step === 1 && !validMobile(form.mobile)) ||
                    (step === 3 && !reuse && !payment)
                  }
                >
                  {step === 3
                    ? t("Complete registration", "பதிவை முடிக்கவும்")
                    : t("Continue", "தொடரவும்")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
function Timeline({ r }) {
  const { t } = useApp(),
    current = r.state === "approved" ? 2 : 1;
  return (
    <div className="timeline">
      {[
        ["Application submitted", "விண்ணப்பம் சமர்ப்பிக்கப்பட்டது"],

        ["ID card issued", "அட்டை வழங்கப்பட்டது"],
      ].map((o, i) => (
        <div className={current > i ? "done" : ""} key={i}>
          <CheckCircle2 />
          {t(...o)}
        </div>
      ))}
    </div>
  );
}
function RegisterAnother() {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const action = useAction();
  const close = () => {
    if (!action.busy) {
      action.reset();
      setOpen(false);
    }
  };
  const start = () =>
    action.run(async () => {
      await api("forget", {});
      window.location.replace("/register");
    });
  const label = t("Register another member", "மற்றொரு உறுப்பினரைப் பதிவு செய்க");
  return (
    <>
      <div className="actions" style={{ marginTop: 18 }}>
        <Button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <UserPlus aria-hidden="true" />
          {label}
        </Button>
      </div>
      {open && (
        <Modal title={label} close={close}>
          <p>
            {t(
              "Save the current member’s ID card and welcome letter first. Starting a new registration closes access to these documents in this browser. The membership stays active.",
              "முதலில் தற்போதைய உறுப்பினரின் அடையாள அட்டையையும் வரவேற்புக் கடிதத்தையும் பதிவிறக்கவும். புதிய பதிவைத் தொடங்கியதும் இந்த உலாவியில் இவ்வாவணங்களுக்கான அணுகல் முடிவடையும். உறுப்பினர் பதிவு தொடர்ந்து செல்லுபடியாகும்.",
            )}
          </p>
          {action.error}
          <div className="actions">
            <Button
              type="button"
              className="light"
              disabled={action.busy}
              onClick={close}
            >
              {t("Back to documents", "ஆவணங்களுக்குத் திரும்புக")}
            </Button>
            <Button type="button" busy={action.busy} onClick={start}>
              {t("Start new registration", "புதிய பதிவைத் தொடங்குக")}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
function Dashboard({ session, setSession }) {
  const { path, t } = useApp(),
    r = session.record,
    [sides, set] = useState(),
    [dash, toggle] = useState(path === "/status"),
    [detail, show] = useState(""),
    [message, write] = useState(""),
    a = useAction(),
    approved = r?.state === "approved";
  useEffect(() => {
    set(null);
    if (approved) {
      let current = true;
      api("card")
        .then((response) => {
          if (current) set(response);
        })
        .catch(() => {
          if (current) set(false);
        });
      return () => {
        current = false;
      };
    }
  }, [r?.version]);
  const reload = () => a.run(async () => setSession(await api("me")));
  if (!r)
    return (
      <div className="pad wrap narrow stack">
        <h2>
          {session.draft
            ? t("Your draft is saved", "உங்கள் வரைவு சேமிக்கப்பட்டது")
            : t("No application in this browser", "இந்த உலாவியில் விண்ணப்பம் இல்லை")}
        </h2>
        <a className="btn" href="/register">
          {session.draft
            ? t("Resume registration", "பதிவைத் தொடரவும்")
            : t("New membership", "புதிய உறுப்பினர்")}
        </a>
        {session.draft && <Logout />}
      </div>
    );
  const heading = approved
    ? t("Welcome, ", "உங்களை வரவேற்கிறோம், ")
    : r.state === "review"
      ? t("Thank you, ", "நன்றி, ")
      : "";
  const cardReady = sides && approved;
  return (
    <section className="workpage">
      <div className="wrap stack">
        <div className="panel welcome">
          <div>
            {(!dash || approved) && heading && (
              <div className="kicker">
                <CheckCircle2 />
                {approved
                  ? t("Thank you for registering", "பதிவு செய்தமைக்கு நன்றி")
                  : t("Application received", "விண்ணப்பம் பெறப்பட்டது")}
              </div>
            )}
            <h1>
              {(!dash || approved) && heading}
              {r.form.name}
            </h1>
            <p>
              {approved
                ? t(
                    "Your membership is active. Download your ID card and welcome letter below.",
                    "உங்கள் உறுப்பினர் பதிவு நிறைவடைந்தது. அட்டையையும் வரவேற்புக் கடிதத்தையும் கீழே பதிவிறக்கலாம்.",
                  )
                : r.reason}
            </p>
            <Status state={r.state} /> <b>{r.number || r.ref}</b>
            {approved && <RegisterAnother />}
          </div>
          <img src="/art/group.webp" alt="" />
        </div>
        <div className="registration">
          <div className="panel stack">
            <h2>
              {approved
                ? t("Your membership documents", "உங்கள் உறுப்பினர் ஆவணங்கள்")
                : t("Application status", "விண்ணப்ப நிலை")}
            </h2>
            {approved && session.delivery && (
              <div role="status" className="delivery">
                {session.delivery === "accepted"
                  ? t(
                      "A welcome email with a private 24-hour download link was sent to ",
                      "24 மணிநேரம் செல்லுபடியாகும் தனிப்பட்ட பதிவிறக்க இணைப்பு அனுப்பப்பட்ட முகவரி ",
                    ) + r.form.email
                  : t(
                      "Email delivery is unavailable. Save both PDFs below before leaving this page.",
                      "மின்னஞ்சல் அனுப்ப இயலவில்லை. இப்பக்கத்தை விட்டு வெளியேறும் முன் இரண்டு PDF கோப்புகளையும் சேமிக்கவும்.",
                    )}
              </div>
            )}
            <div className="row person">
              <img src={r.photo} alt="" />
              <div>
                {r.form.name}
                <small>
                  {r.ref} · {fmt(r.created)}
                </small>
              </div>
            </div>
            <Timeline r={r} />
            {r.reason && <div className="notice">{r.reason}</div>}
            {["pending", "failed", "correction", "review", "paid"].includes(
              r.state,
            ) && (
              <a className="btn" href="/register">
                {t("Complete registration", "பதிவை முடிக்கவும்")}
              </a>
            )}
            {approved && sides === false && (
              <button
                className="textbtn"
                onClick={() => a.run(async () => set(await api("card")))}
              >
                {t("Retry card download", "மீண்டும் முயற்சிக்கவும்")}
              </button>
            )}
            {cardReady && (
              <>
                <p>
                  {t(
                    "Thank you for completing your registration with the Republican Party of India (Athawale), Tamil Nadu State Unit.",
                    "இந்திய குடியரசுக் கட்சி (அத்வாலே), தமிழ்நாடு மாநிலப் பிரிவில் பதிவு செய்தமைக்கு நன்றி.",
                  )}
                </p>
                <Downloads name={r.number} ready={sides} />
                <small>
                  {t(
                    "Save both PDFs now. This browser can access them for up to 24 hours. On a shared device, clear access when finished.",
                    "இரண்டு PDF கோப்புகளையும் இப்போது சேமிக்கவும். இந்த உலாவியில் 24 மணிநேரம் வரை அணுகலாம். பொது சாதனத்தில் பதிவிறக்கிய பின் அணுகலை நீக்கவும்.",
                  )}
                </small>
              </>
            )}
            {a.error}
            <div className="actions">
              <Button busy={a.busy} className="light" onClick={reload}>
                <RefreshCw />
                {t("Check status", "நிலையைச் சரிபார்")}
              </Button>
              {!dash && (
                <Button className="light" onClick={() => toggle(true)}>
                  {t("My dashboard", "என் பக்கம்")}
                </Button>
              )}
            </div>
            {dash && (
              <>
                <Review form={r.form} />
                {r.utr && (
                  <button className="textbtn" onClick={() => show("payment")}>
                    {t("View payment acknowledgement", "கட்டணப் பதிவைக் காண்க")}
                  </button>
                )}
                <button className="textbtn" onClick={() => show("correction")}>
                  {t("Request profile correction", "திருத்தம் கோருக")}
                </button>
                {r.request && <div className="notice">{r.request}</div>}
              </>
            )}
            <div className="row between">
              <a className="textbtn" href="#contact">
                <Phone />
                {t("Contact support", "உதவிக்கு")}
              </a>
              <Logout />
            </div>
          </div>
          <Card
            form={r.form}
            photo={r.photo}
            sides={cardReady ? sides.sides : null}
          />
        </div>
        {detail && (
          <Modal
            close={() => show("")}
            title={
              detail === "payment"
                ? t("Payment acknowledgement", "கட்டணப் பதிவு")
                : t("Profile correction", "விவரத் திருத்தம்")
            }
          >
            {detail === "payment" ? (
              <p>
                {r.ref}
                <br />₹{r.fee} · {fmt(r.date)} · UTR {r.utr}
                <br />
                {r.verified
                  ? t("Verified", "சரிபார்க்கப்பட்டது")
                  : t(
                      "UTR received. Payment is not yet verified.",
                      "UTR பெறப்பட்டது. சரிபார்ப்பு முடியவில்லை.",
                    )}
              </p>
            ) : (
              <div className="stack">
                <textarea
                  value={message}
                  placeholder={t(
                    "Describe the correction",
                    "திருத்தத்தை விவரிக்கவும்",
                  )}
                  maxLength={600}
                  onChange={(e) => write(e.target.value)}
                />
                {a.error}
                <Button
                  busy={a.busy}
                  disabled={message.trim().length < 5}
                  onClick={() =>
                    a.run(async () => {
                      await api("request", { message });
                      show("");
                      setSession(await api("me"));
                    })
                  }
                >
                  {t("Send request", "கோரிக்கையை அனுப்பு")}
                </Button>
              </div>
            )}
          </Modal>
        )}
      </div>
    </section>
  );
}
function Logout() {
  const { t } = useApp();
  return (
    <button
      className="textbtn"
      onClick={async () => {
        if (
          !window.confirm(
            t(
              "Clear access on this device? Save your documents first. Your membership will remain active.",
              "இந்தச் சாதனத்தில் அணுகலை நீக்கவா? முதலில் ஆவணங்களைச் சேமிக்கவும். உறுப்பினர் பதிவு தொடரும்.",
            ),
          )
        )
          return;
        await api("forget", {});
        location.replace("/");
      }}
    >
      <LogOut />
      {t("Clear access", "அணுகலை நீக்கு")}
    </button>
  );
}
export async function scan(file) {
  const image = await getImage(await photoFile(file, 1600)),
    c = document.createElement("canvas");
  c.width = image.width;
  c.height = image.height;
  let g = c.getContext("2d");
  g.drawImage(image, 0, 0);
  const jsQR = (await import("jsqr")).default;
  const result = jsQR(
    g.getImageData(0, 0, c.width, c.height).data,
    c.width,
    c.height,
  );
  if (!result)
    throw {
      reason: [
        "No QR code found. Try a clearer photo.",
        "QR குறியீடு கிடைக்கவில்லை. தெளிவான படத்தைப் பயன்படுத்தவும்.",
      ],
    };
  return result.data;
}
function Verify() {
  const { t } = useApp(),
    [value, enter] = useState(location.hash.slice(1)),
    [r, set] = useState(),
    a = useAction();
  function verify(v) {
    return a.run(async () => {
      set(null);
      const code = v.trim().split("#").pop();
      if (!/^[a-f0-9]{48}$/.test(code)) return set({ state: "invalid" });
      set(await api("verify", { token: code }));
    });
  }
  useEffect(() => {
    if (value) verify(value);
  }, []);
  return (
    <section className="workpage">
      <div className="panel stack centered">
        <ScanLine size={48} />
        <h2>{t("Verify membership", "உறுப்பினர் சரிபார்ப்பு")}</h2>
        <small>
          {t(
            "Scan the verification QR with your phone camera, upload a photo of the code or paste its link.",
            "QR குறியீட்டை கைபேசியில் ஸ்கேன் செய்யவும், படத்தைப் பதிவேற்றவும் அல்லது இணைப்பை உள்ளிடவும்.",
          )}
        </small>
        <label className="fileLabel">
          <ImageUp />
          {t("Read QR from image", "படத்திலிருந்து QR படிக்கவும்")}
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files[0];
              if (f)
                await a.run(async () => {
                  const value = await scan(f);
                  enter(value);
                  const tok = value.split("#").pop();
                  set(
                    /^[a-f0-9]{48}$/.test(tok)
                      ? await api("verify", { token: tok })
                      : { state: "invalid" },
                  );
                });
            }}
          />
        </label>
        <label>
          {t("Verification link or code", "சரிபார்ப்பு இணைப்பு அல்லது குறியீடு")}
          <input value={value} onChange={(e) => enter(e.target.value)} />
        </label>
        <Button disabled={!value} busy={a.busy} onClick={() => verify(value)}>
          {t("Verify membership", "சரிபார்க்கவும்")}
        </Button>
        {a.error}
        {r && (
          <div className="notice" role="status">
            <Status state={r.state} /> {r.number} {r.expiry && fmt(r.expiry)}
          </div>
        )}
      </div>
    </section>
  );
}
function EmailDocuments() {
  const { t } = useApp(),
    [docs, set] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() =>
        api("documents", {
          ticket: decodeURIComponent(location.hash.slice(1)),
        }),
      )
      .then((data) => {
        if (active) set(data);
      })
      .catch(() => {
        if (active) set(false);
      });
    return () => {
      active = false;
    };
  }, []);
  if (docs === null) return <Fallback />;
  return (
    <section className="workpage">
      <div className="wrap narrow panel stack">
        {docs ? (
          <>
            <div className="kicker">
              {t("Membership confirmed", "உறுப்பினர் பதிவு உறுதியானது")}
            </div>
            <h1>
              {t("Welcome, ", "வரவேற்கிறோம், ")}
              {docs.letter.name}
            </h1>
            <p>
              {t(
                "Thank you for registering. Save your ID card and welcome letter on a personal device.",
                "பதிவு செய்தமைக்கு நன்றி. அட்டையையும் வரவேற்புக் கடிதத்தையும் உங்கள் சாதனத்தில் சேமிக்கவும்.",
              )}
            </p>
            <Downloads name={docs.letter.number} ready={docs} />
          </>
        ) : (
          <>
            <h1>
              {t("Unable to open documents", "ஆவணங்களைத் திறக்க முடியவில்லை")}
            </h1>
            <p>
              {t(
                "The link may have expired. Try again or contact the state office.",
                "இணைப்பு காலாவதியாகியிருக்கலாம். மீண்டும் முயலவும் அல்லது மாநில அலுவலகத்தை அணுகவும்.",
              )}
            </p>
            <a href="/#contact" className="btn">
              {t("Contact us", "தொடர்பு")}
            </a>
          </>
        )}
      </div>
    </section>
  );
}
export default function Membership() {
  const { path, t } = useApp(),
    [session, set] = useState(null),
    [error, fail] = useState(false);
  useEffect(() => {
    if (path !== "/verify" && !(path === "/welcome" && location.hash))
      api("me")
        .then(set)
        .catch(() => fail(true));
  }, []);
  if (path === "/welcome" && location.hash) return <EmailDocuments />;
  if (path === "/verify") return <Verify />;
  if (error)
    return (
      <div className="pad wrap narrow stack">
        <h2>
          {t(
            "Unable to load your application.",
            "விண்ணப்பத்தைத் திறக்க முடியவில்லை.",
          )}
        </h2>
        <a className="btn" href={path}>
          {t("Try again", "மீண்டும் முயலவும்")}
        </a>
      </div>
    );
  if (!session) return <Fallback />;
  if (
    ["/register", "/member"].includes(path) &&
    (!session.record ||
      ["pending", "failed", "correction", "review", "paid"].includes(
        session.record.state,
      ))
  )
    return (
      <Register
        session={session}
        setSession={set}
        correcting={session.record?.state === "correction"}
      />
    );
  return <Dashboard session={session} setSession={set} />;
}
