// About Me: portrait drops ~40px into place and fades in, then the text column.
export function init({ gsap, reduceMotion }) {
  const portrait = document.querySelector(".about__portrait");
  const info = document.querySelector(".about__info");
  if (reduceMotion) {
    gsap.set([portrait, info], { opacity: 1, y: 0 });
    return;
  }
  gsap
    .timeline({ defaults: { duration: 0.8, ease: "power2.out" } })
    .fromTo(portrait, { opacity: 0, y: -40 }, { opacity: 1, y: 0 })
    .fromTo(info, { opacity: 0, y: -40 }, { opacity: 1, y: 0 }, "-=0.4");
}
