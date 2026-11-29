// Work detail pages (one scrolling page each).
// 1. On load the hero fades in and rises ~60px into place under the nav.
// 2. On scroll the nav slides up and fades out; hero text fades up.
// 3. Section text / groups fade up as they enter the viewport (play once).
// 4. iLuv: the light render pins and crossfades to the dark render.
export function init({ gsap, ScrollTrigger, reduceMotion }) {
  const header = document.querySelector(".site-header--fixed");
  const hero = document.querySelectorAll("[data-hero]");
  const heroText = document.querySelectorAll('[data-reveal="hero"]');
  const reveals = document.querySelectorAll('[data-reveal]:not([data-reveal="hero"])');
  const groups = document.querySelectorAll("[data-reveal-group]");
  const lightdark = document.querySelector(".lightdark");

  if (reduceMotion) {
    gsap.set([...hero, ...heroText, ...reveals, ...document.querySelectorAll("[data-reveal-item]")], {
      opacity: 1, y: 0,
    });
    if (lightdark) setupLightDark(true);
    return;
  }

  /* 1. Hero entrance */
  gsap.to(hero, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.15 });

  /* 2. Nav hides as the page scrolls its first 100px */
  if (header) {
    gsap.to(header, {
      y: -110, opacity: 0, ease: "none",
      scrollTrigger: { start: 0, end: 100, scrub: true },
    });
  }

  // Hero text fades up on the first scroll (or after a short wait if the page
  // can't scroll, so nothing stays hidden).
  let heroShown = false;
  const showHeroText = () => {
    if (heroShown) return;
    heroShown = true;
    gsap.fromTo(heroText, { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 1, ease: "power2.out", stagger: 0.1 });
  };
  ScrollTrigger.create({ start: 10, once: true, onEnter: showHeroText });
  setTimeout(showHeroText, 3000);

  /* 3. Fade-ups */
  reveals.forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 32 }, {
      opacity: 1, y: 0, duration: 1, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
  groups.forEach((group) => {
    const items = group.querySelectorAll("[data-reveal-item]");
    gsap.fromTo(items, { opacity: 0, y: 32 }, {
      opacity: 1, y: 0, duration: 1, ease: "power2.out", stagger: 0.1,
      scrollTrigger: { trigger: group, start: "top 60%", once: true },
    });
  });

  /* 4. iLuv light → dark */
  if (lightdark) setupLightDark(false);

  function setupLightDark(staticOnly) {
    const dark = lightdark.querySelector(".lightdark__dark");
    const hint = lightdark.querySelector(".lightdark__hint");
    if (staticOnly) {
      // Reduced motion: no pin, just show the dark render after the light one.
      lightdark.classList.add("lightdark--static");
      return;
    }
    // The hint arrow scrolls through the crossfade instead of jumping past it.
    hint.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollBy({ top: window.innerHeight, behavior: "smooth" });
    });
    gsap.timeline({
      scrollTrigger: {
        trigger: lightdark,
        start: "top top",
        end: "+=100%",
        pin: true,
        scrub: true,
        anticipatePin: 1,
      },
    })
      .to(hint, { opacity: 0, duration: 0.15, ease: "none" }, 0)
      .to(dark, { opacity: 1, duration: 1, ease: "none" }, 0);
  }

  // Images change layout height as they load
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
