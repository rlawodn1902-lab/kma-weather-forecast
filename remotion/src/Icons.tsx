import React from 'react';
import type { IconType } from './types';

interface IconProps { size: number }

const Sunny: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <radialGradient id="sunCore" cx="38%" cy="38%" r="62%">
        <stop offset="0%"   stopColor="#FFF5A0" />
        <stop offset="45%"  stopColor="#FFD600" />
        <stop offset="100%" stopColor="#FFA800" />
      </radialGradient>
    </defs>
    {/* 외부 글로우 */}
    <circle cx="40" cy="40" r="30" fill="rgba(255,210,0,0.14)" />
    <circle cx="40" cy="40" r="24" fill="rgba(255,220,0,0.22)" />
    {/* 광선 */}
    <g strokeLinecap="round">
      <line x1="40" y1="5"  x2="40" y2="17" stroke="#FFD000" strokeWidth="5" />
      <line x1="40" y1="63" x2="40" y2="75" stroke="#FFD000" strokeWidth="5" />
      <line x1="5"  y1="40" x2="17" y2="40" stroke="#FFD000" strokeWidth="5" />
      <line x1="63" y1="40" x2="75" y2="40" stroke="#FFD000" strokeWidth="5" />
      <line x1="14" y1="14" x2="22" y2="22" stroke="#FFD000" strokeWidth="4" opacity="0.85" />
      <line x1="58" y1="58" x2="66" y2="66" stroke="#FFD000" strokeWidth="4" opacity="0.85" />
      <line x1="66" y1="14" x2="58" y2="22" stroke="#FFD000" strokeWidth="4" opacity="0.85" />
      <line x1="22" y1="58" x2="14" y2="66" stroke="#FFD000" strokeWidth="4" opacity="0.85" />
    </g>
    {/* 태양 */}
    <circle cx="40" cy="40" r="17" fill="url(#sunCore)" />
    <circle cx="34" cy="34" r="5"  fill="rgba(255,255,200,0.55)" />
  </svg>
);

const PartlyCloudy: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <radialGradient id="sunSmall" cx="38%" cy="38%" r="62%">
        <stop offset="0%"   stopColor="#FFF5A0" />
        <stop offset="100%" stopColor="#FFB800" />
      </radialGradient>
      <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#D6EEFF" />
      </linearGradient>
    </defs>
    {/* 태양 */}
    <circle cx="27" cy="30" r="13" fill="url(#sunSmall)" />
    <circle cx="23" cy="26" r="4"  fill="rgba(255,255,200,0.6)" />
    <g stroke="#FFD000" strokeLinecap="round" strokeWidth="3.5">
      <line x1="27" y1="8"  x2="27" y2="15" />
      <line x1="5"  y1="30" x2="12" y2="30" />
      <line x1="12" y1="15" x2="17" y2="20" />
      <line x1="42" y1="15" x2="37" y2="20" />
      <line x1="27" y1="52" x2="27" y2="45" opacity="0.4" />
    </g>
    {/* 구름 */}
    <ellipse cx="50" cy="55" rx="23" ry="14" fill="url(#cloudGrad)" />
    <circle  cx="33" cy="55" r="13"          fill="url(#cloudGrad)" />
    <circle  cx="52" cy="44" r="17"          fill="url(#cloudGrad)" />
    <circle  cx="37" cy="45" r="11"          fill="url(#cloudGrad)" />
    {/* 하이라이트 */}
    <ellipse cx="48" cy="40" rx="10" ry="5.5" fill="rgba(255,255,255,0.75)" />
  </svg>
);

const Cloudy: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <linearGradient id="cloudGray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stopColor="#BCDCEF" />
        <stop offset="100%" stopColor="#98C0D8" />
      </linearGradient>
    </defs>
    {/* 뒷 구름 (연하게) */}
    <ellipse cx="52" cy="48" rx="25" ry="15" fill="rgba(165,205,228,0.6)" />
    <circle  cx="32" cy="48" r="13"          fill="rgba(165,205,228,0.6)" />
    {/* 앞 구름 */}
    <circle  cx="52" cy="36" r="20"          fill="url(#cloudGray)" />
    <circle  cx="34" cy="37" r="14"          fill="url(#cloudGray)" />
    <ellipse cx="50" cy="50" rx="24" ry="14" fill="url(#cloudGray)" />
    <circle  cx="30" cy="50" r="13"          fill="url(#cloudGray)" />
    {/* 하이라이트 */}
    <ellipse cx="46" cy="31" rx="11" ry="6" fill="rgba(255,255,255,0.55)" />
    <ellipse cx="32" cy="34" rx="6"  ry="3" fill="rgba(255,255,255,0.45)" />
  </svg>
);

const Rain: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <linearGradient id="rainCloud" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stopColor="#A0BFD4" />
        <stop offset="100%" stopColor="#7FA4BC" />
      </linearGradient>
    </defs>
    {/* 구름 */}
    <ellipse cx="48" cy="37" rx="22" ry="13" fill="url(#rainCloud)" />
    <circle  cx="31" cy="37" r="11"          fill="url(#rainCloud)" />
    <circle  cx="50" cy="29" r="16"          fill="url(#rainCloud)" />
    <circle  cx="35" cy="29" r="11"          fill="url(#rainCloud)" />
    <ellipse cx="45" cy="24" rx="10" ry="5.5" fill="rgba(255,255,255,0.4)" />
    {/* 빗방울 선 */}
    <g stroke="#2196F3" strokeWidth="4" strokeLinecap="round">
      <line x1="24" y1="53" x2="19" y2="67" />
      <line x1="38" y1="54" x2="33" y2="68" />
      <line x1="52" y1="53" x2="47" y2="67" />
    </g>
    {/* 빗방울 끝 */}
    <g fill="#2196F3">
      <circle cx="19" cy="70" r="3" />
      <circle cx="33" cy="71" r="3" />
      <circle cx="47" cy="70" r="3" />
    </g>
  </svg>
);

const Snow: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <linearGradient id="snowCloud" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stopColor="#A8C8E0" />
        <stop offset="100%" stopColor="#88AEC8" />
      </linearGradient>
    </defs>
    {/* 구름 */}
    <ellipse cx="48" cy="37" rx="22" ry="13" fill="url(#snowCloud)" />
    <circle  cx="31" cy="37" r="11"          fill="url(#snowCloud)" />
    <circle  cx="50" cy="29" r="16"          fill="url(#snowCloud)" />
    <circle  cx="35" cy="29" r="11"          fill="url(#snowCloud)" />
    <ellipse cx="45" cy="24" rx="10" ry="5.5" fill="rgba(255,255,255,0.45)" />
    {/* 눈송이 — 더 밝고 선명하게 */}
    <g fill="#5EB8E8">
      <circle cx="23" cy="57" r="5"   />
      <circle cx="37" cy="63" r="5"   />
      <circle cx="52" cy="57" r="5"   />
      <circle cx="30" cy="71" r="4"   />
      <circle cx="45" cy="71" r="4"   />
    </g>
    <g fill="white" opacity="0.8">
      <circle cx="23" cy="57" r="2.5" />
      <circle cx="37" cy="63" r="2.5" />
      <circle cx="52" cy="57" r="2.5" />
    </g>
  </svg>
);

const Sleet: React.FC<IconProps> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <linearGradient id="sleetCloud" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%"   stopColor="#A0BFD4" />
        <stop offset="100%" stopColor="#7FA4BC" />
      </linearGradient>
    </defs>
    {/* 구름 */}
    <ellipse cx="48" cy="37" rx="22" ry="13" fill="url(#sleetCloud)" />
    <circle  cx="31" cy="37" r="11"          fill="url(#sleetCloud)" />
    <circle  cx="50" cy="29" r="16"          fill="url(#sleetCloud)" />
    <circle  cx="35" cy="29" r="11"          fill="url(#sleetCloud)" />
    <ellipse cx="45" cy="24" rx="10" ry="5"  fill="rgba(255,255,255,0.4)" />
    {/* 비 */}
    <line x1="23" y1="54" x2="18" y2="67" stroke="#2196F3" strokeWidth="4" strokeLinecap="round" />
    <line x1="52" y1="54" x2="47" y2="67" stroke="#2196F3" strokeWidth="4" strokeLinecap="round" />
    {/* 눈 */}
    <circle cx="38" cy="63" r="5"   fill="#5EB8E8" />
    <circle cx="38" cy="63" r="2.5" fill="white" opacity="0.8" />
    <circle cx="32" cy="72" r="3.5" fill="#5EB8E8" />
  </svg>
);

export const WeatherIcon: React.FC<{ type: IconType; size: number }> = ({ type, size }) => {
  switch (type) {
    case 'sunny':         return <Sunny         size={size} />;
    case 'partly-cloudy': return <PartlyCloudy  size={size} />;
    case 'cloudy':        return <Cloudy        size={size} />;
    case 'rain':          return <Rain          size={size} />;
    case 'snow':          return <Snow          size={size} />;
    case 'sleet':         return <Sleet         size={size} />;
    default:              return <Sunny         size={size} />;
  }
};
