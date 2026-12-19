import React, { useState, useEffect, useMemo } from "react";
import {
  RotateCw,
  ChevronDown,
  Download,
  Printer,
  FileText,
  Images,
  IdCard,
} from "lucide-react";
import { renderCard } from "./design";
import { api, Button, useApp, useAction } from "./ui";
export const dataUrl = (svg) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
export async function getImage(s) {
  return new Promise((resolve, reject) => {
    let i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = s;
  });
}
async function embed(url) {
  if (!url || String(url).startsWith("data:")) return url;
  const response = await fetch(url);
  if (!response.ok) {
    fontPromise = null;
    throw new Error("Card artwork unavailable");
  }
  const b = await response.blob();
  return new Promise((resolve, reject) => {
    let r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(b);
  });
}
let fontPromise;
async function files(d) {
  fontPromise ??= Promise.all([
    embed(
      new URL(
        "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
        import.meta.url,
      ),
    ),
    embed(
      new URL(
        "../node_modules/@fontsource-variable/noto-sans-tamil/files/noto-sans-tamil-tamil-wght-normal.woff2",
        import.meta.url,
      ),
    ),
  ]);
  let [latin, tamil] = await fontPromise;
  const cfg = { ...d };
  for (let k of ["portrait", "ambedkar", "logo", "background"])
    cfg[k] = await embed(d[k]);
  return { fonts: { latin, tamil }, d: cfg };
}
export function Card({
  form = {},
  photo,
  sides,
  designer,
  signature,
  compact = false,
}) {
  const { t, c } = useApp(),
    [back, flip] = useState(false),
    [show, setShow] = useState(true),
    [art, setArt] = useState(),
    [retry, attempt] = useState(0),
    [failed, fail] = useState(false);
  const d = designer || c.card;
  useEffect(() => {
    let ok = true;
    if (!sides)
      files(d)
        .then((a) => {
          if (ok) {
            setArt(a);
            fail(false);
          }
        })
        .catch(() => {
          if (ok) fail(true);
        });
    return () => {
      ok = false;
    };
  }, [d, sides, retry]);
  const imgs = useMemo(
    () =>
      sides ||
      (art &&
        renderCard({
          ...art,
          photo,
          form,
          phone: c.phone,
          address: c.address[0],
          email: c.email,
          signature,
        })),
    [art, sides, photo, form.name, form.district, c, signature],
  );
  return (
    <aside className={"preview " + (compact ? "compact" : "")}>
      <div className="row between">
        <h3>
          <IdCard />
          {sides
            ? t("Membership ID card", "உறுப்பினர் அட்டை")
            : t("Live ID card preview", "நேரடி அட்டை முன்னோட்டம்")}
        </h3>
        <button
          className="mobile icon"
          type="button"
          onClick={() => setShow(!show)}
          aria-label="Toggle card"
          aria-expanded={show}
        >
          <ChevronDown />
        </button>
      </div>
      <div className={show ? "" : "hideSmall"}>
        {failed && !sides && (
          <button
            className="textbtn"
            type="button"
            onClick={() => attempt(retry + 1)}
          >
            {t("Reload card artwork", "அட்டைப் படங்களை மீண்டும் ஏற்றுக")}
          </button>
        )}
        <button
          type="button"
          className={"flip " + (back ? "back" : "")}
          aria-label={t("Flip card", "அட்டையைத் திருப்புக")}
          onClick={() => flip(!back)}
        >
          {imgs?.map((svg, i) => (
            <img
              key={i}
              alt={(i ? "Back" : "Front") + " " + (form.name || "")}
              src={dataUrl(svg)}
            />
          ))}
        </button>
        <div className="row between">
          <small>
            {back ? t("Back side", "பின்பக்கம்") : t("Front side", "முன்பக்கம்")}
          </small>
          <button className="textbtn" type="button" onClick={() => flip(!back)}>
            <RotateCw />
            {back
              ? t("View front", "முன்பக்கத்தைக் காண்க")
              : t("View back", "பின்பக்கத்தைக் காண்க")}
          </button>
        </div>
        {!sides && !compact && (
          <p className="small">
            {t(
              "Your photo and details update here as you type. Your official card and verification QR will appear after registration.",
              "விவரங்களும் படமும் உடனே இங்கு தெரியும். பதிவுக்குப் பின் அட்டையும் சரிபார்ப்பு QR குறியீடும் கிடைக்கும்.",
            )}
          </p>
        )}
      </div>
    </aside>
  );
}
export function Downloads({ adminRef, name, ready }) {
  const { t, lang } = useApp(),
    a = useAction();
  const deliver = (kind) =>
    a.run(async () => {
      const [{ exportCards, exportWelcome }, { sides, letter }] =
        await Promise.all([
          import("./print"),
          ready ||
            api(
              adminRef
                ? "admin/card?ref=" + encodeURIComponent(adminRef)
                : "card",
            ),
        ]);
      if (kind === "letter") return exportWelcome(letter, lang);
      await exportCards([sides], kind, name);
    });
  return (
    <>
      <div className="actions downloads">
        {[
          [
            "pdf",
            FileText,
            "Download printable ID (PDF)",
            "அச்சிடும் அட்டை (PDF)",
          ],
          [
            "letter",
            FileText,
            "Download welcome letter (PDF)",
            "வரவேற்புக் கடிதம் (PDF)",
          ],
          ["png", Images, "Download PNG", "PNG பதிவிறக்கம்"],
          ["zip", Download, "Both sides (ZIP)", "இரு பக்கங்களும் (ZIP)"],
          ["print", Printer, "Print ID card", "அச்சிடுக"],
          ["a4", FileText, "A4 print sheet", "A4 அச்சுத் தாள்"],
        ].map(([k, I, en, ta]) => (
          <Button
            key={k}
            disabled={a.busy}
            className={k === "pdf" || k === "letter" ? "" : "light"}
            onClick={() => deliver(k)}
          >
            <I />
            {t(en, ta)}
          </Button>
        ))}
      </div>
      <small className="printHint">
        {t(
          "Print at 100% or Actual size. The PDF has one side per page (85.60 × 53.98 mm). The A4 sheet has both sides with cut marks.",
          "100% அளவில் அச்சிடவும். PDF இல் அட்டையின் முன்புறமும் பின்புறமும் தனித்தனி பக்கங்களில் உள்ளன (85.60 × 53.98 மிமீ). A4 தாளில் இரு பக்கங்களும் வெட்டுக் குறிகளுடன் உள்ளன.",
        )}
      </small>
      {a.error}
    </>
  );
}
