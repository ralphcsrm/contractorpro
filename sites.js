"use strict";
const trades = [
  [
    "Landscaping",
    1,
    "Landscape design, Lawn care, Garden beds, Hardscaping, Irrigation, Seasonal cleanup",
    "A yard worth coming home to.",
  ],
  [
    "General contracting",
    8,
    "Home additions, Kitchen remodels, Bathroom remodels, Carpentry, New builds, Renovations",
    "Bring your plans to life.",
  ],
  [
    "Roofing",
    3,
    "Roof replacement, Roof repair, Leak tracing, Shingles, Flashing, Roof inspections",
    "A better roof over your head.",
  ],
  [
    "Plumbing",
    7,
    "Drain cleaning, Leak repair, Water heaters, Fixture installs, Repiping, Water lines",
    "Get the water flowing again.",
  ],
  [
    "Electrical",
    4,
    "Panel upgrades, Lighting, Wiring, Outlets, EV chargers, Troubleshooting",
    "Power for everyday life.",
  ],
  [
    "HVAC",
    5,
    "AC installation, Heating repair, Tune-ups, Heat pumps, Ductwork, Air quality",
    "Comfort in every season.",
  ],
  [
    "Pools & spas",
    2,
    "Pool installation, Pool design, Maintenance, Resurfacing, Spa repair, Pool decks",
    "Your backyard escape.",
  ],
  [
    "Painting",
    4,
    "Interior painting, Exterior painting, Cabinet painting, Drywall repair, Trim painting, Staining",
    "Make every room feel new.",
  ],
  [
    "Remodeling",
    4,
    "Kitchen remodels, Bath remodels, Basement finishing, Flooring, Cabinetry, Home additions",
    "More room for real life.",
  ],
  [
    "Concrete & masonry",
    8,
    "Driveways, Patios, Walkways, Foundations, Brickwork, Retaining walls",
  ],
  [
    "Carpentry",
    6,
    "Finish carpentry, Framing, Built-ins, Trim, Cabinets, Decks",
  ],
  [
    "Decks & fencing",
    6,
    "Wood fences, Privacy screens, New decks, Railings, Gates, Deck repairs",
  ],
  [
    "Flooring & tile",
    7,
    "Hardwood, Vinyl plank, Tile installation, Refinishing, Subfloor repair, Backsplashes",
  ],
  [
    "Handyman",
    6,
    "Small repairs, Mounting, Furniture assembly, Door repairs, Caulking, Drywall patches",
  ],
  [
    "Cleaning",
    4,
    "Deep cleaning, Move-out cleaning, Recurring cleaning, Post-build cleanup, Kitchens, Bathrooms",
  ],
  [
    "Tree service",
    1,
    "Tree removal, Pruning, Stump grinding, Storm cleanup, Tree planting, Brush clearing",
  ],
  [
    "Lawn care",
    1,
    "Mowing, Edging, Aeration, Seeding, Sod installation, Leaf removal",
  ],
  [
    "Pressure washing",
    8,
    "Driveways, Exterior washing, Patios, Deck washing, Walkways, Fencing",
  ],
  [
    "Siding & gutters",
    3,
    "Siding installation, Siding repairs, Seamless gutters, Downspouts, Soffits, Fascia",
  ],
  [
    "Windows & doors",
    8,
    "Window replacement, Entry doors, Patio doors, Trim, Screens, Weather sealing",
  ],
  [
    "Excavation & grading",
    8,
    "Site preparation, Grading, Trenching, Drainage, Land clearing, Backfilling",
  ],
  [
    "Drywall & insulation",
    4,
    "Hanging drywall, Taping, Texturing, Wall repairs, Attic insulation, Soundproofing",
  ],
  [
    "Paving & asphalt",
    8,
    "Driveways, Patching, Sealcoating, Parking lots, Striping, Resurfacing",
  ],
  [
    "Solar",
    3,
    "Site assessment, Solar panels, Battery backup, Inverter replacement, Maintenance, Monitoring",
  ],
  [
    "Garage doors",
    8,
    "New doors, Openers, Spring replacement, Track repair, Weather seals, Tune-ups",
  ],
  [
    "Junk removal",
    8,
    "Furniture removal, Garage cleanouts, Yard debris, Appliance removal, Construction waste, Estate cleanouts",
  ],
  [
    "Pest control",
    8,
    "Ant control, Rodent exclusion, Termite inspections, Wasp removal, Prevention, Seasonal service",
  ],
  [
    "Restoration",
    4,
    "Water damage, Drying, Fire damage, Smoke cleanup, Mold remediation, Reconstruction",
  ],
  ["Other trade", 8, "", "", ""],
];
// name, foreground, action, background, additional layout variant
const designs = [
  ["Ridgeline", "#162a24", "#ffd654", "#f7f6ee"],
  ["Atelier", "#193626", "#e1edb6", "#f2f1e7"],
  ["Forge", "#141b25", "#ff693c", "#ffffff"],
  ["Harbor", "#11396c", "#ffe181", "#eef5ff"],
  ["Fieldwork", "#492b20", "#f2b689", "#fff5e9"],
  ["Blueprint", "#172224", "#a2f5e2", "#e5f1ee"],
  ["Summit", "#381e36", "#ffd4ee", "#f7f2fb"],
  ["Dune", "#41382a", "#ffbc65", "#fffbec"],
  ["Ironwood", "#142f38", "#54dfcc", "#eef6f5"],
];
const split = (s) =>
  s
    .split(/[,\n;]/)
    .map((t) => t.trim())
    .filter(Boolean);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function brand(d, i) {
  const paths = [
    "M1 29 16 3l15 26H20L16 21l-4 8z",
    "M3 28V12L16 3l13 9v16h-9V16h-8v12z",
    "M2 3h28v7H10v4h15v6H10v9H2z",
    "M2 4h9v10h10V4h9v24h-9v-8H11v8H2z",
    "M16 1 31 16 16 31 1 16zm0 8-7 7 7 7 7-7z",
    "M3 3h12v12H3zm14 0h12v12H17zM3 17h12v12H3zm14 0h12v12H17z",
  ];
  return `<b class="sbrand"><svg viewBox="0 0 32 32" width="32" fill="currentColor"><path fill-rule="evenodd" d="${paths[i % 6]}"/></svg>${esc(d.business)}</b>`;
}
function siteData(d, i) {
  const trade = trades.find((t) => t[0] === d.trade) || trades.at(-1),
    place = split(d.areas)[0],
    sv = split(d.services);
  return {
    img: trade[1],
    tag: trade[3] || d.trade + " in " + place + ".",
    place,
    sv,
    vars: `--ink:${designs[i][1]};--pop:${designs[i][2]};--paper:${designs[i][3]};--photo:url(${trade[1]}.webp)`,
  };
}
const nav = (page, label, cls = "") =>
  `<button class="${cls}" data-page="${page}">${esc(label)}</button>`;
function storefront(d, i, home = true) {
  const { place, tag, sv } = siteData(d, i);
  const head = `<div class="snav"><button data-page="0">${brand(d, i)}</button><nav>${nav(1, "Services")}${nav(2, "Service areas")}${nav(3, "About")}${nav(4, "Contact")}</nav>${nav(4, d.phone, "sphone")}</div>`;
  if (!home) return head;
  const titles = [
    tag,
    sv[0] + " in " + place + ".",
    d.trade + ". Done right.",
    place + " " + d.trade.toLowerCase(),
    tag,
    d.trade + " in " + place + ".",
    tag,
    sv[0] + " in " + place + ".",
    "Your local " + d.trade.toLowerCase() + " team.",
  ];
  return (
    head +
    `<div class="shero"><div class="stext"><strong>${esc(place)} &nbsp; / &nbsp; ${esc(d.trade)}</strong><h1>${esc(titles[i])}</h1><p>${esc(sv.slice(0, 3).join(" · "))}</p>${nav(4, "Request an estimate ↗", "scta")}</div><div class="sphoto"></div></div>`
  );
}
function shell(d, i, html) {
  return `<div class="site s${i}" style="${siteData(d, i).vars}">${html}</div>`;
}
function thumb(d, i) {
  return `<div class="thumb" aria-hidden="true" inert>${shell(d, i, storefront(d, i))}</div>`;
}
function pages(d) {
  const { sv, place } = siteData(d, 0),
    towns = split(d.areas);
  const services = sv
    .slice(0, 12)
    .map((s, j) => ({
      title: s,
      body: `Looking for ${s.toLowerCase()} in ${place} or nearby? Tell ${d.business} about the project, the condition of the site and your target date. We’ll confirm the scope with you before preparing an estimate.`,
      note: [
        "Include the approximate size and a wide photo of the work area.",
        "Point out any existing damage and when you first noticed it.",
        "Let us know if you already have materials on hand.",
        "Tell us about tight access or parking at the site.",
        "Share a reference photo of the finish you have in mind.",
        "Include any deadline or other work already booked.",
      ][j % 6],
    }));
  const areas = towns
    .slice(0, 12)
    .map((t) => ({
      title: d.trade + " in " + t,
      body: `Have a project in ${t}? Reach ${d.business} at ${d.phone} with your nearest intersection and the kind of work you need. We’ll confirm coverage and scheduling for your address.`,
      note: `Services to ask about in ${t} include ${sv.join(", ")}.`,
    }));
  const topics = [
    [
      "What should I include in an estimate request?",
      "Start with the address, approximate size and the result you want. Include a wide photo and one close-up so we can see the details.",
    ],
    [
      "How does pricing work?",
      "The size of the job, site conditions and materials all affect cost. Ask for a written breakdown of labor, materials and exclusions.",
    ],
    [
      "How soon can work begin?",
      "Share your ideal start and finish dates. We’ll check availability and discuss whether materials need to be ordered first.",
    ],
    [
      "Do I need to be home?",
      "It depends on access. Let us know whether the area is indoors, gated or shared and who can approve decisions on site.",
    ],
    [
      "Can I supply materials?",
      "Send the quantities, dimensions and product details before purchasing so we can discuss compatibility and any limitations.",
    ],
    [
      "How should I prepare the site?",
      "Check which areas should be clear, where the crew can park and whether pets or gates need attention before the visit.",
    ],
    [
      "What if the scope changes?",
      "Ask for a written description of the change and confirm the revised price and timeline before extra work begins.",
    ],
    [
      "Can I split the job into phases?",
      "Tell us your immediate priorities and what can wait. We can discuss how the order of the work affects access and cost.",
    ],
    [
      "How do I compare bids?",
      "Compare the same scope, including materials, site preparation, removal, cleanup and what happens if conditions change.",
    ],
    [
      "Is a site visit needed?",
      "Photos help us get oriented. A visit may be needed to confirm dimensions, access or the condition of existing materials.",
    ],
    [
      "What happens after completion?",
      "Walk through the work, note any outstanding items and ask for maintenance information and relevant product documents.",
    ],
    [
      "How do I plan around other work?",
      "Share the dates and access needs of any other crews so we can discuss timing before the project starts.",
    ],
  ];
  const guides = Array.from(
    { length: 44 - services.length - areas.length },
    (_, j) => {
      const [q, a] = topics[j % topics.length],
        s = sv[Math.floor(j / topics.length) % sv.length],
        g = ["Planning", "On site", "Project checklist", "Homeowner guide"][
          Math.floor(j / topics.length)
        ];
      return {
        title: g + " · " + s + " — " + q,
        body: a,
        note: `For ${s.toLowerCase()} in ${place}, contact ${d.business} at ${d.phone}.`,
      };
    },
  );
  return [
    { title: "Home" },
    { title: "Services", items: services, body: d.services },
    { title: "Service areas", items: areas, body: d.areas },
    {
      title: "About " + d.business,
      body:
        d.about ||
        `${d.business} provides ${d.trade.toLowerCase()} services in ${d.areas}. We work directly with you to understand what you need and plan the next steps.`,
    },
    {
      title: "Request an estimate",
      body: `Tell us about your project in ${d.areas}. Include your preferred dates and a few photos if you have them.`,
      note: d.phone + "  ·  " + d.email,
    },
    { title: "Project questions", items: guides },
    ...services,
    ...areas,
    ...guides,
  ];
}
function fullSite(d, i, p) {
  const all = pages(d),
    page = all[p];
  const links = (arr) =>
    `<div class="slist">${arr.map((v) => nav(all.indexOf(v), v.title + "  ↗")).join("")}</div>`;
  const main =
    p === 0
      ? `<small>01 / SERVICES</small><h2>What we do</h2>${links(all[1].items)}<h2>Where we work</h2>${links(all[2].items)}<h2>About us</h2><p>${esc(all[3].body)}</p>${nav(4, "Get in touch ↗", "scta")}<h2>Common questions</h2>${links(all[5].items.slice(0, 3))}${nav(5, "Explore all questions →", "scta")}`
      : `${nav(0, "← Home")}<h2>${esc(page.title)}</h2><div class="widephoto"></div><p>${esc(page.body)}</p><p>${esc(page.note)}</p>${page.items ? links(page.items) : ""}${p === 4 ? "" : nav(4, "Talk to us ↗", "scta")}`;
  return shell(
    d,
    i,
    storefront(d, i, p === 0) +
      `<section>${main}</section><footer>${brand(d, i)}<p>${esc(d.phone)} · ${esc(d.email)}</p><div>${all
        .slice(0, 6)
        .map((v, j) => nav(j, v.title))
        .join(
          "",
        )}</div><details><summary>All 50 pages</summary>${links(all)}</details></footer>`,
  );
}
