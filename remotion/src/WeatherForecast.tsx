import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  getInputProps,
} from 'remotion';
import { Background } from './Background';
import { WeatherCard } from './WeatherCard';
import { SAMPLE_WEATHER } from './data';
import type { WeatherVideoProps } from './types';

function calcBarPcts(weather: WeatherVideoProps['weather']) {
  const all = weather.flatMap((d) => [d.tmn, d.tmx]);
  const globalMin = Math.min(...all) - 1;
  const globalMax = Math.max(...all) + 1;
  const range = globalMax - globalMin || 1;
  return weather.map((d) => ({
    maxPct: ((d.tmx - globalMin) / range) * 100,
    minPct: ((d.tmn - globalMin) / range) * 100,
  }));
}

function todayString(): string {
  const now = new Date();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')} (${days[now.getDay()]})`;
}

export const WeatherForecast: React.FC<WeatherVideoProps> = (props) => {
  const inputProps = getInputProps() as Partial<WeatherVideoProps>;
  const weather = inputProps.weather ?? props.weather ?? SAMPLE_WEATHER;
  const city    = inputProps.city    ?? props.city    ?? '서울';

  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const barPcts = calcBarPcts(weather);

  // ── 레이아웃 치수 ──────────────────────────────────────
  const PAD_X    = Math.round(width * 0.028);
  const TITLE_H  = Math.round(height * 0.14);
  const CARD_GAP = Math.round(width * 0.009);
  const totalW   = width - PAD_X * 2;
  const cardW    = Math.floor((totalW - CARD_GAP * (weather.length - 1)) / weather.length);
  const cardH    = height - TITLE_H - Math.round(height * 0.025) * 2;

  // ── 타이틀 애니메이션 ──────────────────────────────────
  const titleProg = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 100 } });
  const titleY    = interpolate(titleProg, [0, 1], [-(TITLE_H + 20), 0]);
  const titleOp   = interpolate(titleProg, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' });

  // ── 배경 페이드인 ──────────────────────────────────────
  const overlayOp = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  const cityBadgeProg = spring({ frame: frame - 20, fps, config: { damping: 16, stiffness: 120 } });
  const cityBadgeOp   = interpolate(cityBadgeProg, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' });
  const cityBadgeX    = interpolate(cityBadgeProg, [0, 1], [20, 0]);

  return (
    <AbsoluteFill>
      {/* 배경 */}
      <Background />

      {/* 밝은 그라디언트 오버레이 */}
      <AbsoluteFill
        style={{
          opacity: overlayOp,
          background:
            'linear-gradient(180deg,' +
            'rgba(255,255,255,0.06) 0%,' +
            'rgba(200,235,255,0.04) 50%,' +
            'rgba(180,225,255,0.10) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── 타이틀 바 ── */}
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, width: '100%',
          height: TITLE_H,
          transform: `translateY(${titleY}px)`,
          opacity: titleOp,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `0 ${PAD_X}px`,
          // 밝고 깨끗한 반투명 흰색 바
          background: 'rgba(255,255,255,0.55)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.7)',
          boxShadow: '0 4px 24px rgba(0,80,160,0.10)',
        }}
      >
        {/* 좌측: 제목 + 지역 뱃지 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: Math.round(TITLE_H * 0.3) }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span
              style={{
                fontFamily: "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
                fontSize:   Math.round(TITLE_H * 0.44),
                fontWeight: 900,
                color:      '#032A52',
                lineHeight: 1,
                letterSpacing: '-0.02em',
              }}
            >
              날씨 예보
            </span>
            <span
              style={{
                fontFamily: "'Noto Sans KR', sans-serif",
                fontSize:   Math.round(TITLE_H * 0.22),
                fontWeight: 400,
                color:      '#4A7A9A',
                lineHeight: 1,
              }}
            >
              기상청 단기예보
            </span>
          </div>

          {/* 지역 뱃지 */}
          <div
            style={{
              opacity: cityBadgeOp,
              transform: `translateX(${cityBadgeX}px)`,
              background: 'linear-gradient(135deg, #1A9EDF, #0070CC)',
              color: 'white',
              fontFamily: "'Noto Sans KR', sans-serif",
              fontSize:   Math.round(TITLE_H * 0.26),
              fontWeight: 700,
              padding: `${Math.round(TITLE_H * 0.12)}px ${Math.round(TITLE_H * 0.28)}px`,
              borderRadius: 50,
              lineHeight: 1,
              boxShadow: '0 3px 12px rgba(0,100,180,0.30)',
            }}
          >
            {city}
          </div>
        </div>

        {/* 우측: 날짜 */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 4,
          }}
        >
          <span
            style={{
              fontFamily: "'Noto Sans KR', sans-serif",
              fontSize:   Math.round(TITLE_H * 0.26),
              fontWeight: 600,
              color:      '#1A5080',
              lineHeight: 1,
            }}
          >
            {todayString()}
          </span>
          <span
            style={{
              fontFamily: "'Noto Sans KR', sans-serif",
              fontSize:   Math.round(TITLE_H * 0.18),
              fontWeight: 400,
              color:      '#6A9AB8',
              lineHeight: 1,
            }}
          >
            {weather.length}일 예보
          </span>
        </div>
      </div>

      {/* ── 날씨 카드 컨테이너 ── */}
      <div
        style={{
          position: 'absolute',
          top:    TITLE_H + Math.round(height * 0.025),
          left:   PAD_X,
          display: 'flex',
          gap:    CARD_GAP,
          alignItems: 'flex-start',
        }}
      >
        {weather.map((day, i) => (
          <WeatherCard
            key={day.date}
            day={day}
            index={i}
            maxBarPct={barPcts[i].maxPct}
            minBarPct={barPcts[i].minPct}
            cardW={cardW}
            cardH={cardH}
            isToday={i === 0}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
