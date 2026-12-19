[English](README.md) · **简体中文** · [MIT](LICENSE) · [CI](https://github.com/LINYEANSHU/wave-simulator/actions/workflows/ci.yml)

[![WaveLab 波动模拟器，CPU 模式实测的双缝、凸透镜与偶极辐射波场](assets/readme/wave-fields.jpg)](https://linyeanshu.github.io/wave-simulator/)

**[01 双缝干涉](https://linyeanshu.github.io/wave-simulator/?scene=slit2)　 ·　 [02 凸透镜聚焦](https://linyeanshu.github.io/wave-simulator/?scene=lens)　 ·　 [03 偶极辐射](https://linyeanshu.github.io/wave-simulator/?scene=dipole)**　 ·　 [用 CPU 运行](https://linyeanshu.github.io/wave-simulator/?renderer=cpu)

## 堵住一条缝，哪些亮纹会消失？

1. 打开「双缝干涉」。等两列波到达虚线观察屏，切到时均强度视图，把观察屏数据导出为 CSV。
2. 按 `3` 选画墙工具，封住其中一条缝。等原来的波场逐渐消退，哪些亮纹还在？
3. 把观察屏拖远，按空格暂停并再次导出。用 `y_cell` 和 `mean_square_displacement` 两列比较两次强度分布。

上面三幅图都由 CPU 求解器生成。浏览器优先使用 WebGL 2，无法渲染浮点纹理时会自动切换到 Canvas 2D。网格和时间步长保持一致，低配电脑上的模拟时钟可能走得慢些。

![观察屏与探针同时打开的 WaveLab 工作区](assets/readme/windows-desktop.webp)

## 离线运行

下载源码后直接打开 `index.html`，或用 Python 3 启动本地服务器。

```bash
git clone https://github.com/LINYEANSHU/wave-simulator.git
cd wave-simulator
python -m http.server 8080 --bind 127.0.0.1
```

打开 [localhost:8080](http://127.0.0.1:8080/)。使用 [Windows x64 v1.0.0](https://github.com/LINYEANSHU/wave-simulator/releases/download/windows-v1.0.0/wave-simulator-windows-x64.zip) 时，完整解压后启动 `WaveLab.exe`。体验 CPU 回退和 CSV 导出请使用当前源码。

## 十七个可编辑场景

预设会放置波源、障碍和测量工具；加载后仍可以继续修改。

| 场景 | 观察重点 |
| --- | --- |
| 双缝干涉 | 观察屏的时均条纹 |
| [凸透镜聚焦](https://linyeanshu.github.io/wave-simulator/?scene=lens) | 拖动观察屏，比较焦点前后的峰宽 |
| [棱镜折射](https://linyeanshu.github.io/wave-simulator/?scene=prism) | 追踪波前在两个界面的偏折 |
| [马赫锥](https://linyeanshu.github.io/wave-simulator/?scene=mach) | 追踪高速波源背后的锥形包络 |
| [相控阵扫描](https://linyeanshu.github.io/wave-simulator/?scene=phased) | 比较阵元间的相位差和波束指向 |
| 单缝衍射 | 缝宽与波的横向展开 |
| 惠更斯原理 | 多缝形成的定向波束 |
| 对向驻波 | 固定的波节与波腹 |
| 劳埃德镜 | 直射波与反射波的干涉 |
| 抛物面聚焦 | 焦点内外的振幅差别 |
| 多波源干涉 | 等距同相源的主瓣 |
| 多普勒效应 | 运动源前后波前间距 |
| 拍频干涉 | 相近频率叠加后的包络 |
| 偶极辐射 | 反相源的方向性 |
| 反射腔驻波 | 腔体内的驻波模式 |
| 弯折波导 | 封住或打开弯道，对比出口探针的读数 |
| 自由实验 | 自选波源、反射墙和吸波墙 |

## 工具与测量

| 操作 | 方式 |
| --- | --- |
| 放置 / 移动波源 | `1`，点击放置，拖动已有波源 |
| 激发脉冲 / 画墙 / 擦除 / 放探针 | `2` / `3` / `4` / `5` |
| 临时擦除 | 任意工具下右键拖动 |
| 暂停 / 单步 / 重置波场 | `Space` / `S` / `R` |
| 调整频率、振幅、相位 | 波源卡片 |
| 强度场、配色、边界、观察屏 | 视图区域 |
| 波速、时间流速、画笔和墙材质 | 参数面板 |
| 导出 / 切换语言 | 顶栏相机 / 语言按钮 |
| 保存 / 恢复实验 | 本地保留波源、障碍、探针、屏幕和参数，恢复时从平坦波场重新演化 |

探针显示位移随时间的变化与实测频率。观察屏显示沿竖线采样的指数平均强度 `⟨u²⟩`，需要等待波到达并积累采样；它不是即时的远场解析解。

## 数值模型

求解 `∂²u/∂t² = c²∇²u`，采用显式二阶中心差分，时间步长 `Δt = 1/180`。Courant 数 `C = cΔt/Δx` 在界面中限制为 0.08–0.70，低于二维格式的稳定上限 `1/√2`。

在 WebGL 模式下，波场保存在双缓冲浮点纹理中，由 fragment shader 推进。反射墙施加 `u = 0`，吸波墙加入阻尼；外边界可切换海绵吸收层或反射边界。物理使用固定步长，低帧率时会丢弃积压时间以限制计算量。

完整说明可在页面「科学说明」中查看。建议每个波长至少跨越约 10 个网格，以减轻数值色散；吸收层仍可能产生残余反射。模型是线性二维标量波，不包含真实水面波的完整流体动力学。

## 源码与检查

| 文件 | 职责 |
| --- | --- |
| [sim.js](js/sim.js) / [glutil.js](js/glutil.js) | FDTD、WebGL2 渲染与测量回读 |
| [cpu.js](js/cpu.js) | CPU 波场更新、Canvas 2D 绘制与剖面采样 |
| [scenes.js](js/scenes.js) | 十七个教学场景 |
| [ui.js](js/ui.js) / [i18n.js](js/i18n.js) | 工具、测量浮板与双语文案 |
| [main.js](js/main.js) | 固定步长循环与画布尺寸 |

CI 使用 Node.js 22 执行全部 JavaScript 语法检查。PowerShell：

```powershell
Get-ChildItem js -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE) { throw $_.FullName } }
```

语法检查不覆盖着色器编译、数值精度或设备性能；调整数值模型后应在浏览器中复查波传播和测量结果。

运行 `node --test tests/*.test.cjs` 验证数值计算与实验设置。可选的[浏览器基准](tests/renderer.bench.cjs)会对照两种求解器并验证 CSV 导出，需要 Playwright、Chrome 和含 `0854b3c` 的本地 Git 历史。

### 构建 Windows 桌面版

在 Windows x64 上安装 Node.js 24 后，从仓库根目录运行 `node desktop/build.cjs` 构建桌面版。输出位于 `desktop/dist/`。

## 贡献者

- [LINYEANSHU](https://github.com/LINYEANSHU)

## 许可证

[MIT](LICENSE) © 2026 LINYEANSHU。浏览器版使用原生 API，无第三方运行时库。教学场景围绕经典波动光学实验设计。
