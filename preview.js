// A fixed sample from the church archive. The TV app itself loads the current list.
const media = "https://www.heritagechurchtulsa.com/media/";
const sermons = [
  {title:"Heaven's View of the Incarnation", speaker:"Brandon Scalf", date:"Dec 20, 2026", path:"6v2s94d/heaven-s-view-of-the-incarnation"},
  {title:"The Son Given for Sinners", speaker:"William Fox", date:"Dec 13, 2026", path:"3yydhg5/the-son-given-for-sinners"},
  {title:"The Word Became Flesh", speaker:"Brandon Scalf", date:"Dec 6, 2026", path:"9n7jw42/the-word-became-flesh"},
  {title:"The Word Before Bethlehem", speaker:"Brandon Scalf", date:"Nov 29, 2026", path:"ywh558w/the-word-before-bethlehem"}
];
const menu = [
  {title:"Watch live", page:"live"},
  {title:"Recent sermons", page:"list"},
  {title:"Show original live page", href:media + "live"},
  {title:"Home", page:"home"}
];
const keys = {
  ArrowUp:"up", ArrowLeft:"left", ArrowDown:"down", ArrowRight:"right",
  Enter:"select", Backspace:"back", Home:"home", ContextMenu:"menu", m:"menu"
};
function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }

export function setupPreview() {
  const dialog = document.querySelector("#demo");
  const tv = document.querySelector("#sample").cloneNode(true);
  tv.removeAttribute("id");
  tv.removeAttribute("aria-hidden");
  tv.setAttribute("aria-label", "TV screen");
  tv.setAttribute("role","group");
  tv.tabIndex = -1;
  const remote = document.querySelector(".illustration .remote").cloneNode(true);
  remote.removeAttribute("data-highlight");
  remote.setAttribute("role","group");
  remote.setAttribute("aria-label","Remote control");
  dialog.querySelector(".demo-body").append(tv, remote);
  const content = tv.querySelector(".tv-content");
  const home = content.firstElementChild;
  for (const label of home.querySelectorAll(".tv-button")) {
    const button = document.createElement("button");
    button.className = "tv-button";
    button.innerHTML = label.innerHTML;
    label.replaceWith(button);
  }
  const announcement = dialog.querySelector("#announcement");
  let page, row, options, sermonIndex;
  let previous;

  function highlight(index) {
    row = Math.max(0, Math.min(index, options.length - 1));
    options.forEach((el, i) => el.classList.toggle("chosen", i === row));
    announcement.textContent = options[row].textContent;
  }
  function show(next, index = 0) {
    page = next;
    tv.dataset.page = page;
    if (page === "home") {
      content.replaceChildren(home);
    } else if (page === "menu" || page === "list") {
      const items = page === "menu" ? menu : sermons;
      const title = page === "menu" ? "Heritage Live" : "Recent sermons";
      content.innerHTML = '<div class="panel"><h3>' + title + '</h3><div class="options"></div></div>';
      const list = content.querySelector(".options");
      for (const item of items) {
        const link = document.createElement(item.href ? "a" : "button");
        link.className = "option";
        link.textContent = item.title;
        if (item.speaker) {
          const speaker = document.createElement("span");
          speaker.textContent = " " + item.speaker;
          speaker.className = "speaker";
          link.append(speaker);
        }
        if (item.href) link.href = item.href;
        link.insertAdjacentHTML("beforeend", icon(item.href ? "external" : "right"));
        list.append(link);
      }
    } else {
      const item = page === "item" ? sermons[sermonIndex] : null;
      content.innerHTML = '<div class="tv-card"><h3></h3><p></p><div class="tv-actions">' +
        '<a class="tv-button"></a><button class="tv-button">' + icon("undo") + 'Back</button></div></div>';
      content.querySelector("h3").textContent = item ? item.title : "Lord's Day Worship";
      content.querySelector("p").textContent = item ? item.speaker + " · " + item.date :
        "Sundays at 10:30 AM and 5:30 PM Central";
      const link = content.querySelector("a");
      link.href = media + (item ? item.path : "live");
      link.innerHTML = (item ? "Watch sermon" : "Open live page") + icon("external");
    }
    for (const a of content.querySelectorAll("a")) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    options = [...content.querySelectorAll("button, a")];
    highlight(index);
    tv.focus({preventScroll:true});
  }
  function back() {
    if (page === "menu") show(previous.page, previous.row);
    else if (page === "item") show("list", sermonIndex);
    else if (page === "home") dialog.close();
    else show("home", page === "list" ? 1 : 0);
  }
  function select() {
    if (options[row].matches("a")) options[row].click();
    else if (page === "home") show(row ? "list" : "live");
    else if (page === "list") { sermonIndex = row; show("item"); }
    else if (page === "menu") show(menu[row].page);
    else back();
  }
  function control(key) {
    const button = remote.querySelector('[data-key="' + key + '"]');
    button.classList.add("pressed");
    setTimeout(() => button.classList.remove("pressed"), 140);
    switch (key) {
      case "left": case "up": case "down": case "right":
        tv.focus({preventScroll:true});
        highlight(row + (key === "up" || key === "left" ? -1 : 1));
        break;
      case "select": select(); break;
      case "back": back(); break;
      case "home": show("home"); break;
      case "menu":
        if (page === "menu") back();
        else { previous = {page, row}; show("menu"); }
        break;
    }
  }
  dialog.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = keys[event.key];
    if (!key || (key === "select" && event.target !== tv)) return;
    event.preventDefault();
    if (!event.repeat || event.key.startsWith("Arrow")) control(key);
  });
  remote.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) control(button.dataset.key);
  });
  content.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    highlight(options.indexOf(button));
    select();
  });
  for (const type of ["focusin", "pointermove"]) {
    content.addEventListener(type, event => {
      const index = options.indexOf(event.target.closest("button,a"));
      if (index >= 0) highlight(index);
    });
  }
  for (const launcher of document.querySelectorAll("[data-preview]")) {
    launcher.hidden = false;
    launcher.addEventListener("click", () => {
      dialog.showModal();
      show("home");
    });
  }
}
