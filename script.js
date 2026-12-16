const header = document.querySelector(".site-header");
const menu = header.querySelector(".menu-toggle");
const nav = header.querySelector("nav");
menu.hidden = false;

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.querySelector("use").setAttribute("href", open ? "#close" : "#menu-lines");
}

menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  toggleMenu(open);
  if (open) nav.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("click", event => {
  if (menu.getAttribute("aria-expanded") === "true" && !menu.contains(event.target)) toggleMenu(false);
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) toggleMenu(false);
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});

// Keep the visible section in the navigation even after a filter or resize.
const links = [...nav.querySelectorAll("a")];
const targets = links.map(link => document.querySelector(link.hash));
function markSection() {
  const threshold = header.getBoundingClientRect().bottom + 80;
  const current = targets.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  links.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
document.addEventListener("scroll", markSection, { passive: true });
new ResizeObserver(markSection).observe(document.body);

for (const copy of document.querySelectorAll(".copy")) {
  if (!navigator.clipboard?.writeText) break;
  copy.hidden = false;
  const address = copy.previousElementSibling;
  const message = document.createElement("span");
  message.className = "copy-status";
  message.setAttribute("role", "status");
  copy.after(message);
  let reset;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.querySelector("use").setAttribute("href", "#check");
      message.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      message.textContent = "Select and copy the address";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      message.textContent = "";
      copy.querySelector("use").setAttribute("href", "#copy");
    }, 2000);
  });
}

const strip = document.querySelector(".work-strip");
const projectControls = document.querySelector(".project-controls");
const [previousProject, nextProject] = projectControls.querySelectorAll("button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function updateArrows() {
  previousProject.disabled = strip.scrollLeft < 1;
  nextProject.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
}

function moveProject(direction) {
  const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
  const index = direction > 0 ? Math.floor((strip.scrollLeft + 1) / step) : Math.ceil((strip.scrollLeft - 1) / step);
  strip.scrollTo({ left: (index + direction) * step, behavior: reducedMotion.matches ? "instant" : "smooth" });
}

projectControls.hidden = false;
previousProject.addEventListener("click", () => moveProject(-1));
nextProject.addEventListener("click", () => moveProject(1));
strip.addEventListener("scroll", updateArrows, { passive: true });
new ResizeObserver(updateArrows).observe(strip);

const films = document.querySelectorAll(".video-frame video");
const localPreview = ["127.0.0.1", "localhost"].includes(location.hostname);

for (const film of films) {
  const button = film.parentElement.querySelector(".play-preview");
  const label = button.querySelector(".play-text");
  const initialLabel = label.textContent;
  const streamUrl = localPreview ? film.dataset.hlsPreview : film.dataset.hls;
  let stream;
  let streamFailed = false;

  const showPoster = (buttonLabel = initialLabel) => {
    const restoreFocus = document.activeElement === film;
    if (streamUrl) {
      film.removeEventListener("error", failStream);
      stream?.destroy();
      stream = undefined;
      film.removeAttribute("src");
    }
    film.controls = false;
    film.inert = true;
    film.load();
    label.textContent = buttonLabel;
    button.classList.toggle("retry", buttonLabel === "Try again");
    button.hidden = false;
    if (restoreFocus) button.focus({ preventScroll: true });
  };

  const failStream = () => {
    streamFailed = true;
    showPoster("Try again");
  };

  film.controls = false;
  film.inert = true;
  button.hidden = false;

  button.addEventListener("click", async () => {
    const keyboardFocus = document.activeElement === button;
    button.disabled = true;
    button.classList.remove("retry");
    label.textContent = "Loading…";
    streamFailed = false;
    try {
      if (streamUrl) {
        const Hls = window.Hls;
        const nativeHls = film.canPlayType("application/vnd.apple.mpegurl");
        if (nativeHls && ("ManagedMediaSource" in window || !Hls?.isSupported())) {
          film.addEventListener("error", failStream, { once: true });
          film.src = streamUrl;
        } else if (Hls?.isSupported()) {
          stream = new Hls({ maxBufferLength: 12, maxMaxBufferLength: 24 });
          stream.on(Hls.Events.ERROR, (_event, error) => {
            if (error.fatal) failStream();
          });
          stream.loadSource(streamUrl);
          stream.attachMedia(film);
        } else {
          throw new Error("This browser does not support HLS playback.");
        }
      } else if (film.error) {
        film.load();
      }
      await film.play();
      film.inert = false;
      film.controls = true;
      button.hidden = true;
      if (keyboardFocus && document.activeElement === document.body) {
        film.focus({ preventScroll: true });
      }
    } catch (error) {
      if (!streamFailed) {
        const buttonLabel = error.name === "AbortError" ? initialLabel : "Try again";
        if (streamUrl) showPoster(buttonLabel);
        else {
          label.textContent = buttonLabel;
          button.classList.toggle("retry", buttonLabel === "Try again");
        }
      }
    } finally {
      button.disabled = false;
    }
  });

  film.addEventListener("play", () => {
    for (const otherFilm of films) {
      if (otherFilm !== film) otherFilm.pause();
    }
  });

  film.addEventListener("ended", () => showPoster());
}

const newsToggle = document.querySelector(".news-toggle");
const moreNews = document.querySelectorAll(".more-news");
const filters = document.querySelector(".filters");
const papers = [...document.querySelectorAll(".publication")];

function expandNews(expanded) {
  newsToggle.setAttribute("aria-expanded", String(expanded));
  newsToggle.querySelector("span").textContent = expanded ? "Highlights" : "All news";
  for (const entry of moreNews) entry.hidden = !expanded;
}

expandNews(false);
newsToggle.hidden = false;
newsToggle.addEventListener("click", () => {
  expandNews(newsToggle.getAttribute("aria-expanded") !== "true");
  window.ScrollTrigger?.refresh();
});

filters.hidden = false;
filters.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || button.getAttribute("aria-pressed") === "true") return;
  for (const option of filters.children) option.setAttribute("aria-pressed", String(option === button));
  const type = button.dataset.filter;
  for (const paper of papers) paper.hidden = type !== "all" && type !== paper.dataset.type;
  animatePapers();
});

// Keep every title cover at its natural proportions throughout the scroll.
let paperMotion;
function animatePapers() {
  paperMotion?.revert();
  if (reducedMotion.matches || !window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  paperMotion = gsap.context(() => {
    for (const paper of papers) {
      if (paper.hidden) continue;
      const cover = paper.querySelector(".paper-visual");
      gsap.fromTo(cover, { scale: .94, opacity: .65 }, {
        scale: 1, opacity: 1, ease: "none",
        scrollTrigger: { trigger: cover, start: "top bottom", end: "top 87%", scrub: true }
      });
    }
  });
}
animatePapers();
reducedMotion.addEventListener("change", animatePapers);
