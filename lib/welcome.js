import nodemailer from "nodemailer";
const sender = "tnrpi.athawale@gmail.com";
export async function welcome(
  email,
  ticket,
  lang,
  pass = process.env.GMAIL_APP_PASSWORD,
  create = nodemailer.createTransport,
) {
  if (!pass) return "unconfigured";
  try {
    const transport = create({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      connectionTimeout: 4500,
      greetingTimeout: 4500,
      socketTimeout: 6500,
      auth: { user: sender, pass: pass.replace(/\s/g, "") },
    });
    const link =
      "https://rpiathawaletn.vercel.app/welcome#" + encodeURIComponent(ticket);
    const tamil = lang === 1;
    const intro = tamil
      ? "வணக்கம்! இந்திய குடியரசுக் கட்சி (அத்வாலே), தமிழ்நாடு மாநிலப் பிரிவில் பதிவு செய்தமைக்கு நன்றி."
      : "Welcome to the Tamil Nadu State Unit of the Republican Party of India (Athawale). Thank you for completing your registration.";
    const note = tamil
      ? "உங்கள் உறுப்பினர் அட்டையையும் வரவேற்புக் கடிதத்தையும் PDF வடிவில் பதிவிறக்கவும். இந்தத் தனிப்பட்ட இணைப்பு 24 மணி நேரம் மட்டுமே செயல்படும். இதைப் பகிர வேண்டாம்."
      : "Download your membership ID card and welcome letter as PDFs. This private link expires in 24 hours. Please do not forward it.";
    const label = tamil ? "ஆவணங்களைப் பதிவிறக்கவும்" : "Download your documents";
    const foot = tamil
      ? "நீங்கள் பதிவு செய்யவில்லை என்றால் இந்த மின்னஞ்சலை நீக்கவும்."
      : "If you did not register, please delete this email.";
    const response = await transport.sendMail({
      from: { name: "RPI (Athawale) Tamil Nadu", address: sender },
      to: { address: email },
      subject: tamil
        ? "வரவேற்கிறோம் • உறுப்பினர் ஆவணங்கள்"
        : "Welcome • Your membership documents",
      text: [intro, note, link, foot].join("\n\n"),
      html:
        '<div style="font:16px/1.65 Arial,sans-serif;color:#102952;max-width:570px;margin:auto;padding:28px;border-top:5px solid #dfaa39"><strong>RPI (Athawale) · Tamil Nadu</strong><p>' +
        intro +
        "</p><p>" +
        note +
        '</p><p><a style="display:inline-block;background:#0648ab;color:white;border-radius:8px;padding:12px 18px" href="' +
        link +
        '">' +
        label +
        "</a></p><small>" +
        foot +
        "</small></div>",
    });
    return response.accepted?.length ? "accepted" : "failed";
  } catch {
    return "failed";
  }
}
