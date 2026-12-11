import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface CloneSceneProps {
  title?: string;
  tabs?: string[];
  activeTabIndex?: number;
  value?: number;
  prefix?: string;
  decimals?: number;
  pill?: string;
  pillUp?: boolean;
  caption?: string;
  values?: number[];
  minY?: number;
  maxY?: number;
  xLabels?: string[];
  yLabels?: string[];
  accent?: string;
  background?: string;
  cardBg?: string;
}

export const DEFAULT_CLONE_PROPS: CloneSceneProps = {
  title: "Performance over time",
  tabs: ["Revenue", "Orders", "AOV"],
  activeTabIndex: 0,
  value: 48290,
  prefix: "$",
  decimals: 2,
  pill: "+$1,840.20 (+3.96%)",
  pillUp: true,
  caption: "Last 30D",
  values: [12, 14, 13.2, 18, 16.5, 22, 21, 27, 25.5, 33, 31, 38, 45, 48.3],
  minY: 8.5,
  maxY: 50.5,
  xLabels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  yLabels: ["$60k", "$45k", "$30k", "$15k", "0"],
  accent: "#FF4F9A",
  background: "#030305",
  cardBg: "#121116",
};

interface Pt {
  x: number;
  y: number;
}

function buildSmoothPath(pts: Pt[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const tension = 0.2;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

function sampleCubicCurve(pts: Pt[], t: number): Pt {
  const clamped = Math.max(0, Math.min(1, t));
  const n = pts.length - 1;
  if (n <= 0) return pts[0] ?? { x: 0, y: 0 };
  const exact = clamped * n;
  const i = Math.min(n - 1, Math.floor(exact));
  const u = exact - i;

  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n, i + 2)];
  const tension = 0.2;
  const cp1x = p1.x + (p2.x - p0.x) * tension;
  const cp1y = p1.y + (p2.y - p0.y) * tension;
  const cp2x = p2.x - (p3.x - p1.x) * tension;
  const cp2y = p2.y - (p3.y - p1.y) * tension;

  const omt = 1 - u;
  const x =
    omt * omt * omt * p1.x +
    3 * omt * omt * u * cp1x +
    3 * omt * u * u * cp2x +
    u * u * u * p2.x;
  const y =
    omt * omt * omt * p1.y +
    3 * omt * omt * u * cp1y +
    3 * omt * u * u * cp2y +
    u * u * u * p2.y;
  return { x, y };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [18, 17, 22];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function formatNumber(n: number, decimals: number): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export const CloneScene: React.FC<CloneSceneProps> = (rawProps) => {
  const props = { ...DEFAULT_CLONE_PROPS, ...rawProps };
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const values = props.values ?? DEFAULT_CLONE_PROPS.values!;
  const autoMin = Math.min(...values);
  const autoMax = Math.max(...values);
  const minY = props.minY ?? autoMin - (autoMax - autoMin) * 0.1;
  const maxY = props.maxY ?? autoMax + (autoMax - autoMin) * 0.06;
  const spanY = Math.max(1e-6, maxY - minY);

  const accent = props.accent ?? "#FF4F9A";
  const bg = props.background ?? "#030305";
  const cardBg = props.cardBg ?? "#121116";
  const tabs = props.tabs ?? ["Revenue", "Orders", "AOV"];
  const activeTab = props.activeTabIndex ?? 0;
  const xLabels = props.xLabels ?? ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const yLabels = props.yLabels ?? ["$60k", "$45k", "$30k", "$15k", "0"];

  // Phase 1: Line draws across frames 3..61
  const drawProgress = interpolate(frame, [3, 8, 27, 54, 61], [0, 0.048, 0.322, 0.945, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Card geometry aligned to 10%-grid measurements
  const cardW = Math.round(width * 0.80);
  const cardH = Math.round(height * 0.738);
  const cardX = Math.round((width - cardW) / 2);
  const cardY = Math.round(height * 0.136);

  // Inner chart plot box matched to Ref gridlines
  const plotLeft = 44;
  const plotRight = cardW - 180;
  const plotTop = 336;
  const plotBottom = cardH - 92;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const pts: Pt[] = values.map((v, i) => ({
    x: plotLeft + (plotW * i) / Math.max(1, values.length - 1),
    y: plotBottom - ((Math.max(minY, Math.min(maxY, v)) - minY) / spanY) * plotH,
  }));

  const curvePath = buildSmoothPath(pts);
  const areaPath = `${curvePath} L ${pts[pts.length - 1].x.toFixed(2)} ${plotBottom.toFixed(2)} L ${pts[0].x.toFixed(2)} ${plotBottom.toFixed(2)} Z`;

  // Dense arc-length parameterization so head dot tracks strokeDashoffset accurately
  const SAMPLES = 180;
  const densePts: Pt[] = [];
  const cumLen: number[] = [0];
  for (let s = 0; s <= SAMPLES; s++) {
    const p = sampleCubicCurve(pts, s / SAMPLES);
    densePts.push(p);
    if (s > 0) {
      const prev = densePts[s - 1];
      cumLen.push(cumLen[s - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
    }
  }
  const totalLen = cumLen[cumLen.length - 1] || 1;
  const targetLen = drawProgress * totalLen;
  let headPt = densePts[0];
  for (let s = 1; s <= SAMPLES; s++) {
    if (cumLen[s] >= targetLen || s === SAMPLES) {
      const seg = cumLen[s] - cumLen[s - 1];
      const frac = seg > 0 ? (targetLen - cumLen[s - 1]) / seg : 0;
      headPt = {
        x: densePts[s - 1].x + (densePts[s].x - densePts[s - 1].x) * frac,
        y: densePts[s - 1].y + (densePts[s].y - densePts[s - 1].y) * frac,
      };
      break;
    }
  }
  const dashOffset = totalLen * (1 - drawProgress);

  // Continuous camera zoom-out & pan calibrated across all keyframes (f8, f27, f54, f81, f105)
  const zoomScale = interpolate(frame, [0, 8, 27, 54, 66, 81, 104], [1.56, 1.55, 1.50, 1.36, 1.32, 1.138, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camTx = interpolate(frame, [0, 8, 27, 54, 66, 81, 102], [350, 326, 160, -176, -185, 8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const camTy = interpolate(frame, [0, 8, 27, 54, 66, 81, 102], [-148, -142, -102, 12, 22, 0, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const reveal = interpolate(frame, [66, 104], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const cardOpacity = interpolate(frame, [66, 82], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const areaOpacity = interpolate(frame, [68, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // KPI count-up
  const countT = interpolate(frame, [54, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const countProgress = countT >= 1 ? 1 : 1 - Math.pow(1 - countT, 7.8);
  const displayValue = (props.value ?? 48290) * countProgress;

  const [cR, cG, cB] = hexToRgb(cardBg);
  const fontStack = 'Arial, "Helvetica Neue", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        fontFamily: fontStack,
        overflow: "hidden",
      }}
    >
      {/* Subtle top ambient glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse 60% 35% at 50% 0%, rgba(255,255,255,0.03) 0%, transparent 72%)",
        }}
      />

      {/* Camera wrapper */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${camTx}px, ${camTy}px) scale(${zoomScale})`,
          transformOrigin: "50% 50%",
        }}
      >
        {/* Main dashboard card */}
        <div
          style={{
            position: "absolute",
            left: cardX,
            top: cardY,
            width: cardW,
            height: cardH,
            borderRadius: 20,
            backgroundColor: `rgba(${cR}, ${cG}, ${cB}, ${cardOpacity})`,
            border: `1px solid rgba(255, 255, 255, ${0.075 * cardOpacity})`,
            boxShadow: cardOpacity > 0.01 ? `0 24px 72px rgba(0,0,0,${0.55 * cardOpacity})` : "none",
            boxSizing: "border-box",
          }}
        >
          {/* Header Row */}
          <div
            style={{
              position: "absolute",
              left: plotLeft,
              right: 32,
              top: 40,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: cardOpacity,
            }}
          >
            <div style={{ color: "#ECEAF2", fontSize: 22, fontWeight: 600, letterSpacing: -0.1 }}>
              {props.title}
            </div>
            <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
              {tabs.map((tab, i) => {
                const isActive = i === activeTab;
                return (
                  <div
                    key={tab}
                    style={{
                      position: "relative",
                      color: isActive ? "#FFFFFF" : "#6D6A79",
                      fontSize: 16,
                      fontWeight: isActive ? 600 : 500,
                      paddingBottom: 7,
                    }}
                  >
                    {tab}
                    {isActive && (
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          height: 2,
                          borderRadius: 2,
                          backgroundColor: accent,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* KPI Value + Pill + Caption */}
          <div
            style={{
              position: "absolute",
              left: plotLeft,
              top: 117,
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: cardOpacity,
            }}
          >
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 64,
                fontWeight: 700,
                letterSpacing: 0.1,
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {props.prefix}
              {formatNumber(displayValue, props.decimals ?? 2)}
            </div>
            {props.pill && (
              <div
                style={{
                  backgroundColor: props.pillUp ? "rgba(24, 168, 114, 0.16)" : "rgba(239, 68, 68, 0.16)",
                  border: `1px solid ${props.pillUp ? "rgba(56, 224, 155, 0.28)" : "rgba(248, 113, 113, 0.28)"}`,
                  color: props.pillUp ? "#3AE39C" : "#F87171",
                  borderRadius: 999,
                  padding: "6px 15px",
                  fontSize: 16,
                  fontWeight: 600,
                  marginTop: 4,
                }}
              >
                {props.pill}
              </div>
            )}
            {props.caption && (
              <div style={{ color: "#767384", fontSize: 16, fontWeight: 500, marginTop: 4 }}>
                {props.caption}
              </div>
            )}
          </div>

          {/* SVG Chart Layer */}
          <svg
            width={cardW}
            height={cardH}
            viewBox={`0 0 ${cardW} ${cardH}`}
            style={{ position: "absolute", inset: 0, overflow: "visible" }}
          >
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
                <stop offset="72%" stopColor={accent} stopOpacity="0.06" />
                <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
              </linearGradient>
              <filter id="pinkGlow" x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="9" result="blur1" />
                <feGaussianBlur stdDeviation="3" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <radialGradient id="headHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="28%" stopColor={accent} stopOpacity="0.92" />
                <stop offset="68%" stopColor={accent} stopOpacity="0.3" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Horizontal Gridlines & Right Y-Axis Labels */}
            <g opacity={cardOpacity}>
              {yLabels.map((label, i) => {
                const gy = plotTop + (plotH * i) / Math.max(1, yLabels.length - 1);
                return (
                  <g key={label}>
                    <line
                      x1={plotLeft}
                      y1={gy}
                      x2={plotRight}
                      y2={gy}
                      stroke="rgba(255,255,255,0.065)"
                      strokeWidth={1}
                    />
                    <text
                      x={plotRight + 16}
                      y={gy - 6}
                      fill="#6C6978"
                      fontSize={15}
                      fontWeight={500}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Labels */}
              {xLabels.map((label, i) => {
                const gx = plotLeft + (plotW * i) / Math.max(1, xLabels.length - 1);
                return (
                  <text
                    key={label}
                    x={gx}
                    y={plotBottom + 32}
                    fill="#6C6978"
                    fontSize={15}
                    fontWeight={500}
                    textAnchor={i === 0 ? "start" : i === xLabels.length - 1 ? "end" : "middle"}
                  >
                    {label}
                  </text>
                );
              })}
            </g>

            {/* Area Fill Under Curve */}
            <path d={areaPath} fill="url(#areaGrad)" opacity={areaOpacity} />

            {/* Glowing Main Stroke */}
            <path
              d={curvePath}
              fill="none"
              stroke={accent}
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={totalLen}
              strokeDashoffset={dashOffset}
              filter="url(#pinkGlow)"
            />
            {/* Bright Inner Core */}
            <path
              d={curvePath}
              fill="none"
              stroke="#FFD8EA"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={totalLen}
              strokeDashoffset={dashOffset}
              opacity={0.92}
            />

            {/* Glowing Leading Dot */}
            {drawProgress > 0.005 && (
              <g>
                <circle
                  cx={headPt.x}
                  cy={headPt.y}
                  r={interpolate(reveal, [0, 1], [30, 18])}
                  fill="url(#headHalo)"
                />
                <circle
                  cx={headPt.x}
                  cy={headPt.y}
                  r={interpolate(reveal, [0, 1], [9, 6])}
                  fill={accent}
                />
                <circle
                  cx={headPt.x}
                  cy={headPt.y}
                  r={interpolate(reveal, [0, 1], [4, 3])}
                  fill="#FFF2F8"
                />
              </g>
            )}
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
