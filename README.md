# KRISH — Portfolio

A cinematic, neon, glassmorphism portfolio built with HTML, CSS, and JavaScript using GSAP, AOS, Lottie, and Swiper.

Run by opening index.html in a web server (to avoid CORS issues with Lottie).

Quick start with Python:

```bash
cd /workspace
python3 -m http.server 5173
```

Then open http://localhost:5173 in your browser.

Assets
- Lottie JSONs: place under `/assets/lotties/` with these exact filenames:
  - spiderverse_background.json
  - ironman_hud.json
  - glitch_text.json
  - soundwave.json
  - social_instagram.json
  - social_telegram.json
  - sparkle_hover.json
- Posters: put JPGs in `/assets/posters/` using the names referenced in `index.html` (e.g., `interstellar.jpg`).

Notes
- All images use lazy loading via `data-src`. Missing assets fall back to a small SVG placeholder.
- Autoplay is reduced when `prefers-reduced-motion` is enabled.
- Use the theme toggle in the navbar for light/dark modes. 
