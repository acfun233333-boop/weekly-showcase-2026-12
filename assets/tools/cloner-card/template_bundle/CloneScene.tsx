import React from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  SIGNATURE_BOOK_FLOURISH_PATH,
  SIGNATURE_TITLE_CORE_PATH,
  SIGNATURE_TITLE_HALO_PATH,
} from "./signaturePaths";

export interface CloneSceneProps {
  title?: string;
  credit?: string;
  backgroundColor?: string;
  titleColor?: string;
  accent?: string;
  creditColor?: string;
  creditStartFrame?: number;
  creditFadeFrames?: number;
  fontFamily?: "LiuJianMaoCao" | "ZhiMangXing";
  showBookMotif?: boolean;
  useSignatureVector?: boolean;
}

export const DEFAULT_CLONE_PROPS: CloneSceneProps = {
  title: "我的哲学笔记",
  credit: "汤质作品",
  backgroundColor: "#000000",
  titleColor: "#F2EDE3",
  accent: "#B89E72",
  creditColor: "#A6A6A6",
  creditStartFrame: 58,
  creditFadeFrames: 10,
  fontFamily: "ZhiMangXing",
  showBookMotif: true,
  useSignatureVector: true,
};

export const CloneScene: React.FC<CloneSceneProps> = (incomingProps) => {
  const props = { ...DEFAULT_CLONE_PROPS, ...incomingProps };
  const frame = useCurrentFrame();

  const creditOpacity = interpolate(
    frame,
    [
      props.creditStartFrame ?? 58,
      (props.creditStartFrame ?? 58) + (props.creditFadeFrames ?? 10),
    ],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const fontUrlLiu = staticFile("fonts/LiuJianMaoCao-Regular.ttf");
  const fontUrlZhi = staticFile("fonts/ZhiMangXing-Regular.ttf");

  const activeFont =
    props.fontFamily === "LiuJianMaoCao"
      ? "'LiuJianMaoCaoCustom', 'KaiTi', serif"
      : "'ZhiMangXingCustom', 'KaiTi', serif";

  const isDefaultLockup =
    props.useSignatureVector !== false &&
    props.title === DEFAULT_CLONE_PROPS.title;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: props.backgroundColor,
        overflow: "hidden",
      }}
    >
      <style>
        {`
          @font-face {
            font-family: 'LiuJianMaoCaoCustom';
            src: url('${fontUrlLiu}') format('truetype');
            font-weight: 400;
            font-style: normal;
          }
          @font-face {
            font-family: 'ZhiMangXingCustom';
            src: url('${fontUrlZhi}') format('truetype');
            font-weight: 400;
            font-style: normal;
          }
        `}
      </style>

      {isDefaultLockup ? (
        <svg
          width={640}
          height={480}
          viewBox="0 0 640 480"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          <defs>
            <filter id="softHaloAA" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="0.7" />
            </filter>
            <filter id="softCoreAA" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="0.45" />
            </filter>
            <filter id="softGoldAA" x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation="0.55" />
            </filter>
          </defs>
          <path
            d={SIGNATURE_TITLE_HALO_PATH}
            fill={props.titleColor}
            fillRule="evenodd"
            opacity={0.46}
            filter="url(#softHaloAA)"
          />
          <path
            d={SIGNATURE_TITLE_CORE_PATH}
            fill={props.titleColor}
            fillRule="evenodd"
            opacity={0.98}
            filter="url(#softCoreAA)"
          />
          {props.showBookMotif && (
            <g transform="translate(-0.4, 0.55)">
              <path
                d={SIGNATURE_BOOK_FLOURISH_PATH}
                fill={props.accent}
                fillRule="evenodd"
                opacity={0.78}
                filter="url(#softGoldAA)"
              />
            </g>
          )}
        </svg>
      ) : (
        <>
          {/* Dynamic Calligraphy Title for Custom Commercial Variants */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 166,
              height: 98,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: activeFont,
              fontSize: 80,
              lineHeight: 1,
              letterSpacing: "1px",
              color: props.titleColor,
              whiteSpace: "nowrap",
              textShadow: "0 0 2px rgba(243, 238, 228, 0.16)",
            }}
          >
            {props.title}
          </div>

          {props.showBookMotif && (
            <svg
              width={640}
              height={480}
              viewBox="0 0 640 480"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
              }}
            >
              <path
                d={SIGNATURE_BOOK_FLOURISH_PATH}
                fill={props.accent}
                fillRule="evenodd"
              />
            </svg>
          )}
        </>
      )}

      {/* Minimalist Songti Author Credit */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 299.1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          opacity: creditOpacity,
          fontFamily: "'SimSun', 'STSong', 'Songti SC', serif",
          fontSize: 16,
          fontWeight: 400,
          letterSpacing: "5.1px",
          paddingLeft: "4.5px",
          color: props.creditColor,
        }}
      >
        {props.credit}
      </div>
    </AbsoluteFill>
  );
};
