**English** · [简体中文](README.zh-CN.md) · [MIT](LICENSE) · [CI](https://github.com/LINYEANSHU/wave-simulator/actions/workflows/ci.yml)

[![WaveLab • Three simulated wave fields from the CPU renderer](assets/readme/wave-fields.jpg)](https://linyeanshu.github.io/wave-simulator/)

**[01 Double slit](https://linyeanshu.github.io/wave-simulator/?scene=slit2)　 ·　 [02 Convex lens](https://linyeanshu.github.io/wave-simulator/?scene=lens)　 ·　 [03 Dipole](https://linyeanshu.github.io/wave-simulator/?scene=dipole)**　 ·　 [Try CPU mode](https://linyeanshu.github.io/wave-simulator/?renderer=cpu)

## What changes when you close one slit?

1. Open **Double slit**. Wait for both wavefronts to reach the dashed observation screen. Switch to time-averaged intensity and export the profile as CSV.
2. Press `3` and paint a wall over one opening. Wait for the old field to fade. Which bright bands survive?
3. Drag the screen further away. Pause with `Space` and export again. Compare the two profiles using `y_cell` and `mean_square_displacement`.

All three images above come from the CPU solver. The browser tries WebGL 2 first and switches to Canvas 2D when a floating-point render target is unavailable. The grid and time step stay the same. The simulation clock may run slower on a modest CPU.

![WaveLab workspace with the observation screen and probe](assets/readme/windows-desktop.webp)

## Run offline

Open `index.html` after downloading the repository, or start a local server with Python 3.

```bash
git clone https://github.com/LINYEANSHU/wave-simulator.git
cd wave-simulator
python -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://127.0.0.1:8080/). For the [Windows x64 v1.0.0](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.0.0/wave-simulator-windows-x64.zip) build, extract the whole ZIP and launch `WaveLab.exe`. Use the current source for CPU fallback and CSV export.

## Seventeen editable scenes

Presets place sources, barriers and measurement tools. You can continue editing after loading any scene.

| Scene | What to observe |
| --- | --- |
| Double-slit interference | Time-averaged screen fringes |
| [Convex lens](https://linyeanshu.github.io/wave-simulator/?scene=lens) | Move the screen through the focal spot |
| [Prism refraction](https://linyeanshu.github.io/wave-simulator/?scene=prism) | Follow the bend at each surface |
| [Mach cone](https://linyeanshu.github.io/wave-simulator/?scene=mach) | Look for the envelope behind a fast source |
| [Phased array](https://linyeanshu.github.io/wave-simulator/?scene=phased) | See how a phase offset steers the beam |
| Single-slit diffraction | Slit width and lateral spreading |
| Huygens' principle | Directional beams from multiple slits |
| Opposing standing waves | Fixed nodes and antinodes |
| Lloyd's mirror | Direct and reflected wave interference |
| Parabolic focusing | Amplitude at and away from the focus |
| Multiple-source interference | Main lobe of equally spaced, in-phase sources |
| Doppler effect | Wavefront spacing ahead of and behind a moving source |
| Beats | Envelope formed by nearby frequencies |
| Dipole radiation | Directionality of opposite-phase sources |
| Reflective cavity | Standing-wave patterns inside the cavity |
| Bent waveguide | Compare downstream probe readings with the bend open and sealed |
| Free experiment | Your own sources and reflective or absorbing walls |

## Tools and measurements

| Action | Control |
| --- | --- |
| Place / move a source | `1`; click to place, drag an existing source |
| Pulse / wall / eraser / probe | `2` / `3` / `4` / `5` |
| Temporary erasing | Right-drag with any tool |
| Pause / step / reset the field | `Space` / `S` / `R` |
| Frequency, amplitude and phase | Source card |
| Intensity view, colors, boundary and screen | View controls |
| Wave speed, playback speed, brush and wall material | Parameter panel |
| Export / change language | Camera / language button in the top bar |
| Save / restore experiment | Save local sources, walls, probe, screen and settings. Restore starts with a flat field |

The probe shows displacement over time and measured frequency. The observation screen samples exponentially averaged intensity `⟨u²⟩` along a vertical line. Allow time for waves to arrive and samples to accumulate; the screen is not an instantaneous far-field analytic solution.

## Numerical model

The solver advances `∂²u/∂t² = c²∇²u` with explicit second-order central differences and a fixed timestep `Δt = 1/180`. The UI constrains the Courant number `C = cΔt/Δx` to 0.08–0.70, below the two-dimensional stability limit `1/√2`.

In WebGL mode, a fragment shader advances double-buffered floating-point field textures. Reflective walls impose `u = 0`; absorbing walls add damping. The outer boundary can use a sponge layer or reflection. Physics uses fixed steps; at low frame rates, accumulated time is discarded to bound the computation.

Open **Scientific Notes** in the app for the full explanation. Keep roughly 10 or more cells per wavelength to reduce numerical dispersion. Absorbers can still reflect some waves. This is a linear two-dimensional scalar model, without the full fluid dynamics of real water waves.

## Source and checks

| File | Responsibility |
| --- | --- |
| [sim.js](js/sim.js) / [glutil.js](js/glutil.js) | FDTD, WebGL2 rendering and measurement readback |
| [cpu.js](js/cpu.js) | CPU field updates, Canvas 2D and profile sampling |
| [scenes.js](js/scenes.js) | Seventeen teaching scenes |
| [ui.js](js/ui.js) / [i18n.js](js/i18n.js) | Tools, measurement panels and bilingual text |
| [main.js](js/main.js) | Fixed-timestep loop and canvas sizing |

CI uses Node.js 22 to syntax-check all JavaScript. In PowerShell:

```powershell
Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { throw $_.FullName } }
```

Syntax checks do not cover shader compilation, numerical accuracy or device performance. Recheck wave propagation and measurements in the browser after changing the numerical model.

Run `node --test tests/*.test.cjs` for numerical and experiment checks. The optional [browser benchmark](tests/renderer.bench.cjs) compares both solvers and checks CSV export. It needs Playwright, Chrome and revision `0854b3c` in the local Git history.

### Build the Windows app

To build the desktop app, run `node desktop/build.cjs` from the repository root on Windows x64 with Node.js 24. The build output is in `desktop/dist/`.

## Contributors

- [LINYEANSHU](https://github.com/LINYEANSHU)

## License

[MIT](LICENSE) © 2026 LINYEANSHU. The browser version uses native APIs with no third-party runtime libraries. Scenes are based on classic wave-optics teaching experiments.
