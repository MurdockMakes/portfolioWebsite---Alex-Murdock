const commandTriggers = [...document.querySelectorAll("[data-command]")];
const commandButtons = [...document.querySelectorAll(".command-menu .command-item")];
const screens = [...document.querySelectorAll("[data-screen]")];
const personaViews = ["persona", "style", "styled"];
const params = new URLSearchParams(window.location.search);
const requestedView = (params.get("view") || params.get("mode") || "").toLowerCase();
const normalizedPath = window.location.pathname.replace(/\/+$/, "");
const portfolioView =
  personaViews.includes(requestedView) || normalizedPath.endsWith("/persona")
    ? "persona"
    : "professional";
const isProfessionalView = portfolioView === "professional";
let lastCommandEvent = 0;

document.documentElement.dataset.view = portfolioView;

function applyProfessionalCopy() {
  const copyUpdates = [
    [".system-plate span", "Portfolio"],
    [".system-plate strong", "View"],
    [".command-item[data-command='skills']", "Skills"],
    [".kicker", "Professional Profile"],
    [".screen[data-screen='profile'] .screen-note", "Overview"],
    [".screen[data-screen='work'] .screen-note", "Selected Work"],
    [".screen[data-screen='skills'] .screen-note", "Technical Skills"],
    [".screen[data-screen='contact'] .screen-note", "Contact"],
    [".screen[data-screen='profile'] h2", "Software Developer"],
    [".screen[data-screen='work'] h2", "Selected Work"],
    [".screen[data-screen='skills'] h2", "Technical Skills"],
    [".screen[data-screen='contact'] h2", "Contact"],
    [".calling-card .card-label", "Highlights"],
    [".action-strip .secondary", "Contact"],
    [".footer span:last-child", "Professional Portfolio 2026"],
  ];

  document.title = "Alex Murdock | Professional Portfolio";
  document
    .querySelector("meta[name='description']")
    ?.setAttribute(
      "content",
      "Alex Murdock professional portfolio: software development, backend projects, DevOps skills, and contact.",
    );

  copyUpdates.forEach(([selector, text]) => {
    const element = document.querySelector(selector);

    if (element) {
      element.textContent = text;
    }
  });
}

function replaceHash(targetId) {
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${targetId}`);
}

function scrollToScreen(targetId) {
  const target = document.getElementById(normalizeTarget(targetId));

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function normalizeTarget(targetId) {
  return screens.some((screen) => screen.dataset.screen === targetId)
    ? targetId
    : "profile";
}

function keepScreenLocked() {
  if (isProfessionalView) {
    return;
  }

  requestAnimationFrame(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  });
  setTimeout(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, 0);
  setTimeout(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, 80);
}

function setActiveScreen(targetId, updateHash = true) {
  const normalizedTarget = normalizeTarget(targetId);

  if (!isProfessionalView) {
    screens.forEach((screen) => {
      screen.classList.toggle("is-visible", screen.dataset.screen === normalizedTarget);
    });
  }

  commandButtons.forEach((button) => {
    const isActive = button.dataset.command === normalizedTarget;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  });

  if (updateHash) {
    replaceHash(normalizedTarget);
  }

  keepScreenLocked();
}

function handleCommandEvent(event) {
  const trigger = event.target.closest("[data-command]");

  if (!trigger) {
    return;
  }

  const now = Date.now();

  if (event.type === "click" && now - lastCommandEvent < 120) {
    return;
  }

  lastCommandEvent = now;
  event.preventDefault();

  if (isProfessionalView) {
    setActiveScreen(trigger.dataset.command);
    scrollToScreen(trigger.dataset.command);
    return;
  }

  setActiveScreen(trigger.dataset.command);
}

document.addEventListener("pointerup", handleCommandEvent);
document.addEventListener("click", handleCommandEvent);

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href").slice(1);

    if (screens.some((screen) => screen.dataset.screen === targetId)) {
      event.preventDefault();

      if (isProfessionalView) {
        setActiveScreen(targetId);
        scrollToScreen(targetId);
        return;
      }

      setActiveScreen(targetId);
    }
  });
});

window.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
    return;
  }

  const currentIndex = commandButtons.findIndex((button) =>
    button.classList.contains("is-active"),
  );
  const direction = ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1;
  const nextIndex = (currentIndex + direction + commandButtons.length) % commandButtons.length;
  const nextButton = commandButtons[nextIndex];

  event.preventDefault();
  setActiveScreen(nextButton.dataset.command);

  if (isProfessionalView) {
    scrollToScreen(nextButton.dataset.command);
  }

  nextButton.focus();
});

window.addEventListener("hashchange", () => {
  setActiveScreen(window.location.hash.replace("#", ""), false);
});

window.addEventListener("load", () => {
  if (isProfessionalView && window.location.hash) {
    scrollToScreen(window.location.hash.replace("#", ""));
  }

  keepScreenLocked();
});

if (isProfessionalView) {
  applyProfessionalCopy();
}

setActiveScreen(window.location.hash.replace("#", "") || "profile", false);
keepScreenLocked();
