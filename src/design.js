import { fmt } from "./shared.js";
const esc = (x) =>
  String(x || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/[\u0000-\u0008\u000b-\u001f]/g, "");
function wrap(s, limit) {
  let lines = [""];
  for (let w of s.split(" ")) {
    let i = lines.length - 1;
    if (lines[i] && lines[i].length + w.length > limit) lines.push(w);
    else lines[i] += (lines[i] ? " " : "") + w;
  }
  return lines;
}
function qrSvg(qr, x, y, n) {
  if (!qr) return "";
  const size = qr.size + 8;
  let d = "";
  for (let i = 0; i < qr.size; i++)
    for (let j = 0; j < qr.size; j++)
      if (qr.get(i, j)) d += "M" + (j + 4) + " " + (i + 4) + "h1v1h-1z";
  return (
    '<svg x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 ' +
    size +
    " " +
    size +
    '"><rect width="100%" height="100%" fill="white"/><path d="' +
    d +
    '" fill="#03132f" shape-rendering="crispEdges"/></svg>'
  );
}
export function renderCard({
  d,
  form,
  photo,
  number,
  date,
  expiry,
  qr,
  address,
  phone,
  email,
  fonts,
  signature,
}) {
  const blue = esc(d.color),
    navy = "#031d50";
  const text = (
    s,
    x,
    y,
    size,
    max = 1000,
    col = navy,
    w = 600,
    align = "start",
  ) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    Math.min(size, max / Math.max(1, [...String(s || "")].length * 0.59)) +
    '" fill="' +
    col +
    '" font-weight="' +
    w +
    '" text-anchor="' +
    align +
    '">' +
    esc(s) +
    "</text>";
  const img = (s, x, y, w, h, fit = "slice") =>
    s
      ? '<image href="' +
        esc(s) +
        '" x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        h +
        '" preserveAspectRatio="xMidYMid ' +
        fit +
        '"/>'
      : "";
  const font = fonts
    ? ["latin", "tamil"]
        .map(
          (n) =>
            "@font-face{font-family:" +
            n +
            ";src:url(" +
            fonts[n] +
            ') format("woff2");font-weight:100 900;}',
        )
        .join("")
    : "";
  const base =
    '<svg width="1712" height="1080" viewBox="0 0 1200 757" xmlns="http://www.w3.org/2000/svg"><style>' +
    font +
    'text{font-family:latin,tamil,Arial,sans-serif}</style><defs><linearGradient id="b"><stop stop-color="' +
    navy +
    '"/><stop offset="1" stop-color="' +
    blue +
    '"/></linearGradient><pattern id="security" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 9 Q9 0 18 9T36 9M0 0L18 18" stroke="#dfeafb" fill="none"/></pattern><clipPath id="portrait"><circle cx="1005" cy="348" r="113"/></clipPath></defs><rect width="1200" height="757" fill="#f8fbff"/><rect width="1200" height="757" fill="url(#security)"/><g opacity=".04">' +
    img(d.background || d.logo, 270, 150, 600, 500, "meet") +
    '</g><path fill="url(#b)" d="M0 0h1200v158H0z"/><path fill="#deb44c" d="M0 157h1200v6H0z"/>' +
    img(d.logo, 33, 23, 144, 109, "meet") +
    text(
      "Republican Party of India (Athawale)",
      207,
      67,
      47,
      955,
      "white",
      750,
    ) +
    text("இந்திய குடியரசுக் கட்சி (அத்வாலே)", 209, 120, 32, 755, "white") +
    text("TAMIL NADU", 1160, 120, 28, 190, "#ffe099", 750, "end");
  const watermark = qr
    ? ""
    : '<g transform="translate(595 453) rotate(-17)" opacity=".23">' +
      text("CARD PREVIEW", 0, 0, 60, 1000, "#233b66", 850, "middle") +
      "</g>";
  const foot =
    '<rect y="681" width="1200" height="76" fill="url(#b)"/>' +
    text(
      "TAMIL NADU STATE UNIT   •   தமிழ்நாடு மாநிலப் பிரிவு",
      600,
      730,
      29,
      1130,
      "white",
      650,
      "middle",
    ) +
    watermark +
    "</svg>";
  const front =
    base +
    text(d.title.join("   •   "), 600, 216, 33, 1130, blue, 790, "middle") +
    '<rect x="47" y="255" width="284" height="365" rx="13" stroke="' +
    blue +
    '" stroke-width="' +
    (d.front === "classic" ? 4 : 13) +
    '" fill="#fff"/>' +
    (photo
      ? img(photo, 54, 262, 270, 351)
      : '<circle cx="189" cy="383" r="61" fill="#d5e3f7"/><path d="M82 552q0-176 107-110 107-66 107 110" fill="#d5e3f7"/>') +
    '<circle cx="1005" cy="348" r="121" fill="' +
    blue +
    '"/><circle cx="1005" cy="348" r="116" fill="#ebc660"/><g clip-path="url(#portrait)">' +
    img(d.portrait, 882, 222, 245, 245) +
    "</g>" +
    text("NAME  /  பெயர்", 375, 291, 24, 450, blue) +
    wrap(form.name || "Your name", 21)
      .slice(0, 2)
      .map((line, i, all) =>
        text(
          i === 1 ? wrap(form.name, 21).slice(1).join(" ") : line,
          375,
          346 + 40 * i,
          all.length === 1 ? 48 : 38,
          483,
          navy,
          780,
        ),
      )
      .join("") +
    text("MEMBERSHIP ID  /  உறுப்பினர் எண்", 375, 423, 24, 478, blue) +
    text(number || "Assigned on submission", 375, 469, 37, 488) +
    text("DISTRICT  /  மாவட்டம்", 375, 525, 24, 470, blue) +
    text(form.district || "—", 375, 569, 38, 464) +
    text(
      "Issued  " + fmt(date) + (expiry ? "     Valid to  " + fmt(expiry) : ""),
      375,
      636,
      27,
      424,
    ) +
    text("Shri Ramdas Athawale", 1005, 501, 26, 328, blue, 700, "middle") +
    (qr || signature
      ? qrSvg(qr, 989, 508, 166) +
        img(signature, 816, 532, 157, 70, "meet") +
        text(
          signature ? d.designation : "Tamil Nadu Unit",
          894,
          633,
          19,
          165,
          navy,
          550,
          "middle",
        )
      : text("National leadership", 1005, 540, 24, 305, navy, 550, "middle")) +
    foot;
  const left = d.qr === "left",
    x = left ? 380 : 48,
    qx = left ? 36 : 856;
  const back =
    base +
    (d.back === "portrait"
      ? '<g opacity=".1">' + img(d.ambedkar, x + 290, 184, 460, 480) + "</g>"
      : "") +
    text("Membership terms  /  விதிமுறைகள்", x, 221, 34, 765, blue, 750) +
    d.conditions
      .map((s, i) =>
        wrap(s, 54)
          .slice(0, 2)
          .map((l, j) =>
            text(
              j === 1 ? wrap(s, 54).slice(1).join(" ") : l,
              x,
              264 + i * 74 + j * 34,
              25,
              763,
              navy,
              520,
            ),
          )
          .join(""),
      )
      .join("") +
    text("Tamil Nadu State Office", x, 431, 29, 730, blue, 750) +
    wrap(address, 52)
      .slice(0, 3)
      .map((l, i) =>
        text(
          i === 2 ? wrap(address, 52).slice(2).join(" ") : l,
          x,
          470 + i * 33,
          25,
          745,
        ),
      )
      .join("") +
    text("+91 " + phone + "   •   " + email, x, 588, 26, 750) +
    text("rpipolitics.in", x, 634, 27, 740, blue) +
    qrSvg(qr, qx, 181, 303) +
    text(
      "Scan to verify membership",
      qx + 152,
      513,
      23,
      317,
      navy,
      650,
      "middle",
    ) +
    text("QR மூலம் சரிபார்க்கவும்", qx + 152, 544, 20, 310, navy, 550, "middle") +
    img(signature, qx + 34, 549, 230, 74, "meet") +
    text(
      signature ? d.designation : "Tamil Nadu Unit",
      qx + 151,
      651,
      24,
      315,
      blue,
      650,
      "middle",
    ) +
    foot;
  return [front, back];
}
