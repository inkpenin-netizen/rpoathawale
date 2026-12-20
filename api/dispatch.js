import { welcome } from "../lib/welcome.js";

export default async function dispatch(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const origin = req.headers.origin;
  if (!["https://www.rpiathawaletn.com", "https://rpiathawaletn.com"].includes(origin))
    return res.status(403).end();
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  if (req.method !== "POST" || typeof req.body !== "string" || req.body.length > 2048)
    return res.status(400).end();
  // Redeem a short-lived, single-use code. The browser cannot set a recipient or message.
  const r = await fetch("https://www.rpiathawaletn.com/api/mail-dispatch", {
    method: "POST",
    redirect: "error",
    headers: { "X-Portal": "1", "Content-Type": "application/json" },
    body: JSON.stringify({ code: req.body }),
  });
  if (!r.ok) return res.status(403).end();
  const { email, ticket, lang } = await r.json();
  return res.json({ delivery: await welcome(email, ticket, lang) });
}
