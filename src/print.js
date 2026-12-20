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
export async function exportWelcome(
  { name, number, date, logo, signature },
  lang,
) {
  const t = (en, ta) => (lang ? ta : en);
  const canvas = document.createElement("canvas");
  canvas.width = 2100;
  canvas.height = 2970;
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const font = '"Inter Variable", "Noto Sans Tamil Variable", sans-serif';
  const [emblem, portrait, sign] = await Promise.all([
    getImage(logo),
    getImage("/img/welcome-president.webp"),
    signature ? getImage(signature) : null,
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
  function fit(img, x, y, w, h) {
    const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const width = img.naturalWidth * scale,
      height = img.naturalHeight * scale;
    ctx.drawImage(img, x, y + (h - height) / 2, width, height);
  }
  fit(emblem, 90, 62, 118, 105);
  line("Republican Party of India (Athawale)", 230, 104, 35, 750, blue, 750);
  line(t("Tamil Nadu State Unit", "தமிழ்நாடு மாநிலப் பிரிவு"), 230, 149, 24, 600);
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
  line(t("Dear " + name + ",", "அன்புள்ள " + name + ","), 90, 563, 29, 650);
  let y = 622;
  function paragraph(str) {
    ctx.font = "400 24px " + font;
    let row = "";
    for (const word of str.split(" ")) {
      const next = row ? row + " " + word : word;
      if (ctx.measureText(next).width > 865 && row) {
        line(row, 90, y);
        y += 39;
        row = word;
      } else row = next;
    }
    line(row, 90, y);
    y += 58;
  }
  paragraph(
    t(
      "Thank you for joining the Tamil Nadu State Unit of the Republican Party of India (Athawale). We are delighted to welcome you as a member.",
      "இந்தியக் குடியரசுக் கட்சி (அத்வாலே) தமிழ்நாடு மாநிலப் பிரிவில் இணைந்ததற்கு நன்றி. உங்களை அன்புடன் வரவேற்கிறோம்.",
    ),
  );
  paragraph(
    t(
      "Your membership is active. Please keep this letter and your ID card for your records. Scan the QR code on your card to check your membership status.",
      "உங்கள் உறுப்பினர் பதிவு உறுதிசெய்யப்பட்டது. இக்கடிதத்தையும் அடையாள அட்டையையும் பாதுகாப்பாக வைத்திருங்கள். அட்டையில் உள்ள QR குறியீட்டை ஸ்கேன் செய்து உறுப்பினர் நிலையை அறியலாம்.",
    ),
  );
  paragraph(
    t(
      "Please share our website with anyone who would like to join.",
      "கட்சியில் இணைய விரும்பும் நண்பர்களுக்கும் உறவினர்களுக்கும் எங்கள் இணையதள முகவரியைப் பகிருமாறு அன்புடன் கேட்டுக்கொள்கிறோம்.",
    ),
  );
  const website = "www.rpiathawaletn.com";
  const linkY = y - 12;
  line(website, 90, linkY, 25, 650, blue);
  const linkWidth = ctx.measureText(website).width;
  rect(blue, 90, linkY + 6, linkWidth, 1.5);
  line(t("With warm regards,", "அன்புடன்,"), 90, 1110);
  if (sign) fit(sign, 90, 1122, 250, 88);
  line(
    t("Shri Ramdas Athawale", "திரு. ராம்தாஸ் அத்வாலே"),
    90,
    1244,
    28,
    700,
    blue,
    560,
  );
  line(t("National President", "தேசியத் தலைவர்"), 90, 1282, 23, 600);
  line("Republican Party of India (Athawale)", 90, 1319, 21, 500);
  fit(portrait, 698, 1069, 262, 262);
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
  pdf.link(18, (linkY - 26) / 5, linkWidth / 5, 7, {
    url: "https://" + website + "/",
  });
  save(
    pdf.output("blob"),
    number.replace(/[^a-zA-Z0-9_-]/g, "-") + "-welcome.pdf",
  );
}
