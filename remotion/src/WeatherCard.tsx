import React from 'react';
import { useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import type { DayWeather } from './types';
import { WeatherIcon } from './Icons';
import { DAY_KO, DAY_EN } from './data';

interface WeatherCardProps {
  day: DayWeather;
  index: number;
  maxBarPct: number;
  minBarPct: number;
  cardW: number;
  cardH: number;
  isToday: boolean;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  day, index, maxBarPct, minBarPct, cardW, cardH, isToday,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const CARD_START = 28 + index * 10;
  const BAR_START  = CARD_START + 18;

  const cardProgress = spring({
    frame: frame - CARD_START,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.6 },
  });

  const barProgress = spring({
    frame: frame - BAR_START,
    fps,
    config: { damping: 22, stiffness: 90 },
  });

  const opacity    = interpolate(cardProgress, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' });
  const translateY = interpolate(cardProgress, [0, 1], [40, 0]);
  const scale      = interpolate(cardProgress, [0, 1], [0.86, 1]);

  const d = new Date(
    +day.date.slice(0, 4),
    +day.date.slice(4, 6) - 1,
    +day.date.slice(6, 8),
  );
  const dayIdx  = d.getDay();
  const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;

  // ── 섹션 높이 ──────────────────────────────────────────
  const HDR_H   = Math.round(cardH * 0.18);   // 헤더 (요일 + 날짜 + 오늘 뱃지)
  const ICON_H  = Math.round(cardH * 0.40);   // 아이콘 영역
  const COND_H  = Math.round(cardH * 0.10);   // 날씨 상태 텍스트
  const TEMP_H  = cardH - HDR_H - ICON_H - COND_H; // 나머지 = 온도 섹션

  const barPad  = cardW * 0.1;
  const barMaxW = cardW / 2 - barPad * 1.6;
  const barH    = Math.max(5, Math.round(TEMP_H * 0.055));
  const bigFont = Math.round(TEMP_H * 0.36);
  const iconSz  = Math.round(ICON_H * 0.74);

  const mxFill = barMaxW * (maxBarPct / 100) * barProgress;
  const mnFill = barMaxW * (minBarPct / 100) * barProgress;

  // ── 색상 팔레트 ────────────────────────────────────────
  const accentColor  = isToday ? '#FF5C2E' : '#1A9EDF';
  const accentColor2 = isToday ? '#FF9A00' : '#0070CC';
  const cardBg       = isToday
    ? 'rgba(255,252,248,0.94)'
    : 'rgba(255,255,255,0.90)';
  const cardShadow   = isToday
    ? '0 14px 44px rgba(255,85,30,0.20), 0 3px 10px rgba(0,0,0,0.08)'
    : '0 14px 44px rgba(0,100,180,0.14), 0 3px 10px rgba(0,0,0,0.06)';
  const cardBorder   = isToday
    ? '1.5px solid rgba(255,120,60,0.28)'
    : '1.5px solid rgba(255,255,255,0.85)';

  return (
    <div
      style={{
        width: cardW, height: cardH,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: 'center bottom',
        borderRadius: 18,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        background: cardBg,
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        boxShadow: cardShadow,
        border: cardBorder,
      }}
    >
      {/* ── 상단 컬러 액센트 라인 ── */}
      <div
        style={{
          height: 5,
          flexShrink: 0,
          background: `linear-gradient(90deg, ${accentColor}, ${accentColor2})`,
        }}
      />

      {/* ── 헤더: 요일 + 날짜 + 오늘 뱃지 ── */}
      <div
        style={{
          height: HDR_H,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `0 ${Math.round(cardW * 0.1)}px`,
        }}
      >
        {/* 요일 + 날짜 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
              fontSize:   Math.round(HDR_H * 0.40),
              fontWeight: 800,
              color:      '#0A2040',
              lineHeight: 1,
            }}
          >
            {DAY_KO[dayIdx]}요일
          </span>
          <span
            style={{
              fontFamily: 'sans-serif',
              fontSize:   Math.round(HDR_H * 0.28),
              color:      '#7AA0BC',
              lineHeight: 1,
            }}
          >
            {DAY_EN[dayIdx]}  {dateStr}
          </span>
        </div>

        {/* 오늘 뱃지 */}
        {isToday && (
          <div
            style={{
              background:   `linear-gradient(135deg, ${accentColor}, ${accentColor2})`,
              color:        'white',
              fontFamily:   "'Noto Sans KR', sans-serif",
              fontSize:     Math.round(HDR_H * 0.28),
              fontWeight:   700,
              padding:      `${Math.round(HDR_H * 0.12)}px ${Math.round(cardW * 0.1)}px`,
              borderRadius: 50,
              lineHeight:   1,
              boxShadow:    `0 3px 10px ${accentColor}55`,
            }}
          >
            오늘
          </div>
        )}
      </div>

      {/* ── 날씨 아이콘 ── */}
      <div
        style={{
          height: ICON_H,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isToday ? 'rgba(255,220,180,0.08)' : 'rgba(100,200,255,0.06)',
        }}
      >
        <WeatherIcon type={day.icon} size={iconSz} />
      </div>

      {/* ── 날씨 상태 텍스트 ── */}
      <div
        style={{
          height: COND_H,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderTop:   '1px solid rgba(0,80,160,0.07)',
          borderBottom: '1px solid rgba(0,80,160,0.07)',
        }}
      >
        <span
          style={{
            fontFamily: "'Noto Sans KR', sans-serif",
            fontSize:   Math.round(COND_H * 0.50),
            fontWeight: 600,
            color:      '#2A6090',
            letterSpacing: '0.01em',
          }}
        >
          {day.condition}
        </span>
      </div>

      {/* ── 온도 섹션 (최고 / 최저 좌우 분할) ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexShrink: 0,
        }}
      >
        {/* 최고 기온 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(TEMP_H * 0.12),
            background: 'rgba(255,100,0,0.055)',
            borderRight: '1px solid rgba(0,80,160,0.07)',
          }}
        >
          <span
            style={{
              fontFamily: "'Roboto Mono', 'Courier New', monospace",
              fontSize:   bigFont,
              fontWeight: 700,
              color:      '#E85000',
              lineHeight: 1,
            }}
          >
            {Math.round(day.tmx)}°
          </span>
          {/* 막대 */}
          <div
            style={{
              width: barMaxW, height: barH,
              borderRadius: barH / 2,
              background: 'rgba(0,0,0,0.07)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: mxFill, height: '100%',
                borderRadius: barH / 2,
                background: 'linear-gradient(90deg, #FF8C00, #FF4500)',
              }}
            />
          </div>
        </div>

        {/* 최저 기온 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Math.round(TEMP_H * 0.12),
            background: 'rgba(0,110,200,0.055)',
          }}
        >
          <span
            style={{
              fontFamily: "'Roboto Mono', 'Courier New', monospace",
              fontSize:   bigFont,
              fontWeight: 700,
              color:      '#0074CC',
              lineHeight: 1,
            }}
          >
            {Math.round(day.tmn)}°
          </span>
          {/* 막대 */}
          <div
            style={{
              width: barMaxW, height: barH,
              borderRadius: barH / 2,
              background: 'rgba(0,0,0,0.07)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: mnFill, height: '100%',
                borderRadius: barH / 2,
                background: 'linear-gradient(90deg, #0090DD, #00B8F0)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
