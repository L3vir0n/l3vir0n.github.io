const PLACEHOLDER_IMAGE = "assets/portfolio/placeholder.svg";
const visitsFormat = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/* ---------- socials (from socials-data.js) + username swap on hover ---------- */
const nameEl = document.getElementById("username");
const originalName = nameEl.textContent;

function buildSocials() {
  const nav = document.getElementById("socials");
  if (typeof socials === "undefined") return;

  Object.values(socials).forEach((s) => {
    const el = document.createElement("a");
    el.className = "social";
    if (s.link) {
      el.href = s.link;
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.classList.add("no-link");
      el.tabIndex = 0; // still focusable so the keyboard can trigger the name swap
    }

    const icon = document.createElement("img");
    icon.src = s.icon;
    icon.alt = "";
    const label = document.createElement("span");
    label.textContent = s.label;
    el.append(icon, label);

    const show = () => { nameEl.textContent = s.username; };
    const reset = () => { nameEl.textContent = originalName; };
    el.addEventListener("mouseenter", show);
    el.addEventListener("mouseleave", reset);
    el.addEventListener("focus", show);
    el.addEventListener("blur", reset);

    nav.appendChild(el);
  });
}
buildSocials();

/* ---------- timezone: shows the current time in that UTC offset on hover ---------- */
function buildTimezone() {
  const el = document.getElementById("timezone");
  if (typeof timezone === "undefined") { el.remove(); return; }

  const sign = timezone.offset < 0 ? "-" : "+";
  const abs = Math.abs(timezone.offset);
  const hours = Math.floor(abs);
  const mins = Math.round((abs - hours) * 60);
  const utcLabel = "UTC" + sign + hours + (mins ? ":" + String(mins).padStart(2, "0") : "");

  const timeNow = () => {
    // shift "now" by the offset, then read it back as if it were UTC
    const shifted = new Date(Date.now() + timezone.offset * 3600000);
    return shifted.toLocaleTimeString("en-US", {
      timeZone: "UTC", hour: "numeric", minute: "2-digit", second: "2-digit",
    });
  };

  let timer = null;
  const show = () => {
    const tick = () => { el.textContent = timeNow(); };
    tick();
    clearInterval(timer);
    timer = setInterval(tick, 1000);
  };
  const reset = () => {
    clearInterval(timer);
    el.textContent = utcLabel;
  };

  el.textContent = utcLabel;
  el.addEventListener("pointerenter", show);
  el.addEventListener("pointerleave", reset);
  el.addEventListener("focus", show);
  el.addEventListener("blur", reset);
}
buildTimezone();

/* ---------- long card names slide left on hover ---------- */
function attachNameSlide(card) {
  const text = card.querySelector(".game-name span");
  const box = card.querySelector(".game-name");

  card.addEventListener("pointerenter", () => {
    const extra = text.offsetWidth - box.clientWidth;
    if (extra <= 0) return;
    text.style.transition = "transform " + Math.max(extra / 60, 0.4) + "s linear";
    text.style.transform = "translateX(-" + extra + "px)";
  });
  card.addEventListener("pointerleave", () => {
    text.style.transition = "transform .3s ease";
    text.style.transform = "translateX(0)";
  });
}

/* ---------- build a card from a data item ---------- */
function buildCard(item) {
  const card = document.createElement(item.link ? "a" : "article");
  card.className = "game";
  if (item.link) {
    card.classList.add("game-link");
    card.href = item.link;
    card.target = "_blank";
    card.rel = "noopener";
  }

  const imgBox = document.createElement("div");
  imgBox.className = "game-img";
  const img = document.createElement("img");
  img.src = item.image || PLACEHOLDER_IMAGE;
  img.alt = item.name;
  img.onerror = () => { img.onerror = null; img.src = PLACEHOLDER_IMAGE; };
  imgBox.appendChild(img);

  const title = document.createElement("h3");
  title.className = "game-name";
  const titleText = document.createElement("span");
  titleText.textContent = item.name;
  title.appendChild(titleText);

  const roles = document.createElement("div");
  roles.className = "game-roles";
  (item.roles || []).forEach((role) => {
    const tag = document.createElement("span");
    tag.className = "game-role";
    tag.textContent = role;
    roles.appendChild(tag);
  });

  card.append(imgBox, title);
  if (item.roles && item.roles.length) card.appendChild(roles);

  const stat = item.stat || (typeof item.visits === "number" ? visitsFormat.format(item.visits) + " visits" : "");
  if (stat) {
    const statEl = document.createElement("div");
    statEl.className = "game-visits";
    statEl.textContent = stat;
    card.appendChild(statEl);
  }

  attachNameSlide(card);
  return card;
}

/* ---------- messages: loading + error with a Reload button ---------- */
function showMessage(panel, text) {
  panel.textContent = "";
  const msg = document.createElement("p");
  msg.className = "panel-msg";
  msg.textContent = text;
  panel.appendChild(msg);
}

function showError(panel, text, onReload) {
  const box = document.createElement("div");
  box.className = "notice";
  const msg = document.createElement("span");
  msg.textContent = text;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "retry-btn";
  btn.textContent = "Reload";
  btn.addEventListener("click", onReload);
  box.append(msg, btn);
  panel.appendChild(box);
}

/*
  Fills a panel using loader(), which returns { items, failed }.
   - everything failed  -> only the error + Reload button
   - some failed        -> error + Reload button above the cards that did load
*/
async function loadPanel(panel, noun, loader) {
  showMessage(panel, "Loading " + noun + "...");

  let items = [];
  let failed = 0;
  try {
    const result = await loader();
    items = result.items;
    failed = result.failed;
  } catch (e) {
    console.error(e);
    failed = Infinity;
  }

  panel.textContent = "";
  const reload = () => loadPanel(panel, noun, loader);

  if (failed === Infinity || (items.length > 0 && failed >= items.length)) {
    showError(panel, "Failed to fetch " + noun + ".", reload);
    return;
  }
  if (failed > 0) {
    showError(panel, "Failed to fetch " + failed + " of " + items.length + " " + noun + ".", reload);
  }
  items.forEach((item) => panel.appendChild(buildCard(item)));
}

/* ---------- Discord (fetched from invite links) ---------- */
const discordPanel = document.getElementById("panel-discord");
if (typeof portfolio === "undefined") {
  showMessage(discordPanel, "Could not load js/portfolio-data.js - keep the js folder next to index.html.");
  throw new Error("portfolio-data.js not loaded");
}
loadPanel(discordPanel, "servers", () => loadDiscordCards(portfolio.discord));

/* ---------- Roblox (fetched + ranked by visits, loaded on first open) ---------- */
const robloxPanel = document.getElementById("panel-roblox");
let robloxStarted = false;

/* ---------- Discord / Roblox tabs ---------- */
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on);
    });
    document.querySelectorAll(".panel").forEach((p) => {
      p.hidden = p.id !== "panel-" + btn.dataset.tab;
    });
    if (btn.dataset.tab === "roblox" && !robloxStarted) {
      robloxStarted = true;
      loadPanel(robloxPanel, "games", () => loadRobloxCards(portfolio.roblox));
    }
  });
});
