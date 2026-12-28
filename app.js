"use strict";
const $ = (s) => document.querySelector(s),
  root = $("#root");
const logo = `<button data-do="home" class="logo" aria-label="Contractor PRO home"><svg viewBox="0 0 45 39" width="40"><path fill="#fbb725" d="M0 17 22 0l22 17v10L22 11 0 27Z"/><path fill="currentColor" d="M6 27 22 15l16 12v11H27V27h-9v11H6z"/></svg>Contractor<span>PRO</span></button>`;
const icons = {
  web: "M3 4h18v16H3zM3 9h18M7 6.5h.1m3 0h.1M7 13h5m-5 3h9",
  globe:
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3Q4 12 12 21Q20 12 12 3",
  phone: "M6 3H3q0 17 18 18v-5l-5-2-2 2q-4-1-6-6l2-2-2-5z",
  sms: "M3 4h18v13H9l-6 4zM7 9h10M7 12h6",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  yes: "m4 12 5 5L20 6",
  no: "M5 5l14 14M5 19 19 5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2",
  back: "M20 12H4m7-7-7 7 7 7",
  eye: "M1 12q11-16 22 0-11 16-22 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3",
};
const icon = (n) =>
  `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${icons[n]}"/></svg>`;
const button = (id, label, cls = "primary") =>
  `<button class="${cls}" data-do="${id}">${label}</button>`;
const next = (id, label) => button(id, label + " " + icon("arrow"));
const key = "contractor.v1";
let d = {
  business: "",
  site: "",
  trade: "",
  services: "",
  areas: "",
  phone: "",
  email: "",
  about: "",
  design: "",
  domain: "",
  ...JSON.parse(sessionStorage.getItem(key) || "{}"),
};
const persist = () => sessionStorage.setItem(key, JSON.stringify(d));
let step = "home",
  selected = 0,
  extra = false,
  domainContext = "",
  seq = 0,
  scrollBefore = 0;
async function api(endpoint, data) {
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const obj = await r.json();
  if (!r.ok) throw Error(obj.error || "Please try again.");
  return obj;
}
const perks = [
  ["web", "50-page website"],
  ["globe", "Business domain"],
  ["phone", "Business phone line"],
  ["sms", "AI text follow-up"],
];
const demo = {
  business: "Evergreen Landscapes",
  phone: "(512) 555-0146",
  areas: "Austin, Round Rock",
  trade: "Landscaping",
  services: trades[0][2],
};
function home() {
  root.innerHTML = `<header>${logo}<div class="tag">FOR SOLO & NEW CONTRACTORS</div></header>
 <main class="landing"><div class="pitch"><div class="eyebrow"><i></i> WEBSITES FOR CONTRACTORS</div>
 <h1>Look like the big guys.<br><span>Even if it’s just you.<svg viewBox="0 0 500 24" preserveAspectRatio="none"><path d="M1 20Q170 -4 493 9L501 15Q230 9 9 24Z" fill="#fbb725"/></svg></span></h1>
 <p>Tell us what you do and where you work. We’ll show you <b>six websites with your business name</b> on them. Pick one and our team will launch it within 24 hours.</p>
 <div class="perks">${perks.map(([n, v]) => `<div>${icon(n)} ${v}</div>`).join("")}</div>
 <div class="rate"><b>$49</b><strong>/month</strong><span>Everything included.<br>Cancel anytime.</span></div></div>
 <div class="right"><div class="movie"><audio preload="none" src="intro.mp3"></audio><div class="play" role="button" tabindex="0" data-do="play" aria-label="Play the 45 second walkthrough"><div id="frame"><div class="poster"><span>HOW IT WORKS</span><i></i><div class="sample">${thumb(demo, 0)}</div><div class="duration">0:45</div></div></div></div><input class="seek" aria-label="Seek video" type="range" min="0" max="45" step="0.1" value="0" hidden></div>
 ${next("start", "Get started")}<div class="fine">Free to preview · $1 today if you order<br>$49/month starting in 3 days</div></div></main>
 <section class="below"><h2>From a name on a truck to a website you can share.</h2>
 <details><summary>What goes on all 50 pages?</summary>We build pages for the work you do, the towns you serve and the questions homeowners ask. Clear service descriptions and local details help search engines and AI tools like ChatGPT understand your business. Search placement isn’t guaranteed.</details>
 <details><summary>What if I already have a website?</summary>Paste your address and review the details we can import. Your current site stays untouched. You can keep your existing domain or choose a new .com.</details>
 <details><summary>How does the phone line work?</summary>You get a separate business number. When a lead asks for a text reply, AI can follow up with questions about the job while you’re working. Our team sets up the number and messaging with you after checkout.</details>
 <details><summary>When do I pay?</summary>Preview for free. If you order, pay US$1 today and US$49 a month beginning three days later. You can cancel before renewal by replying to your setup email. This preview uses Stripe test mode and won’t charge your card.</details></section>`;
  const a = $("audio"),
    seek = $(".seek"),
    player = $(".play");
  const slides = [
    [0, "A homeowner gets your name.", 0],
    [2.9, "What’s their next move?", 8],
    [5.7, "They look you up.", 1],
    [8.8, "Tell us about your business.", 6],
    [11, "Your trade. Your name. Your towns.", 3],
    [14.8, "Already have a site?", 4],
    [17, "Paste your link. We’ll pull in the details.", 7],
    [20.4, "See six sites with your name on them.", 1],
    [25, "Pick your favorite.", 1],
    [26.7, "50 pages + a domain", 8],
    [29, "A business phone line", 5],
    [30.4, "AI texts back while you work.", 6],
    [33.8, "$1 today", 3],
    [35.4, "$49/month starting in 3 days", 8],
    [38.5, "Cancel anytime.", 4],
    [40, "Preview yours for free.", 0],
    [42.5, "Tap Get started ↓", 0],
  ];
  let last = -1;
  player.onkeydown = (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      player.click();
    }
  };
  a.ontimeupdate = () => {
    seek.value = a.currentTime;
    const j = slides.findLastIndex((s) => a.currentTime >= s[0]);
    if (j === last) return;
    last = j;
    const [, line, img] = slides[j];
    $("#frame").innerHTML =
      `<div class="scene" style="background-image:linear-gradient(#0d1c2a33,#071629ed),url(${img}.webp)">${j === 7 || j === 8 ? thumb(demo, j === 7 ? 0 : 1) : ""}<strong>${line}</strong></div>`;
  };
  a.onplay = () => {
    seek.hidden = false;
    player.classList.add("playing");
    player.classList.remove("paused");
    player.setAttribute("aria-label", "Pause walkthrough");
  };
  a.onpause = () => {
    player.classList.remove("playing");
    player.classList.add("paused");
    player.setAttribute("aria-label", "Play walkthrough");
  };
  seek.oninput = () => (a.currentTime = +seek.value);
}
const field = (k, label, placeholder = "", type = "text", attrs = "") =>
  `<label>${label}<input name="${k}" value="${esc(d[k])}" placeholder="${esc(placeholder)}" type="${type}" ${attrs} required></label>`;
const error = (message) => {
  const e = $("#error");
  if (e) {
    e.textContent = message;
    e.scrollIntoView({ block: "nearest" });
  }
};
function frame(n, title, sub, body, wide = false) {
  root.innerHTML = `<header>${logo}${n ? button("back", icon("back") + " Back", "plain") : ""}</header>${n ? `<div class="progress"><i style="width:${(n / 7) * 100}%"></i></div>` : ""}<main class="quiz ${wide ? "wide" : ""}">${n ? `<div class="eyebrow"><i></i> STEP ${n} OF 7</div>` : ""}<h1>${esc(title)}</h1><p>${esc(sub)}</p><form><div id="error" role="alert"></div>${body}</form></main>`;
}
function go(to) {
  seq++;
  step = to;
  window.scrollTo(0, 0);
  $("audio")?.pause();
  persist();
  if (to === "home") return home();
  if (to === "start")
    return frame(
      1,
      "Are you a contractor?",
      "Solo, just starting out or already running a crew?",
      button("trade", icon("yes") + " Yes, I am", "option") +
        button("no", icon("no") + " No, I’m not", "option"),
    );
  if (to === "no")
    return frame(
      1,
      "Do you offer a local service?",
      "If you do lawn care, cleaning or other work around the home, you can still preview a site.",
      next("trade", "Choose my service") + button("home", "Return home", "alt"),
    );
  if (to === "trade")
    return frame(
      2,
      "What kind of work do you do?",
      "Pick your main trade. You can edit the services on your site later.",
      `<input id="filter" placeholder="Search trades" aria-label="Search trades"><div class="trades">${trades.map(([name], i) => button("trade-" + i, name, "option")).join("")}</div>`,
      true,
    );
  if (to === "other")
    return frame(
      2,
      "What’s your trade?",
      "Use the words your customers would search for.",
      field(
        "custom",
        "Trade",
        "e.g. Chimney repair",
        "text",
        'maxlength="70"',
      ) + next("custom", "Continue"),
    );
  if (to === "site")
    return frame(
      3,
      "Do you have a website?",
      "We can use an old site to fill in your details. You’ll review everything first.",
      button("url", icon("web") + " Yes, import my site", "option") +
        button("manual", icon("arrow") + " No, start fresh", "option"),
    );
  if (to === "url")
    return frame(
      3,
      "What’s your website address?",
      "Use a website you own or manage. We’ll read public pages and use AI to find your business details.",
      field(
        "site",
        "Website",
        "example.com",
        "text",
        'maxlength="300" inputmode="url"',
      ) +
        next("import", "Import my details") +
        button("manual", "Enter by hand", "alt"),
    );
  if (to === "details")
    return frame(
      4,
      d.site ? "Check your business details." : "Tell us about your business.",
      "We’ll use these details in all six previews. Change anything you like.",
      field(
        "business",
        "Business name",
        "Evergreen Landscapes",
        "text",
        'maxlength="90" autocomplete="organization"',
      ) +
        field(
          "areas",
          "Towns or areas you serve",
          "Austin, Round Rock, Cedar Park",
          "text",
          'maxlength="350"',
        ) +
        field(
          "phone",
          "Phone number",
          "(512) 555-0146",
          "tel",
          'maxlength="26" autocomplete="tel"',
        ) +
        field(
          "email",
          "Current email",
          "you@example.com",
          "email",
          'maxlength="150" autocomplete="email"',
        ) +
        `<label>Services you offer<textarea required name="services" maxlength="350" placeholder="Separate services with commas">${esc(d.services)}</textarea></label><details ${d.about ? "open" : ""}><summary>About your business (optional)</summary><textarea aria-label="About your business" name="about" maxlength="350">${esc(d.about)}</textarea></details>` +
        next("designs", "Show my websites"),
    );
  if (to === "designs")
    return frame(
      5,
      "Which look feels like you?",
      d.business +
        " · Open a preview to explore all 50 pages. Photos and copy are samples for review.",
      `<div class="grid">${designs
        .slice(0, extra ? 9 : 6)
        .map(
          ([name, ink, pop, paper], i) =>
            `<article>${thumb(d, i)}<h3>${name}<span>${[ink, pop, paper].map((c) => `<i style="background:${c}"></i>`).join("")}</span></h3><div>${button("preview-" + i, icon("eye") + " Preview", "alt")}${button("choose-" + i, "Choose", "primary")}</div></article>`,
        )
        .join(
          "",
        )}</div>${extra ? "" : button("more", "+ Generate more designs", "alt")}`,
      true,
    );
  if (to === "domains") {
    if (d.keep) {
      d.keep = false;
      d.domain = "";
    }
    frame(
      6,
      "Choose your web address.",
      "One standard .com is included. We’ll confirm registration during setup.",
      `<div id="names"></div>${button("suggest", "↻  Suggest more", "alt")}<label>Check your own .com<div class="inline"><input name="customdomain" placeholder="yourbusiness.com" maxlength="75" autocapitalize="none">${button("check", "Check", "alt")}</div></label>${d.site ? button("keep", "Use my current domain instead", "alt") : ""}<div id="choice"></div>${next("review", "Review my order")}`,
    );
    const context = JSON.stringify([d.business, d.areas, d.trade]);
    if (context !== domainContext) {
      if (domainContext) d.domain = "";
      domainContext = context;
      domainResults.clear();
    }
    if (domainResults.size) {
      renderDomains([...domainResults.keys()]);
      choice();
    } else suggest();
    return;
  }
  if (to === "review")
    return frame(
      7,
      "Ready to put it to work?",
      "Your team will prepare the site and email you when it’s live, within 24 hours.",
      `<div class="review">${thumb(d, selected)}<h3>${esc(d.business)}</h3><p>${esc(d.domain)} · ${esc(d.design)}</p>${button("preview-" + selected, "Explore your 50 pages →", "plain")}</div><div class="bill">${perks.map(([n, v]) => `<div>${icon("yes")}${v}</div>`).join("")}<hr><b>Due today <span>US$1</span></b><b>Starting in three days <span>US$49/mo</span></b><label class="consent"><input type="checkbox" required name="terms">I agree to pay US$1 today and US$49 monthly starting in 3 days until I cancel. I can cancel before renewal by replying to my setup email.</label></div>${next("checkout", "Pay $1 & start my order")}<div class="fine">${icon("lock")} Stripe test mode · No real charge or launch</div>`,
    );
  if (to === "orders")
    return frame(
      0,
      "Applications",
      "Paid test orders for manual fulfillment.",
      field("token", "Admin token", "", "password") +
        button("list", "View applications") +
        '<div id="orders"></div>',
    );
}
function preview(i, p = 0) {
  if (step !== "preview") {
    scrollBefore = scrollY;
    history.pushState({ preview: true }, "", "#preview");
    step = "preview";
  }
  selected = i;
  root.innerHTML = `<div class="previewbar">${button("exit", "× &nbsp; Exit preview", "alt")}<b>${designs[i][0]} · Page ${p + 1} of 50</b>${button("select", "Choose design " + icon("arrow"))}</div>${fullSite(d, i, p)}`;
  scrollTo(0, 0);
}
let returnStep, afterExit;
window.onpopstate = () => {
  if (step === "preview") {
    go(afterExit || returnStep);
    if (!afterExit) scrollTo(0, scrollBefore);
    afterExit = null;
  }
};
function choose(i) {
  d.design = designs[i][0];
  selected = i;
  if (step === "preview") {
    afterExit = returnStep === "review" ? "review" : "domains";
    history.back();
  } else go("domains");
}
const slug = (t) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]/g, "");
const domainResults = new Map();
function nextDomains() {
  const base =
    slug(d.business.replace(/\b(LLC|inc|ltd)\.?$/i, "")).slice(0, 37) ||
    slug(d.trade) ||
    "local";
  const town = slug(split(d.areas)[0]).slice(0, 16),
    trade = slug(d.trade).slice(0, 17);
  const names = [
    base,
    base + town,
    "get" + base,
    base + "pro",
    base + "co",
    base + "services",
    "call" + base,
    base + "group",
    base + "team",
    "choose" + base,
    base + trade,
    base + "usa",
    base + "works",
    "hire" + base,
    base + "online",
    "my" + base,
    base + "pros",
    base + "home",
    base + "local",
    "go" + base,
  ];
  return [...new Set(names)]
    .filter((s) => s && s.length <= 63)
    .map((s) => s + ".com")
    .filter((n) => !domainResults.has(n))
    .slice(0, 5);
}
function suggest() {
  const names = nextDomains();
  if (names.length) return lookup(names);
}
function renderDomains(names) {
  const list = $("#names");
  for (const name of names) {
    let row = list.querySelector('[data-value="' + CSS.escape(name) + '"]');
    if (!row) {
      row = document.createElement("button");
      row.type = "button";
      row.className = "domain";
      row.dataset.do = "domain";
      row.dataset.value = name;
      list.append(row);
    }
    const status = domainResults.get(name);
    row.disabled = status !== "available";
    const tag = document.createElement("span");
    tag.textContent =
      { available: "Available", taken: "Taken", unknown: "Unverified" }[
        status
      ] || "Invalid";
    row.replaceChildren(name, tag);
  }
  $("[data-do=suggest]").hidden = !nextDomains().length;
}
function choice() {
  $("#choice").textContent = d.domain ? "Selected · " + d.domain : "";
  $("[data-do=review]").disabled = !d.domain;
  document
    .querySelectorAll(".domain")
    .forEach((b) => b.classList.toggle("chosen", b.dataset.value === d.domain));
}
async function lookup(names, custom = false) {
  const current = ++seq;
  const more = $("[data-do=suggest]"),
    check = $("[data-do=check]");
  const trigger = custom ? check : more;
  const label = trigger.textContent;
  const previous = d.domain;
  more.disabled = check.disabled = true;
  trigger.textContent = custom ? "Checking…" : "Checking availability…";
  choice();
  error("");
  try {
    const result = await api("domains", { names });
    if (seq !== current) return;
    if (names.every((n) => result[n] === "unknown")) {
      error("The registry didn’t reply. Try checking again.");
      return;
    }
    for (const name of names) domainResults.set(name, result[name]);
    renderDomains(names);
    if (names.includes(d.domain) && result[d.domain] !== "available")
      d.domain = "";
    if (custom && result[names[0]] === "available" && d.domain === previous)
      d.domain = names[0];
    if (!d.domain)
      d.domain =
        [...domainResults.keys()].find(
          (n) => domainResults.get(n) === "available",
        ) || "";
    choice();
    persist();
  } catch (e) {
    if (seq === current) error(e.message);
  } finally {
    if (seq === current) {
      more.disabled = check.disabled = false;
      trigger.textContent = label;
    }
  }
}
function readForm() {
  for (const [k, v] of new FormData($("form")))
    if (!["terms", "token", "customdomain"].includes(k)) d[k] = v.trim();
}
root.oninput = (e) => {
  if (e.target.id === "filter")
    document
      .querySelectorAll(".trades button")
      .forEach(
        (b, i) =>
          (b.hidden =
            i !== trades.length - 1 &&
            !trades[i]
              .slice(0, 3)
              .join(" ")
              .toLowerCase()
              .includes(e.target.value.trim().toLowerCase())),
      );
  if (step === "details" || step === "url") readForm();
};
root.onsubmit = (e) => e.preventDefault();
root.onclick = async (e) => {
  const btn = e.target.closest("button,.play");
  if (!btn || btn.disabled) return;
  e.preventDefault();
  if (btn.hasAttribute("data-page"))
    return preview(selected, +btn.dataset.page);
  const id = btn.dataset.do;
  if (!id) return;
  if (id === "retry") return location.reload();
  if (id === "play") {
    const a = $("audio");
    return a.paused ? a.play() : a.pause();
  }
  if (id === "home") return go("home");
  if (id === "back")
    return go(
      {
        start: "home",
        no: "start",
        trade: "start",
        other: "trade",
        site: "trade",
        url: "site",
        details: d.site ? "url" : "site",
        designs: "details",
        domains: "designs",
        review: "domains",
      }[step],
    );
  if (id.startsWith("trade-")) {
    const [name, , services] = trades[+id.split("-")[1]];
    if (name === "Other trade") return go("other");
    if (d.trade !== name) {
      d.trade = name;
      d.services = services;
      d.about = "";
      d.domain = "";
    }
    return go("site");
  }
  if (["import", "designs", "custom", "checkout", "list"].includes(id)) {
    if (!$("form").reportValidity()) return;
    readForm();
  }
  if (id === "custom") {
    if (!d.custom) return error("Enter your trade.");
    d.trade = d.custom;
    d.services = d.trade;
    return go("site");
  }
  if (id === "manual") {
    d.site = "";
    d.keep = false;
    return go("details");
  }
  if (id === "import") {
    const run = seq;
    btn.disabled = true;
    btn.textContent = "Reading your website…";
    try {
      const a = await api("import", { site: d.site });
      if (run !== seq) return;
      for (const [k, n] of Object.entries({
        business: 90,
        areas: 350,
        email: 150,
        phone: 26,
        about: 350,
        services: 350,
      }))
        if (a[k === "business" ? "name" : k])
          d[k] = String(a[k === "business" ? "name" : k]).slice(0, n);
      go("details");
    } catch (e) {
      if (run === seq) {
        d.site = "";
        go("details");
        error(e.message);
      }
    }
    return;
  }
  if (id === "designs") {
    if (!d.business || !split(d.areas).length || !split(d.services).length)
      return error(
        "Include your business name, at least one town and a service.",
      );
    if (!/^1?\d{10}$/.test(d.phone.replace(/\D/g, "")))
      return error("Use a 10-digit US or Canadian phone number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
      return error("Enter a complete email address.");
    if (d.previous !== d.business) {
      d.domain = "";
      d.previous = d.business;
    }
  }
  if (id === "more") {
    extra = true;
    go("designs");
    document
      .querySelectorAll("article")[6]
      .scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (id.startsWith("preview-")) {
    returnStep = step;
    return preview(+id.split("-")[1]);
  }
  if (id === "exit") return history.back();
  if (id === "select" || id.startsWith("choose-"))
    return choose(id === "select" ? selected : +id.split("-")[1]);
  if (id === "suggest") return suggest();
  if (id === "check") {
    let name = $("[name=customdomain]")
      .value.trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/$/, "");
    if (!name.includes(".")) name += ".com";
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.com$/.test(name))
      return error("Enter a .com name without spaces.");
    d.keep = false;
    return lookup([name], true);
  }
  if (id === "domain") {
    d.domain = btn.dataset.value;
    d.keep = false;
    persist();
    choice();
    return;
  }
  if (id === "keep") {
    try {
      d.domain = new URL(
        /^https?:\/\//i.test(d.site) ? d.site : "https://" + d.site,
      ).hostname.replace(/^www\./, "");
      d.keep = true;
      return go("review");
    } catch {
      return error("Check your website address.");
    }
  }
  if (id === "checkout") {
    btn.disabled = true;
    btn.textContent = "Opening Stripe…";
    const run = seq;
    try {
      const info = await api("checkout", { ...d, consent: true });
      if (run === seq) location.assign(info.url);
    } catch (e) {
      if (run === seq) {
        go("review");
        error(e.message);
      }
    }
    return;
  }
  if (id === "list") {
    try {
      const { orders } = await api("orders", { key: $("[name=token]").value });
      error("");
      $("#orders").innerHTML =
        orders
          .map(
            (o) =>
              `<section class="bill"><h3>${esc(o.business)}</h3><p>${esc(new Date(o.confirmed).toLocaleString())}</p>${["trade", "design", "domain", "keep", "phone", "email", "areas", "site", "services", "about", "subscription", "id"].map((k) => `<p><b>${k}</b> &nbsp; ${esc(o[k])}</p>`).join("")}</section>`,
          )
          .join("") || "<p>No paid applications yet.</p>";
    } catch (e) {
      error(e.message);
    }
    return;
  }
  go(id);
};
async function receipt(id) {
  frame(
    0,
    "Checking your order…",
    "Hang tight while we confirm your test payment.",
    "",
  );
  for (let i = 0; i < 6; i++) {
    if (step !== "receipt") return;
    try {
      if ((await api("receipt", { id })).paid) {
        sessionStorage.removeItem(key);
        return frame(
          0,
          "Your order is in.",
          "Our team has your details. We’ll set up your site and email you when it’s live within 24 hours.",
          `<div class="review"><b>Test order · No real charge or launch</b><p>Reference ${esc(id.slice(-8))}</p></div>` +
            button("home", "Return home", "alt"),
        );
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 1700));
  }
  frame(
    0,
    "Payment confirmation pending",
    "Don’t pay again. Refresh to recheck this order.",
    button("retry", "Check again"),
  );
}
const query = new URLSearchParams(location.search);
selected = Math.max(
  0,
  designs.findIndex(([n]) => n === d.design),
);
extra = selected >= 6;
if (query.has("receipt")) {
  step = "receipt";
  receipt(query.get("receipt"));
} else if (query.has("orders")) go("orders");
else if (query.has("back") && d.domain) {
  history.replaceState({}, "", location.pathname);
  go("review");
} else go("home");
