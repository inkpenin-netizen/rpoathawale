import { welcome } from "../lib/welcome.js";
const portal = "https://rpi-athawale-tamil-nadu.inkpen-in.chatgpt.site";
const cookie = (key, age) =>
  "__Host-rpi-session=" +
  key +
  "; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=" +
  age;
const empty = { record: null, draft: null };
const headers = { "Content-Type": "application/json", "X-Portal": "1" };
export default async function member(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const path = req.query.action;
  const post = req.method === "POST";
  if (
    !(
      post
        ? ["apply", "draft", "request", "forget", "verify", "documents"]
        : req.method === "GET"
          ? ["me", "card"]
          : []
    ).includes(path)
  )
    return res.status(405).end();
  if (
    post &&
    (!["rpiathawaletn.vercel.app", "rpoathawale.vercel.app"].includes(
      req.headers.host,
    ) ||
      req.headers.origin !== "https://" + req.headers.host ||
      req.headers["x-portal"] !== "1" ||
      req.headers["content-type"] !== "application/json")
  )
    return res.status(403).end();
  if (path === "documents") {
    const ticket = req.body?.ticket;
    if (typeof ticket !== "string" || ticket.length > 1024)
      return res.status(400).end();
    const response = await fetch(portal + "/api/documents", {
      method: "POST",
      headers,
      body: JSON.stringify({ ticket }),
      redirect: "error",
    });
    if (!response.ok) return res.status(response.status).end();
    const { sides, letter } = await response.json();
    return res.json({ sides, letter });
  }
  if (path === "verify") {
    const token = req.body?.token;
    if (typeof token !== "string" || !/^[a-f0-9]{48}$/.test(token))
      return res.status(400).end();
    const result = await fetch(portal + "/api/verify", {
      method: "POST",
      headers,
      body: JSON.stringify({ token }),
      redirect: "error",
    });
    if (!result.ok) return res.status(result.status).end();
    const { state, number, expiry } = await result.json();
    return res.json({ state, number, expiry });
  }
  let key = req.cookies?.["__Host-rpi-session"];
  const valid = (k) => /^[0-9a-f]{64}$/.test(k || "");
  if (!valid(key)) {
    if (path === "me") return res.json(empty);
    if (path === "forget") {
      res.setHeader("Set-Cookie", cookie("", 0));
      return res.json({ ok: true });
    }
    if (!["apply", "draft"].includes(path)) return res.status(401).end();
    const init = await fetch(portal + "/api/guest", {
      method: "POST",
      headers,
      body: "{}",
      redirect: "error",
    });
    if (!init.ok) return res.status(init.status).end();
    key = (await init.json()).key;
    if (!valid(key)) return res.status(502).end();
    res.setHeader("Set-Cookie", cookie(key, 86400));
  }
  const upstream = await fetch(portal + "/api/" + path, {
    redirect: "error",
    headers: { ...headers, "X-RPI-Guest": key },
    method: req.method,
    body: post ? JSON.stringify(req.body) : undefined,
  });
  if (path === "forget" || upstream.status === 401)
    res.setHeader("Set-Cookie", cookie("", 0));
  if (path === "me" && upstream.status === 401) return res.json(empty);
  if (!upstream.headers.get("content-type")?.includes("application/json"))
    return res.status(502).end();
  const data = await upstream.json();
  if (
    path === "apply" &&
    upstream.ok &&
    data.ticket &&
    data.record?.state === "approved"
  ) {
    const { ticket, record } = data;
    delete data.ticket;
    data.delivery = await welcome(record.form.email, ticket, req.body.lang);
  }
  return res.status(upstream.status).json(data);
}
