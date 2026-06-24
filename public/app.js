/* ═══════════════════════════════════════════════════
   날씨 예보 앱
   - 기상청 단기예보 API (서버 프록시)
   - 방송형 날씨 카드 + 등장 애니메이션
   - Remotion 서버사이드 MP4 렌더링
   ═══════════════════════════════════════════════════ */

// ── 도시 목록 ──────────────────────────────────────
const CITIES = [
  { name: '서울',  lat: 37.5665, lon: 126.9780 },
  { name: '부산',  lat: 35.1796, lon: 129.0756 },
  { name: '대구',  lat: 35.8714, lon: 128.6014 },
  { name: '인천',  lat: 37.4563, lon: 126.7052 },
  { name: '광주',  lat: 35.1595, lon: 126.8526 },
  { name: '대전',  lat: 36.3504, lon: 127.3845 },
  { name: '울산',  lat: 35.5384, lon: 129.3114 },
  { name: '세종',  lat: 36.4800, lon: 127.2890 },
  { name: '수원',  lat: 37.2636, lon: 127.0286 },
  { name: '강릉',  lat: 37.7519, lon: 128.8761 },
  { name: '전주',  lat: 35.8242, lon: 127.1480 },
  { name: '제주',  lat: 33.4996, lon: 126.5312 },
];

// ── 예시 데이터 (API 실패 시 폴백) ─────────────────
const today = new Date();
function fmt(offset) {
  const d = new Date(today); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
}
const SAMPLE_DATA = [
  { date: fmt(0), tmx: 32, tmn: 24, condition: '흐림',    icon: 'cloudy'        },
  { date: fmt(1), tmx: 34, tmn: 26, condition: '구름많음', icon: 'partly-cloudy' },
  { date: fmt(2), tmx: 34, tmn: 26, condition: '비',       icon: 'rain'          },
  { date: fmt(3), tmx: 33, tmn: 25, condition: '맑음',     icon: 'sunny'         },
  { date: fmt(4), tmx: 31, tmn: 24, condition: '맑음',     icon: 'sunny'         },
];

// ── 날씨 SVG 아이콘 ────────────────────────────────
const ICONS = {
  sunny: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <circle cx="40" cy="40" r="16" fill="#FFD000"/>
    <g stroke="#FFD000" stroke-width="4" stroke-linecap="round">
      <line x1="40" y1="7"  x2="40" y2="17"/>
      <line x1="40" y1="63" x2="40" y2="73"/>
      <line x1="7"  y1="40" x2="17" y2="40"/>
      <line x1="63" y1="40" x2="73" y2="40"/>
      <line x1="16" y1="16" x2="23" y2="23"/>
      <line x1="57" y1="57" x2="64" y2="64"/>
      <line x1="64" y1="16" x2="57" y2="23"/>
      <line x1="23" y1="57" x2="16" y2="64"/>
    </g>
  </svg>`,

  'partly-cloudy': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <circle cx="27" cy="33" r="14" fill="#FFD000"/>
    <g stroke="#FFD000" stroke-width="3" stroke-linecap="round">
      <line x1="27" y1="10" x2="27" y2="17"/>
      <line x1="5"  y1="33" x2="12" y2="33"/>
      <line x1="12" y1="18" x2="17" y2="23"/>
      <line x1="42" y1="18" x2="37" y2="23"/>
    </g>
    <ellipse cx="50" cy="55" rx="22" ry="14" fill="#B8D4F0"/>
    <circle  cx="33" cy="55" r="12"          fill="#B8D4F0"/>
    <circle  cx="52" cy="46" r="16"          fill="#B8D4F0"/>
  </svg>`,

  cloudy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <ellipse cx="47" cy="47" rx="24" ry="15" fill="#8AAAC8"/>
    <circle  cx="29" cy="47" r="13"          fill="#8AAAC8"/>
    <circle  cx="50" cy="37" r="19"          fill="#8AAAC8"/>
    <circle  cx="33" cy="37" r="13"          fill="#8AAAC8"/>
  </svg>`,

  rain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <ellipse cx="48" cy="38" rx="22" ry="13" fill="#8AAAC8"/>
    <circle  cx="31" cy="38" r="11"          fill="#8AAAC8"/>
    <circle  cx="50" cy="30" r="16"          fill="#8AAAC8"/>
    <circle  cx="35" cy="30" r="11"          fill="#8AAAC8"/>
    <g stroke="#5BAAFF" stroke-width="3.5" stroke-linecap="round">
      <line x1="24" y1="54" x2="20" y2="68"/>
      <line x1="38" y1="55" x2="34" y2="69"/>
      <line x1="52" y1="54" x2="48" y2="68"/>
    </g>
  </svg>`,

  snow: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <ellipse cx="48" cy="38" rx="22" ry="13" fill="#8AAAC8"/>
    <circle  cx="31" cy="38" r="11"          fill="#8AAAC8"/>
    <circle  cx="50" cy="30" r="16"          fill="#8AAAC8"/>
    <circle  cx="35" cy="30" r="11"          fill="#8AAAC8"/>
    <g fill="#C5E0FF">
      <circle cx="24" cy="59" r="3.5"/>
      <circle cx="38" cy="65" r="3.5"/>
      <circle cx="52" cy="59" r="3.5"/>
      <circle cx="31" cy="72" r="3"/>
      <circle cx="45" cy="72" r="3"/>
    </g>
  </svg>`,

  sleet: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
    <ellipse cx="48" cy="38" rx="22" ry="13" fill="#8AAAC8"/>
    <circle  cx="31" cy="38" r="11"          fill="#8AAAC8"/>
    <circle  cx="50" cy="30" r="16"          fill="#8AAAC8"/>
    <circle  cx="35" cy="30" r="11"          fill="#8AAAC8"/>
    <line x1="22" y1="55" x2="18" y2="68" stroke="#5BAAFF" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="38" cy="64" r="3.5" fill="#C5E0FF"/>
    <line x1="52" y1="55" x2="48" y2="68" stroke="#5BAAFF" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`,
};

const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

// ── 상태 ───────────────────────────────────────────
let weatherData = [...SAMPLE_DATA];
let barWidths   = [];

// ── DOM 레퍼런스 ───────────────────────────────────
const $citySelect       = document.getElementById('citySelect');
const $cards            = document.getElementById('cards');
const $loading          = document.getElementById('loadingState');
const $error            = document.getElementById('errorState');
const $errorMsg         = document.getElementById('errorMsg');
const $metaDate         = document.getElementById('metaDate');
const $metaCity         = document.getElementById('metaCity');
const $replayBtn        = document.getElementById('replayBtn');
const $refreshBtn       = document.getElementById('refreshBtn');
const $exportToggle     = document.getElementById('exportToggle');
const $exportBody       = document.getElementById('exportBody');
const $renderBtn        = document.getElementById('renderBtn');
const $renderResSelect  = document.getElementById('renderResSelect');
const $renderModal      = document.getElementById('renderModal');
const $renderModalTitle = document.getElementById('renderModalTitle');
const $renderModalHint  = document.getElementById('renderModalHint');
const $renderModalClose = document.getElementById('renderModalClose');
const $videoResult      = document.getElementById('videoResult');
const $previewVideo     = document.getElementById('previewVideo');
const $videoResultLabel = document.getElementById('videoResultLabel');
const $downloadMp4Btn   = document.getElementById('downloadMp4Btn');
const $downloadGifBtn   = document.getElementById('downloadGifBtn');

// 현재 렌더된 영상 (blob URL)
let _currentVideoBlob = null;
let _currentVideoCity = '';

// ── 유틸 ───────────────────────────────────────────
function parseDate(s) {
  return new Date(+s.slice(0,4), +s.slice(4,6)-1, +s.slice(6,8));
}

function calcBarWidths(data) {
  const all = data.flatMap(d => [d.tmn, d.tmx]);
  const min = Math.min(...all) - 1;
  const max = Math.max(...all) + 1;
  const range = max - min || 1;
  return data.map(d => ({
    maxW: ((d.tmx - min) / range) * 100,
    minW: ((d.tmn - min) / range) * 100,
  }));
}

// ── 초기화 ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', init);

function init() {
  // 도시 셀렉트 채우기
  CITIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.name; opt.textContent = c.name;
    $citySelect.appendChild(opt);
  });

  // 오늘 날짜 표시
  const now = new Date();
  $metaDate.textContent = `${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일 (${DAY_KO[now.getDay()]}요일)`;

  // 이벤트
  $citySelect.addEventListener('change', loadWeather);
  $refreshBtn.addEventListener('click',  loadWeather);
  $replayBtn.addEventListener('click',   playAnimation);

  $exportToggle.addEventListener('click', () => {
    const open = $exportToggle.getAttribute('aria-expanded') === 'true';
    $exportToggle.setAttribute('aria-expanded', String(!open));
    $exportBody.hidden = open;
  });

  $renderBtn.addEventListener('click', renderVideo);
  $renderModalClose.addEventListener('click', () => { $renderModal.hidden = true; });

  $downloadMp4Btn.addEventListener('click', () => {
    if (!_currentVideoBlob) return;
    const a = document.createElement('a');
    a.href = _currentVideoBlob; a.download = `weather_${_currentVideoCity}.mp4`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  });

  $downloadGifBtn.addEventListener('click', () => generateGif(_currentVideoCity));

  loadWeather();
}

// ── 날씨 불러오기 ──────────────────────────────────
async function loadWeather() {
  const cityName = $citySelect.value;
  const city = CITIES.find(c => c.name === cityName) || CITIES[0];
  $metaCity.textContent = cityName;

  $loading.classList.remove('hidden');
  $cards.classList.add('hidden');
  $error.classList.add('hidden');

  try {
    const res = await fetch(`/api/weather?lat=${city.lat}&lon=${city.lon}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (!json.weather?.length) throw new Error('데이터 없음');
    weatherData = json.weather;
    $error.classList.add('hidden');
  } catch (e) {
    console.warn('[날씨 폴백]', e.message);
    weatherData = [...SAMPLE_DATA];
    $errorMsg.textContent = `예시 데이터 표시 중 (${e.message})`;
    $error.classList.remove('hidden');
  }

  barWidths = calcBarWidths(weatherData);
  renderCards();
  $loading.classList.add('hidden');
  $cards.classList.remove('hidden');
  playAnimation();
}

// ── 카드 렌더링 ────────────────────────────────────
function renderCards() {
  $cards.innerHTML = '';
  weatherData.forEach((day, i) => $cards.appendChild(createCard(day, i)));
}

function createCard(day, idx) {
  const d = parseDate(day.date);
  const dayStr  = DAY_KO[d.getDay()] + '요일';
  const dateStr = `${d.getMonth()+1}월 ${d.getDate()}일`;

  const el = document.createElement('div');
  el.className = 'card';
  el.innerHTML = `
    <div class="card-header">
      <span class="day-name">${dayStr}</span>
      ${idx === 0 ? '<span class="today-badge">오늘</span>' : ''}
      <span class="day-date">${dateStr}</span>
    </div>
    <div class="card-body">
      <div class="icon-wrap">${ICONS[day.icon] || ICONS.sunny}</div>
      <div class="condition">${day.condition}</div>
    </div>
    <div class="temp-row max">
      <span class="temp-label">최고</span>
      <div class="bar-track"><div class="bar-fill"></div></div>
      <span class="temp-val">${Math.round(day.tmx)}°</span>
    </div>
    <div class="temp-row min">
      <span class="temp-label">최저</span>
      <div class="bar-track"><div class="bar-fill"></div></div>
      <span class="temp-val">${Math.round(day.tmn)}°</span>
    </div>
  `;
  return el;
}

// ── 등장 애니메이션 ────────────────────────────────
function playAnimation() {
  const cards = $cards.querySelectorAll('.card');

  // 초기화
  cards.forEach(card => {
    card.style.transition = 'none';
    card.style.opacity    = '0';
    card.style.transform  = 'translateY(14px)';
    card.querySelectorAll('.bar-fill').forEach(b => {
      b.style.transition = 'none';
      b.style.width = '0';
    });
  });

  // 강제 리플로우
  void $cards.offsetHeight;

  cards.forEach((card, i) => {
    const delay = 80 + i * 170;
    setTimeout(() => {
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      card.style.opacity    = '1';
      card.style.transform  = 'translateY(0)';

      setTimeout(() => {
        const fills = card.querySelectorAll('.bar-fill');
        fills[0].style.transition = 'width 0.65s cubic-bezier(0.4,0,0.2,1)';
        fills[0].style.width = barWidths[i].maxW + '%';
        fills[1].style.transition = 'width 0.65s cubic-bezier(0.4,0,0.2,1)';
        fills[1].style.width = barWidths[i].minW + '%';
      }, 320);
    }, delay);
  });
}

// ════════════════════════════════════════════════════
//  Remotion 서버사이드 MP4 렌더링
// ════════════════════════════════════════════════════

async function renderVideo() {
  const city        = $citySelect.value;
  const composition = $renderResSelect.value;

  $renderModal.classList.remove('is-error');
  $renderModalTitle.textContent = '영상 렌더링 중…';
  $renderModalHint.innerHTML    = 'Remotion으로 MP4를 생성하고 있습니다<br>약 30~60초 소요됩니다';
  $renderModalClose.hidden      = true;
  $renderModal.hidden           = false;
  $renderBtn.disabled           = true;

  try {
    const res = await fetch('/api/render', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ city, composition }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `서버 오류 (HTTP ${res.status})`);
    }

    const blob = await res.blob();
    // 이전 blob URL 해제
    if (_currentVideoBlob) URL.revokeObjectURL(_currentVideoBlob);
    _currentVideoBlob = URL.createObjectURL(blob);
    _currentVideoCity = city;

    // 비디오 플레이어 표시
    $previewVideo.src = _currentVideoBlob;
    $videoResultLabel.textContent = `${city} 날씨 예보 — 렌더링 완료`;
    $videoResult.hidden = false;
    $videoResult.scrollIntoView({ behavior: 'smooth', block: 'center' });

    $renderModal.hidden = true;

  } catch (err) {
    console.error('[렌더 오류]', err);
    $renderModal.classList.add('is-error');
    $renderModalTitle.textContent = '렌더링 실패';
    $renderModalHint.textContent  = err.message || '알 수 없는 오류가 발생했습니다';
    $renderModalClose.hidden      = false;

  } finally {
    $renderBtn.disabled = false;
  }
}

async function generateGif(city) {
  $renderModal.classList.remove('is-error');
  $renderModalTitle.textContent = 'GIF 생성 중…';
  $renderModalHint.innerHTML    = '640×360 미리보기 GIF를 만들고 있습니다<br>약 30~60초 소요됩니다';
  $renderModalClose.hidden      = true;
  $renderModal.hidden           = false;
  $downloadGifBtn.disabled      = true;

  try {
    const res = await fetch('/api/render-gif', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ city }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `서버 오류 (HTTP ${res.status})`);
    }

    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `weather_${city}.gif`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);

    $renderModal.hidden = true;

  } catch (err) {
    console.error('[GIF 오류]', err);
    $renderModal.classList.add('is-error');
    $renderModalTitle.textContent = 'GIF 생성 실패';
    $renderModalHint.textContent  = err.message;
    $renderModalClose.hidden      = false;

  } finally {
    $downloadGifBtn.disabled = false;
  }
}
