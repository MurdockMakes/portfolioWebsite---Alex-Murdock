"use strict";

const navigation = [...document.querySelectorAll("nav a")];
const sections = navigation.map(link => document.querySelector(link.hash));
const header = document.querySelector("header");
let current;

function highlightSection() {
  const line = header.getBoundingClientRect().bottom + 80;
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = sections.reduce((active, section, i) =>
    section.getBoundingClientRect().top <= line ? i : active, 0);
  if (bottom) {
    // On tall displays the last two sections can share the same scroll position.
    const target = navigation.findIndex(link => link.hash === location.hash);
    const visible = sections[target]?.getBoundingClientRect().top >= header.offsetHeight;
    index = visible ? target : sections.length - 1;
  }
  if (navigation[index] === current) return;
  current?.removeAttribute("aria-current");
  current = navigation[index];
  current.setAttribute("aria-current", "location");
}

highlightSection();
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
window.addEventListener("hashchange", highlightSection);

if (typeof HTMLDialogElement !== "undefined") {
  for (const trigger of document.querySelectorAll(".details")) {
    const dialog = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.hidden = false;
    trigger.setAttribute("aria-label", dialog.querySelector("h2").textContent + " details");
    trigger.addEventListener("click", () => dialog.showModal());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
}

const copyButton = document.getElementById("copy-email");
if (navigator.clipboard?.writeText) {
  const address = document.querySelector(".email a");
  const status = document.querySelector(".copy-status");
  let timeout;
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = "Email address copied.";
    } catch {
      window.getSelection().selectAllChildren(address);
      status.textContent = "Address selected. Copy it with your device’s copy command.";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => { status.textContent = ""; }, 3500);
  });
}
