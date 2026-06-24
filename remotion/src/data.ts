import { DayWeather } from './types';

const base = new Date();
const fmt = (offset: number): string => {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('');
};

export const SAMPLE_WEATHER: DayWeather[] = [
  { date: fmt(0), tmx: 32, tmn: 24, condition: '흐림',    icon: 'cloudy'         },
  { date: fmt(1), tmx: 34, tmn: 26, condition: '구름많음', icon: 'partly-cloudy'  },
  { date: fmt(2), tmx: 34, tmn: 26, condition: '비',       icon: 'rain'           },
  { date: fmt(3), tmx: 33, tmn: 25, condition: '맑음',     icon: 'sunny'          },
  { date: fmt(4), tmx: 31, tmn: 24, condition: '맑음',     icon: 'sunny'          },
];

export const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
export const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
