# motion-generator（Windows + 开源本地音频链 + 横竖双画幅版）

> 基于 MIT 协议开源项目 [`xiaopu-ai/xiaopu-motion-generator`](https://github.com/xiaopu-ai/xiaopu-motion-generator) 二次开发改造。

**手里没有任何素材，只给 AI 一个主题，在 Windows / macOS / Linux 本机做出一条横屏（16:9）或竖屏（9:16）知识讲解动画视频。**

---

## 相比原版的 3 项核心改造

1. **全链路原生适配 Windows（兼容 macOS / Linux）**
   - 新增跨平台 Python 版 `scripts/task_queue.py`、`scripts/doctor.py`、`scripts/render.py`，彻底移除对 `bash` / `lockf` / `flock` / `/tmp/` 的硬依赖。
   - Windows 重任务排队支持原子目录锁 + `SetThreadExecutionState` 防闲置休眠 + ffmpeg 自动限线程防过热。
   - 修复所有脚本的 UTF-8 编码与 Windows `python3` 微软商店占位符坑。
2. **默认零费用开源/本地音频链（免 API Key 开箱即用）**
   - `scripts/tts.py` 默认 `--engine edge`（微软 Edge 免费神经语音，自动读取系统代理，支持 `--list-voices zh` 挑音色），同时完整保留 `--engine fish`（Fish Audio）。
   - `scripts/transcribe.py` 默认 `--engine whisper`（自动兼容 `faster-whisper` / `openai-whisper` 并复用本地 `~/.cache/whisper` 缓存模型），输出与原版 Scribe 100% 同构的逐字时间码 JSON，下游 `cues.py`、`timeline.py`、`wordAt()`、`tone_check.py` 全部无缝工作；同时保留 `--engine scribe`。
3. **横屏 16:9 + 竖屏 9:16 双画幅支持**
   - 新增 `template/src/kit/viewport.tsx`（`useViewport()`、`StageCanvas`、`PortraitSafeArea` 与抖音/小红书/视频号安全区定义）。
   - `SubsA`、`HudA`、`MarkA` 自动感知画幅，竖屏自动避开平台右侧互动栏与底部文案区。
   - `template/src/Root.tsx` 同时注册 `Main` / `Demo` / `StyleFrame`（1920×1080）与 `MainVertical` / `DemoVertical` / `StyleFrameVertical`（1080×1920），50 套现成 `library/` 效果库组件在竖屏里一键套壳即用，也支持在 `shots.ts` 中写专属 `PortraitEl` 原生竖屏镜头。
   - `scripts/cues.py` 新增 `--vertical` / `--aspect 9:16`，自动将单条字幕最大显示宽度从 16 字收紧为 11 字。

---

## 快速开始（Windows PowerShell）

### 1. 安装依赖
需要 Node ≥ 18、ffmpeg（含 libx264）、Python 3.9+：
```powershell
python -m pip install numpy pillow jieba edge-tts openai-whisper opencv-python-headless
```

### 2. 环境自检
```powershell
cd C:\Users\ZACH\5566\motion-generator
python scripts/doctor.py --project template
```

### 3. 预览模板与 50 套动效库
```powershell
cd C:\Users\ZACH\5566\motion-generator\template
npm install
npx remotion studio
```
在 Remotion Studio 左侧即可直接预览：
- `Main` / `Demo` / `StyleFrame`（16:9 横屏）
- `MainVertical` / `DemoVertical` / `StyleFrameVertical`（9:16 竖屏）
- `Library` 文件夹（50 套现成组件演示）

### 4. 开始做一期新视频
```powershell
$env:SK = "C:\Users\ZACH\5566\motion-generator"
$env:PROJ = "C:\Users\ZACH\5566\my-first-video"
Copy-Item -Recurse "$env:SK\template" "$env:PROJ"
cd "$env:PROJ"; npm install

# 合成口播 + 本地 Whisper 逐字对齐
python "$env:SK\scripts\task_queue.py" python "$env:SK\scripts\tts.py" --proj "$env:PROJ" --check
# 生成字幕（竖屏加 --vertical）
python "$env:SK\scripts\cues.py" --proj "$env:PROJ" --vertical
# 生成时间线 src/data.ts + src/words.ts
python "$env:SK\scripts\timeline.py" "$env:PROJ" --order "s01,s02"
# 渲染横屏 / 竖屏
python "$env:SK\scripts\render.py" --project "$env:PROJ" --composition Main --output out/landscape.mp4 --props='{"voice":true,"subs":true}'
python "$env:SK\scripts\render.py" --project "$env:PROJ" --composition MainVertical --output out/vertical.mp4 --props='{"voice":true,"subs":true}'
```

---

## 目录结构

```
motion-generator/
├── SKILL.md           # Agent 11 步执行规范（已注册至本机 Skills）
├── README.md
├── references/        # 12 篇实战规则（写稿、画面、动效、声音、合规、自查、工程坑）
├── scripts/           # 跨平台自动化脚本（queue/doctor/render/tts/transcribe/cues/timeline/mix/review...）
├── template/          # Remotion 双画幅工程 + 50 套动效库 + 153 音效 / 75 道具 / 18 字体
└── LICENSE            # MIT（保留原项目许可与素材来源登记）
```

## 许可说明

- 本仓库及上游 `xiaopu-ai/xiaopu-motion-generator` 均采用 **MIT License**。
- 模板依赖的 Remotion 另按 [Remotion License](https://www.remotion.dev/license) 授权。
- 内置字体、音效、道具图、贴图的各自来源与授权登记保留在 `template/public/library/` 各目录的 `README.md` / `SOURCES.md` 中。
