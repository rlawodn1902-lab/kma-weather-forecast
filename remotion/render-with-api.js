/**
 * render-with-api.js
 * 기상청 API에서 날씨 데이터를 가져와 Remotion으로 MP4 렌더링
 *
 * 사용법:
 *   node render-with-api.js [도시이름]
 *   node render-with-api.js 부산
 */

const { execSync } = require('child_process');
const fs           = require('fs');
const path         = require('path');

const CITIES = {
  서울: { lat: 37.5665, lon: 126.9780 },
  부산: { lat: 35.1796, lon: 129.0756 },
  대구: { lat: 35.8714, lon: 128.6014 },
  인천: { lat: 37.4563, lon: 126.7052 },
  광주: { lat: 35.1595, lon: 126.8526 },
  대전: { lat: 36.3504, lon: 127.3845 },
  제주: { lat: 33.4996, lon: 126.5312 },
};

const cityName = process.argv[2] || '서울';
const city     = CITIES[cityName] || CITIES['서울'];
const API_URL  = `http://localhost:3000/api/weather?lat=${city.lat}&lon=${city.lon}`;

async function main() {
  console.log(`\n🌤  [${cityName}] 날씨 데이터 가져오는 중…`);

  let weather;
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    weather = json.weather;
    if (!weather?.length) throw new Error('데이터 없음');
    console.log(`✅  날씨 데이터 ${weather.length}일치 로드 완료`);
  } catch (e) {
    console.warn(`⚠️  API 오류 (${e.message}) — 예시 데이터 사용`);
    weather = null;
  }

  // props.json 생성
  const props = {
    city: cityName,
    ...(weather ? { weather } : {}),
  };
  const propsPath = path.join(__dirname, 'props.json');
  fs.writeFileSync(propsPath, JSON.stringify(props, null, 2));

  // out 폴더 생성
  const outDir = path.join(__dirname, 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  const outFile = path.join(outDir, `weather_${cityName}.mp4`);
  console.log(`\n🎬  렌더링 시작: ${outFile}`);

  try {
    execSync(
      `npx remotion render src/index.ts WeatherForecast "${outFile}" --props props.json`,
      { cwd: __dirname, stdio: 'inherit' }
    );
    console.log(`\n✅  완료! → ${outFile}\n`);
  } catch (e) {
    console.error('\n❌  렌더링 실패:', e.message);
    process.exit(1);
  }
}

main();
