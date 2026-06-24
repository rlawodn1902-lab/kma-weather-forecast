require('dotenv').config();
const express = require('express');
const path    = require('path');
const fs      = require('fs');
const { exec, spawn } = require('child_process');

// spawn을 Promise로 래핑 (인수 배열로 전달 → 쉘 인코딩 문제 없음)
function spawnAsync(cmd, args, opts) {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { ...opts, shell: true });
    let stderr = '';
    if (proc.stderr) proc.stderr.on('data', d => { stderr += d.toString('utf8'); });
    proc.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim() || `종료 코드 ${code}`));
    });
    proc.on('error', reject);
  });
}

const app  = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.WEATHER_API_KEY;
const KMA_URL = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst';

const REMOTION_DIR = path.join(__dirname, 'remotion');

const CITY_COORDS = {
  '서울':  { lat: 37.5665, lon: 126.9780 },
  '부산':  { lat: 35.1796, lon: 129.0756 },
  '대구':  { lat: 35.8714, lon: 128.6014 },
  '인천':  { lat: 37.4563, lon: 126.7052 },
  '광주':  { lat: 35.1595, lon: 126.8526 },
  '대전':  { lat: 36.3504, lon: 127.3845 },
  '울산':  { lat: 35.5384, lon: 129.3114 },
  '세종':  { lat: 36.4800, lon: 127.2890 },
  '수원':  { lat: 37.2636, lon: 127.0286 },
  '강릉':  { lat: 37.7519, lon: 128.8761 },
  '전주':  { lat: 35.8242, lon: 127.1480 },
  '제주':  { lat: 33.4996, lon: 126.5312 },
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 위경도 → 기상청 격자 좌표 변환 (Lambert Conformal Conic)
function latLonToGrid(lat, lon) {
  const RE = 6371.00877, GRID = 5.0;
  const SLAT1 = 30.0, SLAT2 = 60.0, OLON = 126.0, OLAT = 38.0;
  const XO = 43, YO = 136;
  const DEGRAD = Math.PI / 180.0;
  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD, slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD, olat = OLAT * DEGRAD;

  let sn = Math.tan(Math.PI * 0.25 + slat2 * 0.5) / Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.pow(Math.tan(Math.PI * 0.25 + slat1 * 0.5), sn) * Math.cos(slat1) / sn;
  let ro = re * sf / Math.pow(Math.tan(Math.PI * 0.25 + olat * 0.5), sn);

  const ra = re * sf / Math.pow(Math.tan(Math.PI * 0.25 + lat * DEGRAD * 0.5), sn);
  let theta = lon * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2 * Math.PI;
  if (theta < -Math.PI) theta += 2 * Math.PI;
  theta *= sn;

  return {
    nx: Math.floor(ra * Math.sin(theta) + XO + 0.5),
    ny: Math.floor(ro - ra * Math.cos(theta) + YO + 0.5),
  };
}

// 최근 유효 발표 시각 계산 (발표 후 10분 지나야 데이터 확정)
function getBaseDateTime() {
  const now = new Date();
  const kstMs = now.getTime() + 9 * 60 * 60 * 1000;
  const kst = new Date(kstMs);
  const h = kst.getUTCHours();
  const m = kst.getUTCMinutes();
  const totalMin = h * 60 + m;

  // 발표 시각 + 10분 여유
  const schedule = [
    { min: 2 * 60 + 10, time: '0200' },
    { min: 5 * 60 + 10, time: '0500' },
    { min: 8 * 60 + 10, time: '0800' },
    { min: 11 * 60 + 10, time: '1100' },
    { min: 14 * 60 + 10, time: '1400' },
    { min: 17 * 60 + 10, time: '1700' },
    { min: 20 * 60 + 10, time: '2000' },
    { min: 23 * 60 + 10, time: '2300' },
  ];

  let baseTime = '2300';
  let baseDate = kst;

  let found = false;
  for (let i = schedule.length - 1; i >= 0; i--) {
    if (totalMin >= schedule[i].min) {
      baseTime = schedule[i].time;
      found = true;
      break;
    }
  }
  if (!found) {
    // 02:10 이전이면 전날 23:00
    baseDate = new Date(kstMs - 24 * 60 * 60 * 1000);
    baseTime = '2300';
  }

  const y = baseDate.getUTCFullYear();
  const mo = String(baseDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(baseDate.getUTCDate()).padStart(2, '0');
  return { base_date: `${y}${mo}${d}`, base_time: baseTime };
}

// 원시 API 아이템을 날짜별 요약으로 변환
function processItems(items) {
  const days = {};
  for (const item of items) {
    const { fcstDate: date, category, fcstValue: val } = item;
    if (!days[date]) days[date] = { date, temps: [], sky: [], pty: [], tmn: null, tmx: null };
    switch (category) {
      case 'TMP': days[date].temps.push(parseFloat(val)); break;
      case 'TMN': days[date].tmn = parseFloat(val); break;
      case 'TMX': days[date].tmx = parseFloat(val); break;
      case 'SKY': days[date].sky.push(parseInt(val)); break;
      case 'PTY': days[date].pty.push(parseInt(val)); break;
    }
  }

  return Object.values(days)
    .map(day => {
      const { temps, sky, pty, tmn, tmx } = day;
      const minT = tmn ?? (temps.length ? Math.min(...temps) : 20);
      const maxT = tmx ?? (temps.length ? Math.max(...temps) : 30);

      // 강수형태 우선, 하늘상태 보조
      const maxPty = pty.reduce((a, b) => Math.max(a, b), 0);
      const freq = {};
      sky.forEach(v => (freq[v] = (freq[v] || 0) + 1));
      const domSky = sky.length
        ? parseInt(Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0])
        : 1;

      let condition, icon;
      if (maxPty === 3) { condition = '눈'; icon = 'snow'; }
      else if (maxPty === 2) { condition = '비/눈'; icon = 'sleet'; }
      else if (maxPty === 1 || maxPty === 4) { condition = '비'; icon = 'rain'; }
      else if (domSky === 4) { condition = '흐림'; icon = 'cloudy'; }
      else if (domSky === 3) { condition = '구름많음'; icon = 'partly-cloudy'; }
      else { condition = '맑음'; icon = 'sunny'; }

      return { date: day.date, tmn: minT, tmx: maxT, condition, icon };
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
}

// /api/weather?lat=&lon=
app.get('/api/weather', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || 37.5665;
    const lon = parseFloat(req.query.lon) || 126.9780;
    const { nx, ny } = latLonToGrid(lat, lon);
    const { base_date, base_time } = getBaseDateTime();

    const params = new URLSearchParams({
      serviceKey: API_KEY,
      pageNo: '1',
      numOfRows: '1000',
      dataType: 'JSON',
      base_date,
      base_time,
      nx: String(nx),
      ny: String(ny),
    });

    console.log(`[날씨] ${lat},${lon} → nx:${nx} ny:${ny} / ${base_date} ${base_time}`);

    const response = await fetch(`${KMA_URL}?${params}`);
    const json = await response.json();
    const items = json?.response?.body?.items?.item;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(502).json({ error: 'API 응답 없음', detail: json?.response?.header });
    }

    const weather = processItems(items);
    res.json({ weather, meta: { nx, ny, base_date, base_time } });
  } catch (err) {
    console.error('[날씨 오류]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── Remotion 서버사이드 렌더링 ──────────────────────────
app.post('/api/render', async (req, res) => {
  const { city = '서울', composition = 'WeatherForecast' } = req.body || {};
  const coords = CITY_COORDS[city] || CITY_COORDS['서울'];

  // 소켓 타임아웃 연장 (렌더링은 최대 5분)
  req.socket.setTimeout(360_000);

  // 날씨 데이터 취득
  let weather = null;
  try {
    const { nx, ny }           = latLonToGrid(coords.lat, coords.lon);
    const { base_date, base_time } = getBaseDateTime();
    const params = new URLSearchParams({
      serviceKey: API_KEY, pageNo: '1', numOfRows: '1000',
      dataType: 'JSON', base_date, base_time,
      nx: String(nx), ny: String(ny),
    });
    const apiRes = await fetch(`${KMA_URL}?${params}`);
    const json   = await apiRes.json();
    const items  = json?.response?.body?.items?.item;
    if (Array.isArray(items) && items.length > 0) {
      weather = processItems(items);
    }
  } catch (e) {
    console.warn('[렌더] 날씨 API 실패, 샘플 사용:', e.message);
  }

  // props.json → 한글 없는 경로에 저장 (C:\Windows\Temp)
  const propsPath = path.join(process.env.SystemRoot || 'C:\\Windows', 'Temp', `remotion-weather-${Date.now()}.json`);
  fs.writeFileSync(propsPath, JSON.stringify({ city, ...(weather ? { weather } : {}) }), 'utf8');

  // 출력 폴더 + 파일명
  const outDir  = path.join(REMOTION_DIR, 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outName = `weather_${Date.now()}.mp4`;
  const outFull = path.join(outDir, outName);

  console.log(`[렌더] ${city} / ${composition} 시작`);

  spawnAsync('npx', [
    'remotion', 'render', 'src/index.ts',
    composition,
    `out/${outName}`,
    '--props', propsPath,
    '--log', 'error',
  ], { cwd: REMOTION_DIR })
    .then(() => {
      try { fs.unlinkSync(propsPath); } catch {}
      console.log(`[렌더 완료] → ${outFull}`);
      res.download(outFull, `weather_${city}.mp4`, () => {
        try { fs.unlinkSync(outFull); } catch {}
      });
    })
    .catch(err => {
      try { fs.unlinkSync(propsPath); } catch {}
      console.error('[렌더 실패]', err.message);
      if (!res.headersSent) res.status(500).json({ error: '렌더링 실패: ' + err.message });
    });
});

// ── GIF 렌더링 (640×360, 3초, README용) ─────────────
app.post('/api/render-gif', async (req, res) => {
  const { city = '서울' } = req.body || {};
  const coords = CITY_COORDS[city] || CITY_COORDS['서울'];

  req.socket.setTimeout(360_000);

  let weather = null;
  try {
    const { nx, ny }           = latLonToGrid(coords.lat, coords.lon);
    const { base_date, base_time } = getBaseDateTime();
    const params = new URLSearchParams({
      serviceKey: API_KEY, pageNo: '1', numOfRows: '1000',
      dataType: 'JSON', base_date, base_time,
      nx: String(nx), ny: String(ny),
    });
    const apiRes = await fetch(`${KMA_URL}?${params}`);
    const json   = await apiRes.json();
    const items  = json?.response?.body?.items?.item;
    if (Array.isArray(items) && items.length > 0) weather = processItems(items);
  } catch (e) {
    console.warn('[GIF 렌더] 날씨 API 실패, 샘플 사용:', e.message);
  }

  const gifPropsPath = path.join(process.env.SystemRoot || 'C:\\Windows', 'Temp', `remotion-gif-${Date.now()}.json`);
  fs.writeFileSync(gifPropsPath, JSON.stringify({ city, ...(weather ? { weather } : {}) }), 'utf8');

  const outDir  = path.join(REMOTION_DIR, 'out');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  const outName = `gif_${Date.now()}.gif`;
  const outFull = path.join(outDir, outName);

  console.log(`[GIF 렌더] ${city} 시작`);

  spawnAsync('npx', [
    'remotion', 'render', 'src/index.ts',
    'WeatherPreviewGif',
    `out/${outName}`,
    '--props', gifPropsPath,
    '--log', 'error',
  ], { cwd: REMOTION_DIR })
    .then(() => {
      try { fs.unlinkSync(gifPropsPath); } catch {}
      console.log(`[GIF 완료] → ${outFull}`);
      res.download(outFull, `weather_${city}.gif`, () => {
        try { fs.unlinkSync(outFull); } catch {}
      });
    })
    .catch(err => {
      try { fs.unlinkSync(gifPropsPath); } catch {}
      console.error('[GIF 실패]', err.message);
      if (!res.headersSent) res.status(500).json({ error: 'GIF 생성 실패: ' + err.message });
    });
});

app.listen(PORT, () => {
  console.log(`\n🌤  날씨 예보 서버 시작 → http://localhost:${PORT}\n`);
});
