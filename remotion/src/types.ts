export type IconType =
  | 'sunny'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rain'
  | 'snow'
  | 'sleet';

export interface DayWeather {
  date: string;      // YYYYMMDD
  tmx: number;       // 일 최고 기온
  tmn: number;       // 일 최저 기온
  condition: string; // 날씨 상태 텍스트
  icon: IconType;
}

export interface WeatherVideoProps {
  weather: DayWeather[];
  city: string;
}
