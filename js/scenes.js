/* ============================================================
 * WaveLab — 实验场景预设
 * 场景通过 api 在网格上放置波源与障碍(坐标支持归一化 nx/ny 与格数)
 * 可选:screen 观察屏默认位置 / probe 默认探针 / motion 运动波源
 * name/desc 为中文;nameEn/descEn 为英文,由 i18n 按当前语言取用
 * ============================================================ */
(function () {
  'use strict';
  const WL = (window.WL = window.WL || {});

  WL.SCENES = {
    slit2: {
      name: '双缝干涉',
      desc: '平面波穿过双缝,观察屏上形成时均强度条纹',
      nameEn: 'Double-Slit Interference',
      descEn: 'Plane waves pass through two slits; time-averaged fringes form on the screen',
      tip: '直接拖动观察屏左右移动，或用墙体画笔封住一条缝，看干涉条纹退化为单缝衍射',
      tipEn: 'Drag the screen line directly, or seal one slit with the wall brush to watch fringes turn into single-slit diffraction',
      view: 0, bound: 0,
      screen: { nx: 0.70, on: true },
      probe: { nx: 0.70, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.10, ny: 0.5, freq: 5.0, amp: 0.15, type: 1 });
        const bx = Math.round(W * 0.34), bw = 8;
        const cy = H >> 1, sep = 150, gap = 16;
        api.barrierGaps(bx, bw, [
          { y: cy - sep / 2, h: gap },
          { y: cy + sep / 2, h: gap },
        ]);
      },
    },

    lens: {
      name: '凸透镜聚焦',
      desc: '平面波穿过双凸玻璃介质（n ≈ 1.6），波前在内部减速弯曲并汇聚于右侧焦点',
      nameEn: 'Convex Lens',
      descEn: 'Plane waves slow inside a biconvex glass lens (n ≈ 1.6), bending wavefronts to a sharp focal spot',
      tip: '左右拖动观察屏穿过焦点感受峰宽变化，或把墙体材质切到「玻璃」自己绘制透镜',
      tipEn: 'Drag the screen line across the focus, or switch wall material to Glass to sculpt your own lens',
      view: 0, bound: 0,
      screen: { nx: 0.70, on: true },
      probe: { nx: 0.70, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.10, ny: 0.5, freq: 4.5, amp: 0.16, type: 1 });
        const cx = Math.round(W * 0.34);
        const cy = H >> 1;
        const halfH = Math.round(H * 0.33);
        const fTarget = Math.max(120, W * 0.35);
        const radius = Math.max(halfH + 28, fTarget * 1.16);
        api.wallRect(cx - 5, 0, 10, Math.max(0, cy - halfH + 3), 1);
        api.wallRect(cx - 5, cy + halfH - 3, 10, Math.max(0, H - (cy + halfH - 3)), 1);
        api.glassLens(cx, cy, halfH, radius);
      },
    },

    prism: {
      name: '棱镜折射',
      desc: '准直波束斜射入玻璃棱镜（n ≈ 1.6），遵循斯涅尔定律向下偏折',
      nameEn: 'Prism Refraction',
      descEn: 'A collimated beam enters an angled glass prism (n ≈ 1.6) and bends downward by Snell’s law',
      tip: '观察玻璃内波长缩短与观察屏上的偏折主峰，按 V 切到强度场更清晰',
      tipEn: 'Watch wavelengths compress inside the glass and the peak shift down on the screen; press V for Intensity view',
      view: 0, bound: 0,
      screen: { nx: 0.78, on: true },
      probe: { nx: 0.74, ny: 0.72 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.08, ny: 0.5, freq: 5.0, amp: 0.22, type: 1 });
        const bx = Math.round(W * 0.21), bw = 14;
        const beamY = Math.round(H * 0.43), gap = Math.round(H * 0.21);
        api.wallRect(bx, 0, bw, Math.max(0, beamY - (gap >> 1)), 1);
        api.wallRect(bx, beamY + (gap >> 1), bw, Math.max(0, H - (beamY + (gap >> 1))), 1);
        const apexX = Math.round(W * 0.45);
        const apexY = Math.round(H * 0.16);
        const baseY = Math.round(H * 0.84);
        const halfBase = Math.round((baseY - apexY) * Math.tan((22.5 * Math.PI) / 180));
        api.glassPoly([
          [apexX, apexY],
          [apexX + halfBase, baseY],
          [apexX - halfBase, baseY],
        ]);
      },
    },

    mach: {
      name: '马赫锥 · 音爆',
      desc: '波源速度超过波速 C（M ≈ 1.65），波前叠加形成 V 形激波锥面',
      nameEn: 'Mach Cone',
      descEn: 'A source outruns its own waves (Mach ≈ 1.65), piling wavefronts into a dramatic V-shaped shock cone',
      tip: '点击探针「试听」感受马赫锥扫过时的音爆脉冲，调低波速 C 可观察锥角进一步收尖',
      tipEn: 'Click Listen on the probe to hear the sonic-boom surge as the cone passes; lower C to sharpen the cone',
      view: 0, bound: 0,
      probe: { nx: 0.62, ny: 0.63 },
      build(api) {
        const { W } = api;
        const vWave = (api.C || 0.62) * (WL.DT_RATE || 180);
        const ux = Math.min(0.45, (1.65 * vWave) / W);
        api.addSource({
          nx: 0.12, ny: 0.50, freq: 5.5, amp: 0.26, type: 0,
          motion: { ux, uy: 0, minX: 0.10, maxX: 0.90 },
        });
      },
    },

    phased: {
      name: '相控阵扫描',
      desc: '五个相干点源按等差相位发射，无需移动波源即可定向偏转波束',
      nameEn: 'Phased Array',
      descEn: 'Five coherent sources with progressive phase offsets steer a directional beam without moving',
      tip: '调整右侧各波源的相位滑块实时转向波束，按 V 切到强度场看清主瓣指向',
      tipEn: 'Adjust the Phase sliders in the sidebar to steer the beam live, or press V to view the intensity lobe',
      view: 0, bound: 0,
      screen: { nx: 0.76, on: true },
      probe: { nx: 0.76, ny: 0.30 },
      build(api) {
        const { W, H } = api;
        const n = 5, spacing = 18;
        const x0 = Math.round(W * 0.16);
        const cy = Math.round(H * 0.56);
        const dPhi = (85 * Math.PI) / 180;
        for (let i = 0; i < n; i++) {
          api.addSource({
            nx: x0 / W,
            ny: (cy + (i - (n - 1) / 2) * spacing) / H,
            freq: 4.0, amp: 0.18, type: 0,
            phase0: i * dPhi,
          });
        }
      },
    },

    slit1: {
      name: '单缝衍射',
      desc: '平面波穿过窄缝,向两侧展开衍射',
      nameEn: 'Single-Slit Diffraction',
      descEn: 'A plane wave spreads out after passing through a narrow slit',
      tip: '降低频率增大波长 λ，或用擦除工具拓宽狭缝，对比衍射张角的变化',
      tipEn: 'Lower the source frequency (longer λ) or widen the slit with the eraser to compare diffraction spread',
      view: 0, bound: 0,
      screen: { nx: 0.70, on: true },
      probe: { nx: 0.70, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.10, ny: 0.5, freq: 5.0, amp: 0.15, type: 1 });
        const bx = Math.round(W * 0.34), bw = 8;
        api.barrierGaps(bx, bw, [{ y: H >> 1, h: 26 }]);
      },
    },

    huygens: {
      name: '惠更斯原理',
      desc: '平面波穿过多缝阵列,每条狭缝都成为新的子波源',
      nameEn: "Huygens' Principle",
      descEn: 'Plane waves pass through a multi-slit array — every slit becomes a new secondary source',
      tip: '切换 ¼× 慢放，细看每条狭缝发出的半圆子波如何重新包络出次级波前',
      tipEn: 'Switch to ¼× slow motion to watch circular wavelets from every slit recombine into new wavefronts',
      view: 0, bound: 0,
      screen: { nx: 0.70, on: true },
      probe: { nx: 0.70, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.10, ny: 0.5, freq: 5.0, amp: 0.15, type: 1 });
        const bx = Math.round(W * 0.34), bw = 8;
        const cy = H >> 1, n = 5, gap = 14, period = 70;
        const gaps = [];
        for (let i = 0; i < n; i++) {
          gaps.push({ y: cy + (i - (n - 1) / 2) * period, h: gap });
        }
        api.barrierGaps(bx, bw, gaps);
      },
    },

    standing: {
      name: '对向驻波',
      desc: '两列相向同频平面波叠加,形成位置固定的波节与波腹',
      nameEn: 'Standing Wave',
      descEn: 'Two identical plane waves travelling in opposite directions form fixed nodes and antinodes',
      tip: '拖动探针在波节（RMS 趋近 0）与波腹（RMS 极大）之间移动，并点击「试听」对比音量',
      tipEn: 'Drag the probe between a node (near-zero RMS) and an antinode (peak RMS) with Listen turned on',
      view: 0, bound: 0,
      probe: { nx: 0.5, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        const cy = H >> 1;
        api.addSource({ nx: 0.16, ny: cy / H, freq: 4.0, amp: 0.22, type: 1 });
        api.addSource({ nx: 0.84, ny: cy / H, freq: 4.0, amp: 0.22, type: 1 });
      },
    },

    lloyd: {
      name: '劳埃德镜',
      desc: '点源的直射波与镜面反射波干涉,近镜面处出现暗纹',
      nameEn: "Lloyd's Mirror",
      descEn: 'Direct and mirror-reflected waves from a point source interfere; dark fringes hug the mirror',
      tip: '按 V 切到强度场，并上下拖动波源改变离镜高度，观察近镜暗纹与干涉条纹疏密变化',
      tipEn: 'Press V for Intensity view and drag the source closer to or farther from the mirror to shift the fringes',
      view: 0, bound: 0,
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.18, ny: 0.78, freq: 5.0, amp: 0.30, type: 0 });
        // 底部刚性镜面:自波源正下方延伸到右边界(超出画布部分由 fillRect 裁剪)
        api.wallRect(Math.round(W * 0.18), H - 14, Math.round(W * 0.82) + 20, 14);
      },
    },

    focus: {
      name: '抛物面聚焦',
      desc: '平面波经抛物面反射汇聚于焦点,探针已放在焦点处',
      nameEn: 'Parabolic Focusing',
      descEn: 'A plane wave reflects off a parabola and converges at the focus — a probe is already placed there',
      tip: '将探针移离焦点再拖回，比较 RMS 振幅与「试听」响度的剧烈放大',
      tipEn: 'Drag the probe off the focus and back again to see and hear the dramatic RMS amplification',
      view: 0, bound: 0,
      probe: { nx: 0.48, ny: 0.5 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.08, ny: 0.5, freq: 5.0, amp: 0.15, type: 1 });
        const cy = H >> 1;
        const vx = Math.round(W * 0.62);          // 抛物面顶点(最右点)
        const f = Math.max(40, Math.round(W * 0.14)); // 焦距(格),焦点在 vx - f
        const dyMax = Math.min(cy - 6, Math.floor(Math.sqrt(4 * f * Math.max(8, vx - 8))));
        let px = vx - (dyMax * dyMax) / (4 * f), py = cy - dyMax;
        for (let y = cy - dyMax + 6; y <= cy + dyMax; y += 6) {
          const x = vx - (y - cy) * (y - cy) / (4 * f);
          api.wallStroke(px, py, x, y, 5);
          px = x; py = y;
        }
      },
    },

    multi: {
      name: '多波源干涉',
      desc: '五个等距同相波源,形成定向波束',
      nameEn: 'Multi-Source Interference',
      descEn: 'Five evenly spaced in-phase sources form a directional beam',
      tip: '试着单独静音中间波源或调整频率，观察旁瓣与主波束宽度的变化',
      tipEn: 'Mute individual sources or vary their frequency to watch the main beam and side lobes evolve',
      view: 0, bound: 0,
      build(api) {
        const { W, H } = api;
        const cy = H >> 1, spacing = 90, n = 5;
        const x0 = Math.round(W * 0.15);
        for (let i = 0; i < n; i++) {
          api.addSource({
            nx: x0 / W,
            ny: (cy + (i - (n - 1) / 2) * spacing) / H,
            freq: 5.0, amp: 0.18, type: 0,
          });
        }
      },
    },

    doppler: {
      name: '多普勒效应',
      desc: '运动波源:前方波前压缩、后方疏张,往复运动',
      nameEn: 'Doppler Effect',
      descEn: 'A moving source: wavefronts bunch up ahead and stretch out behind',
      tip: '点击探针「试听」，直接听波源迎面驶来与呼啸远去时音调的高低跳变',
      tipEn: 'Click Listen on the probe to hear the pitch shift higher on approach and drop as the source recedes',
      view: 0, bound: 0,
      probe: { nx: 0.50, ny: 0.58 },
      build(api) {
        api.addSource({
          nx: 0.20, ny: 0.5, freq: 4.0, amp: 0.30, type: 0,
          motion: { ux: 0.075, uy: 0, minX: 0.16, maxX: 0.84 },
        });
      },
    },

    beats: {
      name: '拍频干涉',
      desc: '两个频率接近的波源叠加,空间上形成缓慢拍动的水包',
      nameEn: 'Beat Interference',
      descEn: 'Two close frequencies add up to a slowly throbbing spatial beat',
      tip: '打开探针「试听」，直接听两列近频波（4.0 vs 4.6 Hz）叠加产生的周期性拍动',
      tipEn: 'Turn on Probe Listen to hear the rhythmic throbbing envelope of 4.0 Hz + 4.6 Hz beats',
      view: 0, bound: 0,
      probe: { nx: 0.5, ny: 0.5 },
      build(api) {
        const { H } = api;
        const cy = H >> 1;
        api.addSource({ nx: 0.36, ny: cy / H, freq: 4.0, amp: 0.28, type: 0 });
        api.addSource({ nx: 0.64, ny: cy / H, freq: 4.6, amp: 0.28, type: 0 });
      },
    },

    dipole: {
      name: '偶极辐射',
      desc: '两个反相波源:连线方向增强,中垂线相消',
      nameEn: 'Dipole Radiation',
      descEn: 'Two out-of-phase sources: reinforced along the line joining them, cancelled on the perpendicular bisector',
      tip: '将其中一个波源的相位从 180° 调回 0°，观察中垂线从相消暗带变成相长亮带',
      tipEn: 'Slide one source’s phase from 180° back to 0° to flip the midline from destructive to constructive',
      view: 0, bound: 0,
      build(api) {
        const { W, H } = api;
        const cy = H >> 1, d = 16;
        api.addSource({ nx: 0.5, ny: (cy - d) / H, freq: 4.0, amp: 0.30, type: 0, phase0: 0 });
        api.addSource({ nx: 0.5, ny: (cy + d) / H, freq: 4.0, amp: 0.30, type: 0, phase0: Math.PI });
      },
    },

    cavity: {
      name: '反射腔驻波',
      desc: '刚性边界内,圆形波与反射波叠加成腔内驻波',
      nameEn: 'Cavity Standing Wave',
      descEn: 'Inside rigid boundaries, circular waves and their reflections build a standing pattern',
      tip: '微调波源频率寻找腔内本征共振模态，或按 Shift+拖动在腔内画出隔断墙',
      tipEn: 'Tune the source frequency to excite cavity resonances, or Shift+drag to partition the cavity with straight walls',
      view: 0, bound: 1,
      build(api) {
        api.addSource({ nx: 0.5, ny: 0.5, freq: 3.0, amp: 0.25, type: 0 });
      },
    },

    waveguide: {
      name: '弯折波导',
      desc: '用探针测量弯道后的信号。试着封住弯道，再比较开放和封闭时的读数。',
      nameEn: 'Bent Waveguide',
      descEn: 'Measure the signal after the bend. Seal the bend with the wall brush and compare the probe readings.',
      tip: '按 3 选墙体画笔封住弯道，对比封堵前后探针的 RMS 振幅变化，按 Ctrl+Z 可撤销',
      tipEn: 'Press 3 to seal the bend with the wall brush, compare probe RMS readings, and press Ctrl+Z to undo',
      view: 1, bound: 0,
      probe: { nx: 0.81, ny: 0.71 },
      build(api) {
        const { W, H } = api;
        api.addSource({ nx: 0.14, ny: 0.29, freq: 4, amp: 0.4 });
        const wall = (x, y, w, h) => api.wallRect(
          Math.round(x * W), Math.round(y * H), Math.ceil(w * W), Math.ceil(h * H),
        );
        wall(0, 0.2, 0.64, 0.02);
        wall(0.62, 0.2, 0.02, 0.44);
        wall(0.62, 0.62, 0.38, 0.02);
        wall(0, 0.37, 0.45, 0.02);
        wall(0.43, 0.37, 0.02, 0.44);
        wall(0.43, 0.79, 0.57, 0.02);
      },
    },

    free: {
      name: '自由实验',
      desc: '空白场地,自由放置波源与障碍(墙体可切换吸波或折射玻璃材质)',
      nameEn: 'Sandbox',
      descEn: 'A blank field — place sources and obstacles freely (switch walls between reflective, absorbing, and glass)',
      tip: '按住 Shift 拖动可画笔直的缝隙、反射镜或玻璃块，按 ? 查看全部快捷键',
      tipEn: 'Hold Shift while dragging to draw crisp straight slits, mirrors, or glass blocks; press ? for shortcuts',
      view: 0, bound: 0,
      build(api) {
        api.addSource({ nx: 0.30, ny: 0.5, freq: 3.0, amp: 0.30, type: 0 });
      },
    },
  };
})();
