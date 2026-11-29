# YUEJIA.DESIGN

Source code for my industrial design portfolio: **https://yuejia.design**

Built with plain HTML, CSS and JavaScript. Animations use GSAP + ScrollTrigger, Vite handles the local preview and build, and the site is published with GitHub Pages.

## Run it locally

```bash
npm install        # first time only
npm run dev        # local preview at http://localhost:5173
npm run build      # builds the finished site into dist/
npm run preview    # preview the built site
```

Every push to `main` builds the site and publishes it automatically (`.github/workflows/deploy.yml`).

## Files

| Page | File |
|---|---|
| Home | `index.html` |
| Works | `works.html` |
| Explorations | `explorations.html` |
| About Me | `about.html` |
| Project pages | `work-ambient.html`, `work-yellogrip.html`, `work-iluv.html`, `work-disjoin.html` |

- `css/style.css`: all styles; design tokens (colors, fonts, spacing) are at the top.
- `js/main.js`: shared code, which loads the page-specific scripts:
  - `home-bg.js`: animated drifting-grain background (WebGPU shader, with a static fallback)
  - `works.js`: Works list hover animation
  - `about.js`: About Me load animation
  - `detail.js`: project pages (hero entrance, hiding nav, scroll fade-ups, iLuv light → dark)
- `js/custom-effects/drifting-grain.ts`: the shader exported from Figma.
- `assets/img/`: images (WebP), one folder per page or project.
- `public/resume/`: resume PDFs linked from About Me.

## How the project pages are laid out

On desktop, project-page sections reproduce 1440 × 900 Figma frames. Each item's position is written in Figma pixels and the layout scales with the browser width:

```html
<div class="abs" style="--x:376; --y:272; --w:687"> … </div>
```

`--x`, `--y`, `--w` and `--h` are the X, Y, W and H values from Figma. Below 1200px the sections switch to a stacked layout.

Animation hooks:
- `data-hero`: fades in and rises on load
- `data-reveal="hero"`: fades up on the first scroll
- `data-reveal`: fades up when it scrolls into view
- `data-reveal-group` + `data-reveal-item`: items fade up one after another

---

The code is free to use and adapt (see [LICENSE](LICENSE)). The images, project content and resume are © 2026 YUEJIA.DESIGN. Please don't reuse them without permission.
