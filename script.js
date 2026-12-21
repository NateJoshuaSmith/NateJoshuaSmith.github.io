// Renders the profile, about section, and project cards from projects.json.

document.documentElement.classList.add("js");

const ICONS = {
  github:
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg>',
  linkedin:
    '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85zm4.94 12.24V6.17H2.54v7.22zm-1.2-8.2c.84 0 1.36-.56 1.36-1.25-.02-.71-.52-1.25-1.34-1.25S2.4 3.23 2.4 3.94c0 .7.52 1.25 1.33 1.25zm4.9 8.2V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.22.66 1.22 1.63v3.87h2.4V9.25c0-2.22-1.18-3.25-2.77-3.25-1.27 0-1.85.7-2.16 1.2v.02h-.02l.02-.02V6.17h-2.4c.03.68 0 7.22 0 7.22z"/></svg>',
  email:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  resume:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg>',
};

const LINK_ORDER = [
  { key: "resume", label: "Resume", primary: true },
  { key: "linkedin", label: "LinkedIn" },
  { key: "github", label: "GitHub" },
  { key: "email", label: "Email" },
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else node.setAttribute(key, value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

function chips(items, label) {
  return el(
    "ul",
    { class: "chips tech", "aria-label": label },
    items.map((t) => el("li", { text: t })),
  );
}

function renderLinks(container, links) {
  for (const { key, label, primary } of LINK_ORDER) {
    const value = links[key];
    if (!value) continue;
    const href = key === "email" ? `mailto:${value}` : value;
    const a = el("a", {
      class: primary ? "button primary" : "button",
      href,
      ...(key === "github" || key === "linkedin" ? { rel: "noopener" } : {}),
    });
    a.innerHTML = ICONS[key];
    a.append(label);
    container.append(a);
  }
}

function renderProfile(profile) {
  document.getElementById("name").textContent = profile.name;
  document.getElementById("intro").textContent = profile.intro;
  renderLinks(document.getElementById("links"), profile.links);
  renderLinks(document.getElementById("contact-links"), profile.links);

  document
    .getElementById("about-text")
    .replaceChildren(...profile.about.map((p) => el("p", { text: p })));
  document.getElementById("skills").replaceChildren(
    ...profile.skills.map((g) =>
      el("div", { class: g.group === "AI" ? "skill-group ai" : "skill-group" }, [
        el("h3", { text: g.group }),
        chips(g.items, g.group),
      ]),
    ),
  );
}

function projectLinks(project) {
  return el("div", { class: "card-links" }, [
    el("a", {
      href: project.repo,
      rel: "noopener",
      text: "Code",
      "aria-label": `${project.name} code on GitHub`,
    }),
    project.demo
      ? el("a", {
          href: project.demo,
          rel: "noopener",
          text: "Live demo",
          "aria-label": `${project.name} live demo`,
        })
      : null,
  ]);
}

function heading(project) {
  return el("div", { class: "card-head" }, [
    el("h3", { text: project.name }),
    project.status ? el("span", { class: "status", text: project.status }) : null,
  ]);
}

// The parts of a case study, in the order they show.
const CASE_STUDY_PARTS = [
  ["problem", "The problem"],
  ["approach", "How I built it"],
  ["hardest_decision", "The hardest call"],
  ["results", "Results"],
  ["next", "What I'd do next"],
];

// Anything from "TODO:" on is a note to myself, so it never shows on the page.
function withoutTodo(text) {
  return String(text || "").split("TODO:")[0].trim();
}

// An expandable "cat case-study.md" section. A plain <details>, so it opens
// without JavaScript and with the keyboard.
function caseStudy(study) {
  const parts = [];
  for (const [key, title] of CASE_STUDY_PARTS) {
    const value = study[key];
    let body = null;
    if (Array.isArray(value)) {
      const items = value.map(withoutTodo).filter(Boolean);
      if (items.length) body = el("ul", {}, items.map((t) => el("li", { text: t })));
    } else if (withoutTodo(value)) {
      body = el("p", { text: withoutTodo(value) });
    }
    if (body) parts.push(el("section", { class: `case-${key}` }, [el("h4", { text: title }), body]));
  }
  if (!parts.length) return null;
  const summary = el("summary", {}, [
    el("span", { class: "case-cmd", "aria-hidden": "true" }, [
      el("span", { class: "prompt", text: "$" }),
      " cat case-study.md",
    ]),
    el("span", { class: "case-label", text: "Read the case study" }),
  ]);
  return el("details", { class: "case-study" }, [summary, el("div", { class: "case-body" }, parts)]);
}

function renderFeature(project) {
  const images = (project.images || []).map((img) =>
    el("img", { src: img.src, alt: img.alt, loading: "lazy" }),
  );
  const media = images.length
    ? el("div", { class: project.phone ? "feature-media phones" : "feature-media" }, images)
    : null;
  const text = el("div", {}, [
    heading(project),
    el("p", { class: "summary", text: project.summary }),
    project.highlights
      ? el("ul", { class: "highlights" }, project.highlights.map((h) => el("li", { text: h })))
      : null,
    chips(project.tech, "Built with"),
    projectLinks(project),
  ]);
  const study = project.case_study ? caseStudy(project.case_study) : null;
  return el("article", { class: media ? "feature reveal" : "feature no-media reveal" }, [text, media, study]);
}

function renderCard(project) {
  return el("li", { class: "card reveal" }, [
    heading(project),
    el("p", { text: project.summary }),
    chips(project.tech, "Built with"),
    projectLinks(project),
  ]);
}

function renderJob(job) {
  return el("li", {}, [
    el("div", { class: "timeline-head" }, [
      el("h3", {}, [job.role, el("span", { class: "org", text: ` · ${job.org}` })]),
      el("span", { class: "dates", text: job.dates }),
    ]),
    el("p", { text: job.summary }),
  ]);
}

function revealOnScroll() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((n) => n.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -40px 0px" },
  );
  items.forEach((n) => observer.observe(n));
  // Never leave content hidden if the observer doesn't fire (e.g. link-preview bots).
  setTimeout(() => items.forEach((n) => n.classList.add("visible")), 2500);
}

// ---- ASCII beach -------------------------------------------------------
// Everything in the header scene is plain text that gets rewritten about
// 14 times a second, like a terminal animation.

const SHADES = ".,-~:;=!*#$@"; // dim to bright

// The bottom scene is one grid of characters: sky, then water, then sand.
const SKY_ROWS = 5;
const WATER_ROWS = 5;
const SAND_ROWS = 4;
const ROWS = SKY_ROWS + WATER_ROWS + SAND_ROWS;
const SAND_TOP = SKY_ROWS + WATER_ROWS;

// Night is 7 PM to 6 AM in the visitor's own time zone.
// Add ?time=night or ?time=day to the URL to try either one.
function isNight() {
  const forced = new URLSearchParams(window.location.search).get("time");
  if (forced === "night") return true;
  if (forced === "day") return false;
  const hour = new Date().getHours();
  return hour < 6 || hour >= 19;
}

// Small repeatable "random" number from 0 to 1 for a grid cell, so textures
// like sand and moon craters stay the same between frames.
function noise(a, b) {
  const n = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

// Sun or moon: a sphere of characters. For each character cell inside the
// circle, work out the 3D point on the sphere's surface and how much light
// hits it, then pick a character from SHADES by brightness.
// The sun gets a swirl pattern that turns with `angle`, so it spins.
// The moon is lit from the side (a gibbous moon) and has craters.
function sphereText(angle, night) {
  const rows = 22;
  const cols = 36; // characters are about 0.6 as wide as they are tall
  const stretch = (cols * 0.6) / rows;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  let text = "";
  for (let r = 0; r < rows; r++) {
    const y = ((r + 0.5) / rows) * 2 - 1;
    for (let c = 0; c < cols; c++) {
      const x = (((c + 0.5) / cols) * 2 - 1) * stretch;
      const d = x * x + y * y;
      if (d > 1) {
        text += " ";
        continue;
      }
      const z = Math.sqrt(1 - d); // how far the surface bulges toward you
      let brightness;
      if (night) {
        const light = Math.max(0, 0.75 * x - 0.2 * y + 0.63 * z);
        const crater = noise(Math.round(x * 7), Math.round(y * 7)) < 0.2 ? 0.25 : 0;
        brightness = 0.06 + 0.9 * light - crater;
      } else {
        const light = Math.max(0, -0.4 * x - 0.4 * y + 0.82 * z);
        // Rotate the point around the vertical axis, then read the swirl there.
        const rx = x * cos + z * sin;
        const rz = z * cos - x * sin;
        const swirl = 0.5 + 0.5 * Math.sin(5 * Math.atan2(rx, rz) + 4 * Math.asin(y));
        brightness = 0.25 + 0.45 * light + 0.3 * swirl;
      }
      const i = Math.floor(Math.min(0.999, Math.max(0, brightness)) * SHADES.length);
      text += SHADES[i];
    }
    text += "\n";
  }
  return text;
}

// Height of the water in column c at time t, measured in water rows
// (0 = top water row). Two slow, low sine waves added together look like
// a gentle swell.
function surfaceAt(c, t) {
  return 1.1 + 0.4 * Math.sin(c * 0.11 - t * 0.8) + 0.25 * Math.sin(c * 0.05 + t * 0.45);
}

// The grid row where the water's surface is in column c.
function crestRow(c, t) {
  const s = Math.round(surfaceAt(c, t));
  return SKY_ROWS + Math.min(WATER_ROWS - 1, Math.max(0, s));
}

// Build the plain scene: empty sky, water with "~" crests, sand.
// Each cell is [character, CSS class].
function sceneGrid(cols, t) {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      if (r < SKY_ROWS) {
        row.push([" ", ""]);
      } else if (r < SAND_TOP) {
        const w = r - SKY_ROWS;
        const surface = surfaceAt(c, t);
        if (w < surface - 0.5) row.push([" ", ""]);
        else if (w < surface + 0.5) row.push(["~", `w${w}`]);
        else {
          // Calm water: mostly "~", with a few "-" glints that drift slowly
          // sideways (deeper rows drift slower) instead of flickering.
          const n = noise(Math.floor(c + t * (3 - w * 0.5)), w);
          row.push([n < 0.1 ? "-" : n < 0.14 ? " " : "~", `w${w}`]);
        }
      } else {
        row.push(sandCell(c, r - SAND_TOP, t));
      }
    }
    grid.push(row);
  }
  // A shell and a starfish lying on the dry sand.
  const shell = grid[SAND_TOP + 2][Math.round(cols * 0.18)];
  const starfish = grid[SAND_TOP + 3][Math.round(cols * 0.72)];
  if (shell) grid[SAND_TOP + 2][Math.round(cols * 0.18)] = ["@", "shell"];
  if (starfish) grid[SAND_TOP + 3][Math.round(cols * 0.72)] = ["*", "starfish"];
  return grid;
}

// How far the last wave has washed up the sand in column c, in sand rows.
// It slides up and back slowly, a little differently along the beach.
function washAt(c, t) {
  return 0.9 + 0.7 * Math.sin(t * 0.7 + c * 0.04) + 0.25 * Math.sin(c * 0.15 - t * 0.5);
}

// One cell of beach. k is the sand row (0 = next to the water).
// From the water down: a thin sheet of water, a line of white foam where
// the wave stops, dark wet sand, then light dry sand with wind ripples.
function sandCell(c, k, t) {
  const wash = washAt(c, t);
  if (k < wash - 0.6) {
    const n = noise(Math.floor(c + t * 2), k + 20);
    return [n < 0.5 ? "~" : n < 0.8 ? "-" : " ", "shallow"];
  }
  if (k < wash + 0.4) {
    const n = noise(Math.floor(c - t * 1.5), k + 30);
    return [n < 0.45 ? "." : n < 0.75 ? "~" : "'", "foam"];
  }
  if (k < 2) {
    // Wet sand: packed tight, so the dots are dense.
    const n = noise(c, k + 50);
    return [n < 0.55 ? "." : n < 0.8 ? ":" : ",", "sand-wet"];
  }
  // Dry sand: wavy ripple lines that the wind leaves, plus a few loose grains.
  const ripple = Math.sin(c * 0.45 + k * 2.1 + 1.5 * Math.sin(c * 0.09));
  if (ripple > 0.85) return ["~", "sand-dry"];
  if (ripple > 0.55) return ["-", "sand-dry"];
  return [noise(c, k + 60) < 0.25 ? "." : " ", "sand-dry"];
}

// Draw a multi-line picture into the grid. Spaces are see-through.
function stamp(grid, lines, x, y, cls) {
  lines.forEach((line, dy) => {
    const row = grid[Math.round(y) + dy];
    if (!row) return;
    [...line].forEach((ch, dx) => {
      const c = Math.round(x) + dx;
      if (ch !== " " && c >= 0 && c < row.length) row[c] = [ch, cls];
    });
  });
}

// ---- Sailboat and fish -------------------------------------------------

// The sailboat is drawn in three colors: sails and mast, a red flag, and the
// hull. "\u00a0" is a space that still covers the water behind it.
// Sails and hull are filled in: ":" and "." shade the canvas, and "="
// planks fill the hull around the portholes.
const SAILS = ["      |", "     /|\\", "    /:|.\\", "   /::|:.\\"];
const FLAG = ["       >"];
const HULL = [
  "  ____|______",
  "  \\=o==o==o=/",
  "   \\#######/",
];
const FISH = "><>"; // a fish facing right
const GULL_FRAMES = ["\\v/", "-v-", "/v\\", "-v-"]; // wings up, level, down, level

const random = (min, max) => min + Math.random() * (max - min);

// The boat and the fish show up now and then, cross the scene, and leave.
// `wait` counts frames until the next visit (14 frames is about 1 second).
// The sailboat as its own small grid: sails, flag and hull, with glowing
// portholes and a lantern at the top of the mast.
function boatGrid() {
  const g = Array.from({ length: 7 }, () => Array.from({ length: 13 }, () => [" ", ""]));
  stamp(g, SAILS, 0, 0, "sail");
  stamp(g, FLAG, 0, 0, "flag");
  stamp(g, HULL, 0, 4, "hull");
  // The fill is drawn a little dimmer than the outlines, so the shape stays crisp.
  for (const row of g) {
    row.forEach((cell, c) => {
      if (cell[1] === "sail" && ":.".includes(cell[0])) row[c] = [cell[0], "sail-fill"];
      if (cell[1] === "hull" && "=#".includes(cell[0])) row[c] = [cell[0], "hull-fill"];
    });
  }
  g[0][6] = ["*", "lantern"];
  g[5] = g[5].map((cell) => (cell[0] === "o" ? ["o", "porthole"] : cell));
  return g;
}

// Float the boat on the wave under it: it rises and falls with the swell
// and tilts with the slope of the water.
function placeBoat(boatEl, boat, sea, cell, t) {
  boatEl.hidden = !boat.active;
  if (!boat.active) return;
  const mid = boat.x + 7; // the middle of the hull
  const bob = (surfaceAt(mid, t) - 1.1) * cell.h * 0.5;
  const slope = (surfaceAt(mid + 5, t) - surfaceAt(mid - 5, t)) * cell.h * 0.5;
  const tilt = Math.max(-5, Math.min(5, ((Math.atan2(slope, 10 * cell.w) * 180) / Math.PI) * 1.5));
  const y = sea.offsetTop + (SKY_ROWS - 5) * cell.h + bob;
  boatEl.style.transform = `translate(${boat.x * cell.w}px, ${y}px) rotate(${tilt.toFixed(2)}deg)`;
}

function makeVisitors(cols) {
  return {
    boat: { x: cols * 0.65, active: true, wait: 0 },
    fish: { x: 0, age: 0, active: false, wait: 60 },
  };
}

function drawVisitors(grid, v, cols, t) {
  // Sailboat: drifts slowly from right to left. The boat itself is its own
  // layer on top (see placeBoat) so it can bob and tilt smoothly; here the
  // water just makes room for the hull and draws what's around it.
  const boat = v.boat;
  if (boat.active) {
    boat.x -= 0.12;
    const x = Math.round(boat.x);
    // Clear the water behind the hull, so waves don't show through it.
    HULL.forEach((line, dy) => {
      const first = line.search(/\S/);
      const last = line.length - 1 - [...line].reverse().join("").search(/\S/);
      stamp(grid, ["\u00a0".repeat(last - first + 1)], x + first, SKY_ROWS - 1 + dy, "");
    });
    // Wake: foam trailing behind the stern (the boat sails left, so to the
    // right), spreading out and thinning as it gets farther away.
    for (let i = 0; i < 12; i++) {
      const c = x + 13 + i;
      const n = noise(Math.floor(c - t * 3), 7); // churns as it drifts
      const fade = 1 - i / 12;
      if (n < fade * 0.9) stamp(grid, [i < 4 ? "=" : n < fade * 0.5 ? "~" : "-"], c, crestRow(c, t), "wake");
      if (i > 1 && noise(Math.floor(c + t * 2), 9) < fade * 0.6) {
        stamp(grid, [i < 6 ? "~" : "."], c, crestRow(c, t) + 1, "wake");
      }
    }
    // The lit portholes shimmer on the water under the boat.
    for (let c = x + 3; c <= x + 10; c++) {
      if (noise(Math.floor(c + t * 4), 11) < 0.55) stamp(grid, ["-"], c, SKY_ROWS + 2, "glow");
    }
    if (boat.x < -14) Object.assign(boat, { active: false, wait: random(400, 800) });
  } else if (--boat.wait <= 0) Object.assign(boat, { active: true, x: cols + 2 });

  // Fish: a school of three leap out of the water one after another,
  // each in an arc (a sine curve), with a "*" splash going in and out.
  const fish = v.fish;
  if (fish.active) {
    fish.age++;
    fish.x += 0.5;
    [0, 5, 10].forEach((delay, i) => {
      const p = (fish.age - delay) / 22; // 0 = leaving the water, 1 = back in
      if (p <= 0 || p >= 1) return;
      const col = Math.round(fish.x) - i * 4;
      const height = Math.sin(Math.PI * p) * (2.4 - i * 0.4);
      if (height < 0.5) stamp(grid, ["*"], col + 1, crestRow(col + 1, t), "splash");
      else stamp(grid, [FISH], col, crestRow(col, t) - Math.round(height), "fish");
    });
    if (fish.age > 34) Object.assign(fish, { active: false, wait: random(140, 280) });
  } else if (--fish.wait <= 0) {
    Object.assign(fish, { active: true, age: 0, x: random(cols * 0.1, cols * 0.8) });
  }
}

// Ripples: a ring of characters that grows from where the water was clicked.
function drawRipples(grid, ripples) {
  for (const ripple of ripples) {
    ripple.age++;
    const radius = ripple.age * 0.45; // in rows
    const ch = ripple.age < 8 ? "o" : ".";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        // Characters are about 0.6 as wide as tall, so scale columns.
        const d = Math.hypot((c - ripple.c) * 0.6, r - ripple.r);
        if (Math.abs(d - radius) < 0.45) grid[r][c] = [ch, "ripple"];
      }
    }
  }
  return ripples.filter((ripple) => ripple.age < 16);
}

// Turn the grid into text, one <span> per run of cells with the same class,
// so each part of the scene can have its own color.
function renderGrid(pre, grid) {
  const parts = [];
  grid.forEach((row, r) => {
    let text = "";
    let cls = row[0][1];
    for (const [ch, c] of row) {
      if (c !== cls) {
        parts.push(el("span", { class: cls, text }));
        text = "";
        cls = c;
      }
      text += ch;
    }
    parts.push(el("span", { class: cls, text }));
    if (r < grid.length - 1) parts.push("\n");
  });
  pre.replaceChildren(...parts);
}

// Sky: a strip of stars above the text that twinkle, day and night.
function makeStars(beach) {
  return Array.from({ length: 18 }, () => {
    const star = el("span", { class: "star", text: noise(Math.random(), 1) < 0.3 ? "*" : "." });
    star.style.left = `${random(1, 99)}%`;
    star.style.top = `${random(2, 62)}px`;
    beach.append(star);
    return star;
  });
}

function startBeach() {
  const hero = document.getElementById("top");
  const beach = hero.querySelector(".beach");
  const sun = document.getElementById("sun");
  const sea = document.getElementById("sea");
  const gulls = document.querySelectorAll(".gull");
  if (!sun || !sea) return;

  const night = isNight();
  hero.classList.toggle("night", night);
  const stars = makeStars(beach);
  sun.textContent = sphereText(0, true); // always the moon, day or night (it doesn't spin)

  // How many characters fit across, and how big one character cell is.
  let cols = 0;
  let cell = { w: 7, h: 14 };
  function measure() {
    const probe = el("span", { text: "~".repeat(20) });
    sea.append(probe);
    const box = probe.getBoundingClientRect();
    probe.remove();
    cell = { w: box.width / 20 || 7, h: parseFloat(getComputedStyle(sea).lineHeight) || 14 };
    cols = Math.ceil(sea.clientWidth / cell.w) + 1;
  }
  measure();
  window.addEventListener("resize", measure);

  const visitors = makeVisitors(cols);
  const boatEl = el("pre", { class: "boat", "aria-hidden": "true" });
  renderGrid(boatEl, boatGrid());
  beach.append(boatEl);
  let ripples = [];

  // Click (or tap) the water to make a ripple.
  sea.addEventListener("click", (event) => {
    const box = sea.getBoundingClientRect();
    ripples.push({
      c: Math.floor((event.clientX - box.left) / cell.w),
      r: Math.floor((event.clientY - box.top) / cell.h),
      age: 0,
    });
  });

  let t = 0;
  let tick = 0;
  function frame() {
    const grid = sceneGrid(cols, t);
    drawVisitors(grid, visitors, cols, t);
    placeBoat(boatEl, visitors.boat, sea, cell, t);
    ripples = drawRipples(grid, ripples);
    renderGrid(sea, grid);
    gulls.forEach((g, i) => (g.textContent = GULL_FRAMES[(Math.floor(tick / 3) + i) % 4]));
    // Twinkle: a few stars change character each frame.
    for (const star of stars) {
      if (Math.random() < 0.04) star.textContent = "*+.".charAt(Math.floor(Math.random() * 3));
    }
    t += 0.07;
    tick++;
  }
  frame();

  // Reduced motion: keep the first frame as a still picture.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Only animate while the header is on screen, to save battery.
  let timer = null;
  const play = () => (timer ??= setInterval(frame, 70));
  const pause = () => {
    clearInterval(timer);
    timer = null;
  };
  if (!("IntersectionObserver" in window)) return play();
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause())).observe(hero);
}

// ---- Terminal-style headings -------------------------------------------
// Each <h2 data-cmd="..."> shows "$ " and types its command when it scrolls
// into view. Screen readers still hear the plain heading (aria-label).
function terminalHeadings() {
  const headings = document.querySelectorAll("h2[data-cmd]");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canWatch = "IntersectionObserver" in window;

  function type(heading) {
    const target = heading.querySelector(".cmd");
    const cmd = heading.dataset.cmd;
    let i = 0;
    const timer = setInterval(() => {
      target.textContent = cmd.slice(0, ++i);
      if (i >= cmd.length) {
        clearInterval(timer);
        setTimeout(() => heading.classList.add("done"), 1200);
      }
    }, 45);
  }

  const observer = canWatch
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer.unobserve(entry.target);
            type(entry.target);
          }
        },
        { rootMargin: "0px 0px -60px 0px" },
      )
    : null;

  headings.forEach((heading) => {
    heading.setAttribute("aria-label", heading.textContent.trim());
    heading.classList.add("terminal");
    const cmd = el("span", { class: "cmd" });
    heading.replaceChildren(el("span", { class: "prompt", text: "$ " }), cmd);
    if (still || !observer) {
      cmd.textContent = heading.dataset.cmd;
      heading.classList.add("done");
    } else {
      observer.observe(heading);
    }
  });
}

// ---- Slides: one full-screen view at a time ----
// The header and each section become their own view. Scrolling, swiping,
// the arrow keys or a nav link slide the page to the next view. A view
// taller than the screen (Projects) scrolls inside first; once you reach
// its end, the next scroll moves on.

function startSlides() {
  const bar = document.querySelector(".topbar");
  const groups = [
    [document.getElementById("top")],
    ...[...document.querySelectorAll("main > section")].map((s) => [s]),
  ];
  const footer = document.querySelector("body > footer");
  if (footer) groups[groups.length - 1].push(footer); // footer shares the last view
  const slides = groups.map((els) => {
    const slide = document.createElement("div");
    slide.className = "slide";
    els[0].before(slide);
    slide.append(...els);
    return slide;
  });
  const ids = groups.map((g) => g[0].id);
  const navLinks = [...document.querySelectorAll('.topbar a[href^="#"]')];

  const root = document.documentElement;
  const setBar = () => root.style.setProperty("--bar", `${bar.offsetHeight}px`);
  setBar();
  window.addEventListener("resize", setBar);
  root.classList.add("slides", "slides-init");

  const fromHash = ids.indexOf(window.location.hash.slice(1));
  let current = fromHash > 0 ? fromHash : 0;
  let movedAt = -Infinity; // when the last slide started moving

  function place() {
    slides.forEach((s, k) => {
      s.style.transform = `translateY(${(k - current) * 100}%)`;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${ids[current]}`);
    });
  }

  function go(k) {
    k = Math.max(0, Math.min(slides.length - 1, k));
    if (k === current) return;
    // Coming from above, a tall view starts at its top; from below, its bottom.
    slides[k].scrollTop = k > current ? 0 : slides[k].scrollHeight;
    current = k;
    if (k > 0) root.classList.add("moved"); // hides the "scroll" hint for good
    movedAt = performance.now();
    place();
    const { pathname, search } = window.location;
    history.replaceState(null, "", k === 0 ? pathname + search : `${pathname}${search}#${ids[k]}`);
  }

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const busy = () => performance.now() - movedAt < 600; // a move just started

  // Stops inside a view that's taller than the screen (Projects): the top
  // of each heading and project card, plus extra stops inside any card
  // that's itself taller than the screen. No stops means the view fits.
  function stopsIn(s) {
    const max = s.scrollHeight - s.clientHeight;
    if (max <= 24) return [0]; // a few pixels of overflow is just padding
    const base = s.getBoundingClientRect().top - s.scrollTop;
    const tops = [...s.querySelectorAll("h2, .featured > *, .grid > *")].map(
      (n) => n.getBoundingClientRect().top - base - 24, // a little space above
    );
    const ys = [0, ...tops, max].map((y) => Math.round(Math.max(0, Math.min(max, y)))).sort((a, b) => a - b);
    const stops = [];
    for (const y of ys) {
      // Skip stops that are too close together (like a heading and its first card).
      if (!stops.length || y - stops[stops.length - 1] >= 120) stops.push(y);
    }
    // The very bottom is always the last stop.
    const last = stops.length - 1;
    if (stops[last] !== max) {
      if (last > 0 && max - stops[last] < 120) stops[last] = max;
      else stops.push(max);
    }
    // Never jump more than a screen: add stops inside very tall cards.
    const filled = [stops[0]];
    for (const y of stops.slice(1)) {
      let prev = filled[filled.length - 1];
      while (y - prev > s.clientHeight) {
        prev += Math.round(s.clientHeight * 0.85);
        filled.push(prev);
      }
      filled.push(y);
    }
    return filled;
  }

  // Move one step: to the next stop inside a tall view, or else to the
  // next view. Everything snaps; nothing scrolls freely.
  function step(dir) {
    const s = slides[current];
    const y = s.scrollTop;
    const stops = stopsIn(s);
    const next = dir > 0 ? stops.find((v) => v > y + 4) : stops.reverse().find((v) => v < y - 4);
    if (next === undefined) {
      go(current + dir);
      return;
    }
    s.scrollTo({ top: next, behavior: still ? "auto" : "smooth" });
    movedAt = performance.now();
  }

  place();
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("slides-init")));

  // Mouse wheel and trackpad. One swipe moves one step. After you lift your
  // fingers, a trackpad keeps sending fading "momentum" scroll events for a
  // second or more, so a new swipe is spotted by a sudden jump in speed (or
  // a change of direction), not by waiting for the events to stop.
  let lastWheel = -Infinity;
  let lastAbs = 0; // size of the previous scroll event
  let lastDir = 0;
  let used = false; // this swipe already moved (or started during a move)
  let pending = 0; // scroll collected toward the next step
  window.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) return; // pinch to zoom
      e.preventDefault(); // the page never scrolls on its own
      const now = performance.now();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; // lines to pixels
      const dir = Math.sign(dy);
      const abs = Math.abs(dy);
      if (!dir) return;
      const paused = now - lastWheel > 150;
      const freshSwipe = !busy() && (dir !== lastDir || (abs > 8 && abs > lastAbs * 1.6));
      if (paused || (used && freshSwipe)) {
        used = false;
        pending = 0;
      }
      lastWheel = now;
      lastAbs = abs;
      lastDir = dir;
      if (used) return;
      if (busy()) {
        used = true; // started during a move; ignore the rest of it
        return;
      }
      pending += dy;
      if (Math.abs(pending) >= 15) {
        used = true;
        step(Math.sign(pending));
      }
    },
    { passive: false },
  );

  // Keyboard: arrows, Page Up/Down and space step; Home and End jump.
  window.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    if (e.key === " " && e.target.closest?.("a, button, summary")) return;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      go(e.key === "Home" ? 0 : slides.length - 1);
      return;
    }
    const dir = { ArrowDown: 1, PageDown: 1, " ": e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    if (!busy()) step(dir);
  });

  // Touch: one swipe up or down is one step, the same as the trackpad.
  let touchY = null;
  window.addEventListener(
    "touchstart",
    (e) => {
      touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    },
    { passive: true },
  );
  window.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 1) e.preventDefault(); // no free scrolling; pinch zoom still works
    },
    { passive: false },
  );
  window.addEventListener(
    "touchend",
    (e) => {
      if (touchY === null) return;
      const dy = touchY - e.changedTouches[0].clientY;
      touchY = null;
      if (Math.abs(dy) >= 40 && !busy()) step(Math.sign(dy));
    },
    { passive: true },
  );

  // Nav links slide to their view instead of jumping.
  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href^="#"]');
    const k = link ? ids.indexOf(link.getAttribute("href").slice(1)) : -1;
    if (k < 0) return;
    e.preventDefault();
    go(k);
  });

  // Tabbing to a link in another view brings that view in.
  document.addEventListener("focusin", (e) => {
    const k = slides.findIndex((s) => s.contains(e.target));
    if (k >= 0 && k !== current) go(k);
  });
}

// ---- "and I love to build ___" ----
// Types each phrase, holds it, deletes it and types the next. The last one
// stays up a little longer. With reduced motion, the last phrase just shows.
const BUILDS = ["iOS apps", "backend services", "AI-powered tools", "things people actually use"];

function typeBuilds() {
  const typed = document.getElementById("typed");
  if (!typed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let word = 0;
  let shown = 0;
  let deleting = false;
  typed.textContent = "";
  function tick() {
    const text = BUILDS[word];
    shown += deleting ? -1 : 1;
    typed.textContent = text.slice(0, shown);
    let wait = deleting ? 35 : 75; // deleting is quicker than typing
    if (!deleting && shown === text.length) {
      deleting = true;
      wait = word === BUILDS.length - 1 ? 3500 : 1600; // hold the finished phrase
    } else if (deleting && shown === 0) {
      deleting = false;
      word = (word + 1) % BUILDS.length;
      wait = 350;
    }
    setTimeout(tick, wait);
  }
  setTimeout(tick, 500);
}

async function main() {
  document.getElementById("year").textContent = new Date().getFullYear();
  startSlides();
  typeBuilds();
  startBeach();
  terminalHeadings();
  const list = document.getElementById("project-list");
  try {
    const res = await fetch("projects.json", { cache: "no-cache" });
    const data = await res.json();
    renderProfile(data.profile);
    document
      .getElementById("featured")
      .replaceChildren(...data.projects.filter((p) => p.featured).map(renderFeature));
    list.replaceChildren(...data.projects.filter((p) => !p.featured).map(renderCard));
    document.getElementById("experience-list").replaceChildren(...(data.experience || []).map(renderJob));
  } catch {
    list.replaceChildren(
      el("li", { class: "card" }, [
        el("p", {
          html: 'Couldn\'t load projects. See them on <a href="https://github.com/NateJoshuaSmith">GitHub</a>.',
        }),
      ]),
    );
  }
  revealOnScroll();
}

main();
