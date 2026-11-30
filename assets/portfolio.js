const controls = document.querySelector(".preview-controls");
const frame = document.querySelector(".preview-frame");
const image = document.querySelector("#healthlab-preview");
const buttons = [...controls.querySelectorAll("button")];
const previews = {
  dashboard: {
    src: "assets/healthlab-dashboard.webp",
    alt: "Painel HealthLab com indicadores de faturamento, metas, atendimentos e rankings",
  },
  cover: {
    src: "assets/healthlab-cover.webp",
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
