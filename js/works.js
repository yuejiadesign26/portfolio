// Works: row hover — title slides right→left, subtitle wipes in left→right,
// and the work's hero image slides in from the right on the left panel.
export function init({ gsap, reduceMotion }) {
  const rows = [...document.querySelectorAll(".work-row[data-work]")];
  const desktop = window.matchMedia("(min-width: 769px) and (hover: hover)");
  const END_GAP = 16; // subtitle end stays 16px from the row's right edge
  const PAD = 24;     // resting left offset of the title

  const state = rows.map((row) => ({
    row,
    line: row.querySelector(".work-row__line"),
    sub: row.querySelector(".work-row__sub"),
    img: document.querySelector(`.works__hero img[data-work="${row.dataset.work}"]`),
    tl: null,
  }));

  function build(s) {
    // How far past the right edge the full line (title + subtitle) runs.
    const overflow = Math.max(0, s.line.scrollWidth - (s.row.clientWidth - END_GAP));
    const long = overflow > 0;
    // Long lines scroll like a ticker (Ambient ≈ 2.5s); short ones 0.6s.
    const dur = long ? Math.min(2.5, 0.6 + overflow / 450) : 0.6;
    const ease = long ? "power2.inOut" : "power2.out";

    s.tl = gsap.timeline({ paused: true });
    s.tl
      .to(s.line, { x: -(PAD + overflow), duration: dur, ease }, 0)
      .to(s.sub, { clipPath: "inset(0 0% 0 0)", duration: dur, ease }, 0);
    if (s.img) s.tl.to(s.img, { x: 0, opacity: 1, duration: 0.6, ease: "power2.out" }, 0);
  }

  state.forEach((s) => {
    const enter = () => {
      if (!desktop.matches) return;
      if (reduceMotion) {
        gsap.set(s.sub, { clipPath: "inset(0 0% 0 0)" });
        if (s.img) gsap.set(s.img, { x: 0, opacity: 1 });
        return;
      }
      if (!s.tl) build(s);
      s.tl.timeScale(1).play();
    };
    const leave = () => {
      if (reduceMotion) {
        gsap.set(s.sub, { clipPath: "inset(0 100% 0 0)" });
        if (s.img) gsap.set(s.img, { opacity: 0 });
        return;
      }
      if (s.tl) s.tl.timeScale(1.5).reverse();
    };
    s.row.addEventListener("mouseenter", enter);
    s.row.addEventListener("mouseleave", leave);
    s.row.addEventListener("focus", enter);
    s.row.addEventListener("blur", leave);
  });

  // Row widths change on resize: reset and rebuild on next hover.
  let t;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(() => {
      state.forEach((s) => {
        if (s.tl) s.tl.progress(0).kill();
        s.tl = null;
        gsap.set([s.line, s.sub, s.img].filter(Boolean), { clearProps: "all" });
      });
    }, 150);
  });
}
