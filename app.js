import { calendarFile, centralClock, nextService } from "./schedule.js";
import { setupPreview } from "./preview.js";

const toggle = document.querySelector(".toggle");
const nav = document.querySelector("#nav");
function showNav(open) {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  toggle.querySelector("use").setAttribute("href", open ? "#x" : "#list");
}
nav.classList.add("enhanced");
toggle.hidden = false;
toggle.addEventListener("click", () => showNav(toggle.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) showNav(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    showNav(false);
    toggle.focus();
  }
});
const sections = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
  link, section: document.querySelector(link.hash)
}));
function highlightLink() {
  let current = sections[0];
  for (const item of sections) {
    if (item.section.getBoundingClientRect().top <= window.innerHeight * .36) current = item;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
    current = sections.at(-1);
  }
  for (const item of sections) {
    if (item === current) item.link.setAttribute("aria-current","location");
    else item.link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", highlightLink, {passive:true});
window.addEventListener("resize", highlightLink);
highlightLink();

const guide = document.querySelectorAll(".instructions details");
for (const row of guide) {
  row.addEventListener("toggle", () => {
    if (row.open) {
      for (const other of guide) if (other !== row) other.open = false;
    }
    const active = document.querySelector(".instructions details[open]");
    document.querySelector(".illustration .remote").dataset.highlight = active?.dataset.part || "";
  });
}

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

const cal = document.querySelector("#calendar");
const add = document.querySelector("#add");
const dateLabel = new Intl.DateTimeFormat("en-US", {
  timeZone:"America/Chicago", weekday:"short", month:"short", day:"numeric"
});
let downloads = [];
add.hidden = false;
add.addEventListener("click", () => {
  const events = document.querySelector("#events");
  events.replaceChildren();
  const now = new Date();
  const services = ["morning", "evening"].map(period => ({period, start:nextService(period, now)}));
  for (const {period, start} of services.sort((a, b) => a.start - b.start)) {
    const file = new Blob([calendarFile(period, start, now)], {type:"text/calendar;charset=utf-8"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    downloads.push(link.href);
    link.download = "heritage-" + period + "-" + start.toISOString().slice(0,10) + ".ics";
    link.className = "event";
    const name = period === "morning" ? "Morning" : "Evening";
    link.innerHTML = '<div><strong>' + name + ' worship</strong><span></span></div><svg><use href="#calendar-icon"/></svg>';
    link.querySelector("span").textContent = dateLabel.format(start) + " · " + centralClock(start);
    events.append(link);
  }
  cal.showModal();
});
cal.addEventListener("close", () => {
  for (const url of downloads) URL.revokeObjectURL(url);
  downloads = [];
});

setupPreview();
function showTime() {
  for (const clock of document.querySelectorAll(".clock")) clock.textContent = centralClock();
}
showTime();
setInterval(showTime, 1000 * 15);
document.addEventListener("visibilitychange", showTime);
