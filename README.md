<div align="center">

# WaveLab · 2D Wave Optics & Acoustics Simulator

**One Wave Equation, Seventeen Interactive Experiments — Real-Time WebGL2 FDTD + Canvas 2D CPU Fallback & CSV Export**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Launch_WaveLab-0284c7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://linyeanshu.github.io/wave-simulator/)
[![Windows v1.1.0](https://img.shields.io/badge/Windows_x64-v1.1.0_Portable-0078d4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/LINYEANSHU/wave-simulator/releases/tag/windows-v1.1.0)
[![CI](https://img.shields.io/github/actions/workflow/status/LINYEANSHU/wave-simulator/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/LINYEANSHU/wave-simulator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](LICENSE)

**English** · [简体中文](README.zh-CN.md) · [Releases](https://github.com/LINYEANSHU/wave-simulator/releases) · [Windows Desktop v1.1.0](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.1.0/wave-simulator-windows-x64.zip)

<br />

<a href="https://linyeanshu.github.io/wave-simulator/">
  <img src="assets/readme/wave-fields.jpg" alt="WaveLab — Real-time double slit interference, convex lens focusing, and dipole radiation wave fields" width="100%" />
</a>

<br />

**[▶ 01 Double Slit](https://linyeanshu.github.io/wave-simulator/?scene=slit2)** &nbsp;·&nbsp; **[▶ 02 Convex Lens](https://linyeanshu.github.io/wave-simulator/?scene=lens)** &nbsp;·&nbsp; **[▶ 03 Dipole](https://linyeanshu.github.io/wave-simulator/?scene=dipole)** &nbsp;·&nbsp; **[▶ Phased Array](https://linyeanshu.github.io/wave-simulator/?scene=phased)** &nbsp;·&nbsp; **[▶ Mach Cone](https://linyeanshu.github.io/wave-simulator/?scene=mach)** &nbsp;·&nbsp; **[CPU Fallback Mode](https://linyeanshu.github.io/wave-simulator/?renderer=cpu)**

</div>

---

> [!TIP]
> **What's New in `v1.1.0`:** Automatic Canvas 2D CPU FDTD fallback when WebGL2 floating-point targets are unavailable, refractive glass medium & 4 new optical/waveguide scenes (17 total), live observation screen CSV profile export, probe audio sonification, local experiment save/restore, and an updated portable Windows x64 desktop build.

## ✨ Highlights

| Capability | What You Get |
| --- | --- |
| **Dual-Engine FDTD Solver** | Runs a second-order central-difference solver (`∂²u/∂t² = c²∇²u`) on double-buffered WebGL2 floating-point textures, with a bit-consistent Canvas 2D CPU fallback (`?renderer=cpu`) that keeps identical grid and timestep physics. |
| **17 Editable Physics Presets** | Double-slit interference, convex lens, prism refraction, Mach cone, phased array beam steering, Doppler effect, bent waveguide, resonant cavities, and more — all freely editable live. |
| **Quantitative Measurement Tools** | Drop a live displacement & frequency probe (with optional audio sonification), drag an observation screen for time-averaged intensity `⟨u²⟩`, and export clean CSV data (`y_cell`, `mean_square_displacement`). |
| **Reflective, Absorbing & Refractive Media** | Paint mirrors (`u = 0`), damped absorbing barriers, and refractive glass optics directly into the wave field with instant wall undo and local experiment checkpoints. |
| **Zero-Dependency Native Web Stack** | Pure native HTML5 / WebGL2 / Canvas 2D / Web Audio with zero third-party runtime libraries — open `index.html` or run the standalone **Windows x64 `v1.1.0`** desktop app offline. |

---

## 🧪 60-Second Experiment: Close One Slit

1. Open **[Double Slit](https://linyeanshu.github.io/wave-simulator/?scene=slit2)**. Wait for both wavefronts to reach the dashed observation screen, switch to time-averaged intensity, and export the interference profile as CSV.
2. Press `3` and paint a barrier over one slit. Watch the old interference field decay — notice which bright fringes disappear.
3. Drag the observation screen farther back, pause with `Space`, and export a second CSV to compare `y_cell` vs. `mean_square_displacement`.

---

## 📦 Quick Start

### Option 1 — Portable Windows x64 Desktop (`v1.1.0`)

1. Download **[wave-simulator-windows-x64.zip (`windows-v1.1.0`)](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.1.0/wave-simulator-windows-x64.zip)**.
2. Extract the entire archive and launch **`WaveLab.exe`**.

### Option 2 — Run Locally in Any Browser

Open `index.html` directly after cloning, or serve it with Python 3:

```bash
git clone https://github.com/LINYEANSHU/wave-simulator.git
cd wave-simulator
python -m http.server 8080 --bind 127.0.0.1
```

Open **http://127.0.0.1:8080/**.

---

## 🔬 Seventeen Editable Scenes

| Scene | What to Observe |
| --- | --- |
| [Double-slit interference](https://linyeanshu.github.io/wave-simulator/?scene=slit2) | Time-averaged interference fringes on the screen |
| [Convex lens](https://linyeanshu.github.io/wave-simulator/?scene=lens) | Slide the screen across the focal waist |
| [Prism refraction](https://linyeanshu.github.io/wave-simulator/?scene=prism) | Track wavefront refraction at both glass interfaces |
| [Mach cone](https://linyeanshu.github.io/wave-simulator/?scene=mach) | Supersonic shock envelope behind a fast-moving source |
| [Phased array](https://linyeanshu.github.io/wave-simulator/?scene=phased) | Electronic beam steering via inter-element phase offset |
| Single-slit diffraction | Slit aperture width vs. lateral diffraction spread |
| Huygens' principle | Directional beams emerging from closely spaced slits |
| Opposing standing waves | Stationary nodes and antinodes |
| Lloyd's mirror | Direct + reflected wave interference |
| Parabolic focusing | Amplitude concentration at the parabolic focus |
| Multiple-source interference | Narrow main lobe from coherent in-phase emitters |
| Doppler effect | Compressed vs. stretched wavelengths around a moving source |
| Beats | Slow amplitude envelope from two nearby frequencies |
| [Dipole radiation](https://linyeanshu.github.io/wave-simulator/?scene=dipole) | Angular radiation pattern of opposite-phase sources |
| Reflective cavity | Standing eigenmodes inside a closed cavity |
| Bent waveguide | Compare downstream probe amplitude with the bend open vs. sealed |
| Free experiment | Blank canvas for custom sources and reflective/absorbing/refractive walls |

---

## 🎛️ Controls & Numerical Model

| Action | Control |
| --- | --- |
| Place / drag a wave source | `1` (click to place, drag to move) |
| Pulse / wall / eraser / probe | `2` / `3` / `4` / `5` |
| Quick erase | Right-drag with any tool |
| Pause / single step / reset field | `Space` / `S` / `R` |
| Source frequency, amplitude & phase | Floating source card |
| Intensity view, colormap, boundary & screen | View controls |
| Wave speed, time scale, brush & wall material | Parameter panel |
| Export image / CSV / switch language | Top bar buttons |
| Save / restore experiment | Saves sources, barriers, probe, screen & parameters locally |

**Numerical Formulation:** Explicit second-order FDTD on `∂²u/∂t² = c²∇²u` with fixed timestep `Δt = 1/180` and UI-bounded Courant number `C = cΔt/Δx ∈ [0.08, 0.70]` (strictly below the 2D CFL stability limit `1/√2`). Keep ~10+ cells per wavelength to minimize numerical dispersion. Open **Scientific Notes** inside the app for full derivations and boundary-layer details.

---

## 🧱 Codebase & Verification

| File | Responsibility |
| --- | --- |
| [js/sim.js](js/sim.js) / [js/glutil.js](js/glutil.js) | WebGL2 FDTD shaders, floating-point ping-pong targets & readback |
| [js/cpu.js](js/cpu.js) | CPU five-point stencil solver, Canvas 2D renderer & CSV profile sampling |
| [js/scenes.js](js/scenes.js) | 17 editable wave-optics & acoustics presets |
| [js/ui.js](js/ui.js) / [js/i18n.js](js/i18n.js) | Interactive tools, probe/screen panels & bilingual UI |
| [js/main.js](js/main.js) | Fixed-timestep simulation loop and viewport sizing |

Run numerical and saved-experiment unit tests (Node.js 22+):

```bash
node --test tests/*.test.cjs
```

Build the portable Windows x64 Electron package (Node.js 24+):

```bash
node desktop/build.cjs
```

---

## 🖼️ Workspace Preview

<details>
<summary>Expand desktop workspace and mobile views</summary>

<br />

**WaveLab Workspace with Observation Screen & Probe**

![WaveLab workspace with observation screen and probe](assets/readme/windows-desktop.webp)

**Browser Desktop View**

![Browser desktop view](assets/readme/current-desktop.png)

**Mobile View**

<img src="assets/readme/current-mobile.png" width="360" alt="Mobile view" />

</details>

---

## Contributors

- [LINYEANSHU](https://github.com/LINYEANSHU)

## License

[MIT](LICENSE) © 2026 LINYEANSHU. Built with native browser APIs and zero third-party runtime libraries.
