// ----------------- DOM helpers -----------------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function setStatus(msg, ok = true) {
  const el = $("#formStatus");
  el.textContent = msg;
  el.style.color = ok ? "var(--subtle)" : "#ff6b6b";
}

// ----------------- Theme toggle (localStorage) -----------------
const THEME_KEY = "theme";

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  localStorage.setItem(THEME_KEY, theme);
}

(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  applyTheme(saved === "light" ? "light" : "dark");
})();

$("#themeToggle").addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});

// ----------------- Project data (images from free stock sites) -----------------
const projects = [
  {
    title: "Study Planner Web App",
    desc: "A responsive planner to organize tasks, deadlines, and weekly goals with a clean interface and quick filters.",
    link: "https://github.com/",
    tags: ["Web", "UI", "JavaScript"],
    image: {
      url: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80",
      alt: "Planner and desk setup",
      creditText: "Unsplash",
      creditUrl: "https://unsplash.com/"
    }
  },
  {
    title: "Log Insights Dashboard",
    desc: "A dashboard concept that summarizes traffic patterns, status codes, and top endpoints for quick review.",
    link: "https://github.com/",
    tags: ["Dashboard", "Automation", "JavaScript"],
    image: {
      url: "https://images.pexels.com/photos/590016/pexels-photo-590016.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "Code on a screen",
      creditText: "Pexels",
      creditUrl: "https://www.pexels.com/"
    }
  },
  {
    title: "Portfolio Contact UI",
    desc: "A polished contact section with validation, clear error messages, and a smooth user experience.",
    link: "#contact",
    tags: ["UI", "Validation", "Web"],
    image: {
      url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
      alt: "Team communication workspace",
      creditText: "Unsplash",
      creditUrl: "https://unsplash.com/"
    }
  }
];

// ----------------- Dynamic rendering + filtering/search (extra interactivity) -----------------
const state = { tag: "All", q: "" };

function uniqueTags(items) {
  const s = new Set(["All"]);
  items.forEach(p => p.tags.forEach(t => s.add(t)));
  return [...s];
}

function renderFilters() {
  const bar = $("#filterBar");
  bar.innerHTML = "";

  uniqueTags(projects).forEach(tag => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill" + (tag === state.tag ? " active" : "");
    btn.textContent = tag;
    btn.addEventListener("click", () => {
      state.tag = tag;
      renderFilters();
      renderProjects();
    });
    bar.appendChild(btn);
  });
}

function matches(p) {
  const byTag = state.tag === "All" || p.tags.includes(state.tag);
  const q = state.q.trim().toLowerCase();
  const byQ =
    q === "" ||
    p.title.toLowerCase().includes(q) ||
    p.desc.toLowerCase().includes(q) ||
    p.tags.join(" ").toLowerCase().includes(q);
  return byTag && byQ;
}

function renderProjects() {
  const grid = $("#projectGrid");
  grid.innerHTML = "";

  const filtered = projects.filter(matches);
  $("#resultCount").textContent = `${filtered.length} result${filtered.length === 1 ? "" : "s"}`;

  filtered.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";

    const thumb = document.createElement("div");
    thumb.className = "thumb";

    const img = document.createElement("img");
    img.src = p.image.url;
    img.alt = p.image.alt || `${p.title} image`;
    img.loading = "lazy";
    thumb.appendChild(img);

    const body = document.createElement("div");
    body.className = "card-body";

    const h3 = document.createElement("h3");
    h3.textContent = p.title;

    const desc = document.createElement("p");
    desc.textContent = p.desc;

    const a = document.createElement("a");
    a.href = p.link;
    a.target = p.link.startsWith("http") ? "_blank" : "_self";
    a.rel = p.link.startsWith("http") ? "noreferrer" : "";
    a.textContent = "Open →";

    const meta = document.createElement("div");
    meta.className = "meta";

    const badges = document.createElement("div");
    badges.className = "badges";
    p.tags.forEach(t => {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = t;
      badges.appendChild(b);
    });

    const credit = document.createElement("div");
    credit.className = "credit";
    credit.innerHTML = `Image: <a href="${p.image.creditUrl}" target="_blank" rel="noreferrer">${p.image.creditText}</a>`;

    meta.append(badges, credit);
    body.append(h3, desc, a, meta);

    card.append(thumb, body);
    grid.append(card);
  });
}

renderFilters();
renderProjects();

$("#searchBox").addEventListener("input", (e) => {
  state.q = e.target.value || "";
  renderProjects();
});

// ----------------- Contact form validation (no submission) -----------------
const form = $("#contactForm");
const clearBtn = $("#clearBtn");
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function clearErrors() {
  $$("[data-error-for]").forEach(el => (el.textContent = ""));
}

function setError(name, msg) {
  const el = $(`[data-error-for="${CSS.escape(name)}"]`);
  if (el) el.textContent = msg;
}

function validate(fd) {
  clearErrors();
  let ok = true;

  const name = (fd.get("name") || "").trim();
  const email = (fd.get("email") || "").trim();
  const subject = (fd.get("subject") || "").trim();
  const message = (fd.get("message") || "").trim();

  if (!name) { setError("name", "Please enter your name."); ok = false; }
  if (!email) { setError("email", "Please enter your email."); ok = false; }
  else if (!emailRe.test(email)) { setError("email", "Please enter a valid email."); ok = false; }

  if (!subject) { setError("subject", "Please add a subject."); ok = false; }
  if (!message) { setError("message", "Please write a message."); ok = false; }

  return ok;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const fd = new FormData(form);
  if (!validate(fd)) {
    setStatus("Please fix the highlighted fields.", false);
    return;
  }

  // No backend: just show a friendly confirmation
  setStatus("Thanks! Your message is ready to send—connect a backend to deliver it.");
});

clearBtn.addEventListener("click", () => {
  form.reset();
  clearErrors();
  setStatus("");
});

// ----------------- Scroll-to-top -----------------
const scrollBtn = $("#scrollTopBtn");
window.addEventListener("scroll", () => {
  scrollBtn.classList.toggle("show", window.scrollY > 500);
});
scrollBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Footer year
$("#year").textContent = String(new Date().getFullYear());