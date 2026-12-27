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

// ---- Battle map -------------------------------------------------------------
// A little top-down battle just above the Total War LLM General card, like the game's
// tactical map: blue French units on the left, white Austrians on the right.
// Every few seconds an order is typed at the top, the way the general sends
// them, and a unit carries it out. Then the battle resets and plays again.

const BATTLE_ROWS = 10; // the order line, a gap, then 8 rows of field
const UNIT_SHAPES = {
  line: ["[####]", "[####]"], // infantry in line
  square: ["+--+", "|  |", "+--+"], // infantry in square, against cavalry
  gun: ["o=="], // a cannon facing right
  foe: ["[####]", "[####]"], // Austrian infantry
  cavalry: ["<==="], // Austrian cavalry, riding left
};

function battleScene() {
  const pre = el("pre", { class: "battle", "aria-hidden": "true" });
  let cols = 0;
  let units = {};
  let shots = []; // muzzle flashes and cannonballs: { x, y, vx, ch, cls, life }
  let arrow = null; // the planned move: { x0, x1, y }
  let log = { text: "", typed: 0, ok: false };
  let phase = 0;
  let p = 0; // frames into the current phase
  let tick = 0;

  function measure() {
    const probe = el("span", { text: "#".repeat(20) });
    pre.append(probe);
    const w = probe.getBoundingClientRect().width / 20 || 6;
    probe.remove();
    cols = Math.max(40, Math.floor(pre.clientWidth / w));
  }

  function reset() {
    const ours = Math.round(cols * 0.12);
    const theirs = Math.round(cols * 0.7);
    units = {
      u1: { x: ours, y: 2, shape: "line", cls: "b-ours" },
      gun: { x: ours + 1, y: 5, shape: "gun", cls: "b-ours" },
      u2: { x: ours, y: 7, shape: "line", cls: "b-ours" },
      e1: { x: theirs, y: 2, shape: "foe", cls: "b-foe" },
      e2: { x: theirs, y: 5, shape: "foe", cls: "b-foe", hits: 0 },
      e3: { x: theirs + 8, y: 8, shape: "cavalry", cls: "b-foe" },
    };
    shots = [];
    arrow = null;
  }

  // Type an order, one character a frame, then mark it valid.
  function order(text, start = 0) {
    if (p === start) log = { text, typed: 0, ok: false };
    if (p >= start) log.typed = Math.min(text.length, p - start);
    if (p === start + text.length + 4) log.ok = true;
    return start + text.length + 4; // the frame the order is ready
  }

  // The battle, as a list of phases: [how many frames, what happens each frame].
  const PHASES = [
    // Unit 1 is ordered forward: a dotted arrow shows the move, then it marches.
    [100, () => {
      const u = units.u1;
      const ready = order("unit 1: advance");
      const goal = Math.round(cols * 0.12) + Math.round(cols * 0.2);
      if (p === ready) arrow = { x0: u.x + 6, x1: goal + 6, y: u.y };
      if (p > ready + 6 && u.x < goal) u.x = Math.min(goal, u.x + (cols * 0.2) / 55); // about 4 s
      if (arrow) arrow.x0 = Math.round(u.x) + 6;
      if (u.x >= goal) arrow = null;
    }],
    // Austrian cavalry charges unit 2, which forms square and turns it back.
    [130, () => {
      const cav = units.e3;
      const u = units.u2;
      const ready = order("unit 2: form square", 12);
      const home = Math.round(cols * 0.7) + 8;
      const reach = u.x + 9; // where the charge stops, just short of the square
      if (p <= 60) cav.x = home - (home - reach) * (p / 60); // charging in
      else if (p >= 85) cav.x = reach + (home - reach) * Math.min(1, (p - 85) / 40); // driven off
      if (p === ready) u.shape = "square";
      if (p > ready && p < 80 && cav.x <= u.x + 10 && tick % 3 === 0) {
        shots.push({ x: u.x + 5, y: 8, vx: 0, ch: "*", cls: "b-flash", life: 2 });
      }
    }],
    // The gun fires on the Austrian line: a flash, a cannonball, a hit.
    [90, () => {
      const gun = units.gun;
      const target = units.e2;
      const ready = order("gun: fire on enemy line");
      if (p === ready || p === ready + 30) {
        shots.push({ x: gun.x + 3, y: gun.y, vx: 0, ch: "*", cls: "b-flash", life: 3 });
        shots.push({ x: gun.x + 4, y: gun.y, vx: 2.2, ch: "-", cls: "b-ball", life: 99, target });
      }
    }],
    // Hold, then start again.
    [50, () => {
      order("all units: hold");
      if (p === 49) reset();
    }],
  ];

  function update() {
    PHASES[phase][1]();
    for (const s of shots) {
      s.x += s.vx;
      s.life--;
      // A cannonball that reaches its target bursts and knocks a gap in the line.
      if (s.target && s.x >= s.target.x) {
        s.life = 0;
        s.target.hits = Math.min(3, (s.target.hits || 0) + 1);
        shots.push({ x: s.target.x, y: s.y, vx: 0, ch: "*", cls: "b-hit", life: 4 });
      }
    }
    shots = shots.filter((s) => s.life > 0 && s.x < cols);
    if (++p >= PHASES[phase][0]) {
      p = 0;
      phase = (phase + 1) % PHASES.length;
    }
    tick++;
  }

  function draw() {
    const g = Array.from({ length: BATTLE_ROWS }, () => Array.from({ length: cols }, () => [" ", ""]));
    // The field: a faint scatter of grass, the same every frame.
    for (let r = 2; r < BATTLE_ROWS; r++) {
      for (let c = 0; c < cols; c++) if (noise(c, r) < 0.04) g[r][c] = [".", "b-field"];
    }
    // The order line, like the general's terminal.
    stamp(g, ["> " + log.text.slice(0, log.typed)], 0, 0, "b-order");
    if (log.typed < log.text.length && tick % 4 < 2) stamp(g, ["_"], 2 + log.typed, 0, "b-order");
    if (log.ok) stamp(g, ["ok"], 4 + log.text.length, 0, "b-ok");
    // The planned move.
    if (arrow) {
      for (let c = arrow.x0 + 1; c < arrow.x1; c += 2) stamp(g, ["."], c, arrow.y, "b-arrow");
      stamp(g, [">"], arrow.x1, arrow.y, "b-arrow");
    }
    for (const u of Object.values(units)) {
      let shape = UNIT_SHAPES[u.shape];
      // Each hit knocks a man out of the front of the line.
      if (u.hits) shape = shape.map((row) => row.slice(0, 1) + " ".repeat(u.hits) + row.slice(1 + u.hits));
      stamp(g, shape, u.x, u.y, u.cls);
    }
    for (const s of shots) stamp(g, [s.ch], s.x, s.y, s.cls);
    renderGrid(pre, g);
  }

  function frame() {
    update();
    draw();
  }

  requestAnimationFrame(() => {
    measure();
    reset();
    draw();
    window.addEventListener("resize", () => {
      measure();
      reset();
      phase = 0;
      p = 0;
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = null;
    const play = () => (timer ??= setInterval(frame, 70));
    const pause = () => {
      clearInterval(timer);
      timer = null;
    };
    if (!("IntersectionObserver" in window)) return play();
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause())).observe(pre);
  });
  return pre;
}

// ---- Card scenes: shared pieces -------------------------------------------
// Streetline and ChargeWatch get small looping scenes above their cards too,
// built the same way as the battle map: a grid of characters redrawn about
// 14 times a second, with a line at the top that types out what's happening.

// Run a scene: measure how many characters fit across, set it up, then
// redraw it on a timer while it's on screen. `init(cols)` returns the scene's
// state; `draw(state, cols, tick)` moves things along and returns the grid.
function sceneRunner(cls, init, draw) {
  const pre = el("pre", { class: `scene ${cls}`, "aria-hidden": "true" });
  let cols = 0;
  let state = null;
  let tick = 0;
  function start() {
    const probe = el("span", { text: "#".repeat(20) });
    pre.append(probe);
    const w = probe.getBoundingClientRect().width / 20 || 6;
    probe.remove();
    cols = Math.max(40, Math.floor(pre.clientWidth / w));
    state = init(cols);
    renderGrid(pre, draw(state, cols, tick));
  }
  requestAnimationFrame(() => {
    start();
    window.addEventListener("resize", start);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = null;
    const frame = () => renderGrid(pre, draw(state, cols, ++tick));
    const play = () => (timer ??= setInterval(frame, 70));
    const pause = () => {
      clearInterval(timer);
      timer = null;
    };
    if (!("IntersectionObserver" in window)) return play();
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause())).observe(pre);
  });
  return pre;
}

const blankGrid = (rows, cols) => Array.from({ length: rows }, () => Array.from({ length: cols }, () => [" ", ""]));

// The typed line at the top: say() starts a new message, draw() types it out
// one character a frame and then adds a green "ok".
function typedLine() {
  const line = { text: "", typed: 0 };
  return {
    say(text) {
      line.text = text;
      line.typed = 0;
    },
    draw(g, tick) {
      if (line.typed < line.text.length) line.typed++;
      stamp(g, ["> " + line.text.slice(0, line.typed)], 0, 0, "sc-log");
      if (line.typed < line.text.length && tick % 4 < 2) stamp(g, ["_"], 2 + line.typed, 0, "sc-log");
      if (line.text && line.typed === line.text.length) stamp(g, ["ok"], 4 + line.text.length, 0, "sc-ok");
    },
  };
}

// ---- Streetline: pins dropping on skate spots -----------------------------
// A side view of a street with a stair set, a rail, a ledge and a bank. One
// by one a map pin drops onto each spot, bounces, and the spot gets saved,
// like adding a spot in the app. Then the pins clear and it starts over.

const SPOT_ROWS = 10; // the typed line, then the street; the ground is the last row
const SPOTS = [
  { at: 0.08, name: "7-stair", stars: 4, pin: [4, 4], art: ["__", "  |__", "     |__", "        |__"], top: 5 },
  { at: 0.32, name: "flat rail", stars: 3, pin: [3, 5], art: ["=========", "|       |"], top: 7 },
  { at: 0.55, name: "ledge", stars: 5, pin: [2, 5], art: ["+------+", "|______|"], top: 7 },
  { at: 0.78, name: "bank", stars: 4, pin: [3, 3], art: ["    _", "   /|", "  / |", " /  |"], top: 5 },
];
const PIN = ["(@)", " v "];

function spotsScene() {
  return sceneRunner(
    "spots",
    () => ({ log: typedLine(), pins: [], next: 0, wait: 15 }),
    (s, cols, tick) => {
      const g = blankGrid(SPOT_ROWS, cols);
      // The street: kerb and road along the bottom.
      for (let c = 0; c < cols; c++) g[SPOT_ROWS - 1][c] = [noise(c, 5) < 0.15 ? "." : "_", "sc-ground"];
      SPOTS.forEach((spot) => stamp(g, spot.art, Math.round(cols * spot.at), spot.top, "sc-thing"));

      // Drop the next pin when it's time; once every spot has one, clear and restart.
      if (--s.wait <= 0) {
        if (s.next < SPOTS.length) {
          const spot = SPOTS[s.next++];
          s.pins.push({ spot, y: 1, vy: 0, bounced: false, landed: false, age: 0 });
          s.wait = 70;
        } else {
          s.pins = [];
          s.next = 0;
          s.wait = 20;
          s.log.say("");
        }
      }
      for (const pin of s.pins) {
        const x = Math.round(cols * pin.spot.at) + pin.spot.pin[0];
        const floor = pin.spot.pin[1];
        if (!pin.landed) {
          pin.vy += 0.09; // falling
          pin.y += pin.vy;
          if (pin.y >= floor) {
            pin.y = floor;
            if (!pin.bounced) {
              pin.vy = -0.45; // one small bounce
              pin.bounced = true;
            } else {
              pin.landed = true;
              s.log.say(`+ new spot: ${pin.spot.name}  ${"*".repeat(pin.spot.stars)}`);
            }
          }
        } else pin.age++;
        const fresh = pin === s.pins[s.pins.length - 1];
        stamp(g, PIN, x, Math.round(pin.y), fresh ? "sc-pin" : "sc-pin-old");
        // A little burst around the pin as it lands.
        if (pin.landed && pin.age < 8) {
          stamp(g, ["'"], x - 1, Math.round(pin.y) + 1, "sc-spark");
          stamp(g, ["'"], x + 3, Math.round(pin.y) + 1, "sc-spark");
        }
      }
      s.log.draw(g, tick);
      return g;
    },
  );
}

// ---- ChargeWatch: renewals coming due --------------------------------------
// A calendar strip scrolls toward a "today" marker, carrying subscriptions.
// Three days before one renews, a bell rings and a reminder text goes out;
// when it reaches today it renews and moves to next month.

const RENEW_ROWS = 9;
const DAY_W = 6; // characters per day on the strip
const SUBSCRIPTIONS = [
  { name: "music", price: "10.99", day: 2.6 },
  { name: "stream", price: "15.49", day: 9 },
  { name: "cloud", price: "2.99", day: 16 },
  { name: "gym", price: "40.00", day: 23 },
];

function renewalsScene() {
  return sceneRunner(
    "renewals",
    () => ({ log: typedLine(), offset: 0, subs: SUBSCRIPTIONS.map((sub) => ({ ...sub, warned: false, flash: 0 })) }),
    (s, cols, tick) => {
      const g = blankGrid(RENEW_ROWS, cols);
      const today = Math.max(8, Math.round(cols * 0.15));
      s.offset += 0.03; // days go by, about 2.5 seconds each
      // The ruler: a tick and a date for every day, scrolling left.
      for (let c = 0; c < cols; c++) {
        const day = s.offset + (c - today) / DAY_W;
        const atTick = (day - Math.floor(day)) * DAY_W < 1;
        g[5][c] = [atTick ? "|" : "-", "cw-ruler"];
        if (atTick) stamp(g, [String((((Math.floor(day) % 30) + 30) % 30) + 1)], c, 6, "cw-date");
      }
      // Today: a marker down through the strip.
      stamp(g, ["today"], today - 2, 1, "cw-today");
      for (let r = 2; r <= 5; r++) g[r][today] = ["|", "cw-today"];

      for (const sub of s.subs) {
        const left = sub.day - s.offset; // days until it renews
        const x = Math.round(today + left * DAY_W);
        if (left <= 3 && !sub.warned) {
          sub.warned = true;
          s.log.say(`text sent: ${sub.name} renews in 3 days ($${sub.price})`);
        }
        if (left <= 0) {
          sub.flash = 18;
          sub.day += 30; // renewed: see you next month
          sub.warned = false;
          s.log.say(`renewed: ${sub.name}  -$${sub.price}`);
        }
        const tag = `[${sub.name} $${sub.price}]`;
        if (sub.flash > 0) {
          sub.flash--;
          stamp(g, [tag], today + 2, 4, "cw-flash");
        }
        stamp(g, [tag], x, 4, "cw-tag");
        if (left > 0 && left <= 3 && tick % 10 < 6) stamp(g, ["(!)"], x, 3, "cw-bell");
      }
      // Added up in whole cents, like ChargeWatch does, then shown as dollars.
      const cents = SUBSCRIPTIONS.reduce((sum, sub) => sum + Math.round(sub.price * 100), 0);
      const total = `monthly: $${(cents / 100).toFixed(2)}`;
      stamp(g, [total], cols - total.length - 1, 8, "cw-total");
      s.log.draw(g, tick);
      return g;
    },
  );
}

// Which scene goes above which card, by the "scene" field in projects.json.
const SCENES = { battle: battleScene, spots: spotsScene, renewals: renewalsScene };

const PLAYER_ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  enter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  exit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
};

// One screen that plays short silent clips, with a button for each clip.
// It's phone-shaped, or wide for websites ("wide_clips" in projects.json),
// or 16:9 for game footage ("wide_clips": "game").
// It plays only while on screen, and a clip downloads only when it first plays.
// With reduced motion it shows the still image until someone presses play.
function clipPlayer(name, clips, wide) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const video = el("video", { playsinline: "", loop: "", preload: "none" });
  video.muted = true; // browsers only autoplay muted video
  const icon = el("span", { class: "clip-icon" });
  const toggle = el("button", { type: "button", class: "clip-toggle" }, icon);
  // Full screen: the whole screen element where browsers allow it, so the
  // buttons stay on it; on iPhone, the phone's own video player instead.
  const canFull = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled || video.webkitEnterFullscreen);
  const full = canFull ? el("button", { type: "button", class: "clip-full" }) : null;
  const screen = el("div", { class: "clip-screen" }, [video, toggle, full]);
  const caption = el("p", { class: "clip-caption" });
  const tabs = clips.map((clip) => el("button", { type: "button", text: clip.label }));

  let current = clips[0];
  let onScreen = false;
  let wantsPlay = !still; // false once someone presses pause

  function showState() {
    screen.classList.toggle("paused", video.paused);
    icon.innerHTML = video.paused ? PLAYER_ICONS.play : PLAYER_ICONS.pause;
    toggle.setAttribute("aria-label", `${video.paused ? "Play" : "Pause"} clip: ${current.label}`);
  }

  function update() {
    // play() is refused in some cases, like iPhone Low Power Mode. The play
    // button is showing then, so there's nothing else to do.
    if (wantsPlay && onScreen) video.play().catch(showState);
    else video.pause();
    showState();
  }

  function select(index) {
    current = clips[index];
    tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", String(i === index)));
    caption.textContent = current.caption;
    video.setAttribute("aria-label", `${name}${wide === "game" ? "" : " app"}: ${current.caption}`);
    video.poster = current.poster;
    video.src = current.video;
    update();
    showFull();
  }

  tabs.forEach((tab, i) =>
    tab.addEventListener("click", () => {
      wantsPlay = !still;
      select(i);
    }),
  );
  toggle.addEventListener("click", () => {
    wantsPlay = video.paused;
    update();
  });
  function fullElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }
  function showFull() {
    if (!full) return;
    const on = fullElement() === screen;
    full.innerHTML = on ? PLAYER_ICONS.exit : PLAYER_ICONS.enter;
    full.setAttribute("aria-label", `${on ? "Exit" : "Enter"} full screen: ${current.label}`);
  }
  if (full) {
    full.addEventListener("click", () => {
      if (fullElement() === screen) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else if (screen.requestFullscreen) {
        screen.requestFullscreen().catch(() => {});
      } else if (screen.webkitRequestFullscreen) {
        screen.webkitRequestFullscreen();
      } else {
        video.webkitEnterFullscreen();
      }
    });
    document.addEventListener("fullscreenchange", showFull);
    document.addEventListener("webkitfullscreenchange", showFull);
  }
  video.addEventListener("play", showState);
  video.addEventListener("pause", showState);
  select(0);

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        onScreen = entries[entries.length - 1].isIntersecting;
        update();
      },
      { threshold: 0.4 },
    ).observe(screen);
  } else {
    onScreen = true;
    wantsPlay = false; // can't tell when it's visible, so wait for a press
  }

  // "wide_clips": "game" is for 16:9 game footage instead of 4:3 websites.
  let kind = "feature-media clip-player";
  if (wide) kind += wide === "game" ? " wide game" : " wide";
  return el("div", { class: kind }, [
    screen,
    el("div", { class: "clip-tabs", role: "group", "aria-label": `${name} clips` }, tabs),
    caption,
  ]);
}

// Diagram previews on a featured card. Each one opens the full-size picture in a new tab,
// where a phone can zoom in on it.
function diagramLinks(diagrams) {
  return el("div", { class: "diagrams" }, diagrams.map((d) =>
    el("a", { href: d.src, target: "_blank", rel: "noopener", "aria-label": `${d.label}, full size, opens in a new tab` }, [
      el("img", { src: d.src, alt: d.alt, loading: "lazy" }),
      el("span", { text: `${d.label} \u2197` }),
    ]),
  ));
}

function renderFeature(project) {
  const images = (project.images || []).map((img) =>
    el("img", { src: img.src, alt: img.alt, loading: "lazy" }),
  );
  let media = null;
  if (project.clips?.length) media = clipPlayer(project.name, project.clips, project.wide_clips);
  else if (images.length) {
    media = el("div", { class: project.phone ? "feature-media phones" : "feature-media" }, images);
  }
  const text = el("div", {}, [
    heading(project),
    el("p", { class: "summary", text: project.summary }),
    project.diagrams ? diagramLinks(project.diagrams) : null,
    project.highlights
      ? el("ul", { class: "highlights" }, project.highlights.map((h) => el("li", { text: h })))
      : null,
    chips(project.tech, "Built with"),
    projectLinks(project),
  ]);
  const study = project.case_study ? caseStudy(project.case_study) : null;
  let kind = media ? "feature reveal" : "feature no-media reveal";
  if (project.wide_clips === "game") kind += " game-feature"; // bigger video column
  return el("article", { class: kind }, [text, media, study]);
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

// Dark patches on the moon: [x, y, size, darkness], with x and y from -1
// to 1 across the face. The big ones are the "seas", the small ones craters.
const MOON_SPOTS = [
  [0.15, -0.35, 0.38, 0.32],
  [0.45, 0.05, 0.3, 0.28],
  [0.05, 0.3, 0.28, 0.25],
  [0.55, 0.5, 0.12, 0.35],
  [-0.2, -0.05, 0.14, 0.3],
  [0.35, -0.65, 0.1, 0.35],
];

// Sun or moon: a sphere of characters. For each character cell inside the
// circle, work out the 3D point on the sphere's surface and how much light
// hits it, then pick a character from SHADES by brightness.
// The sun gets a swirl pattern that turns with `angle`, so it spins.
// The moon is lit from the side (a gibbous moon) and has craters.
function sphereText(angle, night) {
  const rows = night ? 14 : 22;
  const cols = night ? 23 : 36; // characters are about 0.6 as wide as they are tall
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
        // Dark seas and a few round craters, each darker in the middle.
        let dark = 0;
        for (const [cx, cy, size, depth] of MOON_SPOTS) {
          const k = 1 - Math.hypot(x - cx, y - cy) / size;
          if (k > 0) dark = Math.max(dark, depth * Math.min(1, k * 2));
        }
        // A thin bright rim on the sunlit edge.
        const rim = d > 0.8 && x > 0.2 ? 0.15 : 0;
        brightness = 0.08 + 0.92 * light - dark + rim;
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

// Move a boat, gull or satellite. They glide smoothly between frames (a
// short CSS transition), but when one comes back on screen it has to jump
// straight to its starting spot. Otherwise it would glide all the way from
// where it left last time, zooming across the scene.
function moveTo(node, transform) {
  if (node.hidden) {
    node.style.transition = "none";
    node.style.transform = transform;
    void node.offsetWidth; // apply the jump now, before the transition comes back
    node.style.transition = "";
    node.hidden = false;
  } else node.style.transform = transform;
}

// Float the boat on the wave under it: it rises and falls with the swell
// and tilts with the slope of the water.
function placeBoat(boatEl, boat, sea, cell, t) {
  if (!boat.active) {
    boatEl.hidden = true;
    return;
  }
  const mid = boat.x + 7; // the middle of the hull
  const bob = (surfaceAt(mid, t) - 1.1) * cell.h * 0.5;
  const slope = (surfaceAt(mid + 5, t) - surfaceAt(mid - 5, t)) * cell.h * 0.5;
  const tilt = Math.max(-5, Math.min(5, ((Math.atan2(slope, 10 * cell.w) * 180) / Math.PI) * 1.5));
  const y = sea.offsetTop + (SKY_ROWS - 5) * cell.h + bob;
  moveTo(boatEl, `translate(${boat.x * cell.w}px, ${y}px) rotate(${tilt.toFixed(2)}deg)`);
}

// ---- Gulls and satellite ------------------------------------------------

// The sky takes turns, like the boat: the three gulls fly across together,
// then the sky is empty for a while, then a satellite drifts over with its
// red light blinking, then empty again, then the gulls come back.
const GULL_GAPS = [0, 70, 150]; // how far behind the first gull the others fly, in px
// The satellite: a round body with a blue light in its middle, one antenna
// on top, and the red light at the antenna's tip. Each piece is [text, class].
const SATELLITE = [
  [["  ", ""], ["*", "light"]],
  [["  ", ""], ["|", "body"]],
  [[" .-.", "body"]],
  [["(", "body"], [":", "fill"], ["o", "blue"], [":", "fill"], [")", "body"]],
  [[" '-'", "body"]],
];

function makeSky(width) {
  // Start with the gulls already partway across, so they're in the first frame.
  return { next: "satellite", gulls: { x: width * 0.55, active: true }, sat: { active: false }, wait: 0 };
}

function drawSky(sky, gulls, satEl, moonEl, width, tick) {
  const g = sky.gulls;
  const sat = sky.sat;
  if (g.active) {
    g.x += 2.2; // about 30 px a second
    gulls.forEach((gull, i) => {
      const bob = Math.sin(tick / 9 + i * 2) * 3; // a gentle rise and fall as they glide
      moveTo(gull, `translate(${(g.x - GULL_GAPS[i]).toFixed(1)}px, ${bob.toFixed(1)}px)`);
    });
    if (g.x - GULL_GAPS[GULL_GAPS.length - 1] > width) {
      g.active = false;
      sky.wait = random(150, 350); // 10 to 25 seconds of empty sky
    }
  } else if (sat.active) {
    sat.x += sat.dir * 1.1; // slower than the gulls: it's much higher up
    // It floats gently up and down as it drifts, like it's weightless.
    const float = Math.sin(tick / 14) * 3;
    // As it nears the moon it dips down to pass underneath, then rises back
    // to its own height once it's past. `k` goes 0 -> 1 -> 0 across the moon.
    const satW = satEl.offsetWidth;
    const moonMid = moonEl.offsetLeft + moonEl.offsetWidth / 2;
    const clear = moonEl.offsetWidth / 2 + satW / 2 + 10; // close enough to be under it
    const dist = Math.abs(sat.x + satW / 2 - moonMid);
    let k = dist < clear ? 1 : Math.max(0, 1 - (dist - clear) / 80); // 80 px to dip or rise
    k = k * k * (3 - 2 * k); // ease in and out
    const under = Math.max(sat.y, moonEl.offsetTop + moonEl.offsetHeight + 6);
    const y = sat.y + (under - sat.y) * k + float;
    moveTo(satEl, `translate(${sat.x.toFixed(1)}px, ${y.toFixed(1)}px)`);
    // The light blinks: on for about half a second, off for a second.
    satEl.querySelector(".light").classList.toggle("off", tick % 21 >= 7);
    if (sat.x < -100 || sat.x > width + 10) {
      sat.active = false;
      sky.wait = random(150, 350);
    }
  } else if (--sky.wait <= 0) {
    if (sky.next === "satellite") {
      // Cross the top of the sky, either way, at a random height.
      const dir = Math.random() < 0.5 ? 1 : -1;
      Object.assign(sat, { active: true, dir, x: dir > 0 ? -100 : width + 10, y: Math.round(random(10, 40)) });
      sky.next = "gulls";
    } else {
      Object.assign(g, { active: true, x: -40 });
      sky.next = "satellite";
    }
  }
  // Hide whoever isn't flying. They show again when moveTo next places them.
  if (!g.active) gulls.forEach((gull) => (gull.hidden = true));
  if (!sat.active) satEl.hidden = true;
}

// ---- Moonlight ----------------------------------------------------------

// The moon's reflection: a shimmering path of light on the water below it,
// narrow at the horizon and wider closer to the beach.
function drawMoonlight(grid, moonCol, t) {
  for (let w = 0; w < WATER_ROWS; w++) {
    const r = SKY_ROWS + w;
    const half = 1 + w * 1.3; // how far the path spreads either side
    for (let c = Math.floor(moonCol - half); c <= Math.ceil(moonCol + half); c++) {
      const edge = Math.abs(c - moonCol) / half; // 0 in the middle, 1 at the sides
      const n = noise(c * 3 + w, Math.floor(t * 5)); // glints come and go
      if (n < 0.75 - edge * 0.5) stamp(grid, [n < 0.25 ? "=" : "-"], c, r, n < 0.12 ? "moonlight-bright" : "moonlight");
    }
  }
}

// ---- Islands ------------------------------------------------------------

// A few islands far out on the horizon, drawn into the scene like the boat:
// outlines with dimmer ":" and ";" shading inside. They're low, faint and
// tinted blue-gray like haze over the water, so they read as far away.
// Small pine trees grow on the two big ones.
// Each one sits a row down into the water, so waves lap its shore.
const ISLANDS = [
  {
    at: 0.06, // how far across the scene, 0 = left edge
    art: [
      "          ^",
      "      ^  /^\\",
      "     /^\\ /^\\",
      "      |   |",
      "    _.-';:;'-._",
      "_.-';:;:;:;:;:;'-._",
    ],
  },
  {
    at: 0.27,
    art: ["_.-;:;-._"],
  },
  {
    at: 0.8,
    art: [
      "      ^",
      "     /^\\   ^",
      "      |   /^\\",
      "   _.-';:;'-.__",
      "_.';:;:;:;:;:;:'-._",
    ],
  },
];

function drawIslands(grid, cols, t) {
  for (const { at, art } of ISLANDS) {
    const x = Math.round(cols * at);
    const top = SKY_ROWS - art.length + 2; // bottom row down in the waves
    art.forEach((line, dy) => {
      [...line].forEach((ch, dx) => {
        if (ch === " ") return;
        const cls = "^/\\|".includes(ch) ? "isle-tree" : ":;".includes(ch) ? "isle-fill" : "isle";
        stamp(grid, [ch], x + dx, top + dy, cls);
      });
    });

    // Surf: white foam breaking along the shore. It's thickest at the two
    // ends of the beach and flickers as the waves come and go.
    const shore = top + art.length; // the row of water just below the island
    const width = art[art.length - 1].length;
    for (let c = x - 2; c < x + width + 2; c++) {
      const edge = c < x + 2 || c >= x + width - 2; // near either end of the beach
      const n = noise(c, Math.floor(t * 3)); // changes a few times a second
      if (n < (edge ? 0.7 : 0.35)) stamp(grid, [n < 0.15 ? "'" : "."], c, shore, "isle-foam");
    }
    // Spray flicking up at the ends of the beach, beside the island.
    for (const c of [x - 1, x + width]) {
      if (noise(c, Math.floor(t * 4) + 7) < 0.4) stamp(grid, ["'"], c, shore - 1, "isle-foam");
    }
  }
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
  let moonCol = 0;
  function measure() {
    const probe = el("span", { text: "~".repeat(20) });
    sea.append(probe);
    const box = probe.getBoundingClientRect();
    probe.remove();
    cell = { w: box.width / 20 || 7, h: parseFloat(getComputedStyle(sea).lineHeight) || 14 };
    cols = Math.ceil(sea.clientWidth / cell.w) + 1;
    // The column of water right under the middle of the moon.
    const moon = sun.getBoundingClientRect();
    moonCol = (moon.left + moon.width / 2 - sea.getBoundingClientRect().left) / cell.w;
  }
  measure();
  window.addEventListener("resize", measure);

  const visitors = makeVisitors(cols);
  const sky = makeSky(hero.clientWidth);
  const satEl = el(
    "span",
    { class: "satellite", "aria-hidden": "true" },
    SATELLITE.flatMap((line, i) => [
      ...line.map(([text, cls]) => el("span", { class: cls, text })),
      i < SATELLITE.length - 1 ? "\n" : "",
    ]),
  );
  satEl.hidden = true;
  beach.append(satEl);
  const boatEl = el("pre", { class: "boat", "aria-hidden": "true" });
  renderGrid(boatEl, boatGrid());
  beach.append(boatEl);
  // Everything that flies or sails starts hidden; moveTo puts each one in
  // place before it shows, so nothing slides in from the corner on load.
  boatEl.hidden = true;
  gulls.forEach((gull) => (gull.hidden = true));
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
    drawMoonlight(grid, moonCol, t);
    drawIslands(grid, cols, t);
    drawVisitors(grid, visitors, cols, t);
    placeBoat(boatEl, visitors.boat, sea, cell, t);
    ripples = drawRipples(grid, ripples);
    renderGrid(sea, grid);
    gulls.forEach((g, i) => (g.textContent = GULL_FRAMES[(Math.floor(tick / 3) + i) % 4]));
    drawSky(sky, gulls, satEl, sun, hero.clientWidth, tick);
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

// ---- Scrolling ----
// The page is one normal scroll. This only hides the "scroll" hint once you've
// scrolled, and lights up the nav link for the section you're looking at.

function trackScroll() {
  const root = document.documentElement;
  const hide = () => {
    if (window.scrollY > 40) {
      root.classList.add("moved");
      window.removeEventListener("scroll", hide);
    }
  };
  window.addEventListener("scroll", hide, { passive: true });
  hide();

  if (!("IntersectionObserver" in window)) return;
  const links = new Map(
    [...document.querySelectorAll(".topbar-links a[href^='#']")].map((a) => [a.getAttribute("href").slice(1), a]),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((a) => a.classList.remove("active"));
        links.get(entry.target.id)?.classList.add("active");
      }
    },
    { rootMargin: "-45% 0px -50% 0px" }, // the section crossing the middle of the screen
  );
  document.querySelectorAll("main > section[id]").forEach((s) => observer.observe(s));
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
  trackScroll();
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
      .replaceChildren(
        // A project with a "scene" gets that little animation as a
        // decoration just above its card.
        ...data.projects
          .filter((p) => p.featured)
          .flatMap((p) => (SCENES[p.scene] ? [SCENES[p.scene](), renderFeature(p)] : [renderFeature(p)])),
      );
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
