# Motion Cloner · Remotion 全自动视觉闭环动效复刻工厂

输入任意一条参考动效/信息图/产品宣传/SaaS UI 动画视频，利用 **取证拆解 → Remotion 代码生成 → 逐帧渲染 → 五维视觉量化差分 + 热力图评审 → 自动改代码进化** 闭环，把参考片 1:1 复刻为**可一键换文案/配色的参数化商业模板**。

## 为什么这套方案特别吃香（尤其在拥有充裕 Agent 额度时）
- **100% 本地免费渲染**：基于本地 Remotion + Chrome (`gl=angle`) + ffmpeg，零外部生成平台排队与风控，想迭代 20 轮就迭代 20 轮。
- **防作弊五维视觉评分**：`diff_eval.py` 综合 `SSIM (33%)`、`前景掩码色彩匹配 (28%)`、`Canny 边缘布局对齐 (22%)`、`LAB 色盘分布 (17%)` 与 `帧间时序动量 (10%)`，并定位最差的 3×3 空间区域，防止“大面积纯黑背景骗高分”。
- **三联对照图直接喂给视觉 Agent**：每轮自动生成 `原片(10%网格) | 复刻片(10%网格) | LAB 差分热力图`，评审 Agent 可以直接报出精确坐标与色值误差。
- **自动存档最佳版本 + 一键产出商业变体**：每轮自动维护 `best/` 最高分快照；最终自动导出 1:1 复刻成片、左右 A/B 动态对比视频、一键换品牌文案的变体视频，以及交互式 `evolution_report.html`。

## 快速开始（Windows PowerShell）

### 1. 初始化一个新复刻任务
```powershell
python "C:\Users\ZACH\5566\motion-cloner\scripts\init_job.py" `
  --video "C:\path\to\reference.mp4" `
  --job-dir "C:\Users\ZACH\5566\motion-cloner\jobs\my_clip"
```

### 2. 每轮评估打分与生成三联热力图
```powershell
python "C:\Users\ZACH\5566\motion-cloner\scripts\diff_eval.py" `
  --job-dir "C:\Users\ZACH\5566\motion-cloner\jobs\my_clip" `
  --round 1 --scale 0.5 --note "初始结构与色盘"
```

### 3. 导出成片、A/B 对比视频、复用模板与进化报告
```powershell
python "C:\Users\ZACH\5566\motion-cloner\scripts\export_template.py" `
  --job-dir "C:\Users\ZACH\5566\motion-cloner\jobs\my_clip" `
  --custom-props "C:\path\to\custom_props.json"
```

### 4. 无人值守挂机多轮自动进化（调用 Codex CLI）
```powershell
python "C:\Users\ZACH\5566\motion-cloner\scripts\run_loop.py" `
  --video "C:\path\to\reference.mp4" `
  --job-dir "C:\Users\ZACH\5566\motion-cloner\jobs\my_clip" `
  --max-rounds 15 --target-score 92 --driver codex
```

完整 Agent 操作规范见 [SKILL.md](./SKILL.md)。
