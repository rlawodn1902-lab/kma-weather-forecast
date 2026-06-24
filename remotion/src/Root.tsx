import React from 'react';
import { Composition } from 'remotion';
import { WeatherForecast } from './WeatherForecast';
import { SAMPLE_WEATHER } from './data';
import type { WeatherVideoProps } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Comp = WeatherForecast as any;

const defaultProps: WeatherVideoProps = {
  weather: SAMPLE_WEATHER,
  city: '서울',
};

export const Root: React.FC = () => (
  <>
    {/* HD 가로 */}
    <Composition
      id="WeatherForecast"
      component={Comp}
      durationInFrames={150}
      fps={30}
      width={1280}
      height={720}
      defaultProps={defaultProps}
    />
    {/* FHD 가로 */}
    <Composition
      id="WeatherForecastFHD"
      component={Comp}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={defaultProps}
    />
    {/* README용 GIF 미리보기 (640×360, 4초) */}
    <Composition
      id="WeatherPreviewGif"
      component={Comp}
      durationInFrames={120}
      fps={30}
      width={640}
      height={360}
      defaultProps={defaultProps}
    />
  </>
);
