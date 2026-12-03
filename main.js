// Feature-detect Popover API before loading fallback if needed
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  const polyfill = document.createElement("script");
  polyfill.type = "module";
  polyfill.src = "https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js";
  document.head.appendChild(polyfill);
}

// Responsive Navbar measurement (inline when row fits, popover when narrow)
const header = document.querySelector(".site-header");
const headerInner = document.querySelector(".header-inner");
const siteMenu = document.getElementById("site-menu");

let lastHeaderWidth = 0;

function updateNavbarLayout() {
  if (!header || !headerInner || !siteMenu) return;

  const isWideNow = header.classList.contains("is-wide");
  const currentWidth = headerInner.clientWidth;

  if (!isWideNow && currentWidth <= lastHeaderWidth && lastHeaderWidth > 0) {
    return;
  }
  lastHeaderWidth = currentWidth;

  const wasOpen = !isWideNow && siteMenu.matches(":popover-open");

  header.classList.add("is-measuring");
  header.classList.add("is-wide");
  siteMenu.removeAttribute("popover");

  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

  if (!fitsInline) {
    header.classList.remove("is-wide");
    siteMenu.setAttribute("popover", "auto");
    if (wasOpen && typeof siteMenu.showPopover === "function") {
      siteMenu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

if (header && headerInner && siteMenu) {
  const observer = new ResizeObserver(() => updateNavbarLayout());
  observer.observe(header);
  observer.observe(siteMenu);
  updateNavbarLayout();

  // Close mobile popover when clicking an anchor link
  siteMenu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link && !header.classList.contains("is-wide") && typeof siteMenu.hidePopover === "function") {
      siteMenu.hidePopover();
    }
  });
}

// 2-state Dark/Light mode toggle synchronized with <meta name="color-scheme"> and localStorage
const metaScheme = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.getElementById("theme-toggle");
const darkPreference = window.matchMedia("(prefers-color-scheme: dark)");

function getRenderedScheme() {
  const current = metaScheme?.content;
  if (current === "light" || current === "dark") return current;
  return darkPreference.matches ? "dark" : "light";
}

function applyStoredScheme(value) {
  if (!metaScheme) return;
  metaScheme.content = value === "light" || value === "dark" ? value : "light dark";
}

if (themeToggle && metaScheme) {
  themeToggle.addEventListener("click", () => {
    const nextScheme = getRenderedScheme() === "dark" ? "light" : "dark";
    const systemScheme = darkPreference.matches ? "dark" : "light";

    try {
      if (nextScheme === systemScheme) {
        localStorage.removeItem("color-scheme");
        applyStoredScheme("light dark");
      } else {
        localStorage.setItem("color-scheme", nextScheme);
        applyStoredScheme(nextScheme);
      }
    } catch (_) {
      applyStoredScheme(nextScheme);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      applyStoredScheme(event.newValue ?? "light dark");
    }
  });
}
