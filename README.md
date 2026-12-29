# Cinderfruit · 01226

太空射击 / B1 Visual Coding 网页游戏 / 中等 / 1 题  
Jarvis Data Desk · AI 工作室 · 1.0

## 先试玩，再复核

完整解压 ZIP，打开 [index.html](index.html) 进入中文评审页。也可直接双击 [reference/cinderfruit.html](reference/cinderfruit.html) 启动游戏。无需安装、联网、登录或启动服务器。

点 **Start patrol**，沿圆心正上方按住鼠标，击中第一颗褐岩可得 100 分。触屏按住拖动。键盘用 ← → 或 A D 转向，空格发射。第二波起遇到紫晶时，普通射击会产生两块碎片，脉冲能一次清除。按 E 使用本波唯一一次脉冲，P 暂停，M 控制音效。

## 如何作为评测题使用

1. **发题**　只给答题方 [brief.md](brief.md) 和 [inputs/](inputs/) 文件夹。需要保留二者的相对位置。题面包含初始委托和两轮迭代，输入有 SVG 构图、45 行到达表及规则。
2. **留作参考**　[reference/](reference/) 存放参考代码和可离线直接运行的成品。[evidence/](evidence/) 记录本参考版本的截图、计数和测试。不要把这两个目录当成给答题方的输入。
3. **评分**　[rubric.csv](rubric.csv) 含 6 条视觉、13 条功能和 7 条定量判据。每项只有“是”和“否”，未检查时留空。每项满足全部陈述才判“是”。评审可打开 index.html 按项勾选并导出本地 JSON。关闭网页前请先导出，选择不会联网或自动保存。
4. **查授权**　[RIGHTS.md](RIGHTS.md) 列明来源、AI 制作方式、模型训练、评测和改写加工许可。

## 从干净目录构建

环境为 Node.js 24。全程只用系统内置模块，无需运行 npm install。以下命令从解压后的 `Cinderfruit-01226/` 执行。

```sh
node verify.mjs
cd reference
node build.mjs
node --test orbit.test.mjs acceptance.test.mjs
node replay.mjs
```

- `verify.mjs` 校验 SHA256SUMS.txt 中的文件。包内清单不包含它自身，ZIP 整包的校验值另随交付说明提供。
- 构建从 play.html、play.css、orbit.mjs、art.mjs、input.mjs 合成 cinderfruit.html。已有同名文件时，构建器会验证字节一致性并保留现有文件。要从零重建，将这五个输入和 build.mjs 复制到空目录，在该目录运行 `node build.mjs`。保留源文件原始换行。
- 运行测试时使用完整目录，因为 A01 会向上读取 inputs/arrivals.csv。原始六项测试可单独运行 `node --test orbit.test.mjs`。扩展八项检查列在 acceptance.test.mjs 中。合计应显示 14 个通过、0 个失败。
- `node replay.mjs` 对静置和固定瞄准两组输入进行逐步模拟。结果与预期不符时会中断，正常时输出 JSON。首轮清除 11 个目标获 2025 分，第二轮累计 34 个目标获 9300 分。

| 回放 | 结束步 | 剩余护盾 | 清除数 | 得分 |
| --- | ---: | ---: | ---: | ---: |
| 静置 | 637 | 0 | 0 | 0 |
| 固定瞄准，不用脉冲 | 3148 | 4 | 61 | 18000 |

45 个母体中有 8 枚紫晶，普通击碎它们额外产生 16 个碎片，因此固定瞄准的清除数是 61。实际玩家使用脉冲时不一定得到这一数字。

## 核验材料

- [tests.txt](evidence/tests.txt) 和 [replay.json](evidence/replay.json) 涵盖逻辑回归和两种确定性输入。
- [browser.json](evidence/browser.json) 记录 Chrome 1240×764、390×844 两种视口的离线界面检查。触屏通过浏览器模拟。手动观察可将浏览器缩放设为 100%。
- [controls.json](evidence/controls.json) 记录正常存储和模拟禁止存储的两轮实际时钟测试，包括声音开关、帮助、键盘、失焦事件、失败后重开。
- [ui-replay.json](evidence/ui-replay.json) 将相同策略转换为指针移动和空格事件，用固定动画时钟驱动原封不动的 HTML，记录八个界面检查点。最终画面见 [通关截图](evidence/desktop-win.jpg)。
- [触屏失败截图](evidence/phone-loss.jpg) 来自使用过射击与脉冲的交互测试，因此得分与静置回放不同。

测试使用 Node.js 24.24.0 及 Chrome 159。逻辑步数独立于显示帧率。系统字体、光栅化和背景闪烁允许细微差异。离线网页只在浏览器允许时保存本机最高分，受限环境下保留当次会话。
