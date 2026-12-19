/* 无 WebGL2 浮点渲染时的 Canvas 2D 后端。保持网格、步长与实验坐标一致。 */
(function () {
  'use strict';
  const WL = window.WL;

  function smooth(t) {
    return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  }

  // 颜色查找表仅用于绘图，测量始终读取原始浮点场。
  const ramps = [
    [[255, 127, 38], [3, 5, 12], [51, 204, 255]],
    [[255, 64, 204], [3, 3, 8], [26, 255, 191]],
    [[3, 6, 13], [22, 75, 172], [218, 255, 255]],
    [[1, 1, 8], [76, 15, 107], [230, 76, 51], [255, 192, 38], [255, 250, 215]],
  ];
  const palettes = ramps.map((colors, k) => {
    const table = new Uint8ClampedArray(1025 * 3);
    for (let i = 0; i <= 1024; i++) {
      const u = (i - 512) / 128;
      const t = k === 3 ? 1 - Math.exp(-i / 128)
        : k === 2 ? Math.abs(Math.tanh(u)) : (1 + Math.tanh(u)) / 2;
      const f = t * (colors.length - 1);
      const j = Math.min(colors.length - 2, Math.floor(f));
      for (let c = 0; c < 3; c++) {
        table[i * 3 + c] = colors[j][c] + (colors[j + 1][c] - colors[j][c]) * (f - j);
      }
    }
    return table;
  });

  class CpuSim extends WL.WaveField {
    constructor(canvas) {
      super(canvas);
      this.cpu = true;
      this.ctx = canvas.getContext('2d', { alpha: false });
      if (!this.ctx) throw new Error(WL.t('err.canvas'));
      this.setSize(960, 540);
    }

    setSize(w, h) {
      if (this.w === w && this.h === h) return;
      const old = this.maskCanvas;
      this.canvas.width = w;
      this.canvas.height = h;
      this.image = this.ctx.createImageData(w, h);
      this.image.data.fill(255);
      this.maskCanvas = document.createElement('canvas');
      this.maskCanvas.width = w;
      this.maskCanvas.height = h;
      this.maskCtx = this.maskCanvas.getContext('2d', { willReadFrequently: true });
      this.clearWalls();
      if (old) {
        this.maskCtx.imageSmoothingEnabled = false;
        this.maskCtx.drawImage(old, 0, 0, w, h);
      }
      const resize = (src) => {
        const dst = new Float32Array(w * h);
        if (src) {
          for (let y = 0; y < h; y++) {
            const row = Math.floor((y + 0.5) * this.h / h) * this.w;
            for (let x = 0; x < w; x++) dst[y * w + x] = src[row + Math.floor((x + 0.5) * this.w / w)];
          }
        }
        return dst;
      };
      this.current = resize(this.current);
      this.previous = resize(this.previous);
      this.intensity = resize(this.intensity);
      this.material = new Uint8Array(w * h);
      this.speed = new Float32Array(w * h);
      this.sponge = new Float32Array(w * h);
      this.drive = new Float32Array(w * h);
      this.w = w; this.h = h;
      const width = Math.max(14, Math.min(w, h) * 0.11);
      for (let i = 0; i < w * h; i++) {
        const x = i % w, y = Math.floor(i / w);
        const s = 1 - smooth(Math.min(x, w - 1 - x, y, h - 1 - y) / width);
        this.sponge[i] = 1 - 0.45 * s * s * s;
      }
      this.fieldRevision++;
    }

    flushMask() {
      if (!this.maskDirty) return;
      const pixels = this.getMaskImageData().data;
      for (let i = 0; i < this.material.length; i++) {
        const j = i * 4;
        const wall = pixels[j] >= 128 ? 1 : pixels[j + 1] >= 128 ? 2 : 0;
        this.material[i] = wall || (pixels[j + 2] >= 128 ? 3 : 0);
        this.speed[i] = wall ? 1 : 1 + (1 / 2.56 - 1) * smooth((pixels[j + 2] / 255 - 0.25) * 2);
      }
      this.maskDirty = false;
    }

    resetField() {
      this.current.fill(0); this.previous.fill(0); this.intensity.fill(0);
      this.t = 0;
      this.fieldRevision++;
      for (const s of this.sources) s.phase = 0;
    }

    // 只遍历高斯源有效区域，窗外权重低于 2e-16。
    _sources() {
      const { w, h, drive } = this;
      drive.fill(0);
      for (const s of this.sources) {
        if (!s.on) continue;
        const a = s.amp * Math.sin(s.phase + (s.phase0 || 0));
        const cx = s.nx * w - 0.5, cy = s.ny * h - 0.5;
        const x0 = Math.max(0, Math.ceil(cx - 18)), x1 = Math.min(w - 1, Math.floor(cx + 18));
        for (let x = x0; x <= x1; x++) {
          const dx = x - cx;
          if (s.type === 1) {
            const v = a * Math.exp(-dx * dx / 4);
            for (let i = x; i < drive.length; i += w) drive[i] += v;
          } else {
            for (let y = Math.max(0, Math.ceil(cy - 18)); y < h && y <= cy + 18; y++) {
              const dy = y - cy;
              drive[y * w + x] += a * Math.exp(-(dx * dx + dy * dy) / 9);
            }
          }
        }
      }
    }

    step(dt) {
      this.flushMask();
      this._sources();
      const { w, h, current: u, previous: dst, intensity, sponge, speed, material, drive, bound } = this;
      const C2 = this.C * this.C;
      for (let y = 0; y < h; y++) {
        const top = y ? -w : 0, bottom = y < h - 1 ? w : 0;
        for (let x = 0, i = y * w; x < w; x++, i++) {
          const v = u[i];
          const lap = u[x ? i - 1 : i] + u[x < w - 1 ? i + 1 : i] + u[i + top] + u[i + bottom] - 4 * v;
          let next = 2 * v - dst[i] + C2 * speed[i] * lap + drive[i];
          if (!bound) next = v + (next - v) * sponge[i];
          if (!x || !y || x === w - 1 || y === h - 1) next = bound ? 0 : next * 0.5;
          if (material[i] === 1) next = 0;
          else if (material[i] === 2) next = v + (next - v) * 0.4;
          if (Math.abs(next) > 0.8) {
            next *= 1 - 0.1 * smooth((Math.abs(next) - 0.8) / 1.6);
            next = Math.min(4, Math.max(-4, next));
          }
          dst[i] = next;
          intensity[i] += 0.0045 * (next * next - intensity[i]);
        }
      }
      this.previous = u;
      this.current = dst;
      this._advanceSources(dt);
    }

    impulse(cx, cy, amp, sigma) {
      for (let y = 0; y < this.h; y++) {
        for (let x = 0; x < this.w; x++) {
          const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
          const g = amp * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
          this.current[y * this.w + x] += g;
          this.previous[y * this.w + x] += g * 0.45;
        }
      }
      this.fieldRevision++;
    }

    readProbe(out) {
      if (!this.probe) return null;
      const x = Math.min(this.w - 1, Math.round(this.probe.nx * this.w));
      const y = Math.min(this.h - 1, Math.round(this.probe.ny * this.h));
      const i = y * this.w + x;
      out[0] = this.current[i]; out[1] = this.previous[i];
      out[2] = this.intensity[i]; out[3] = 1;
      return out;
    }

    readScreenProfile(out) {
      const x = Math.min(this.w - 1, Math.round(this.screen.nx * this.w));
      for (let y = 0; y < this.h; y++) {
        out[y] = this.current[y * this.w + x];
        out[this.h + y] = this.intensity[y * this.w + x];
      }
      return out;
    }

    render() {
      this.flushMask();
      const { ctx, image, w, h, material, gain, view, current, intensity } = this;
      const pixels = image.data, table = palettes[view ? 3 : this.pal];
      for (let i = 0; i < current.length; i++) {
        const j = i * 4;
        if (material[i] === 1 || material[i] === 2) {
          pixels[j] = material[i] === 1 ? 76 : 40; pixels[j + 1] = 105;
          pixels[j + 2] = material[i] === 1 ? 135 : 86;
          continue;
        }
        const v = view ? intensity[i] * gain * 512 : current[i] * gain * 128 + 512;
        const k = 3 * Math.min(1024, Math.max(0, Math.round(v)));
        pixels[j] = table[k]; pixels[j + 1] = table[k + 1]; pixels[j + 2] = table[k + 2];
        if (material[i] === 3) { pixels[j + 1] += 36; pixels[j + 2] += 55; }
      }
      ctx.putImageData(image, 0, 0);
      const line = (x, y, a, b) => {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b); ctx.stroke();
      };
      const ring = (x, y, r) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.stroke();
      };
      ctx.lineWidth = 2;
      for (const s of this.sources) {
        const x = s.nx * w, y = s.ny * h;
        ctx.strokeStyle = 'rgb(' + s.color.map(v => Math.round(v * 255)).join(',') + ')';
        ctx.globalAlpha = s.on ? 1 : 0.35;
        if (s.type === 1) line(x, 0, x, h);
        else { ring(x, y, 6); if (s.sel) ring(x, y, 11); }
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#e9e7e2';
      if (this.probe) {
        const x = this.probe.nx * w, y = this.probe.ny * h;
        ring(x, y, 10); line(x - 7, y, x + 7, y); line(x, y - 7, x, y + 7);
      }
      const g = this._overlayGeom;
      if (g) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#ffb054'; ctx.setLineDash([4, 3]);
        line(g.dash[0], 0, g.dash[0], h);
        ctx.setLineDash([]); ctx.strokeStyle = '#e9e7e2';
        ctx.beginPath();
        for (let i = 0; i < g.curveN; i += 2) ctx.lineTo(g.curve[i], g.curve[i + 1]);
        ctx.stroke();
        ctx.lineTo(g.fill[0], h); ctx.lineTo(g.fill[0], 0);
        ctx.fillStyle = 'rgba(232,232,227,0.14)'; ctx.fill();
      }
    }
  }

  WL.CpuSim = CpuSim;
})();
