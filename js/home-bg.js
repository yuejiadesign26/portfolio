// Home: animated "Drifting Grain" background — Figma ShaderFill (WebGPU).
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { ShaderFill } from "@figma/expressive-components";
import {
  setup,
  render,
  manifest,
} from "./custom-effects/drifting-grain.ts";

const bg = document.querySelector(".home__bg");
const mount = document.querySelector(".home__shader");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Parameters exactly as set on the Home frame in Figma
const shader = {
  setup,
  render,
  manifest,
  params: {
    grainColor: { r: 0.5, g: 0.5, b: 0.5, a: 0.44999998807907104 },
    waveScale: 35,
    fadeTop: 0,
    driftSpeed: 25,
    waveSpeed: 20,
    grainContrast: 70,
    waveStrength: 60,
    grainSize: 0.5,
    fadeBottom: 100,
  },
};

if (!("gpu" in navigator) || reduceMotion) {
  // No WebGPU (or user prefers reduced motion): show the static grain instead.
  bg.classList.add("no-gpu");
} else {
  createRoot(mount).render(createElement(ShaderFill, { shader }));
  // If the GPU adapter cannot be created the component renders nothing: fall back.
  navigator.gpu.requestAdapter().then((adapter) => {
    if (!adapter) bg.classList.add("no-gpu");
  });
}
