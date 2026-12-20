import test from "node:test";
import assert from "node:assert/strict";
import member from "../api/member.js";
async function call(action, method, extra = {}) {
  const res = {
    code: 200,
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    status(n) {
      this.code = n;
      return this;
    },
    end() {},
    json(data) {
      this.data = data;
    },
  };
  await member(
    {
      query: { action },
      method,
      cookies: {},
      headers: {
        host: "rpiathawaletn.vercel.app",
        origin: "https://rpiathawaletn.vercel.app",
        "x-portal": "1",
        "content-type": "application/json",
      },
      body: {},
      ...extra,
    },
    res,
  );
  return res;
}
test("Open form and private downloads", async (t) => {
  assert.equal((await call("me", "GET")).data.record, null);
  assert.equal((await call("admin", "GET")).code, 405);
  assert.equal((await call("apply", "POST", { headers: {} })).code, 403);
  assert.equal((await call("card", "GET")).code, 401);
  const key = "a".repeat(64);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/guest")) return Response.json({ key });
    assert.equal(options.headers["X-RPI-Guest"], key);
    return Response.json({ ok: true });
  });
  const r = await call("apply", "POST");
  assert.equal(r.data.ok, true);
  assert.match(r.headers["Set-Cookie"], /Secure; HttpOnly; SameSite=Strict/);
  const cookies = { "__Host-rpi-session": key };
  assert.equal((await call("card", "GET", { cookies })).data.ok, true);
  assert.match(
    (await call("forget", "POST", { cookies })).headers["Set-Cookie"],
    /Max-Age=0/,
  );
});

test("Allowed production domains must match the browser origin", async () => {
  for (const host of [
    "rpiathawaletn.vercel.app",
    "rpoathawale.vercel.app",
    "example.org",
  ]) {
    const headers = {
      host,
      origin: "https://" + host,
      "x-portal": "1",
      "content-type": "application/json",
    };
    assert.equal(
      (await call("forget", "POST", { headers })).code,
      host === "example.org" ? 403 : 200,
    );
    headers.origin = "https://another.example.org";
    assert.equal((await call("forget", "POST", { headers })).code, 403);
  }
});
test("Public QR checks send only the token and return limited card data", async (t) => {
  const token = "a".repeat(48);
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.ok(url.endsWith("/api/verify"));
    assert.deepEqual(JSON.parse(options.body), { token });
    assert.equal(options.headers["X-RPI-Guest"], undefined);
    return Response.json({
      state: "approved",
      number: "TEST",
      expiry: null,
      private: true,
    });
  });
  assert.equal((await call("verify", "POST")).code, 400);
  assert.deepEqual(
    (await call("verify", "POST", { body: { token, extra: true } })).data,
    { state: "approved", number: "TEST", expiry: null },
  );
});
import { welcome } from "../lib/welcome.js";
test("Welcome email uses the submitted address and private link, with honest failure states", async () => {
  const email = "test@example.invalid";
  let mail;
  const create = () => ({
    sendMail: async (data) => {
      mail = data;
      return { accepted: [email] };
    },
  });
  assert.equal(await welcome(email, "a+/=", 0, "mock", create), "accepted");
  assert.equal(mail.to.address, email);
  assert.ok(
    mail.text.includes("https://www.rpiathawaletn.com/welcome#a%2B%2F%3D"),
  );
  assert.equal(await welcome(email, "abc", 1, "mock", create), "accepted");
  assert.match(mail.text, /நன்றி/);
  assert.equal(await welcome(email, "abc", 0, "", create), "unconfigured");
  assert.equal(
    await welcome(email, "abc", 0, "mock", () => {
      throw Error();
    }),
    "failed",
  );
});
test("Private documents can be opened without session cookies", async (t) => {
  t.mock.method(globalThis, "fetch", async (_, opts) => {
    assert.equal(opts.headers["X-RPI-Guest"], undefined);
    return Response.json({
      sides: [],
      letter: { number: "TEST" },
      private: true,
    });
  });
  assert.deepEqual(
    (await call("documents", "POST", { body: { ticket: "test" } })).data,
    { sides: [], letter: { number: "TEST" } },
  );
});

test("Custom domain mail only accepts a redeemable code from the portal", async (t) => {
  const { default: dispatch } = await import("../api/dispatch.js");
  const req = { method:"POST", headers:{origin:"https://other.invalid"},body:"bogus" };
  const res = {setHeader(){},status(s){this.s=s;return this},end(){return this.s}};
  t.mock.method(globalThis,"fetch",async (url,init)=>{
    assert.equal(url,"https://www.rpiathawaletn.com/api/mail-dispatch");
    assert.deepEqual(JSON.parse(init.body),{code:"bogus"});
    return new Response(null,{status:401});
  });
  assert.equal(await dispatch(req,res),403);
  req.headers.origin="https://www.rpiathawaletn.com";
  assert.equal(await dispatch(req,res),403);
});
