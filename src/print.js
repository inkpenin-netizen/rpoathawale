import { dataUrl, getImage } from "./Card";
import { printDocument, addPrintPair } from "./printLayout";
import { zipSync } from "fflate";
export function save(file, name) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(file);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function raster(svg) {
  const img = await getImage(dataUrl(svg)),
    canvas = document.createElement("canvas");
  canvas.width = 1712;
  canvas.height = 1080;
  canvas.getContext("2d").drawImage(img, 0, 0, 1712, 1080);
  return canvas;
}
export async function exportCards(cards, type, name = "RPI-TN") {
  name = (name || "RPI-TN").replace(/[^a-zA-Z0-9_-]/g, "-");
  const a4 = ["print", "a4"].includes(type),
    pdf = printDocument(a4);
  for (let i = 0; i < cards.length; i++) {
    let pair = await Promise.all(cards[i].map(raster));
    if (type === "zip") {
      let files = {};
      for (let j = 0; j < 2; j++)
        files[j ? "back.png" : "front.png"] = Uint8Array.from(
          atob(pair[j].toDataURL().split(",")[1]),
          (c) => c.charCodeAt(0),
        );
      return save(new Blob([zipSync(files)]), name + ".zip");
    }
    if (type === "png") {
      const c = document.createElement("canvas");
      c.width = 1712;
      c.height = 2160;
      pair.forEach((p, j) => c.getContext("2d").drawImage(p, 0, 1080 * j));
      return c.toBlob((b) => save(b, name + ".png"));
    }
    addPrintPair(
      pdf,
      pair.map((p) => p.toDataURL("image/jpeg", 0.98)),
      i,
      a4,
    );
    for (const canvas of pair) canvas.width = canvas.height = 0;
  }
  if (type === "print") {
    const iframe = document.createElement("iframe");
    iframe.style.cssText =
      "position:fixed;bottom:0;width:1px;height:1px;border:0";
    iframe.onload = () => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch {
        pdf.save(name + ".pdf");
      }
    };
    iframe.src = pdf.output("bloburl");
    document.body.append(iframe);
    setTimeout(() => {
      URL.revokeObjectURL(iframe.src);
      iframe.remove();
    }, 120000);
  } else pdf.save(name + (a4 ? "-A4" : "") + ".pdf");
}

// Render through the browser so Tamil glyphs and mixed-script names shape correctly.
export async function exportWelcome({ name, number, date, logo }, lang) {
  const t = (en, ta) => (lang ? ta : en);
  const canvas = document.createElement("canvas");
  canvas.width = 2100;
  canvas.height = 2970;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const font = '"Inter Variable", "Noto Sans Tamil Variable", sans-serif';
  const [emblem] = await Promise.all([
    getImage(logo),
    document.fonts.load('600 24px "Noto Sans Tamil Variable"', "தமிழ்"),
    document.fonts.load('400 24px "Inter Variable"'),
  ]);
  const blue = "#063687",
    ink = "#182e50";
  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function line(str, x, y, size = 24, weight = 400, color = ink, width = 870) {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px " + font;
    ctx.fillText(str, x, y, width);
  }
  rect("#fff", 0, 0, 1050, 1485);
  rect(blue, 0, 0, 1050, 16);
  ctx.drawImage(emblem, 85, 62, 105, 105);
  line("Republican Party of India (Athawale)", 214, 104, 35, 750, blue, 750);
  line(t("Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு"), 215, 149, 24, 600);
  rect("#d0a446", 90, 210, 870, 4);
  line(
    t("Membership welcome letter", "உறுப்பினர் வரவேற்புக் கடிதம்"),
    90,
    315,
    49,
    750,
    blue,
  );
  rect("#edf4ff", 90, 363, 870, 134);
  line(t("Membership ID", "உறுப்பினர் எண்"), 118, 410, 20, 600, blue);
  line(number, 118, 460, 28, 700, ink, 510);
  line(t("Issue date", "வழங்கிய தேதி"), 690, 410, 20, 600, blue);
  line(date.split("-").reverse().join("/"), 690, 460, 27, 600);
  line(t("Dear " + name + ",", "அன்புள்ள " + name + ","), 90, 599, 29, 650);
  let y = 683;
  function paragraph(str) {
    ctx.font = "400 24px " + font;
    let row = "";
    for (const word of str.split(" ")) {
      const next = row ? row + " " + word : word;
      if (ctx.measureText(next).width > 865 && row) {
        line(row, 90, y);
        y += 44;
        row = word;
      } else row = next;
    }
    line(row, 90, y);
    y += 78;
  }
  paragraph(
    t(
      "Welcome to the Tamil Nadu State Unit of the Republican Party of India (Athawale). Your membership is active, and your digital ID card has been issued.",
      "இந்திய குடியரசுக் கட்சி (அத்வாலே) தமிழ்நாடு மாநிலப் பிரிவிற்கு உங்களை வரவேற்கிறோம். உங்கள் உறுப்பினர் பதிவு நிறைவடைந்து அடையாள அட்டை வழங்கப்பட்டுள்ளது.",
    ),
  );
  paragraph(
    t(
      "Keep this letter and your ID card for your records. You can sign in with the same account to download both documents again. The QR code on your card shows your current membership status.",
      "இந்தக் கடிதத்தையும் அடையாள அட்டையையும் பாதுகாப்பாக வைத்திருங்கள். அதே கணக்கில் உள்நுழைந்து இரண்டையும் மீண்டும் பதிவிறக்கலாம். அட்டையில் உள்ள QR குறியீடு மூலம் உங்கள் உறுப்பினர் நிலையைச் சரிபார்க்கலாம்.",
    ),
  );
  line(t("With warm regards,", "அன்புடன்,"), 90, 1165);
  line(
    t("Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு"),
    90,
    1223,
    28,
    700,
    blue,
  );
  line("Republican Party of India (Athawale)", 90, 1266, 23, 500);
  rect("#d0a446", 90, 1355, 870, 3);
  line(
    t(
      "This letter was generated electronically on issue of your membership card.",
      "உறுப்பினர் அட்டை வழங்கப்பட்டபோது இக்கடிதம் தானாக உருவாக்கப்பட்டது.",
    ),
    90,
    1411,
    18,
    400,
    ink,
  );
  const pdf = printDocument(true);
  pdf.setProperties({ title: "Welcome letter · " + number });
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 210, 297);
  save(
    pdf.output("blob"),
    number.replace(/[^a-zA-Z0-9_-]/g, "-") + "-welcome.pdf",
  );
}
