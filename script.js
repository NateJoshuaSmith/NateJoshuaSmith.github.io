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
  document.getElementById("tagline").textContent = profile.tagline;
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

function renderFeature(project) {
  const images = (project.images || []).map((img) =>
    el("img", { src: img.src, alt: img.alt, loading: "lazy" }),
  );
  const media = el("div", { class: project.phone ? "feature-media phones" : "feature-media" }, images);
  const text = el("div", {}, [
    heading(project),
    el("p", { class: "summary", text: project.summary }),
    project.highlights
      ? el("ul", { class: "highlights" }, project.highlights.map((h) => el("li", { text: h })))
      : null,
    chips(project.tech, "Built with"),
    projectLinks(project),
  ]);
  return el("article", { class: "feature reveal" }, [text, media]);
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

async function main() {
  document.getElementById("year").textContent = new Date().getFullYear();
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
