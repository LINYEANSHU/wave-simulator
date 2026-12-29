<div align="center">

# WaveLab · 二维波动光学与声学模拟器

**一个波动方程，十七个可交互物理实验 — WebGL2 实时 FDTD + Canvas 2D CPU 回退 + 观察屏 CSV 导出**

[![在线试玩](https://img.shields.io/badge/在线试玩-打开_WaveLab-0284c7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://linyeanshu.github.io/wave-simulator/)
[![Windows v1.1.0](https://img.shields.io/badge/Windows_x64-v1.1.0_便携版-0078d4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/LINYEANSHU/wave-simulator/releases/tag/windows-v1.1.0)
[![CI](https://img.shields.io/github/actions/workflow/status/LINYEANSHU/wave-simulator/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/LINYEANSHU/wave-simulator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)](LICENSE)

[English](README.md) · **简体中文** · [版本发布](https://github.com/LINYEANSHU/wave-simulator/releases) · [下载 Windows x64 v1.1.0](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.1.0/wave-simulator-windows-x64.zip)

<br />

<a href="https://linyeanshu.github.io/wave-simulator/">
  <img src="assets/readme/wave-fields.jpg" alt="WaveLab 波动模拟器：双缝干涉、凸透镜聚焦与偶极辐射波场实测" width="100%" />
</a>

<br />

**[▶ 01 双缝干涉](https://linyeanshu.github.io/wave-simulator/?scene=slit2)** &nbsp;·&nbsp; **[▶ 02 凸透镜聚焦](https://linyeanshu.github.io/wave-simulator/?scene=lens)** &nbsp;·&nbsp; **[▶ 03 偶极辐射](https://linyeanshu.github.io/wave-simulator/?scene=dipole)** &nbsp;·&nbsp; **[▶ 相控阵扫描](https://linyeanshu.github.io/wave-simulator/?scene=phased)** &nbsp;·&nbsp; **[▶ 马赫锥](https://linyeanshu.github.io/wave-simulator/?scene=mach)** &nbsp;·&nbsp; **[CPU 模式运行](https://linyeanshu.github.io/wave-simulator/?renderer=cpu)**

</div>

---

> [!TIP]
> **`v1.1.0` 更新亮点：** 新增 Canvas 2D CPU FDTD 自动回退（无浮点 WebGL 纹理也能流畅演化）、折射玻璃介质与 4 个新光学/波导实验（共 17 个场景）、观察屏时均强度 CSV 导出、探针音频声化、本地实验保存/恢复，以及同步更新的 **Windows x64 `v1.1.0` 便携桌面版**。

## ✨ 核心亮点

| 特性 | 实际体验 |
| --- | --- |
| **双引擎 FDTD 求解器** | 优先使用 WebGL2 双缓冲浮点纹理实时求解 `∂²u/∂t² = c²∇²u`，不支持浮点渲染目标时无缝切换至 Canvas 2D CPU 求解器（`?renderer=cpu`），网格与步长完全一致。 |
| **17 个可编辑教学实验** | 覆盖双缝干涉、凸透镜、棱镜折射、马赫锥、相控阵、多普勒效应、弯折波导、反射腔等经典场景，加载后仍可自由增删波源与障碍。 |
| **定量测量与 CSV 导出** | 探针实时监测位移波形与频率（支持声化试听），观察屏积分时均强度 `⟨u²⟩`，并支持一键导出含 `y_cell` 与 `mean_square_displacement` 的 CSV 数据。 |
| **反射 / 吸波 / 折射介质** | 手绘理想反射墙（`u = 0`）、阻尼吸波墙与折射介质，支持画墙撤销与本地实验存档。 |
| **零依赖原生前端架构** | 仅使用原生浏览器 API（WebGL2 / Canvas 2D / Web Audio），无第三方运行时库，下载即开或直接运行 Windows 便携版。 |

---

## 🧪 60 秒物理实验：堵住一条缝，哪些亮纹会消失？

1. 打开 **[双缝干涉](https://linyeanshu.github.io/wave-simulator/?scene=slit2)**，等待两列波到达虚线观察屏，切到时均强度视图并导出 CSV。
2. 按 `3` 选择画墙工具封住其中一条缝，待旧波场衰减后观察哪些亮纹消失。
3. 将观察屏向后拖动，按 `Space` 暂停并再次导出 CSV，直接对比两组 `y_cell` 与 `mean_square_displacement` 分布曲线。

---

## 📦 快速开始

### 方式一：下载 Windows x64 便携版（`v1.1.0`）

1. 下载 **[wave-simulator-windows-x64.zip（`windows-v1.1.0`）](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.1.0/wave-simulator-windows-x64.zip)**。
2. 完整解压后双击 **`WaveLab.exe`** 启动。

### 方式二：浏览器本地运行

克隆仓库后直接打开 `index.html`，或启动本地 HTTP 服务：

```bash
git clone https://github.com/LINYEANSHU/wave-simulator.git
cd wave-simulator
python -m http.server 8080 --bind 127.0.0.1
```

访问 **http://127.0.0.1:8080/**。

---

## 🔬 十七个可编辑场景

| 场景 | 观察重点 |
| --- | --- |
| [双缝干涉](https://linyeanshu.github.io/wave-simulator/?scene=slit2) | 观察屏上的时均干涉明暗条纹 |
| [凸透镜聚焦](https://linyeanshu.github.io/wave-simulator/?scene=lens) | 拖动观察屏对比焦点前后的光斑峰宽 |
| [棱镜折射](https://linyeanshu.github.io/wave-simulator/?scene=prism) | 追踪波前在两个折射界面的偏折 |
| [马赫锥](https://linyeanshu.github.io/wave-simulator/?scene=mach) | 高速移动波源背后的锥形激波包络 |
| [相控阵扫描](https://linyeanshu.github.io/wave-simulator/?scene=phased) | 阵元相位差如何电子偏转主波束 |
| 单缝衍射 | 缝宽变化与波前横向展开 |
| 惠更斯原理 | 多缝相干形成的定向波束 |
| 对向驻波 | 稳定的波节与波腹分布 |
| 劳埃德镜 | 直射波与反射波干涉 |
| 抛物面聚焦 | 焦点内外的振幅集中效应 |
| 多波源干涉 | 等距同相阵列的窄主瓣 |
| 多普勒效应 | 运动波源前后波长的压缩与拉伸 |
| 拍频干涉 | 相近频率叠加产生的慢包络 |
| [偶极辐射](https://linyeanshu.github.io/wave-simulator/?scene=dipole) | 反相双源的辐射方向图 |
| 反射腔驻波 | 封闭腔体内的驻波本征模式 |
| 弯折波导 | 封堵或打开弯道，对比下游探针振幅 |
| 自由实验 | 空白画布，自由组合波源与三类介质 |

---

## 🎛️ 工具操作与数值模型

| 操作 | 方式 |
| --- | --- |
| 放置 / 移动波源 | `1`（点击放置、拖动移动） |
| 脉冲 / 画墙 / 擦除 / 探针 | `2` / `3` / `4` / `5` |
| 临时擦除 | 任意工具下右键拖动 |
| 暂停 / 单步 / 重置波场 | `Space` / `S` / `R` |
| 调整频率、振幅与相位 | 波源卡片 |
| 强度场、配色、边界与观察屏 | 视图控制区 |
| 波速、时间流速、画笔与介质 | 参数面板 |
| 截图 / 导出 CSV / 切换语言 | 顶栏按钮 |
| 保存 / 恢复实验 | 本地保存波源、障碍、探针、观察屏与参数 |

**数值模型：** 显式二阶中心差分求解二维标量波动方程 `∂²u/∂t² = c²∇²u`，固定时间步长 `Δt = 1/180`，界面将 Courant 数 `C = cΔt/Δx` 限制在 `0.08–0.70`（严格低于二维 CFL 稳定上限 `1/√2`）。建议每个波长至少跨越约 10 个网格以抑制数值色散。完整推导见应用内「科学说明」。

---

## 🧱 源码结构与验证

| 文件 | 职责 |
| --- | --- |
| [js/sim.js](js/sim.js) / [js/glutil.js](js/glutil.js) | WebGL2 FDTD 着色器、浮点双缓冲与测量回读 |
| [js/cpu.js](js/cpu.js) | CPU 五点差分求解、Canvas 2D 渲染与 CSV 采样 |
| [js/scenes.js](js/scenes.js) | 17 个波光学与声学预设场景 |
| [js/ui.js](js/ui.js) / [js/i18n.js](js/i18n.js) | 交互工具、测量面板与双语文案 |
| [js/main.js](js/main.js) | 固定步长主循环与画布自适应 |

运行单元测试（Node.js 22+）：

```bash
node --test tests/*.test.cjs
```

构建 Windows x64 便携桌面版（Node.js 24+，输出至 `desktop/dist/`）：

```bash
node desktop/build.cjs
```

---

## 🖼️ 界面预览

<details>
<summary>展开查看桌面工作区与移动端界面</summary>

<br />

**WaveLab 工作区（含观察屏与探针）**

![WaveLab 工作区](assets/readme/windows-desktop.webp)

**浏览器桌面端**

![浏览器桌面界面](assets/readme/current-desktop.png)

**移动端界面**

<img src="assets/readme/current-mobile.png" width="360" alt="移动端界面" />

</details>

---

## 贡献者

- [LINYEANSHU](https://github.com/LINYEANSHU)

## 许可证

[MIT](LICENSE) © 2026 LINYEANSHU。浏览器版仅依赖原生 API，无第三方运行时库。
