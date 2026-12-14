# FrameGuide — Interactive Photography Composition Camera PWA

A mobile-first Progressive Web App (PWA) designed for Chrome on Android (optimized for 20:9 OLED displays) that acts as an interactive photography composition viewfinder and pro camera inspired by **Framed**, **Halide**, and **Leica**.

## Features

- **Full-Screen Viewfinder & Aspect Ratio Switcher:** Live rear camera stream (`4:3` native sensor, `16:9`, `1:1`) with grid opacity cycle (`65%`, `90%`, `35%`, `Off`) and Torch/Flashlight toggle.
- **Interactive Composition Overlays:**
  - **Rule of Thirds** with glowing power-point intersections
  - **Golden Ratio (Phi Grid)** (`1 : 0.618 : 1`)
  - **Fibonacci Spiral** with 4-corner **Flip/Rotate** control
  - **Dynamic Symmetry** armature lines & perpendicular reciprocals
  - **Portrait & Horizon Framing** (headroom box, eye-line marker, and live `DeviceOrientationEvent` digital horizon level turning emerald green within ±1°)
- **Smart Framing Tips & Pose Ideas:** Collapsible dynamic Composition Hint badge and a Pose / Shot Idea wireframe overlay drawer (*Thirds Walking Shot*, *Low-Angle Hero*, *Symmetrical Architecture*, *Off-Center Portrait*).
- **High-Resolution Native Capture:** Captures full sensor `videoWidth × videoHeight` photos via off-screen `<canvas>` without burning SVG guides into the image, with haptic shutter feedback, instant thumbnail preview, Web Share, and one-tap **Save to Device**.
- **Pro Controls:** Automatically surfaces supported hardware sliders (`zoom`, `exposureCompensation`, `focusDistance`) via `track.getCapabilities()` and supports pinch-to-zoom.
- **Installable PWA:** Standalone portrait `manifest.json` and offline-capable Service Worker (`sw.js`).

## Deploy / Run on Mobile

Camera (`getUserMedia`) and orientation sensors require a secure context (`HTTPS` or `localhost`).

- **GitHub Pages:** Enable **Settings → Pages → Deploy from a branch (`main` / `/root`)** and open your `https://<user>.github.io/<repo>/` URL in **Chrome on Android**, then tap **Add to Home Screen**.
