const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

/* Menu mobile */
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu-principal");
function setMenu(open, restoreFocus) {
  menu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  if (!open && restoreFocus) menuToggle.focus();
}
menuToggle.hidden = false;
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenu(false, true);
  }
});

/* Seletor do palco */
const switcher = document.querySelector(".hero-switch");
const stage = document.querySelector(".stage");
const projectButtons = [...switcher.querySelectorAll("button")];

for (const button of projectButtons) {
  button.addEventListener("click", () => {
    for (const option of projectButtons) {
      const selected = option === button;
      option.setAttribute("aria-pressed", String(selected));
      const panel = document.getElementById(option.getAttribute("aria-controls"));
      panel.hidden = !selected;
      panel.classList.toggle("is-entering", selected);
    }
  });
}
switcher.hidden = false;

/* Parallax do palco: parede limitada a ±6 px */
const WALL_LIMIT = 6;
const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
function resetTilt() {
  stage.style.removeProperty("--tilt-x");
  stage.style.removeProperty("--tilt-y");
  stage.style.removeProperty("--wall-x");
  stage.style.removeProperty("--wall-y");
}
stage.addEventListener("pointermove", (event) => {
  if (!motion.matches || event.pointerType !== "mouse") return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  const limit = (value) => Math.max(-WALL_LIMIT, Math.min(WALL_LIMIT, value));
  stage.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
  stage.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
  stage.style.setProperty("--wall-x", `${limit(-x * 12).toFixed(1)}px`);
  stage.style.setProperty("--wall-y", `${limit(-y * 12).toFixed(1)}px`);
});
stage.addEventListener("pointerleave", resetTilt);
motion.addEventListener("change", resetTilt);

/* Prévia do HealthLab */
const LIVE_TIMEOUT_MS = 12000;
const controls = document.querySelector(".preview-controls");
const frame = document.querySelector(".preview-frame");
const image = document.querySelector("#healthlab-preview");
const previewStatus = document.querySelector("#preview-status");
const fallback = document.querySelector("#preview-fallback");
const retry = document.querySelector("#preview-retry");
const zoomOpen = document.querySelector("#zoom-open");
const buttons = [...controls.querySelectorAll("button")];
const previews = {
  dashboard: {
    src: "../assets/healthlab-dashboard.webp",
    alt: "Painel HealthLab com indicadores de faturamento, metas, atendimentos e rankings",
  },
  cover: {
    src: "../assets/healthlab-cover.webp",
    alt: "Capa do projeto HealthLab Analytics",
  },
};
let liveTimer = 0;
let lastStatic = "dashboard";

function markPressed(mode) {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.view === mode));
  }
}

function clearLive() {
  clearTimeout(liveTimer);
  frame.querySelector("iframe")?.remove();
  fallback.hidden = true;
  previewStatus.textContent = "";
}

function failLive() {
  clearLive();
  previewStatus.textContent = "A prévia interativa demorou para abrir.";
  image.hidden = false;
  zoomOpen.hidden = false;
  markPressed(lastStatic);
  fallback.hidden = false;
}

function startLive() {
  clearLive();
  const dashboard = document.createElement("iframe");
  dashboard.title = "HealthLab Analytics no Power BI";
  dashboard.allowFullscreen = true;
  dashboard.className = "is-loading";
  dashboard.addEventListener("load", () => {
    clearTimeout(liveTimer);
    dashboard.classList.remove("is-loading");
    image.hidden = true;
    previewStatus.textContent = "Painel carregado";
  });
  dashboard.addEventListener("error", failLive);
  liveTimer = setTimeout(failLive, LIVE_TIMEOUT_MS);
  previewStatus.textContent = "Carregando painel";
  dashboard.src = frame.dataset.powerbi;
  frame.append(dashboard);
  zoomOpen.hidden = true;
}

function showPreview(mode) {
  if (mode === "live") {
    if (!frame.querySelector("iframe")) startLive();
  } else {
    clearLive();
    lastStatic = mode;
    const preview = previews[mode];
    image.src = preview.src;
    image.alt = preview.alt;
    image.hidden = false;
    zoomOpen.hidden = false;
  }
  markPressed(mode);
}

for (const button of buttons) {
  button.addEventListener("click", () => showPreview(button.dataset.view));
}
retry.addEventListener("click", () => {
  markPressed("live");
  startLive();
});
controls.hidden = false;
zoomOpen.hidden = false;

/* Lightbox da captura estática */
const lightbox = document.createElement("dialog");
lightbox.className = "lightbox";
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-modal", "true");
lightbox.setAttribute("aria-label", "Captura ampliada do HealthLab");
const lightboxClose = document.createElement("button");
lightboxClose.type = "button";
lightboxClose.className = "lightbox-close";
lightboxClose.textContent = "Fechar";
const lightboxBody = document.createElement("div");
lightboxBody.className = "lightbox-body";
lightboxBody.tabIndex = 0;
lightboxBody.setAttribute("aria-label", "Imagem ampliada, role para ver os detalhes");
const lightboxImage = document.createElement("img");
lightboxBody.append(lightboxImage);
lightbox.append(lightboxClose, lightboxBody);
document.body.append(lightbox);

let lightboxOpener = zoomOpen;
zoomOpen.addEventListener("click", () => {
  lightboxOpener = zoomOpen;
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightbox.showModal();
  lightboxClose.focus();
});
lightboxClose.addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  const box = lightbox.getBoundingClientRect();
  const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  if (event.target === lightbox && !inside) lightbox.close();
});
lightbox.addEventListener("close", () => lightboxOpener.focus());

/* Copiar link do case */
function copyWithSelection(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.className = "vh-field";
  document.body.append(field);
  field.select();
  let done = false;
  try {
    done = document.execCommand("copy");
  } catch {
    done = false;
  }
  field.remove();
  return done;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text);
  }
}

for (const box of document.querySelectorAll("[data-copy-case]")) {
  const button = box.querySelector(".copy-btn");
  const status = box.querySelector(".copy-status");
  const manual = box.querySelector(".copy-manual");
  const input = manual.querySelector("input");
  box.hidden = false;
  button.addEventListener("click", async () => {
    const url = new URL(`#${box.dataset.copyCase}`, location.href).href;
    status.textContent = "";
    status.classList.remove("is-error");
    const copied = await copyText(url);
    button.focus();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (copied) {
      manual.hidden = true;
      status.textContent = "Link copiado";
      return;
    }
    status.classList.add("is-error");
    status.textContent = "Não foi possível copiar automaticamente. Copie o link abaixo.";
    input.value = url;
    manual.hidden = false;
    input.focus();
    input.select();
  });
}

/* Entrada única dos cards e das barras */
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  for (const item of revealItems) observer.observe(item);
} else {
  for (const item of revealItems) item.classList.add("is-in");
}

/* Gráfico sem dados */
const chart = document.querySelector(".chart");
if (chart && !chart.querySelector(".bar-row")) {
  chart.querySelector(".chart-empty").hidden = false;
}

/* Pausa do Radar de Dados */
const radarCard = document.querySelector(".contact-card");
const radarToggle = document.querySelector(".radar-toggle");
function syncRadar() {
  radarToggle.hidden = reduceMotion.matches;
}
radarToggle.addEventListener("click", () => {
  const paused = radarCard.classList.toggle("is-paused");
  radarToggle.textContent = paused ? "Retomar animação do radar" : "Pausar animação do radar";
});
reduceMotion.addEventListener("change", syncRadar);
syncRadar();

/* Luz na aresta do vidro: dispara uma vez, com a arte decodificada e visível */
const introArt = document.querySelector(".intro-art");
const introImg = introArt && introArt.querySelector("img");
if (introArt && introImg && !reduceMotion.matches) {
  const decoded = introImg.complete
    ? (introImg.decode ? introImg.decode().catch(() => {}) : Promise.resolve())
    : new Promise((resolve) => introImg.addEventListener("load", resolve, { once: true }));
  const visible = new Promise((resolve) => {
    if (!("IntersectionObserver" in window)) return resolve();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { io.disconnect(); resolve(); }
    }, { threshold: 0.3 });
    io.observe(introArt);
  });
  Promise.all([decoded, visible]).then(() => {
    setTimeout(() => { if (!reduceMotion.matches) introArt.classList.add("is-glinting"); }, 180);
  });
}

/* Cena 3D da abertura: falha da imagem, parallax discreto e movimento reduzido */
const introScene = document.querySelector(".intro-scene");
if (introScene && introImg) {
  const markBroken = () => introScene.classList.add("is-broken");
  if (introImg.complete && introImg.naturalWidth === 0) markBroken();
  introImg.addEventListener("error", markBroken);

  const introMotion = matchMedia("(min-width: 961px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const introVars = ["--ix", "--iy"];
  const settleIntro = () => {
    for (const name of introVars) introScene.style.removeProperty(name);
    introScene.classList.remove("is-tracking", "is-resting");
  };
  introScene.addEventListener("pointermove", (event) => {
    if (!introMotion.matches || event.pointerType !== "mouse") return;
    const box = introScene.getBoundingClientRect();
    const clamp = (value) => Math.max(-1, Math.min(1, value));
    introScene.style.setProperty("--ix", clamp(((event.clientX - box.left) / box.width - 0.5) * 2).toFixed(3));
    introScene.style.setProperty("--iy", clamp(((event.clientY - box.top) / box.height - 0.5) * 2).toFixed(3));
    introScene.classList.remove("is-resting");
    introScene.classList.add("is-tracking");
  });
  introScene.addEventListener("pointerleave", () => {
    if (!introScene.classList.contains("is-tracking")) return;
    for (const name of introVars) introScene.style.removeProperty(name);
    introScene.classList.remove("is-tracking");
    introScene.classList.add("is-resting");
  });
  introMotion.addEventListener("change", settleIntro);
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      introArt?.classList.remove("is-glinting");
      settleIntro();
    }
  });
}
