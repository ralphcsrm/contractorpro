"use strict";
const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { extract, normalize } = require("./import");
const host =
  process.env.CONTRACTOR_HOST ||
  process.env.RAILWAY_PUBLIC_DOMAIN ||
  "localhost:3000";
const origin = "https://" + host + "/";
const dir = process.env.RAILWAY_VOLUME_MOUNT_PATH || process.env.DATA_DIR;
const root = dir && path.join(dir, "contractor-pro-test");
const key =
  process.env.STRIPE_RESTRICTED_KEY_TEST ||
  process.env.STRIPE_SECRET_KEY_TEST ||
  "";
let ready = false;
if (root)
  try {
    fs.mkdirSync(root, { recursive: true, mode: 0o700 });
    fs.accessSync(root, fs.constants.W_OK | fs.constants.R_OK);
    ready = true;
  } catch {}
const json = (res, data, status = 200) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};
const allowed =
  /^(?:index\.html|app\.js|style\.css|sites\.js|[0-8]\.webp|intro\.mp3|DMSans_(?:400Regular|700Bold)\.ttf|BarlowCondensed_700Bold\.ttf|(?:dm-sans|barlow-condensed)-OFL\.txt)$/;
const valid = (d) =>
  typeof d === "string" &&
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.com$/.test(d) &&
  !d.startsWith("xn--");
async function domain(d) {
  if (!valid(d)) return "invalid";
  try {
    const r = await fetch("https://rdap.verisign.com/com/v1/domain/" + d, {
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      headers: { Accept: "application/rdap+json, application/json" },
    });
    if (
      r.status === 404 &&
      r.headers.get("content-type")?.includes("application/rdap+json")
    )
      return "available";
    const body = await r.json();
    if (r.ok && body.ldhName?.toLowerCase() === d) return "taken";
  } catch {}
  return "unknown";
}
const counters = new Map();
function limit(ip, kind, max) {
  const id = kind + ip,
    time = Date.now(),
    row = counters.get(id);
  if (!row || time > row.until) {
    if (counters.size > 5000) counters.clear();
    counters.set(id, { count: 1, until: time + 60000 });
    return true;
  }
  return ++row.count <= max;
}
async function stripe(endpoint, body, id) {
  if (!/^[sr]k_test_/.test(key)) throw Error("Test credentials missing");
  const r = await fetch(
    "https://api.stripe.com/v1/checkout/sessions" + endpoint,
    {
      signal: AbortSignal.timeout(12000),
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + key,
        ...(body
          ? {
              "Content-Type": "application/x-www-form-urlencoded",
              "Idempotency-Key": "cp-test-" + id,
            }
          : {}),
      },
      body: body ? new URLSearchParams(body) : undefined,
    },
  );
  const s = await r.json();
  if (!r.ok || s.livemode !== false || !/^cs_test_/.test(s.id)) {
    console.error(
      "Contractor checkout",
      r.status,
      s.error?.code,
      s.error?.param,
    );
    throw Error("Checkout unavailable");
  }
  return s;
}
function params(order) {
  const b = {
    mode: "subscription",
    "payment_method_types[0]": "card",
    customer_email: order.email,
    client_reference_id: order.id,
    "metadata[contractor_application]": order.id,
    "subscription_data[metadata][contractor_application]": order.id,
    "subscription_data[trial_period_days]": "3",
    success_url: origin + "?receipt=" + order.id,
    cancel_url: origin + "?back=1",
    "custom_text[submit][message]":
      "US$1 today. US$49 per month beginning in 3 days until canceled.",
  };
  for (const [i, name, amount] of [
    [
      0,
      "Contractor PRO monthly website, domain, business line and AI SMS",
      4900,
    ],
    [1, "Website setup", 100],
  ]) {
    const prefix = "line_items[" + i + "]";
    b[prefix + "[quantity]"] = 1;
    b[prefix + "[price_data][currency]"] = "usd";
    b[prefix + "[price_data][unit_amount]"] = amount;
    b[prefix + "[price_data][product_data][name]"] = name;
  }
  b["line_items[0][price_data][recurring][interval]"] = "month";
  return b;
}
const save = (o) => {
  const file = path.join(root, o.id + ".json");
  fs.writeFileSync(file + ".tmp", JSON.stringify(o), { mode: 0o600 });
  fs.renameSync(file + ".tmp", file);
};
const read = (id) => {
  if (ready && typeof id === "string" && /^[a-f0-9]{40}$/.test(id))
    try {
      return JSON.parse(fs.readFileSync(path.join(root, id + ".json"), "utf8"));
    } catch {}
};
const list = () =>
  ready
    ? fs
        .readdirSync(root)
        .filter((f) => /^[a-f0-9]{40}\.json$/.test(f))
        .map((f) => read(f.slice(0, -5)))
        .filter(Boolean)
        .sort((a, b) => b.created - a.created)
    : [];
const checking = new Map();
function verify(o) {
  if (!o?.session || o.state !== "pending") return o;
  if (checking.has(o.id)) return checking.get(o.id);
  const task = (async () => {
    const s = await stripe("/" + o.session);
    if (
      s.id !== o.session ||
      s.mode !== "subscription" ||
      s.client_reference_id !== o.id ||
      s.metadata?.contractor_application !== o.id
    )
      throw Error("Invalid session");
    if (
      s.status === "complete" &&
      s.payment_status === "paid" &&
      s.currency === "usd" &&
      s.amount_total === 100 &&
      s.subscription
    ) {
      Object.assign(o, {
        state: "paid",
        confirmed: Date.now(),
        subscription: s.subscription,
        customer: s.customer,
        billingEmail: s.customer_details?.email,
      });
      save(o);
    } else if (s.status === "expired") {
      o.state = "expired";
      save(o);
    }
    return o;
  })().finally(() => checking.delete(o.id));
  checking.set(o.id, task);
  return task;
}
// Reconcile abandoned redirects after payment too, including after process restarts.
let cursor = 0;
if (ready)
  setInterval(async () => {
    try {
      const rows = list().filter((o) => o.state === "pending" && o.session);
      for (let i = 0; i < Math.min(6, rows.length); i++)
        await verify(rows[cursor++ % rows.length]).catch(() => {});
      for (const o of list())
        if (
          ["expired", "failed", "creating"].includes(o.state) &&
          Date.now() - o.created > 86400000
        )
          fs.unlinkSync(path.join(root, o.id + ".json"));
    } catch {
      console.warn("Contractor reconciliation deferred");
    }
  }, 60000).unref();
function fields(b) {
  const out = {};
  for (const [k, length] of Object.entries({
    business: 90,
    trade: 70,
    phone: 26,
    email: 150,
    areas: 350,
    site: 300,
    about: 350,
    services: 350,
    design: 60,
    domain: 68,
  })) {
    if (typeof b[k] !== "string" || b[k].length > length) return;
    out[k] = b[k].trim();
  }
  if (
    !out.business ||
    !out.trade ||
    !out.areas ||
    !out.services ||
    !out.design ||
    (!b.keep && !valid(out.domain)) ||
    !/^1?\d{10}$/.test(out.phone.replace(/\D/g, "")) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email) ||
    b.consent !== true
  )
    return;
  if (out.site) out.site = normalize(out.site).href;
  out.keep = b.keep === true;
  if (b.keep && !out.keep) return;
  if (
    out.keep &&
    (!out.site ||
      new URL(out.site).hostname.replace(/^www\./, "") !== out.domain)
  )
    return;
  return out;
}
const busy = new Set();
module.exports = async (req, res, url) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  );
  const local =
    !process.env.RAILWAY_SERVICE_ID &&
    /^localhost(:\d+)?$/.test(req.headers.host);
  if (!local && req.headers.host !== host) return json(res, {}, 404);

  const file = url.pathname.slice(1) || "index.html";
  if (req.method === "GET" && allowed.test(file)) {
    const ext = file.split(".").pop(),
      type = {
        html: "text/html; charset=utf-8",
        js: "text/javascript; charset=utf-8",
        css: "text/css",
        webp: "image/webp",
        ttf: "font/ttf",
        mp3: "audio/mpeg",
        txt: "text/plain",
      }[ext];
    const src = path.join(__dirname, file),
      size = fs.statSync(src).size;
    if (["ttf", "webp", "mp3"].includes(ext))
      res.setHeader("Cache-Control", "public,max-age=3600");
    res.setHeader("Content-Type", type);
    res.setHeader("Accept-Ranges", "bytes");
    let start = 0,
      end = size - 1;
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      start = +range[1];
      if (range[2]) end = Math.min(end, +range[2]);
      if (start > end) return json(res, {}, 416);
      res.statusCode = 206;
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    }
    res.setHeader("Content-Length", end - start + 1);
    return fs.createReadStream(src, { start, end }).pipe(res);
  }
  if (
    req.method !== "POST" ||
    req.headers["content-type"] !== "application/json" ||
    req.headers.origin !==
      (local ? "http://" + req.headers.host : "https://" + host)
  )
    return json(res, {}, 403);
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress)
    .split(",")
    .at(-1)
    .trim();
  if (
    !limit(
      ip,
      file,
      { import: 5, domains: 18, checkout: 8, orders: 12 }[file] || 60,
    )
  )
    return json(res, { error: "Please wait a minute and try again." }, 429);
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 9000) return json(res, {}, 413);
  }
  const b = JSON.parse(raw);
  if (file === "orders") {
    const token = process.env.CONTRACTOR_ADMIN_TOKEN;
    if (
      !token ||
      typeof b.key !== "string" ||
      Buffer.byteLength(b.key) !== Buffer.byteLength(token) ||
      !crypto.timingSafeEqual(Buffer.from(b.key), Buffer.from(token))
    )
      return json(res, { error: "Enter your admin token." }, 403);
    return json(res, { orders: list().filter((o) => o.state === "paid") });
  }
  if (file === "domains") {
    if (!Array.isArray(b.names) || b.names.length > 5 || !b.names.every(valid))
      return json(res, { error: "Enter a valid .com name." }, 400);
    return json(
      res,
      Object.fromEntries(
        await Promise.all(b.names.map(async (n) => [n, await domain(n)])),
      ),
    );
  }
  if (file === "import") {
    if (
      typeof b.site !== "string" ||
      b.site.length > 300 ||
      busy.size >= 4 ||
      !limit("global", "totalImports", 14)
    )
      return json(res, { error: "Please enter the details below." }, 400);
    const job = Symbol();
    busy.add(job);
    try {
      return json(res, await extract(b.site));
    } catch {
      return json(
        res,
        { error: "We couldn’t read that site. Fill in the details below." },
        422,
      );
    } finally {
      busy.delete(job);
    }
  }
  if (file === "receipt") {
    const o = await verify(read(b.id));
    return json(res, { paid: o?.state === "paid" });
  }
  if (file === "checkout") {
    if (!ready || !process.env.CONTRACTOR_ADMIN_TOKEN)
      return json(res, { error: "Order storage unavailable." }, 503);
    const details = fields(b);
    if (!details)
      return json(
        res,
        { error: "Check your contact and website details." },
        400,
      );
    const fingerprint = crypto
      .createHash("sha256")
      .update(JSON.stringify(details))
      .digest("hex");
    if (busy.has(fingerprint))
      return json(res, { error: "Checkout is already opening." }, 409);
    busy.add(fingerprint);
    try {
      const prior = list().find(
        (o) =>
          o.fingerprint === fingerprint &&
          o.created > Date.now() - 86400000 &&
          ["paid", "pending"].includes(o.state),
      );
      if (prior) {
        await verify(prior);
        if (prior.state === "paid")
          return json(
            res,
            { error: "This application has already been paid." },
            409,
          );
        if (prior.state === "pending") return json(res, { url: prior.url });
      }
      if (!details.keep && (await domain(details.domain)) !== "available")
        return json(
          res,
          {
            error:
              "We couldn’t reconfirm this domain. Go back and check again.",
          },
          409,
        );
      const o = {
        ...details,
        id: crypto.randomBytes(20).toString("hex"),
        created: Date.now(),
        fingerprint,
        state: "creating",
        terms: "Test USD 1 now + USD 49 monthly after 3 days",
        consent: true,
      };
      save(o);
      const s = await stripe("", params(o), o.id);
      if (
        !s.url?.startsWith("https://checkout.stripe.com/") ||
        s.amount_total !== 100 ||
        s.currency !== "usd"
      )
        throw Error("Unexpected first invoice");
      Object.assign(o, { session: s.id, url: s.url, state: "pending" });
      save(o);
      return json(res, { url: s.url });
    } catch {
      return json(
        res,
        {
          error:
            "Stripe test checkout is temporarily unavailable. Please try again.",
        },
        503,
      );
    } finally {
      busy.delete(fingerprint);
    }
  }
  return json(res, {}, 404);
};
module.exports.params = params;
