import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
} from 'remotion';

interface CloudProps {
  cx: number; cy: number; scale: number; opacity: number;
}

const Cloud: React.FC<CloudProps> = ({ cx, cy, scale, opacity }) => (
  <g transform={`translate(${cx},${cy}) scale(${scale})`} opacity={opacity}>
    <ellipse cx="0"   cy="18"  rx="60" ry="32" fill="white" />
    <ellipse cx="-42" cy="24"  rx="40" ry="26" fill="white" />
    <ellipse cx="44"  cy="22"  rx="46" ry="28" fill="white" />
    <ellipse cx="-12" cy="-2"  rx="50" ry="34" fill="white" />
    <ellipse cx="22"  cy="0"   rx="40" ry="28" fill="white" />
    <rect x="-98" y="22" width="196" height="28" fill="white" />
    {/* 구름 상단 부드러운 하이라이트 */}
    <ellipse cx="-5" cy="-8" rx="28" ry="14" fill="rgba(255,255,255,0.55)" />
  </g>
);

interface SunProps {
  cx: number; cy: number; radius: number;
  frame: number; duration: number;
}

const Sun: React.FC<SunProps> = ({ cx, cy, radius, frame, duration }) => {
  const rayRot = interpolate(frame, [0, duration], [0, 25]);

  const rays = Array.from({ length: 18 }, (_, i) => {
    const baseAngle = (i / 18) * 360 + rayRot;
    const rad = (baseAngle * Math.PI) / 180;
    const isLong = i % 3 === 0;
    const r1 = radius + 12;
    const r2 = isLong ? radius + 38 : (i % 3 === 1 ? radius + 26 : radius + 20);
    return { rad, r1, r2, width: isLong ? 5 : 3, opacity: isLong ? 0.9 : 0.65 };
  });

  const sunScale = interpolate(frame, [5, 45], [0.3, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const sunOpacity = interpolate(frame, [5, 35], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <g transform={`translate(${cx},${cy}) scale(${sunScale})`} opacity={sunOpacity}>
      {/* 넓은 글로우 레이어들 */}
      <circle cx="0" cy="0" r={radius * 3.5} fill="rgba(255,230,50,0.07)" />
      <circle cx="0" cy="0" r={radius * 2.6} fill="rgba(255,220,0,0.10)" />
      <circle cx="0" cy="0" r={radius * 1.9} fill="rgba(255,210,0,0.16)" />
      <circle cx="0" cy="0" r={radius * 1.45} fill="rgba(255,220,50,0.22)" />

      {/* 광선 */}
      {rays.map(({ rad, r1, r2, width, opacity }, i) => (
        <line
          key={i}
          x1={Math.cos(rad) * r1} y1={Math.sin(rad) * r1}
          x2={Math.cos(rad) * r2} y2={Math.sin(rad) * r2}
          stroke="#FFD000"
          strokeWidth={width}
          strokeLinecap="round"
          opacity={opacity}
        />
      ))}

      {/* 태양 본체 */}
      <circle cx="0" cy="0" r={radius} fill="url(#sunGrad)" />
      {/* 하이라이트 */}
      <circle cx={-radius * 0.3} cy={-radius * 0.32} r={radius * 0.22} fill="rgba(255,255,200,0.55)" />
      <circle cx={-radius * 0.15} cy={-radius * 0.15} r={radius * 0.08} fill="rgba(255,255,255,0.45)" />

      <defs>
        <radialGradient id="sunGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#FFF0A0" />
          <stop offset="40%"  stopColor="#FFE030" />
          <stop offset="100%" stopColor="#FFAA00" />
        </radialGradient>
      </defs>
    </g>
  );
};

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const bgOpacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  const cloudDrift   = interpolate(frame, [0, durationInFrames], [0, 110]);
  const bgCloudDrift = interpolate(frame, [0, durationInFrames], [0,  50]);

  return (
    <AbsoluteFill>
      {/* 밝고 선명한 하늘 그라디언트 */}
      <AbsoluteFill
        style={{
          opacity: bgOpacity,
          background:
            'linear-gradient(180deg,' +
            '#1A9EDF  0%,' +
            '#34B8F0 15%,' +
            '#62CBF5 32%,' +
            '#90D9F7 52%,' +
            '#B8E8FA 72%,' +
            '#D8F2FD 88%,' +
            '#EDF8FE 100%)',
        }}
      />

      {/* SVG: 해 + 구름 + 광효과 */}
      <AbsoluteFill style={{ opacity: bgOpacity }}>
        <svg
          width={width} height={height}
          xmlns="http://www.w3.org/2000/svg"
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* 지평선 대기광 */}
          <ellipse
            cx={width * 0.5} cy={height * 0.95}
            rx={width * 0.8} ry={height * 0.35}
            fill="rgba(200,235,255,0.32)"
          />

          {/* 햇살 부채꼴 — 태양 위치에서 방사 */}
          {[-28, -14, 0, 14, 28].map((deg, i) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const len = Math.hypot(width, height) * 1.2;
            const ox = width * 0.82;
            const oy = height * 0.13;
            return (
              <line
                key={i}
                x1={ox} y1={oy}
                x2={ox + Math.cos(rad) * len}
                y2={oy + Math.sin(rad) * len}
                stroke="rgba(255,240,120,0.055)"
                strokeWidth={80 - i * 4}
              />
            );
          })}

          {/* 해 */}
          <Sun
            cx={width * 0.82} cy={height * 0.13}
            radius={height * 0.075}
            frame={frame}
            duration={durationInFrames}
          />

          {/* 원거리 구름 */}
          <g transform={`translate(${bgCloudDrift}, 0)`}>
            <Cloud cx={150}         cy={height * 0.11}  scale={2.2}  opacity={0.35} />
            <Cloud cx={width * 0.6} cy={height * 0.08}  scale={2.8}  opacity={0.28} />
            <Cloud cx={width * 1.1} cy={height * 0.13}  scale={2.0}  opacity={0.32} />
          </g>

          {/* 전경 구름 */}
          <g transform={`translate(${cloudDrift}, 0)`}>
            <Cloud cx={-60}          cy={height * 0.15}  scale={1.2}  opacity={0.94} />
            <Cloud cx={width * 0.3}  cy={height * 0.19}  scale={0.92} opacity={0.90} />
            <Cloud cx={width * 0.65} cy={height * 0.14}  scale={1.4}  opacity={0.92} />
            <Cloud cx={width * 0.96} cy={height * 0.17}  scale={1.0}  opacity={0.88} />
          </g>

          {/* 하단 빛 블러 효과 */}
          <rect
            x={0} y={height * 0.8}
            width={width} height={height * 0.2}
            fill="rgba(220,245,255,0.22)"
          />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
