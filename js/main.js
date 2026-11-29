import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const page = document.body.dataset.page;

/* 1 design pixel on the 1440 grid, measured without the scrollbar */
function setUnit() {
  const w = document.documentElement.clientWidth;
  document.documentElement.style.setProperty("--u", `${w / 1440}px`);
}
setUnit();
window.addEventListener("resize", () => {
  setUnit();
  ScrollTrigger.refresh();
});

/* Page modules */
if (page === "home") {
  import("./home-bg.js");
} else if (page === "works") {
  import("./works.js").then((m) => m.init({ gsap, reduceMotion }));
} else if (page === "about") {
  import("./about.js").then((m) => m.init({ gsap, reduceMotion }));
} else if (page === "detail") {
  import("./detail.js").then((m) => m.init({ gsap, ScrollTrigger, reduceMotion }));
}
