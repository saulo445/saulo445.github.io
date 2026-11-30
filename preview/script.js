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
  stage.style.setProperty("--tilt-x", `${(-y * 5).toFixed(2)}deg`);
  stage.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
  stage.style.setProperty("--wall-x", `${(-x * 30).toFixed(1)}px`);
  stage.style.setProperty("--wall-y", `${(-y * 18).toFixed(1)}px`);
});
stage.addEventListener("pointerleave", resetTilt);
motion.addEventListener("change", resetTilt);

const controls = document.querySelector(".preview-controls");
const frame = document.querySelector(".preview-frame");
const image = document.querySelector("#healthlab-preview");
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

function showPreview(mode) {
  const live = frame.querySelector("iframe");
  if (mode === "live") {
    if (!live) {
      const dashboard = document.createElement("iframe");
      dashboard.title = "HealthLab Analytics no Power BI";
      dashboard.src = frame.dataset.powerbi;
      dashboard.allowFullscreen = true;
      frame.append(dashboard);
    }
    image.hidden = true;
  } else {
    live?.remove();
    const preview = previews[mode];
    image.src = preview.src;
    image.alt = preview.alt;
    image.hidden = false;
  }
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.view === mode));
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => showPreview(button.dataset.view));
}
controls.hidden = false;
