import { randomBytes } from "node:crypto";
const portal = "https://rpi-athawale-tamil-nadu.inkpen-in.chatgpt.site";
const cookie = (name, value, age) =>
  "__Host-rpi-" +
  name +
  "=" +
  value +
  "; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=" +
  age;
export default async function member(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const path = req.query.action;
  const post = req.method === "POST";
  if (
    !["GET", "POST"].includes(req.method) ||
    ![
      "login",
      "logout",
      "challenge",
      "me",
      "apply",
      "card",
      "draft",
      "request",
      "verify",
    ].includes(path) ||
    post === ["me", "card"].includes(path)
  )
    return res.status(405).end();
  if (
    post &&
    (req.headers.origin !== "https://rpoathawale.vercel.app" ||
      req.headers["x-portal"] !== "1" ||
      req.headers["content-type"] !== "application/json")
  )
    return res.status(403).end();
  if (path === "logout") {
    res.setHeader("Set-Cookie", cookie("google", "", 0));
    return res.json({ ok: true });
  }
  if (path === "challenge") {
    const nonce = randomBytes(24).toString("hex");
    res.setHeader("Set-Cookie", cookie("nonce", nonce, 600));
    return res.json({ nonce });
  }
  const login = path === "login",
    token = login ? req.body?.credential : req.cookies["__Host-rpi-google"];
  if (path === "me" && !token) return res.json({ signed: false });
  const headers = { "Content-Type": "application/json", "X-Portal": "1" };
  if (path !== "verify") {
    if (
      typeof token !== "string" ||
      token.length > 3900 ||
      !/^[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+\.[-_a-zA-Z0-9]+$/.test(token)
    )
      return res.status(401).end();
    headers["X-RPI-Google"] = token;
  }
  if (login) {
    const nonce = req.cookies["__Host-rpi-nonce"];
    if (!/^[0-9a-f]{48}$/.test(nonce || "")) return res.status(401).end();
    headers["X-RPI-Nonce"] = nonce;
  }
  const upstream = await fetch(portal + "/api/" + (login ? "me" : path), {
    redirect: "error",
    headers,
    method: login ? "GET" : req.method,
    body: post && !login ? JSON.stringify(req.body) : undefined,
  });
  if (!upstream.headers.get("content-type")?.includes("application/json"))
    return res.status(502).end();
  const data = await upstream.json();
  if (login && upstream.ok) {
    if (!data.signed || !data.profile?.email) return res.status(401).end();
    res.setHeader("Set-Cookie", [
      cookie("google", token, 3500),
      cookie("nonce", "", 0),
    ]);
  }
  if (upstream.status === 401 && !login) {
    res.setHeader("Set-Cookie", cookie("google", "", 0));
    if (path === "me") return res.json({ signed: false });
  }
  return res.status(upstream.status).json(data);
}
